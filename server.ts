import 'dotenv/config';
import crypto from 'crypto';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {createServer as createViteServer} from 'vite';
import {
  deleteFileFromDrive,
  deleteSheetRecord,
  downloadFileFromDrive,
  findCachedPublicMedia,
  GoogleApiError,
  initializeWorkspace,
  isValidGoogleId,
  isValidSheetTab,
  isValidSubfolder,
  migrateRecordsToSheets,
  readAllSheets,
  readGoogleConfig,
  readPublishedCache,
  rebuildPublishedCache,
  reorderSheetRecords,
  replaceFileInDrive,
  saveGoogleConfig,
  SHEET_HEADERS,
  toggleMediaPublished,
  uploadFileToDrive,
  upsertSheetRecord,
  validateBinaryUpload,
} from './server/googleWorkspace';
import {
  createServerGoogleAuthUrl,
  getServerGoogleOAuthStatus,
  getValidServerAccessToken,
  GOOGLE_OAUTH_CALLBACK_PATH,
  GOOGLE_OAUTH_STATE_COOKIE,
  handleServerGoogleOAuthCallback,
  hasStoredServerRefreshToken,
  renderGoogleOAuthCallbackHtml,
  revokeAndClearServerOAuth,
} from './server/googleOAuth';

interface StoredCertificateRecord {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  fileName: string;
  storedFileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

interface StoredAdminCredential {
  userId: string;
  recoveryEmail?: string;
  salt: string;
  hash: string;
  createdAt: string;
  updatedAt?: string;
}

interface SessionEntry {
  userId: string;
  createdAt: number;
  expiresAt: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

function parseCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const inline = process.argv.find((arg) => arg.startsWith(`${flag}=`));
  return inline ? inline.slice(flag.length + 1) : undefined;
}

const cliPort = Number(parseCliArg('--port'));
const PORT =
  Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT) || 3000;
const HOST = parseCliArg('--host') || '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Local persistence directory for PDF binaries, metadata JSON, and optional first-run admin hash.
const DATA_DIR = path.resolve(process.cwd(), 'data');
const CERT_DIR = path.resolve(DATA_DIR, 'certificates');
const FILES_DIR = path.resolve(CERT_DIR, 'files');
const METADATA_FILE = path.resolve(CERT_DIR, 'metadata.json');
const ADMIN_CRED_FILE = path.resolve(DATA_DIR, 'admin.json');

const SESSION_COOKIE_NAME = 'portfolio_admin_session';
const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const SESSION_TTL_SECONDS = Math.floor(SESSION_TTL_MS / 1000);
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_IP_ATTEMPTS = 12;
const MAX_ACCOUNT_ATTEMPTS = 5;

const sessions = new Map<string, SessionEntry>();
const ipAttempts = new Map<string, RateLimitEntry>();
const accountAttempts = new Map<string, RateLimitEntry>();

function ensureStorageDirs(): void {
  fs.mkdirSync(FILES_DIR, {recursive: true});
}

