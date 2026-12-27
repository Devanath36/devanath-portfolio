import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {GoogleApiError, readGoogleConfig, verifyGoogleUserEmail} from './googleWorkspace';

const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_REVOKE_ENDPOINT = 'https://oauth2.googleapis.com/revoke';

/**
 * Least-privilege scope set for production server-side Google OAuth:
 * - openid & email: verify the connected Google account email server-side
 * - drive.file: access ONLY folders, files, and Google Sheets spreadsheets created
 *   or explicitly opened by this app (no access to unrelated Drive files or sheets)
 */
export const SERVER_GOOGLE_OAUTH_SCOPES = [
  'openid',
  'email',
  'https://www.googleapis.com/auth/drive.file',
] as const;

export const GOOGLE_OAUTH_CALLBACK_PATH = '/api/google/oauth/callback';
export const GOOGLE_OAUTH_STATE_COOKIE = 'portfolio_google_oauth_nonce';

const DATA_DIR = path.resolve(process.cwd(), 'data', 'google-sync');
const ENCRYPTED_TOKEN_FILE = path.resolve(DATA_DIR, 'oauth-tokens.enc.json');
const OAUTH_META_FILE = path.resolve(DATA_DIR, 'oauth-meta.json');

const STATE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_PENDING_STATES = 100;
const REFRESH_BUFFER_MS = 2 * 60 * 1000; // Refresh proactively 2 min before expiry

interface PendingGoogleOAuthState {
  nonceHash: string;
  codeVerifier: string;
  redirectUri: string;
  expiresAt: number;
}

interface EncryptedTokenEnvelope {
  version: 1;
  algorithm: 'aes-256-gcm';
  iv: string;
  authTag: string;
  ciphertext: string;
  updatedAt: string;
}

interface StoredTokenPayload {
  refreshToken: string;
  accessToken: string;
  accessTokenExpiresAt: number;
  email: string;
  scope: string;
  lastRefreshedAt: string;
}

interface PublicOAuthMeta {
  connectedEmail: string | null;
  hasRefreshToken: boolean;
  tokenExpiresAt: number | null;
  lastRefreshedAt: string | null;
  grantedScopes: string[];
  revoked: boolean;
  lastError: string | null;
  updatedAt: string | null;
}

export interface ServerGoogleOAuthStatus {
  mode: 'server-oauth' | 'preview-popup';
  serverOAuthConfigured: boolean;
  encryptionConfigured: boolean;
  isDynamicPreview: boolean;
  missingVars: string[];
  redirectUri: string | null;
  expectedCallbackPath: string;
  scopes: readonly string[];
  connectedEmail: string | null;
  hasRefreshToken: boolean;
  tokenExpiresAt: number | null;
  lastRefreshedAt: string | null;
  grantedScopes: string[];
  revoked: boolean;
  lastError: string | null;
}

const globalStore = globalThis as typeof globalThis & {
  __googleWorkspaceOAuthStates?: Map<string, PendingGoogleOAuthState>;
  __googleWorkspaceRefreshInFlight?: Promise<string> | null;
};

const pendingStates = (globalStore.__googleWorkspaceOAuthStates ??= new Map());

function redactTokens(message: string): string {
  return message
    .replace(/ya29\.[A-Za-z0-9._-]+/g, '[redacted-token]')
    .replace(/1\/\/[A-Za-z0-9._-]+/g, '[redacted-token]')
    .replace(/GOCSPX-[A-Za-z0-9._-]+/g, '[redacted-secret]');
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function toBase64Url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function ensureDataDir(): void {
  fs.mkdirSync(DATA_DIR, {recursive: true});
}

function writeJsonAtomic(targetPath: string, payload: unknown): void {
  ensureDataDir();
  const dir = path.dirname(targetPath);
  const tmp = path.resolve(dir, `.${path.basename(targetPath)}.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), {encoding: 'utf8', mode: 0o600});
  fs.renameSync(tmp, targetPath);
}

function readPublicOAuthMeta(): PublicOAuthMeta {
  try {
    if (!fs.existsSync(OAUTH_META_FILE)) {
      return {
        connectedEmail: null,
        hasRefreshToken: false,
        tokenExpiresAt: null,
        lastRefreshedAt: null,
        grantedScopes: [],
        revoked: false,
        lastError: null,
        updatedAt: null,
      };
    }
    const parsed = JSON.parse(fs.readFileSync(OAUTH_META_FILE, 'utf8')) as Partial<PublicOAuthMeta>;
    return {
      connectedEmail: typeof parsed.connectedEmail === 'string' ? parsed.connectedEmail : null,
      hasRefreshToken: Boolean(parsed.hasRefreshToken) && fs.existsSync(ENCRYPTED_TOKEN_FILE),
      tokenExpiresAt: typeof parsed.tokenExpiresAt === 'number' ? parsed.tokenExpiresAt : null,
      lastRefreshedAt: typeof parsed.lastRefreshedAt === 'string' ? parsed.lastRefreshedAt : null,
      grantedScopes: Array.isArray(parsed.grantedScopes)
        ? parsed.grantedScopes.filter((s): s is string => typeof s === 'string')
        : [],
      revoked: Boolean(parsed.revoked),
      lastError: typeof parsed.lastError === 'string' ? redactTokens(parsed.lastError) : null,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return {
      connectedEmail: null,
      hasRefreshToken: false,
      tokenExpiresAt: null,
      lastRefreshedAt: null,
      grantedScopes: [],
      revoked: false,
      lastError: null,
      updatedAt: null,
    };
  }
}

function savePublicOAuthMeta(meta: PublicOAuthMeta): void {
  writeJsonAtomic(OAUTH_META_FILE, {
    ...meta,
    lastError: meta.lastError ? redactTokens(meta.lastError) : null,
    updatedAt: new Date().toISOString(),
  });
}

function deriveEncryptionKey(): Buffer | null {
  const raw = process.env['GOOGLE_TOKEN_ENCRYPTION_KEY']?.trim() || '';
  if (!raw) return null;

  // Accept exact 32-byte hex (64 hex chars)
  if (/^[a-f0-9]{64}$/i.test(raw)) {
    return Buffer.from(raw, 'hex');
  }

  // Accept exact 32-byte base64
  try {
    const decoded = Buffer.from(raw, 'base64');
    if (decoded.length === 32 && decoded.toString('base64').replace(/=+$/, '') === raw.replace(/=+$/, '')) {
      return decoded;
    }
  } catch {
    // Fall through to length check
  }

  // Accept high-entropy passphrase (>= 32 chars) via SHA-256 -> HKDF
  if (raw.length >= 32) {
    const derived = crypto.hkdfSync(
      'sha256',
      Buffer.from(raw, 'utf8'),
      Buffer.from('nexora-portfolio-google-oauth-v1', 'utf8'),
      Buffer.from('refresh-token-aes-256-gcm', 'utf8'),
      32
    );
    return Buffer.from(derived);
  }

  return null;
}

function isDynamicPreviewHost(urlStr: string): boolean {
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return /^ais-(dev|pre)-/.test(host) && host.endsWith('.run.app');
  } catch {
    return false;
  }
}

function getOAuthEnvConfig(): {
  clientId: string;
  clientSecret: string;
  redirectUri: string | null;
  encryptionKey: Buffer | null;
  missingVars: string[];
  isDynamicPreview: boolean;
} {
  const clientId = process.env['GOOGLE_OAUTH_CLIENT_ID']?.trim() || '';
  const clientSecret = process.env['GOOGLE_OAUTH_CLIENT_SECRET']?.trim() || '';
  const explicitRedirect = process.env['GOOGLE_OAUTH_REDIRECT_URI']?.trim() || '';
  const appUrl = process.env['APP_URL']?.trim().replace(/\/+$/, '') || '';
  const encryptionKey = deriveEncryptionKey();

  const missingVars: string[] = [];
  if (!clientId) missingVars.push('GOOGLE_OAUTH_CLIENT_ID');
  if (!clientSecret) missingVars.push('GOOGLE_OAUTH_CLIENT_SECRET');
  if (!explicitRedirect) missingVars.push('GOOGLE_OAUTH_REDIRECT_URI');
  if (!encryptionKey) missingVars.push('GOOGLE_TOKEN_ENCRYPTION_KEY');

  let redirectUri: string | null = null;
  if (explicitRedirect) {
    try {
      const parsed = new URL(explicitRedirect);
      if (parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        redirectUri = parsed.toString();
      }
    } catch {
      redirectUri = null;
      if (!missingVars.includes('GOOGLE_OAUTH_REDIRECT_URI')) {
        missingVars.push('GOOGLE_OAUTH_REDIRECT_URI');
      }
    }
  }

  const isDynamicPreview = !explicitRedirect && Boolean(appUrl && isDynamicPreviewHost(appUrl));

  return {
    clientId,
    clientSecret,
    redirectUri,
    encryptionKey,
    missingVars,
    isDynamicPreview,
  };
}

function encryptTokenPayload(payload: StoredTokenPayload): void {
  const key = deriveEncryptionKey();
  if (!key) {
    throw new GoogleApiError(
      500,
      'GOOGLE_TOKEN_ENCRYPTION_KEY is missing or too short (minimum 32 characters or 32-byte hex/base64).'
    );
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), 'utf8');
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const envelope: EncryptedTokenEnvelope = {
    version: 1,
    algorithm: 'aes-256-gcm',
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
    ciphertext: encrypted.toString('base64'),
    updatedAt: new Date().toISOString(),
  };
  writeJsonAtomic(ENCRYPTED_TOKEN_FILE, envelope);
}

function decryptTokenPayload(): StoredTokenPayload | null {
  if (!fs.existsSync(ENCRYPTED_TOKEN_FILE)) return null;
  const key = deriveEncryptionKey();
  if (!key) {
    throw new GoogleApiError(
      500,
      'GOOGLE_TOKEN_ENCRYPTION_KEY is required to decrypt stored Google credentials.'
    );
  }
  try {
    const envelope = JSON.parse(
      fs.readFileSync(ENCRYPTED_TOKEN_FILE, 'utf8')
    ) as EncryptedTokenEnvelope;
    if (envelope.version !== 1 || envelope.algorithm !== 'aes-256-gcm') {
      throw new Error('Unsupported encrypted token format.');
    }
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(envelope.iv, 'base64')
    );
    decipher.setAuthTag(Buffer.from(envelope.authTag, 'base64'));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(envelope.ciphertext, 'base64')),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString('utf8')) as StoredTokenPayload;
  } catch {
    throw new GoogleApiError(
      401,
      'Stored Google refresh token could not be decrypted. Reconnect your Google account.'
    );
  }
}

function deleteEncryptedTokenFile(): void {
  try {
    if (fs.existsSync(ENCRYPTED_TOKEN_FILE)) {
      fs.unlinkSync(ENCRYPTED_TOKEN_FILE);
    }
  } catch {
    // Ignore cleanup errors
  }
}

export function getServerGoogleOAuthStatus(): ServerGoogleOAuthStatus {
  const env = getOAuthEnvConfig();
  const meta = readPublicOAuthMeta();
  const serverOAuthConfigured = env.missingVars.length === 0 && Boolean(env.redirectUri);
  return {
    mode: serverOAuthConfigured ? 'server-oauth' : 'preview-popup',
    serverOAuthConfigured,
    encryptionConfigured: Boolean(env.encryptionKey),
    isDynamicPreview: env.isDynamicPreview,
    missingVars: env.missingVars,
    redirectUri: env.redirectUri,
    expectedCallbackPath: GOOGLE_OAUTH_CALLBACK_PATH,
    scopes: SERVER_GOOGLE_OAUTH_SCOPES,
    connectedEmail: meta.connectedEmail,
    hasRefreshToken: meta.hasRefreshToken,
    tokenExpiresAt: meta.tokenExpiresAt,
    lastRefreshedAt: meta.lastRefreshedAt,
    grantedScopes: meta.grantedScopes,
    revoked: meta.revoked,
    lastError: meta.lastError,
  };
}

export function hasStoredServerRefreshToken(): boolean {
  const env = getOAuthEnvConfig();
  if (env.missingVars.length > 0 || !env.redirectUri) return false;
  const meta = readPublicOAuthMeta();
  return meta.hasRefreshToken && !meta.revoked && fs.existsSync(ENCRYPTED_TOKEN_FILE);
}

export function getExpectedOAuthOrigin(): string | null {
  const env = getOAuthEnvConfig();
  if (!env.redirectUri) return null;
  try {
    return new URL(env.redirectUri).origin;
  } catch {
    return null;
  }
}

export function createServerGoogleAuthUrl(): {url: string; nonce: string; redirectUri: string} {
  const env = getOAuthEnvConfig();
  if (env.missingVars.length > 0 || !env.redirectUri) {
    throw new GoogleApiError(
      400,
      `Server-side Google OAuth is not configured yet. Missing: ${env.missingVars.join(', ')}.`
    );
  }

  const now = Date.now();
  for (const [key, entry] of pendingStates.entries()) {
    if (entry.expiresAt <= now) pendingStates.delete(key);
  }
  while (pendingStates.size >= MAX_PENDING_STATES) {
    const oldest = pendingStates.keys().next().value;
    if (!oldest) break;
    pendingStates.delete(oldest);
  }

  const state = crypto.randomBytes(32).toString('hex');
  const nonce = crypto.randomBytes(32).toString('hex');
  const codeVerifier = toBase64Url(crypto.randomBytes(32));
  const codeChallenge = toBase64Url(crypto.createHash('sha256').update(codeVerifier).digest());

  pendingStates.set(state, {
    nonceHash: sha256Hex(nonce),
    codeVerifier,
    redirectUri: env.redirectUri,
    expiresAt: now + STATE_TTL_MS,
  });

  const params = new URLSearchParams({
    client_id: env.clientId,
    redirect_uri: env.redirectUri,
    response_type: 'code',
    scope: SERVER_GOOGLE_OAUTH_SCOPES.join(' '),
    access_type: 'offline',
    prompt: 'consent select_account',
    include_granted_scopes: 'false',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  return {
    url: `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`,
    nonce,
    redirectUri: env.redirectUri,
  };
}

function consumeState(
  incomingState: string | undefined,
  cookieNonce: string | undefined
): PendingGoogleOAuthState | null {
  if (!incomingState || !cookieNonce) return null;
  const entry = pendingStates.get(incomingState);
  if (!entry) return null;
  pendingStates.delete(incomingState); // Single-use
  if (entry.expiresAt <= Date.now()) return null;

  const expected = Buffer.from(entry.nonceHash, 'utf8');
  const actual = Buffer.from(sha256Hex(cookieNonce), 'utf8');
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
    return null;
  }
  return entry;
}

export async function handleServerGoogleOAuthCallback(params: {
  code?: string;
  state?: string;
  error?: string;
  nonceCookie?: string;
}): Promise<{email: string; grantedScopes: string[]}> {
  if (params.error) {
    throw new GoogleApiError(400, `Google authorization was cancelled or denied (${redactTokens(params.error)}).`);
  }
  const stateEntry = consumeState(params.state, params.nonceCookie);
  if (!stateEntry || !params.code) {
    throw new GoogleApiError(400, 'Invalid or expired OAuth state. Please try connecting again.');
  }

  const env = getOAuthEnvConfig();
  if (env.missingVars.length > 0 || !env.redirectUri) {
    throw new GoogleApiError(500, 'Server-side Google OAuth configuration is incomplete.');
  }

  const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: env.clientId,
      client_secret: env.clientSecret,
      code: params.code,
      code_verifier: stateEntry.codeVerifier,
      redirect_uri: stateEntry.redirectUri,
    }),
  });

  const tokenData = (await tokenRes.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    error?: string;
    error_description?: string;
  };

  if (!tokenRes.ok || !tokenData.access_token) {
    const errText = redactTokens(
      tokenData.error_description || tokenData.error || `Token exchange failed (${tokenRes.status}).`
    );
    throw new GoogleApiError(400, errText);
  }

  // Security Fix #1: Always verify Google account identity server-side via Google userinfo.
  const verifiedEmail = await verifyGoogleUserEmail(tokenData.access_token);
  if (!verifiedEmail) {
    throw new GoogleApiError(
      401,
      'Could not verify the connected Google account email. Reconnect with a verified Google account.'
    );
  }

  const workspaceCfg = readGoogleConfig();
  if (workspaceCfg.connectedEmail && workspaceCfg.connectedEmail.toLowerCase() !== verifiedEmail) {
    throw new GoogleApiError(
      403,
      `This workspace is already linked to ${workspaceCfg.connectedEmail}. Disconnect first before switching Google accounts.`
    );
  }

  let existingRefreshToken = '';
  try {
    const existing = decryptTokenPayload();
    if (existing?.email?.toLowerCase() === verifiedEmail) {
      existingRefreshToken = existing.refreshToken;
    }
  } catch {
    existingRefreshToken = '';
  }

  const refreshToken = tokenData.refresh_token || existingRefreshToken;
  if (!refreshToken) {
    throw new GoogleApiError(
      400,
      'Google did not return a refresh token. Disconnect in your Google Account permissions and reconnect with consent.'
    );
  }

  const now = Date.now();
  const expiresInSec = Number(tokenData.expires_in) > 0 ? Number(tokenData.expires_in) : 3600;
  const expiresAt = now + expiresInSec * 1000;
  const lastRefreshedAt = new Date(now).toISOString();
  const scopeStr = tokenData.scope || SERVER_GOOGLE_OAUTH_SCOPES.join(' ');
  const grantedScopes = scopeStr.split(/\s+/).filter(Boolean);

  encryptTokenPayload({
    refreshToken,
    accessToken: tokenData.access_token,
    accessTokenExpiresAt: expiresAt,
    email: verifiedEmail,
    scope: scopeStr,
    lastRefreshedAt,
  });

  savePublicOAuthMeta({
    connectedEmail: verifiedEmail,
    hasRefreshToken: true,
    tokenExpiresAt: expiresAt,
    lastRefreshedAt,
    grantedScopes,
    revoked: false,
    lastError: null,
    updatedAt: lastRefreshedAt,
  });

  return {email: verifiedEmail, grantedScopes};
}

async function performRefresh(stored: StoredTokenPayload): Promise<string> {
  const env = getOAuthEnvConfig();
  if (!env.clientId || !env.clientSecret) {
    throw new GoogleApiError(500, 'Server-side Google OAuth credentials are not configured.');
  }

  const res = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: env.clientId,
      client_secret: env.clientSecret,
      refresh_token: stored.refreshToken,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    error?: string;
    error_description?: string;
  };

  if (!res.ok || !data.access_token) {
    const errCode = (data.error || '').toLowerCase();
    const message = redactTokens(
      data.error_description || data.error || `Google token refresh failed (${res.status}).`
    );
    if (errCode === 'invalid_grant' || res.status === 400 || res.status === 401) {
      // Authorization was revoked or refresh token expired: clear stored ciphertext safely.
      deleteEncryptedTokenFile();
      savePublicOAuthMeta({
        connectedEmail: stored.email,
        hasRefreshToken: false,
        tokenExpiresAt: null,
        lastRefreshedAt: stored.lastRefreshedAt,
        grantedScopes: [],
        revoked: true,
        lastError: 'Google authorization expired or was revoked. Reconnect your Google account.',
        updatedAt: new Date().toISOString(),
      });
      throw new GoogleApiError(
        401,
        'Google authorization expired or was revoked. Please reconnect your Google account.'
      );
    }
    savePublicOAuthMeta({
      ...readPublicOAuthMeta(),
      lastError: message,
      updatedAt: new Date().toISOString(),
    });
    throw new GoogleApiError(500, message);
  }

  const now = Date.now();
  const expiresInSec = Number(data.expires_in) > 0 ? Number(data.expires_in) : 3600;
  const expiresAt = now + expiresInSec * 1000;
  const lastRefreshedAt = new Date(now).toISOString();
  const scopeStr = data.scope || stored.scope;
  const grantedScopes = scopeStr.split(/\s+/).filter(Boolean);

  encryptTokenPayload({
    refreshToken: data.refresh_token || stored.refreshToken,
    accessToken: data.access_token,
    accessTokenExpiresAt: expiresAt,
    email: stored.email,
    scope: scopeStr,
    lastRefreshedAt,
  });

  savePublicOAuthMeta({
    connectedEmail: stored.email,
    hasRefreshToken: true,
    tokenExpiresAt: expiresAt,
    lastRefreshedAt,
    grantedScopes,
    revoked: false,
    lastError: null,
    updatedAt: lastRefreshedAt,
  });

  return data.access_token;
}

export async function getValidServerAccessToken(forceRefresh = false): Promise<string> {
  const stored = decryptTokenPayload();
  if (!stored) {
    throw new GoogleApiError(
      401,
      'No persistent Google connection is stored on the server. Connect your Google account first.'
    );
  }

  if (
    !forceRefresh &&
    stored.accessToken &&
    stored.accessTokenExpiresAt - Date.now() > REFRESH_BUFFER_MS
  ) {
    return stored.accessToken;
  }

  if (!globalStore.__googleWorkspaceRefreshInFlight) {
    globalStore.__googleWorkspaceRefreshInFlight = performRefresh(stored).finally(() => {
      globalStore.__googleWorkspaceRefreshInFlight = null;
    });
  }
  return globalStore.__googleWorkspaceRefreshInFlight;
}

export async function revokeAndClearServerOAuth(): Promise<{revokedUpstream: boolean}> {
  let revokedUpstream = false;
  try {
    const stored = decryptTokenPayload();
    const tokenToRevoke = stored?.refreshToken || stored?.accessToken;
    if (tokenToRevoke) {
      const res = await fetch(GOOGLE_REVOKE_ENDPOINT, {
        method: 'POST',
        headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams({token: tokenToRevoke}),
      });
      revokedUpstream = res.ok;
    }
  } catch {
    // Best-effort revocation; always clear local encrypted credentials.
  }
  deleteEncryptedTokenFile();
  savePublicOAuthMeta({
    connectedEmail: null,
    hasRefreshToken: false,
    tokenExpiresAt: null,
    lastRefreshedAt: null,
    grantedScopes: [],
    revoked: false,
    lastError: null,
    updatedAt: new Date().toISOString(),
  });
  return {revokedUpstream};
}

export function renderGoogleOAuthCallbackHtml(success: boolean, errorMessage?: string): string {
  const safeError = errorMessage ? redactTokens(errorMessage) : 'Google authorization failed.';
  const payload = success
    ? {type: 'GOOGLE_OAUTH_SUCCESS'}
    : {type: 'GOOGLE_OAUTH_ERROR', error: safeError};
  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const statusHeading = success
    ? 'Google account connected securely.'
    : 'Google connection could not be completed.';
  const statusSub = success
    ? 'You can close this window and return to the Admin Portal.'
    : safeError
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Google Workspace Authorization</title>
    <style>
      body { font-family: system-ui, sans-serif; background: #14050B; color: #F1E5DC; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; text-align: center; }
      .card { max-width: 420px; border: 1px solid rgba(183,110,121,.35); border-radius: 16px; background: #19060E; padding: 28px; }
      p { color: #D9CAD0; font-size: 14px; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <h2>${statusHeading}</h2>
      <p>${statusSub}</p>
    </div>
    <script>
      (function () {
        var msg = ${safeJson};
        if (window.opener) {
          try {
            window.opener.postMessage(msg, window.location.origin);
          } catch (e) {}
          window.close();
        } else {
          window.location.href = '/#/admin';
        }
      })();
    </script>
  </body>
</html>`;
}