function writeJsonAtomic(targetPath: string, payload: unknown): void {
  const dir = path.dirname(targetPath);
  fs.mkdirSync(dir, {recursive: true});
  const tmpPath = path.resolve(dir, `.${path.basename(targetPath)}.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), {encoding: 'utf8', mode: 0o600});
  fs.renameSync(tmpPath, targetPath);
}

function readCertificates(): StoredCertificateRecord[] {
  try {
    if (!fs.existsSync(METADATA_FILE)) return [];
    const raw = fs.readFileSync(METADATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredCertificateRecord[]) : [];
  } catch {
    return [];
  }
}

function writeCertificates(records: StoredCertificateRecord[]): void {
  writeJsonAtomic(METADATA_FILE, records);
}

function normalizeUserId(raw: string): string {
  return raw.trim().toLowerCase();
}

function isValidUserId(userId: string): boolean {
  return /^[a-z0-9._@+\-]{3,120}$/.test(userId);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

function readClaimedAdmin(): StoredAdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_CRED_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_CRED_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminCredential> & {email?: string};
    const userId = normalizeUserId(parsed.userId || parsed.email || '');
    if (!userId || !parsed.salt || !parsed.hash) return null;
    return {
      userId,
      recoveryEmail:
        typeof parsed.recoveryEmail === 'string' && parsed.recoveryEmail
          ? parsed.recoveryEmail.trim().toLowerCase()
          : isValidEmail(userId)
            ? userId
            : undefined,
      salt: parsed.salt,
      hash: parsed.hash,
      createdAt: parsed.createdAt || new Date().toISOString(),
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
}

function getEnvAdminConfig(): {
  userId: string;
  password: string;
  recoveryEmail: string | null;
} | null {
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!password) return null;
  const userId = normalizeUserId(process.env.ADMIN_USER_ID || process.env.ADMIN_EMAIL || '');
  const recoveryRaw = (process.env.ADMIN_RECOVERY_EMAIL || '').trim().toLowerCase();
  const recoveryEmail = isValidEmail(recoveryRaw)
    ? recoveryRaw
    : isValidEmail(userId)
      ? userId
      : null;
  return {userId, password, recoveryEmail};
}

function hashPassword(password: string, saltHex: string): Buffer {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64);
}

function verifyPasswordHash(password: string, saltHex: string, storedHashHex: string): boolean {
  const computed = hashPassword(password, saltHex);
  const stored = Buffer.from(storedHashHex, 'hex');
  if (computed.length !== stored.length) {
    crypto.timingSafeEqual(computed, computed);
    return false;
  }
  return crypto.timingSafeEqual(computed, stored);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function resolvePdfPath(storedFileName: string): string | null {
  if (!/^[a-f0-9-]+\.pdf$/i.test(storedFileName)) return null;
  const resolved = path.resolve(FILES_DIR, storedFileName);
  if (!resolved.startsWith(FILES_DIR + path.sep)) return null;
  return resolved;
}

function sanitizeDownloadName(fileName: string): string {
  const base = path.basename(fileName || 'certificate.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
  const withExt = base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
  return withExt.slice(0, 120) || 'certificate.pdf';
}

function toPublicCertificate(record: StoredCertificateRecord) {
  return {
    id: record.id,
    title: record.title,
    issuer: record.issuer,
    issueDate: record.issueDate,
    credentialId: record.credentialId,
    fileName: record.fileName,
    fileSizeBytes: record.fileSizeBytes,
    uploadedAt: record.uploadedAt,
    source: 'server' as const,
    pdfUrl: `/api/certificates/${encodeURIComponent(record.id)}/file`,
  };
}

function parseCookies(req: Request): Record<string, string> {
  const raw = req.headers.cookie;
  const cookies: Record<string, string> = {};
  if (!raw) return cookies;
  for (const part of raw.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

function setSessionCookie(res: Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function getRequestHost(req: Request): string {
  const forwardedHost = req.headers['x-forwarded-host'];
  const raw = Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost;
  return (raw?.split(',')[0] || req.headers.host || '').trim().toLowerCase();
}

function verifyRequestOrigin(req: Request, res: Response, next: NextFunction): void {
  const originHeader = req.headers.origin;
  if (typeof originHeader === 'string' && originHeader.trim()) {
    try {
      const originHost = new URL(originHeader).host.toLowerCase();
      const requestHost = getRequestHost(req);
      if (originHost && requestHost && originHost === requestHost) {
        next();
        return;
      }
      res.status(403).json({error: 'Cross-origin request rejected.'});
      return;
    } catch {
      res.status(403).json({error: 'Invalid request origin.'});
      return;
    }
  }

  // When Origin is omitted (e.g. non-browser clients), require a custom header to block CSRF.
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    next();
    return;
  }

  res.status(403).json({error: 'Missing origin verification header.'});
}

function extractSessionToken(req: Request): string | null {
  const cookies = parseCookies(req);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return cookieToken && cookieToken.trim() ? cookieToken.trim() : null;
}

function getValidSession(req: Request): {token: string; entry: SessionEntry} | null {
  const token = extractSessionToken(req);
  if (!token) return null;
  const entry = sessions.get(token);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return {token, entry};
}

function createSession(userId: string): {token: string; entry: SessionEntry} {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const entry: SessionEntry = {
    userId,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  sessions.set(token, entry);
  return {token, entry};
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const active = getValidSession(req);
  if (!active) {
    res.status(401).json({error: 'Administrator sign-in is required for this action.'});
    return;
  }
  next();
}

function getRateEntry(map: Map<string, RateLimitEntry>, key: string, max: number): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now > entry.resetAt) {
    return {allowed: true, retryAfterSeconds: 0};
  }
  if (entry.count >= max) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return {allowed: true, retryAfterSeconds: 0};
}

function recordFailedAttempt(map: Map<string, RateLimitEntry>, key: string): void {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now > entry.resetAt) {
    map.set(key, {count: 1, resetAt: now + RATE_WINDOW_MS});
    return;
  }
  entry.count += 1;
}

function buildAuthStatusPayload(req: Request) {
  const envAdmin = getEnvAdminConfig();
  const claimedAdmin = envAdmin ? null : readClaimedAdmin();
  const active = getValidSession(req);
  const recoveryEmail = envAdmin?.recoveryEmail || claimedAdmin?.recoveryEmail || null;

  return {
    configured: Boolean(envAdmin || claimedAdmin),
    source: envAdmin ? 'env' : claimedAdmin ? 'setup' : 'unconfigured',
    authenticated: Boolean(active),
    userId: active ? active.entry.userId : null,
    expiresAt: active ? active.entry.expiresAt : null,
    recoveryEmailConfigured: Boolean(recoveryEmail),
    serverMailConfigured: false,
  };
}

async function startServer(): Promise<void> {
  ensureStorageDirs();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({limit: '15mb'}));

  // Periodic cleanup of expired in-memory sessions and rate-limit windows
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [token, entry] of sessions.entries()) {
      if (now > entry.expiresAt) sessions.delete(token);
    }
    for (const [key, entry] of ipAttempts.entries()) {
      if (now > entry.resetAt) ipAttempts.delete(key);
    }
    for (const [key, entry] of accountAttempts.entries()) {
      if (now > entry.resetAt) accountAttempts.delete(key);
    }
  }, 15 * 60 * 1000);
  cleanupTimer.unref();

  // --- Auth Endpoints (User ID & Password Only, HttpOnly Session Cookies) ---
  app.get('/api/auth/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(buildAuthStatusPayload(req));
  });

  app.post('/api/auth/setup', verifyRequestOrigin, (req: Request, res: Response) => {
    const envAdmin = getEnvAdminConfig();
    const existingClaim = readClaimedAdmin();
    if (envAdmin || existingClaim) {
      res.status(409).json({
        error: 'Administrator credentials are already configured. Please sign in instead.',
      });
      return;
    }

    const userId = normalizeUserId(
      typeof req.body?.userId === 'string'
        ? req.body.userId
        : typeof req.body?.email === 'string'
          ? req.body.email
          : ''
    );
    const recoveryEmailRaw =
      typeof req.body?.recoveryEmail === 'string' ? req.body.recoveryEmail.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidUserId(userId)) {
      res.status(400).json({
        error: 'Enter a valid User ID (3–120 characters; letters, numbers, ., _, -, @, or +).',
      });
      return;
    }
    if (recoveryEmailRaw && !isValidEmail(recoveryEmailRaw)) {
      res.status(400).json({error: 'Enter a valid recovery email address or leave it blank.'});
      return;
    }
    if (password.length < 8) {
      res.status(400).json({error: 'Choose a strong password of at least 8 characters.'});
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt).toString('hex');
    const record: StoredAdminCredential = {
      userId,
      recoveryEmail: recoveryEmailRaw || (isValidEmail(userId) ? userId : undefined),
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };

    try {
      // Atomic exclusive create prevents race conditions claiming the admin account twice
      fs.mkdirSync(DATA_DIR, {recursive: true});
      fs.writeFileSync(ADMIN_CRED_FILE, JSON.stringify(record, null, 2), {
        encoding: 'utf8',
        flag: 'wx',
        mode: 0o600,
      });
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'EEXIST') {
        res.status(409).json({
          error: 'Administrator credentials are already configured. Please sign in.',
        });
        return;
      }
      res.status(500).json({error: 'Unable to save administrator credentials.'});
      return;
    }

    const {token, entry} = createSession(userId);
    setSessionCookie(res, token);
    res.setHeader('Cache-Control', 'no-store');
    res.status(201).json({
      authenticated: true,
      userId: entry.userId,
      expiresAt: entry.expiresAt,
      source: 'setup',
    });
  });

  app.post('/api/auth/login', verifyRequestOrigin, (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const userId = normalizeUserId(
      typeof req.body?.userId === 'string'
        ? req.body.userId
        : typeof req.body?.email === 'string'
          ? req.body.email
          : ''
    );
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const accountKey = `${clientIp}::${userId || 'empty'}`;

    const ipCheck = getRateEntry(ipAttempts, clientIp, MAX_IP_ATTEMPTS);
    const acctCheck = getRateEntry(accountAttempts, accountKey, MAX_ACCOUNT_ATTEMPTS);
    if (!ipCheck.allowed || !acctCheck.allowed) {
      const retryAfter = Math.max(ipCheck.retryAfterSeconds, acctCheck.retryAfterSeconds);
      res.setHeader('Retry-After', String(retryAfter));
      res.status(429).json({
        error: `Too many failed sign-in attempts. Please wait ${Math.ceil(retryAfter / 60)} minute(s) and try again.`,
      });
      return;
    }

    if (!userId || !password) {
      res.status(400).json({error: 'Both User ID and password are required.'});
      return;
    }

    const envAdmin = getEnvAdminConfig();
    if (envAdmin) {
      const userIdOk = envAdmin.userId ? safeEqualStrings(userId, envAdmin.userId) : true;
      const passwordOk = safeEqualStrings(password, envAdmin.password);
      if (!userIdOk || !passwordOk) {
        recordFailedAttempt(ipAttempts, clientIp);
        recordFailedAttempt(accountAttempts, accountKey);
        res.status(401).json({error: 'Invalid User ID or password.'});
        return;
      }
      ipAttempts.delete(clientIp);
      accountAttempts.delete(accountKey);
      const {token, entry} = createSession(envAdmin.userId || userId);
      setSessionCookie(res, token);
      res.setHeader('Cache-Control', 'no-store');
      res.json({
        authenticated: true,
        userId: entry.userId,
        expiresAt: entry.expiresAt,
        source: 'env',
      });
      return;
    }

    const claimedAdmin = readClaimedAdmin();
    if (!claimedAdmin) {
      res.status(503).json({
        error: 'Administrator account is not set up yet. Complete first-run setup or configure ADMIN_PASSWORD.',
      });
      return;
    }

    const userIdOk = safeEqualStrings(userId, claimedAdmin.userId);
    const passwordOk = verifyPasswordHash(password, claimedAdmin.salt, claimedAdmin.hash);

    if (!userIdOk || !passwordOk) {
      recordFailedAttempt(ipAttempts, clientIp);
      recordFailedAttempt(accountAttempts, accountKey);
      res.status(401).json({error: 'Invalid User ID or password.'});
      return;
    }

    ipAttempts.delete(clientIp);
    accountAttempts.delete(accountKey);
    const {token, entry} = createSession(claimedAdmin.userId);
    setSessionCookie(res, token);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      authenticated: true,
      userId: entry.userId,
      expiresAt: entry.expiresAt,
      source: 'setup',
    });
  });

  app.post('/api/auth/logout', verifyRequestOrigin, (req: Request, res: Response) => {
    const token = extractSessionToken(req);
    if (token) sessions.delete(token);
    clearSessionCookie(res);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ok: true});
  });

  app.post(
    '/api/auth/change-password',
    verifyRequestOrigin,
    requireAdmin,
    (req: Request, res: Response) => {
      const envAdmin = getEnvAdminConfig();
      if (envAdmin) {
        res.status(409).json({
          error:
            'Administrator password is managed by server environment variables (ADMIN_PASSWORD). Update it in your hosting Secrets panel and restart the server.',
        });
        return;
      }

      const claimedAdmin = readClaimedAdmin();
      if (!claimedAdmin) {
        res.status(404).json({error: 'No stored administrator credential was found.'});
        return;
      }

      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!currentPassword) {
        res.status(400).json({error: 'Enter your current password to verify this change.'});
        return;
      }
      if (newPassword.length < 8) {
        res.status(400).json({error: 'New password must be at least 8 characters long.'});
        return;
      }
      if (safeEqualStrings(currentPassword, newPassword)) {
        res.status(400).json({error: 'Choose a new password different from your current password.'});
        return;
      }

      const currentOk = verifyPasswordHash(currentPassword, claimedAdmin.salt, claimedAdmin.hash);
      if (!currentOk) {
        res.status(401).json({error: 'Current password is incorrect.'});
        return;
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const hash = hashPassword(newPassword, salt).toString('hex');
      const updated: StoredAdminCredential = {
        ...claimedAdmin,
        salt,
        hash,
        updatedAt: new Date().toISOString(),
      };

      try {
        writeJsonAtomic(ADMIN_CRED_FILE, updated);
      } catch {
        res.status(500).json({error: 'Unable to update administrator password.'});
        return;
      }

      // Invalidate all existing sessions and issue a fresh cookie for this session
      sessions.clear();
      const {token, entry} = createSession(updated.userId);
      setSessionCookie(res, token);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ok: true, userId: entry.userId, expiresAt: entry.expiresAt});
    }
  );

  app.post('/api/auth/forgot-password', verifyRequestOrigin, (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    const ipCheck = getRateEntry(ipAttempts, `reset::${clientIp}`, MAX_ACCOUNT_ATTEMPTS);
    if (!ipCheck.allowed) {
      res.setHeader('Retry-After', String(ipCheck.retryAfterSeconds));
      res.status(429).json({
        error: `Too many recovery requests. Please wait ${Math.ceil(ipCheck.retryAfterSeconds / 60)} minute(s) before retrying.`,
      });
      return;
    }
    recordFailedAttempt(ipAttempts, `reset::${clientIp}`);

    const identifier = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!identifier || !isValidEmail(identifier)) {
      res.status(400).json({error: 'Enter a valid verified recovery email address.'});
      return;
    }

    // Never pretend to send a recovery email, leak whether an email matches, or expose a backdoor.
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      recoveryConfigured: false,
      message:
        'Server-side email delivery (SMTP) is not configured on this host, so the server cannot dispatch a password-reset email directly.',
      setupInstructions: [
        'Enable Email/Password authentication in Firebase Console (Authentication → Sign-in method) to allow verified recovery emails to your administrator inbox.',
        'Or update ADMIN_PASSWORD securely in your hosting environment Secrets panel (server-side override) and restart the server.',
        'To reset a locally claimed password without email delivery, delete the server data/admin.json file with host shell access and complete first-run setup again.',
      ],
    });
  });

  // --- Certificate Endpoints ---
  app.get('/api/certificates', (_req: Request, res: Response) => {
    const records = readCertificates();
    res.json({certificates: records.map(toPublicCertificate)});
  });

  app.get('/api/certificates/:id/file', (req: Request, res: Response) => {
    const id = req.params.id;
    const record = readCertificates().find((item) => item.id === id);
    if (!record) {
      res.status(404).json({error: 'Certificate not found.'});
      return;
    }

    const filePath = resolvePdfPath(record.storedFileName);
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).json({error: 'PDF file is missing on the server.'});
      return;
    }

    const safeName = sanitizeDownloadName(record.fileName);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${safeName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(filePath);
  });

  app.post(
    '/api/certificates',
    verifyRequestOrigin,
    requireAdmin,
    (req: Request, res: Response) => {
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const issuer = typeof req.body?.issuer === 'string' ? req.body.issuer.trim() : '';
      const issueDate = typeof req.body?.issueDate === 'string' ? req.body.issueDate.trim() : '';
      const credentialId =
        typeof req.body?.credentialId === 'string' ? req.body.credentialId.trim() : '';
      const fileNameRaw = typeof req.body?.fileName === 'string' ? req.body.fileName.trim() : '';
      const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
      const fileBase64 = typeof req.body?.fileBase64 === 'string' ? req.body.fileBase64 : '';

      if (!title || title.length > 160) {
        res.status(400).json({error: 'Enter a certificate title (up to 160 characters).'});
        return;
      }
      if (!issuer || issuer.length > 160) {
        res.status(400).json({error: 'Enter an issuing organization (up to 160 characters).'});
        return;
      }
      if (issueDate && !/^\d{4}-\d{2}(-\d{2})?$/.test(issueDate)) {
        res.status(400).json({error: 'Issue date must use YYYY-MM format.'});
        return;
      }
      if (credentialId.length > 100) {
        res.status(400).json({error: 'Credential ID must be 100 characters or fewer.'});
        return;
      }

      const cleanFileName = sanitizeDownloadName(fileNameRaw);
      const isPdfMime = !mimeType || mimeType === 'application/pdf';
      if (!isPdfMime || !cleanFileName.toLowerCase().endsWith('.pdf')) {
        res.status(400).json({error: 'Only PDF files (.pdf) are accepted.'});
        return;
      }

      if (!fileBase64) {
        res.status(400).json({error: 'PDF file data is missing.'});
        return;
      }

      const stripped = fileBase64.replace(/^data:application\/pdf;base64,/, '').trim();
      const pdfBuffer = Buffer.from(stripped, 'base64');

      if (pdfBuffer.length === 0) {
        res.status(400).json({error: 'Uploaded PDF file is empty.'});
        return;
      }
      if (pdfBuffer.length > MAX_PDF_BYTES) {
        res.status(413).json({error: 'PDF file exceeds the 10 MB upload limit.'});
        return;
      }

      // Verify authentic PDF magic header bytes (%PDF-)
      if (pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
        res.status(400).json({error: 'The selected file is not a valid PDF document.'});
        return;
      }

      const id = `cert-${crypto.randomUUID()}`;
      const storedFileName = `${crypto.randomUUID()}.pdf`;
      const targetPath = resolvePdfPath(storedFileName);
      if (!targetPath) {
        res.status(500).json({error: 'Unable to prepare storage path.'});
        return;
      }

      try {
        ensureStorageDirs();
        fs.writeFileSync(targetPath, pdfBuffer, {mode: 0o600});

        const newRecord: StoredCertificateRecord = {
          id,
          title,
          issuer,
          issueDate: issueDate || new Date().toISOString().slice(0, 7),
          credentialId: credentialId || undefined,
          fileName: cleanFileName,
          storedFileName,
          fileSizeBytes: pdfBuffer.length,
          uploadedAt: new Date().toISOString(),
        };

        const existing = readCertificates();
        writeCertificates([newRecord, ...existing]);
        res.status(201).json({certificate: toPublicCertificate(newRecord)});
      } catch {
        try {
          if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
        } catch {
          // Ignore cleanup failure
        }
        res.status(500).json({error: 'Failed to store the certificate PDF on disk.'});
      }
    }
  );

  app.delete(
    '/api/certificates/:id',
    verifyRequestOrigin,
    requireAdmin,
    (req: Request, res: Response) => {
      const id = req.params.id;
      const records = readCertificates();
      const target = records.find((item) => item.id === id);
      if (!target) {
        res.status(404).json({error: 'Certificate not found.'});
        return;
      }

      const filePath = resolvePdfPath(target.storedFileName);
      try {
        if (filePath && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        const next = records.filter((item) => item.id !== id);
        writeCertificates(next);
        res.json({ok: true, id});
      } catch {
        res.status(500).json({error: 'Failed to delete the certificate PDF.'});
      }
    }
  );

  // --- Google Sheets + Google Drive Public Sync & Media Delivery ---
  app.get('/api/portfolio/public', (_req: Request, res: Response) => {
    const cfg = readGoogleConfig();
    const cache = readPublishedCache();
    if (!cfg.useGooglePublicSource || !cache) {
      res.setHeader('Cache-Control', 'no-store');
      res.json({enabled: false, updatedAt: cache?.updatedAt ?? null, snapshot: null});
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=30');
    res.json({
      enabled: true,
      updatedAt: cache.updatedAt,
      snapshot: cache.snapshot,
    });
  });

  app.get('/api/portfolio/media/:fileId', (req: Request, res: Response) => {
    const fileId = String(req.params.fileId || '');
    if (!isValidGoogleId(fileId)) {
      res.status(400).json({error: 'Invalid media ID.'});
      return;
    }
    const found = findCachedPublicMedia(fileId);
    if (!found) {
      res.status(404).json({error: 'Requested media file is not published or unavailable.'});
      return;
    }
    res.setHeader('Content-Type', found.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.sendFile(found.filePath);
  });

  // --- Protected Google Sheets + Google Drive Admin API ---
  const extractGoogleBearer = (req: Request): string | null => {
    const header = req.headers.authorization;
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
    const token = header.slice(7).trim();
    return token.length >= 16 ? token : null;
  };

  const handleGoogleError = (res: Response, err: unknown): void => {
    const oauthStatus = getServerGoogleOAuthStatus();
    if (err instanceof GoogleApiError) {
      res.status(err.status >= 400 && err.status < 600 ? err.status : 500).json({
        error: err.message,
        googleAuthExpired: err.status === 401,
        googleAuthRevoked: err.status === 401 && oauthStatus.revoked,
      });
      return;
    }
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Google Workspace operation failed.',
    });
  };

  /**
   * Resolves a Google access token from either:
   * 1. Explicit Authorization: Bearer header (AI Studio preview pop-up mode), OR
   * 2. Server-side AES-256-GCM encrypted refresh token (production OAuth mode),
   *    automatically refreshing on expiry and retrying once on upstream 401.
   */
  const runWithGoogleToken = async <T>(
    req: Request,
    res: Response,
    fn: (token: string) => Promise<T>
  ): Promise<{ok: true; value: T} | {ok: false}> => {
    const bearer = extractGoogleBearer(req);
    if (bearer) {
      try {
        return {ok: true, value: await fn(bearer)};
      } catch (err) {
        handleGoogleError(res, err);
        return {ok: false};
      }
    }

    if (!hasStoredServerRefreshToken()) {
      const oauth = getServerGoogleOAuthStatus();
      res.status(401).json({
        error: oauth.revoked
          ? 'Google authorization expired or was revoked. Reconnect your Google account.'
          : 'Google authorization is required. Connect your Google account first.',
        googleAuthExpired: true,
        googleAuthRevoked: oauth.revoked,
      });
      return {ok: false};
    }

    try {
      const token = await getValidServerAccessToken(false);
      try {
        return {ok: true, value: await fn(token)};
      } catch (err) {
        if (err instanceof GoogleApiError && err.status === 401) {
          const freshToken = await getValidServerAccessToken(true);
          return {ok: true, value: await fn(freshToken)};
        }
        throw err;
      }
    } catch (err) {
      handleGoogleError(res, err);
      return {ok: false};
    }
  };

  const setOAuthStateCookie = (res: Response, nonce: string): void => {
    res.setHeader(
      'Set-Cookie',
      `${GOOGLE_OAUTH_STATE_COOKIE}=${encodeURIComponent(nonce)}; Path=${GOOGLE_OAUTH_CALLBACK_PATH}; Max-Age=600; HttpOnly; Secure; SameSite=None`
    );
  };

  const clearOAuthStateCookie = (res: Response): void => {
    res.setHeader(
      'Set-Cookie',
      `${GOOGLE_OAUTH_STATE_COOKIE}=; Path=${GOOGLE_OAUTH_CALLBACK_PATH}; Max-Age=0; HttpOnly; Secure; SameSite=None`
    );
  };

  // --- Production Server-Side Google OAuth Authorization-Code Routes ---
  app.get('/api/google/oauth/url', requireAdmin, (_req: Request, res: Response) => {
    try {
      const {url, nonce, redirectUri} = createServerGoogleAuthUrl();
      setOAuthStateCookie(res, nonce);
      res.setHeader('Cache-Control', 'no-store');
      res.json({url, redirectUri});
    } catch (err) {
      handleGoogleError(res, err);
    }
  });

  app.get(
    [GOOGLE_OAUTH_CALLBACK_PATH, `${GOOGLE_OAUTH_CALLBACK_PATH}/`],
    async (req: Request, res: Response) => {
      const code = typeof req.query.code === 'string' ? req.query.code : undefined;
      const state = typeof req.query.state === 'string' ? req.query.state : undefined;
      const error = typeof req.query.error === 'string' ? req.query.error : undefined;
      const cookies = parseCookies(req);
      const nonceCookie = cookies[GOOGLE_OAUTH_STATE_COOKIE];

      clearOAuthStateCookie(res);
      res.setHeader('Cache-Control', 'no-store');

      try {
        await handleServerGoogleOAuthCallback({code, state, error, nonceCookie});
        res.status(200).type('html').send(renderGoogleOAuthCallbackHtml(true));
      } catch (err) {
        const status = err instanceof GoogleApiError && err.status >= 400 && err.status < 500
          ? err.status
          : 500;
        const message = err instanceof Error ? err.message : 'Google authorization failed.';
        res.status(status).type('html').send(renderGoogleOAuthCallbackHtml(false, message));
      }
    }
  );

  app.post(
    '/api/google/oauth/test-refresh',
    verifyRequestOrigin,
    requireAdmin,
    async (_req: Request, res: Response) => {
      if (!hasStoredServerRefreshToken()) {
        res.status(400).json({
          error: 'No server-side encrypted refresh token is active in this environment.',
          mode: getServerGoogleOAuthStatus().mode,
        });
        return;
      }
      try {
        await getValidServerAccessToken(true);
        const oauth = getServerGoogleOAuthStatus();
        res.setHeader('Cache-Control', 'no-store');
        res.json({
          ok: true,
          connectedEmail: oauth.connectedEmail,
          lastRefreshedAt: oauth.lastRefreshedAt,
          tokenExpiresAt: oauth.tokenExpiresAt,
          grantedScopes: oauth.grantedScopes,
        });
      } catch (err) {
        handleGoogleError(res, err);
      }
    }
  );

  app.get('/api/google/status', requireAdmin, (_req: Request, res: Response) => {
    const config = readGoogleConfig();
    const cache = readPublishedCache();
    const oauth = getServerGoogleOAuthStatus();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      config,
      oauth,
      sheetHeaders: SHEET_HEADERS,
      cacheAvailable: Boolean(cache),
      cacheUpdatedAt: cache?.updatedAt ?? null,
      publishedMediaCount: cache?.publishedMediaIds.length ?? 0,
    });
  });

  app.post(
    '/api/google/initialize',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const outcome = await runWithGoogleToken(req, res, async (token) => {
        const config = await initializeWorkspace(token);
        await rebuildPublishedCache(token, config.spreadsheetId || undefined);
        return readGoogleConfig();
      });
      if (outcome.ok) {
        res.json({config: outcome.value, oauth: getServerGoogleOAuthStatus()});
      }
    }
  );

  app.get('/api/google/sheets', requireAdmin, async (req: Request, res: Response) => {
    const outcome = await runWithGoogleToken(req, res, async (token) => readAllSheets(token));
    if (outcome.ok) {
      const cache = readPublishedCache();
      res.setHeader('Cache-Control', 'no-store');
      res.json({sheets: outcome.value, cacheUpdatedAt: cache?.updatedAt ?? null});
    }
  });

  app.post(
    '/api/google/sync',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        rebuildPublishedCache(token)
      );
      if (outcome.ok) {
        res.json({
          updatedAt: outcome.value.updatedAt,
          publishedMediaCount: outcome.value.publishedMediaIds.length,
        });
      }
    }
  );

  app.post(
    '/api/google/public-source',
    verifyRequestOrigin,
    requireAdmin,
    (req: Request, res: Response) => {
      const enabled = Boolean(req.body?.enabled);
      if (enabled && !readPublishedCache()) {
        res.status(400).json({
          error: 'Sync Google Sheets at least once before switching the public website source.',
        });
        return;
      }
      const config = saveGoogleConfig({
        ...readGoogleConfig(),
        useGooglePublicSource: enabled,
      });
      res.json({config});
    }
  );

  app.post(
    '/api/google/disconnect',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const clearPublicSource = Boolean(req.body?.clearPublicSource);
      const {revokedUpstream} = await revokeAndClearServerOAuth();
      const current = readGoogleConfig();
      const config = saveGoogleConfig({
        ...current,
        connectedEmail: null,
        useGooglePublicSource: clearPublicSource ? false : current.useGooglePublicSource,
      });
      res.json({config, revokedUpstream, oauth: getServerGoogleOAuthStatus()});
    }
  );

  app.post(
    '/api/google/diagnostics',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      interface CheckResult {
        id: string;
        label: string;
        status: 'pass' | 'fail' | 'skipped';
        detail: string;
      }
      const buildSamplePdf = (tag: string): Buffer =>
        Buffer.from(
          `%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n% Nexora Portfolio Diagnostic ${tag}\n%%EOF\n`,
          'utf8'
        );

      const outcome = await runWithGoogleToken(req, res, async (token) => {
        const checks: CheckResult[] = [];
        const testRowId = `__healthcheck_${crypto.randomBytes(4).toString('hex')}`;
        let uploadedDriveFileId: string | null = null;
        let uploadedMediaRecordId: string | undefined;

        try {
          // 1. Workspace folder structure check
          const cfg = readGoogleConfig();
          if (cfg.rootFolderId && cfg.spreadsheetId && Object.keys(cfg.subfolders).length === 6) {
            checks.push({
              id: 'folders',
              label: 'Drive Folder & Spreadsheet Structure',
              status: 'pass',
              detail: 'Verified root folder, all 6 subfolders, and Portfolio-Database spreadsheet ID.',
            });
          } else {
            throw new GoogleApiError(400, 'Initialize the workspace folders and spreadsheet first.');
          }

          // 2. Google Sheets create, read, update, delete
          const created = await upsertSheetRecord(token, 'Skills', {
            id: testRowId,
            name: 'Diagnostic Probe v1',
            category: 'Other',
            level: 'Working',
            order: '999',
            published: 'false',
            visibility: 'hidden',
          });
          const afterCreate = await readAllSheets(token);
          const foundCreated = afterCreate.Skills.find((r) => r.id === testRowId);
          if (!foundCreated || foundCreated.name !== 'Diagnostic Probe v1') {
            throw new Error('Created test row could not be read back from Google Sheets.');
          }
          await upsertSheetRecord(
            token,
            'Skills',
            {
              ...foundCreated,
              name: 'Diagnostic Probe v2',
            },
            created.record.updatedAt
          );
          const afterUpdate = await readAllSheets(token);
          const foundUpdated = afterUpdate.Skills.find((r) => r.id === testRowId);
          if (!foundUpdated || foundUpdated.name !== 'Diagnostic Probe v2') {
            throw new Error('Updated test row did not persist in Google Sheets.');
          }
          const deletedRow = await deleteSheetRecord(token, 'Skills', testRowId);
          if (!deletedRow) {
            throw new Error('Temporary test row could not be deleted from Google Sheets.');
          }
          checks.push({
            id: 'sheets-crud',
            label: 'Google Sheets Read / Write / Update / Delete',
            status: 'pass',
            detail: `Created, verified, updated, and cleaned up row ${testRowId} in Skills tab.`,
          });

          // 3. Google Drive PDF upload, download, byte-match, replace, delete
          const pdfV1 = buildSamplePdf('v1');
          const uploadRes = await uploadFileToDrive(token, {
            folderName: 'Other-Media',
            fileName: `healthcheck-${testRowId}.pdf`,
            mimeType: 'application/pdf',
            buffer: pdfV1,
            linkedTab: 'Other',
            linkedRecordId: testRowId,
            notes: 'Automated diagnostic test (private, auto-deleted)',
            published: false,
          });
          uploadedDriveFileId = uploadRes.driveFileId;
          uploadedMediaRecordId = uploadRes.mediaRecord.id;

          const dlV1 = await downloadFileFromDrive(token, uploadedDriveFileId);
          if (!dlV1.buffer.equals(pdfV1)) {
            throw new Error('Downloaded PDF bytes did not match uploaded PDF bytes.');
          }
          checks.push({
            id: 'drive-pdf-upload-download',
            label: 'Google Drive PDF Upload & Download',
            status: 'pass',
            detail: `Uploaded & downloaded private PDF (${pdfV1.length} bytes) inside Other-Media with folder confinement verified.`,
          });

          const pdfV2 = buildSamplePdf('v2-replaced');
          await replaceFileInDrive(token, uploadedDriveFileId, {
            fileName: `healthcheck-${testRowId}-v2.pdf`,
            mimeType: 'application/pdf',
            buffer: pdfV2,
          });
          const dlV2 = await downloadFileFromDrive(token, uploadedDriveFileId);
          if (!dlV2.buffer.equals(pdfV2)) {
            throw new Error('Replaced PDF bytes did not match expected content.');
          }
          await deleteFileFromDrive(token, uploadedDriveFileId, uploadedMediaRecordId);
          uploadedDriveFileId = null;
          uploadedMediaRecordId = undefined;
          checks.push({
            id: 'drive-pdf-replace-delete',
            label: 'Google Drive PDF Replace & Delete',
            status: 'pass',
            detail: 'In-place PDF replacement verified and temporary file + registry row deleted cleanly.',
          });

          // 4. Server-side automatic token refresh (only when persistent server OAuth is active)
          if (hasStoredServerRefreshToken()) {
            await getValidServerAccessToken(true);
            checks.push({
              id: 'token-refresh',
              label: 'Automatic Server-Side Token Refresh',
              status: 'pass',
              detail: 'Refreshed Google access token securely using the encrypted server-side refresh token.',
            });
          } else {
            checks.push({
              id: 'token-refresh',
              label: 'Automatic Server-Side Token Refresh',
              status: 'skipped',
              detail: 'Skipped in preview pop-up mode (no server-side encrypted refresh token configured).',
            });
          }
        } catch (err) {
          checks.push({
            id: 'runtime-error',
            label: 'Diagnostic Step Failed',
            status: 'fail',
            detail: err instanceof Error ? err.message : 'Unexpected diagnostic failure.',
          });
        } finally {
          // Best-effort cleanup of any leftover test row or Drive file
          try {
            await deleteSheetRecord(token, 'Skills', testRowId);
          } catch {
            // Ignore cleanup failure
          }
          if (uploadedDriveFileId) {
            try {
              await deleteFileFromDrive(token, uploadedDriveFileId, uploadedMediaRecordId);
            } catch {
              // Ignore cleanup failure
            }
          }
        }

        const passed = checks.every((c) => c.status !== 'fail');
        return {
          passed,
          executedAt: new Date().toISOString(),
          mode: getServerGoogleOAuthStatus().mode,
          checks,
        };
      });

      if (outcome.ok) {
        res.setHeader('Cache-Control', 'no-store');
        res.json(outcome.value);
      }
    }
  );

  app.post(
    '/api/google/migrate',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const mappedTabs = req.body?.mappedTabs;
      if (!mappedTabs || typeof mappedTabs !== 'object') {
        res.status(400).json({error: 'Migration payload is missing mappedTabs.'});
        return;
      }
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        migrateRecordsToSheets(
          token,
          mappedTabs as Record<string, Record<string, string>[]>,
          Boolean(req.body?.overwriteExisting)
        )
      );
      if (outcome.ok) {
        res.json(outcome.value);
      }
    }
  );

  app.post(
    '/api/google/sheets/:tab',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const tab = String(req.params.tab || '');
      if (!isValidSheetTab(tab)) {
        res.status(400).json({error: `Unknown sheet tab "${tab}".`});
        return;
      }
      const record = req.body?.record;
      if (!record || typeof record !== 'object') {
        res.status(400).json({error: 'Record data is required.'});
        return;
      }
      const expectedUpdatedAt =
        typeof req.body?.expectedUpdatedAt === 'string' ? req.body.expectedUpdatedAt : undefined;
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        upsertSheetRecord(token, tab, record as Record<string, string>, expectedUpdatedAt)
      );
      if (outcome.ok) {
        res.json(outcome.value);
      }
    }
  );

  app.delete(
    '/api/google/sheets/:tab/:id',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const tab = String(req.params.tab || '');
      const id = String(req.params.id || '');
      if (!isValidSheetTab(tab) || !id) {
        res.status(400).json({error: 'Valid sheet tab and record ID are required.'});
        return;
      }
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        deleteSheetRecord(token, tab, id)
      );
      if (outcome.ok) {
        if (!outcome.value) {
          res.status(404).json({error: 'Record not found in Google Sheets.'});
          return;
        }
        res.json({ok: true, id});
      }
    }
  );

  app.post(
    '/api/google/sheets/:tab/reorder',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const tab = String(req.params.tab || '');
      if (!isValidSheetTab(tab)) {
        res.status(400).json({error: `Unknown sheet tab "${tab}".`});
        return;
      }
      const orderedIds = Array.isArray(req.body?.orderedIds)
        ? req.body.orderedIds.filter((x: unknown): x is string => typeof x === 'string' && x.length > 0)
        : [];
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        reorderSheetRecords(token, tab, orderedIds)
      );
      if (outcome.ok) {
        res.json({ok: true, updatedCount: outcome.value});
      }
    }
  );

  app.post(
    '/api/google/drive/upload',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const folderName = String(req.body?.folderName || '');
      if (!isValidSubfolder(folderName)) {
        res.status(400).json({error: 'Invalid destination Drive folder.'});
        return;
      }
      let validated: ReturnType<typeof validateBinaryUpload>;
      try {
        validated = validateBinaryUpload(
          String(req.body?.fileBase64 || ''),
          String(req.body?.mimeType || ''),
          String(req.body?.fileName || '')
        );
      } catch (err) {
        handleGoogleError(res, err);
        return;
      }
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        uploadFileToDrive(token, {
          folderName,
          fileName: validated.fileName,
          mimeType: validated.mimeType,
          buffer: validated.buffer,
          linkedTab: typeof req.body?.linkedTab === 'string' ? req.body.linkedTab : '',
          linkedRecordId:
            typeof req.body?.linkedRecordId === 'string' ? req.body.linkedRecordId : '',
          notes: typeof req.body?.notes === 'string' ? req.body.notes.slice(0, 400) : '',
          published: Boolean(req.body?.published),
        })
      );
      if (outcome.ok) {
        res.status(201).json(outcome.value);
      }
    }
  );

  app.get('/api/google/drive/file/:fileId', requireAdmin, async (req: Request, res: Response) => {
    const fileId = String(req.params.fileId || '');
    const outcome = await runWithGoogleToken(req, res, async (token) =>
      downloadFileFromDrive(token, fileId)
    );
    if (outcome.ok) {
      const file = outcome.value;
      const disp = req.query.download === '1' ? 'attachment' : 'inline';
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Content-Disposition', `${disp}; filename="${file.fileName}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'no-store');
      res.send(file.buffer);
    }
  });

  app.patch(
    '/api/google/drive/file/:fileId',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const fileId = String(req.params.fileId || '');
      let validated: ReturnType<typeof validateBinaryUpload>;
      try {
        validated = validateBinaryUpload(
          String(req.body?.fileBase64 || ''),
          String(req.body?.mimeType || ''),
          String(req.body?.fileName || '')
        );
      } catch (err) {
        handleGoogleError(res, err);
        return;
      }
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        replaceFileInDrive(token, fileId, {
          fileName: validated.fileName,
          mimeType: validated.mimeType,
          buffer: validated.buffer,
        })
      );
      if (outcome.ok) {
        res.json({mediaRecord: outcome.value});
      }
    }
  );

  app.delete(
    '/api/google/drive/file/:fileId',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const fileId = String(req.params.fileId || '');
      const mediaRecordId =
        typeof req.query.mediaRecordId === 'string' ? req.query.mediaRecordId : undefined;
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        deleteFileFromDrive(token, fileId, mediaRecordId)
      );
      if (outcome.ok) {
        res.json({ok: true, fileId});
      }
    }
  );

  app.post(
    '/api/google/drive/file/:fileId/publish',
    verifyRequestOrigin,
    requireAdmin,
    async (req: Request, res: Response) => {
      const fileId = String(req.params.fileId || '');
      const outcome = await runWithGoogleToken(req, res, async (token) =>
        toggleMediaPublished(token, fileId, Boolean(req.body?.published))
      );
      if (outcome.ok) {
        res.json({mediaRecord: outcome.value});
      }
    }
  );

  // Return clean JSON 404 for unknown API routes
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({error: 'API route not found.'});
  });

  let viteInstance: Awaited<ReturnType<typeof createViteServer>> | null = null;
  // Serve Vite middlewares in development or static dist/ in production
  if (!IS_PRODUCTION) {
    viteInstance = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(viteInstance.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Personal Portfolio server listening on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    clearInterval(cleanupTimer);
    server.close(() => {
      if (viteInstance) {
        void viteInstance.close().finally(() => process.exit(0));
      } else {
        process.exit(0);
      }
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
