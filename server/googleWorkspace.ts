import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export const DRIVE_ROOT_FOLDER_NAME = 'Nexora-Portfolio-Database';
export const SPREADSHEET_NAME = 'Portfolio-Database';

export const DRIVE_SUBFOLDERS = [
  'Portfolio-Resume',
  'Certificates',
  'Research-Papers',
  'Project-Images',
  'Project-Documents',
  'Other-Media',
] as const;

export type DriveSubfolderName = (typeof DRIVE_SUBFOLDERS)[number];

export const SHEET_TABS = [
  'Profile',
  'About',
  'What-I-Do',
  'Skills',
  'Projects',
  'Experience',
  'Education',
  'Certificates',
  'Research-Publications',
  'Achievements',
  'Recommendations',
  'Resume',
  'Contact',
  'Social-Links',
  'Website-Settings',
  'Media-Registry',
] as const;

export type SheetTabName = (typeof SHEET_TABS)[number];

export const SHEET_HEADERS: Record<SheetTabName, readonly string[]> = {
  Profile: [
    'id',
    'fullName',
    'brandLabel',
    'role',
    'location',
    'tagline',
    'intro',
    'portraitDriveFileId',
    'portraitUrl',
    'logoDriveFileId',
    'resumeDriveFileId',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  About: [
    'id',
    'paragraphIndex',
    'content',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  'What-I-Do': [
    'id',
    'title',
    'description',
    'capabilitiesJson',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Skills: [
    'id',
    'name',
    'category',
    'level',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Projects: [
    'id',
    'title',
    'category',
    'year',
    'role',
    'duration',
    'status',
    'summary',
    'challenge',
    'objectivesJson',
    'featuresJson',
    'architecture',
    'solution',
    'outcomesJson',
    'primaryStackJson',
    'techGroupsJson',
    'coverDriveFileId',
    'coverImageUrl',
    'coverImageAlt',
    'screenshotsJson',
    'liveUrl',
    'sourceUrl',
    'featured',
    'verificationNote',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Experience: [
    'id',
    'organization',
    'role',
    'employmentType',
    'period',
    'startDate',
    'endDate',
    'location',
    'mode',
    'status',
    'logoDriveFileId',
    'summary',
    'responsibilitiesJson',
    'technologiesJson',
    'skillsDevelopedJson',
    'achievementsJson',
    'documentDriveFileId',
    'documentFileName',
    'documentType',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Education: [
    'id',
    'degree',
    'institution',
    'department',
    'period',
    'location',
    'summary',
    'courseworkJson',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Certificates: [
    'id',
    'title',
    'issuer',
    'issueDate',
    'credentialId',
    'fileName',
    'fileSizeBytes',
    'driveFileId',
    'thumbnailDriveFileId',
    'pendingPdf',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  'Research-Publications': [
    'id',
    'title',
    'abstract',
    'authorsJson',
    'publicationInfo',
    'category',
    'keywordsJson',
    'publicationDate',
    'methodology',
    'tableOfContentsJson',
    'chaptersJson',
    'referencesJson',
    'driveFileId',
    'fileName',
    'fileSizeBytes',
    'coverDriveFileId',
    'doiOrUrl',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Achievements: [
    'id',
    'title',
    'category',
    'organization',
    'date',
    'description',
    'proofUrl',
    'mediaDriveFileId',
    'mediaType',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Recommendations: [
    'id',
    'authorName',
    'authorRole',
    'organization',
    'relationship',
    'quote',
    'date',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Resume: [
    'id',
    'label',
    'notes',
    'fileName',
    'fileSizeBytes',
    'driveFileId',
    'isActive',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  Contact: [
    'id',
    'publicEmail',
    'location',
    'availabilityNote',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  'Social-Links': [
    'id',
    'label',
    'url',
    'handle',
    'order',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  'Website-Settings': [
    'id',
    'siteTitle',
    'metaDescription',
    'copyrightLabel',
    'showHero',
    'showAbout',
    'showWhatIDo',
    'showSkills',
    'showProjects',
    'showExperience',
    'showEducation',
    'showCertificates',
    'showAchievements',
    'showPublications',
    'showRecommendations',
    'showResume',
    'showContact',
    'freelanceEnabled',
    'freelanceTitle',
    'freelanceDescription',
    'freelanceButtonLabel',
    'freelanceUrl',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
  'Media-Registry': [
    'id',
    'driveFileId',
    'fileName',
    'mimeType',
    'fileSizeBytes',
    'folderName',
    'linkedTab',
    'linkedRecordId',
    'notes',
    'published',
    'visibility',
    'createdAt',
    'updatedAt',
  ],
};

export interface GoogleWorkspaceConfig {
  spreadsheetId: string | null;
  spreadsheetUrl: string | null;
  rootFolderId: string | null;
  subfolders: Partial<Record<DriveSubfolderName, string>>;
  connectedEmail: string | null;
  lastSyncedAt: string | null;
  useGooglePublicSource: boolean;
}

export type SheetRowRecord = Record<string, string>;

export interface GoogleSyncCache {
  updatedAt: string;
  spreadsheetId: string;
  snapshot: {
    profile: Record<string, unknown> | null;
    settings: Record<string, unknown> | null;
    whatIDo: Record<string, unknown>[];
    socialLinks: Record<string, unknown>[];
    education: Record<string, unknown>[];
    skills: Record<string, unknown>[];
    projects: Record<string, unknown>[];
    experience: Record<string, unknown>[];
    certificates: Record<string, unknown>[];
    achievements: Record<string, unknown>[];
    researchPapers: Record<string, unknown>[];
    resumes: Record<string, unknown>[];
    recommendations: Record<string, unknown>[];
  };
  publishedMediaIds: string[];
}

const GOOGLE_SYNC_DIR = path.resolve(process.cwd(), 'data', 'google-sync');
const CONFIG_FILE = path.resolve(GOOGLE_SYNC_DIR, 'config.json');
const PUBLISHED_CACHE_FILE = path.resolve(GOOGLE_SYNC_DIR, 'published-cache.json');
export const PUBLIC_MEDIA_DIR = path.resolve(GOOGLE_SYNC_DIR, 'public-media');

const MAX_PDF_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const SAFE_GOOGLE_ID_RE = /^[a-zA-Z0-9_-]{8,140}$/;

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const EXT_BY_MIME: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

let writeMutex: Promise<void> = Promise.resolve();

function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const next = writeMutex.then(task, task);
  writeMutex = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function ensureDirs(): void {
  fs.mkdirSync(PUBLIC_MEDIA_DIR, {recursive: true});
}

function writeJsonAtomic(targetPath: string, payload: unknown): void {
  ensureDirs();
  const dir = path.dirname(targetPath);
  const tmp = path.resolve(dir, `.${path.basename(targetPath)}.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(payload, null, 2), {encoding: 'utf8', mode: 0o600});
  fs.renameSync(tmp, targetPath);
}

export function isValidGoogleId(id: string): boolean {
  return SAFE_GOOGLE_ID_RE.test(id);
}

export function isValidSheetTab(name: string): name is SheetTabName {
  return (SHEET_TABS as readonly string[]).includes(name);
}

export function isValidSubfolder(name: string): name is DriveSubfolderName {
  return (DRIVE_SUBFOLDERS as readonly string[]).includes(name);
}

export function sanitizeFileName(raw: string, mimeType: string): string {
  const base = path.basename(raw || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
  const expectedExt = EXT_BY_MIME[mimeType] || '';
  if (!expectedExt) return base.slice(0, 120) || 'file';
  const stripped = base.replace(/\.(pdf|jpg|jpeg|png|webp)$/i, '') || 'file';
  return `${stripped.slice(0, 110)}${expectedExt}`;
}

export function readGoogleConfig(): GoogleWorkspaceConfig {
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      return {
        spreadsheetId: null,
        spreadsheetUrl: null,
        rootFolderId: null,
        subfolders: {},
        connectedEmail: null,
        lastSyncedAt: null,
        useGooglePublicSource: false,
      };
    }
    const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) as Partial<GoogleWorkspaceConfig>;
    return {
      spreadsheetId:
        typeof raw.spreadsheetId === 'string' && isValidGoogleId(raw.spreadsheetId)
          ? raw.spreadsheetId
          : null,
      spreadsheetUrl: typeof raw.spreadsheetUrl === 'string' ? raw.spreadsheetUrl : null,
      rootFolderId:
        typeof raw.rootFolderId === 'string' && isValidGoogleId(raw.rootFolderId)
          ? raw.rootFolderId
          : null,
      subfolders: raw.subfolders && typeof raw.subfolders === 'object' ? raw.subfolders : {},
      connectedEmail: typeof raw.connectedEmail === 'string' ? raw.connectedEmail : null,
      lastSyncedAt: typeof raw.lastSyncedAt === 'string' ? raw.lastSyncedAt : null,
      useGooglePublicSource: Boolean(raw.useGooglePublicSource),
    };
  } catch {
    return {
      spreadsheetId: null,
      spreadsheetUrl: null,
      rootFolderId: null,
      subfolders: {},
      connectedEmail: null,
      lastSyncedAt: null,
      useGooglePublicSource: false,
    };
  }
}

export function saveGoogleConfig(next: GoogleWorkspaceConfig): GoogleWorkspaceConfig {
  // Never persist tokens or secrets in config.json.
  const clean: GoogleWorkspaceConfig = {
    spreadsheetId: next.spreadsheetId && isValidGoogleId(next.spreadsheetId) ? next.spreadsheetId : null,
    spreadsheetUrl: next.spreadsheetId
      ? `https://docs.google.com/spreadsheets/d/${encodeURIComponent(next.spreadsheetId)}/edit`
      : null,
    rootFolderId: next.rootFolderId && isValidGoogleId(next.rootFolderId) ? next.rootFolderId : null,
    subfolders: Object.fromEntries(
      DRIVE_SUBFOLDERS.filter((name) => {
        const val = next.subfolders[name];
        return typeof val === 'string' && isValidGoogleId(val);
      }).map((name) => [name, next.subfolders[name]!])
    ),
    connectedEmail: next.connectedEmail || null,
    lastSyncedAt: next.lastSyncedAt || null,
    useGooglePublicSource: Boolean(next.useGooglePublicSource),
  };
  writeJsonAtomic(CONFIG_FILE, clean);
  return clean;
}

export function readPublishedCache(): GoogleSyncCache | null {
  try {
    if (!fs.existsSync(PUBLISHED_CACHE_FILE)) return null;
    return JSON.parse(fs.readFileSync(PUBLISHED_CACHE_FILE, 'utf8')) as GoogleSyncCache;
  } catch {
    return null;
  }
}

function resolvePublicMediaPath(driveFileId: string, ext: string): string | null {
  if (!isValidGoogleId(driveFileId)) return null;
  const safeExt = /^\.(pdf|jpg|png|webp)$/.test(ext) ? ext : '';
  if (!safeExt) return null;
  const resolved = path.resolve(PUBLIC_MEDIA_DIR, `${driveFileId}${safeExt}`);
  if (!resolved.startsWith(PUBLIC_MEDIA_DIR + path.sep)) return null;
  return resolved;
}

export function findCachedPublicMedia(driveFileId: string): {filePath: string; mimeType: string} | null {
  if (!isValidGoogleId(driveFileId)) return null;
  const cache = readPublishedCache();
  if (!cache || !cache.publishedMediaIds.includes(driveFileId)) return null;

  const entries: [string, string][] = [
    ['.pdf', 'application/pdf'],
    ['.jpg', 'image/jpeg'],
    ['.png', 'image/png'],
    ['.webp', 'image/webp'],
  ];
  for (const [ext, mime] of entries) {
    const candidate = resolvePublicMediaPath(driveFileId, ext);
    if (candidate && fs.existsSync(candidate)) {
      return {filePath: candidate, mimeType: mime};
    }
  }
  return null;
}

export function removeCachedPublicMedia(driveFileId: string): void {
  if (!isValidGoogleId(driveFileId)) return;
  for (const ext of ['.pdf', '.jpg', '.png', '.webp']) {
    const candidate = resolvePublicMediaPath(driveFileId, ext);
    if (candidate && fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}

export function writeCachedPublicMedia(driveFileId: string, mimeType: string, buffer: Buffer): void {
  const ext = EXT_BY_MIME[mimeType];
  if (!ext) return;
  ensureDirs();
  removeCachedPublicMedia(driveFileId);
  const target = resolvePublicMediaPath(driveFileId, ext);
  if (!target) return;
  fs.writeFileSync(target, buffer, {mode: 0o600});
}

export class GoogleApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function escapeDriveQueryValue(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function googleFetch(
  accessToken: string,
  url: string,
  init: RequestInit = {},
  attempt = 0
): Promise<Response> {
  if (!accessToken || accessToken.length < 16) {
    throw new GoogleApiError(401, 'Google account connection token is missing or invalid.');
  }

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if ((response.status === 429 || response.status >= 500) && attempt < 3) {
    const delayMs = 350 * Math.pow(2, attempt);
    await sleep(delayMs);
    return googleFetch(accessToken, url, init, attempt + 1);
  }

  if (!response.ok) {
    let reason = `Google API request failed (${response.status}).`;
    try {
      const payload = (await response.json()) as {error?: {message?: string}};
      if (payload?.error?.message) {
        reason = payload.error.message;
      }
    } catch {
      // Keep generic message
    }
    if (response.status === 401) {
      reason = 'Your Google authorization expired. Please reconnect your Google account.';
    } else if (response.status === 403 && reason.toLowerCase().includes('insufficient')) {
      reason = 'Missing required Google Drive or Sheets permission. Please reconnect Google.';
    }
    reason = reason
      .replace(/ya29\.[A-Za-z0-9._-]+/g, '[redacted-token]')
      .replace(/1\/\/[A-Za-z0-9._-]+/g, '[redacted-token]');
    throw new GoogleApiError(response.status, reason);
  }

  return response;
}

export async function verifyGoogleUserEmail(accessToken: string): Promise<string | null> {
  try {
    const res = await googleFetch(accessToken, 'https://www.googleapis.com/oauth2/v3/userinfo');
    const data = (await res.json()) as {email?: string; email_verified?: boolean};
    if (typeof data.email !== 'string') return null;
    if (data.email_verified === false) return null;
    return data.email.trim().toLowerCase();
  } catch {
    return null;
  }
}

async function assertFileInWorkspaceFolder(
  accessToken: string,
  driveFileId: string
): Promise<void> {
  const cfg = readGoogleConfig();
  const allowedParents = new Set<string>(
    [cfg.rootFolderId, ...Object.values(cfg.subfolders)].filter(
      (id): id is string => typeof id === 'string' && isValidGoogleId(id)
    )
  );
  if (allowedParents.size === 0) {
    throw new GoogleApiError(400, 'Initialize the Google Workspace folder structure first.');
  }
  const metaRes = await googleFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?fields=id,parents,trashed`
  );
  const meta = (await metaRes.json()) as {id?: string; parents?: string[]; trashed?: boolean};
  if (!meta.id || meta.trashed) {
    throw new GoogleApiError(404, 'Drive file not found in Nexora-Portfolio-Database.');
  }
  const inWorkspace = (meta.parents || []).some((parentId) => allowedParents.has(parentId));
  if (!inWorkspace) {
    throw new GoogleApiError(
      403,
      'Access denied: file is outside the dedicated Nexora-Portfolio-Database folder.'
    );
  }
}

async function driveFileExists(accessToken: string, fileId: string): Promise<boolean> {
  if (!isValidGoogleId(fileId)) return false;
  try {
    const res = await googleFetch(
      accessToken,
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,trashed`
    );
    const data = (await res.json()) as {id?: string; trashed?: boolean};
    return Boolean(data.id && !data.trashed);
  } catch (err) {
    if (err instanceof GoogleApiError && err.status === 404) return false;
    throw err;
  }
}

async function findFolderByName(
  accessToken: string,
  name: string,
  parentId?: string
): Promise<string | null> {
  const safeName = escapeDriveQueryValue(name);
  const parts = [
    `mimeType = 'application/vnd.google-apps.folder'`,
    `name = '${safeName}'`,
    `trashed = false`,
  ];
  if (parentId && isValidGoogleId(parentId)) {
    parts.push(`'${escapeDriveQueryValue(parentId)}' in parents`);
  }
  const q = encodeURIComponent(parts.join(' and '));
  const res = await googleFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=5&fields=files(id,name,createdTime)&orderBy=createdTime`
  );
  const data = (await res.json()) as {files?: {id: string}[]};
  return data.files?.[0]?.id ?? null;
}

async function createDriveFolder(
  accessToken: string,
  name: string,
  parentId?: string
): Promise<string> {
  const metadata: Record<string, unknown> = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };
  if (parentId && isValidGoogleId(parentId)) {
    metadata.parents = [parentId];
  }
  const res = await googleFetch(
    accessToken,
    'https://www.googleapis.com/drive/v3/files?fields=id',
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(metadata),
    }
  );
  const data = (await res.json()) as {id?: string};
  if (!data.id) {
    throw new GoogleApiError(500, `Failed to create Drive folder "${name}".`);
  }
  return data.id;
}

async function findSpreadsheetByName(
  accessToken: string,
  name: string,
  parentId: string
): Promise<string | null> {
  const q = encodeURIComponent(
    `mimeType = 'application/vnd.google-apps.spreadsheet' and name = '${escapeDriveQueryValue(name)}' and '${escapeDriveQueryValue(parentId)}' in parents and trashed = false`
  );
  const res = await googleFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=5&fields=files(id,name,createdTime)&orderBy=createdTime`
  );
  const data = (await res.json()) as {files?: {id: string}[]};
  return data.files?.[0]?.id ?? null;
}

async function ensureSpreadsheetTabs(accessToken: string, spreadsheetId: string): Promise<void> {
  const metaRes = await googleFetch(
    accessToken,
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=sheets.properties(sheetId,title)`
  );
  const meta = (await metaRes.json()) as {
    sheets?: {properties?: {sheetId?: number; title?: string}}[];
  };
  const existingTitles = new Set(
    (meta.sheets || []).map((s) => s.properties?.title || '').filter(Boolean)
  );
  const firstDefaultSheet = (meta.sheets || []).find(
    (s) => s.properties?.title === 'Sheet1' && !SHEET_TABS.includes('Sheet1' as SheetTabName)
  );

  const requests: Record<string, unknown>[] = [];
  let renamedDefault = false;

  for (const tab of SHEET_TABS) {
    if (existingTitles.has(tab)) continue;
    if (!renamedDefault && firstDefaultSheet?.properties?.sheetId !== undefined) {
      requests.push({
        updateSheetProperties: {
          properties: {
            sheetId: firstDefaultSheet.properties.sheetId,
            title: tab,
          },
          fields: 'title',
        },
      });
      renamedDefault = true;
    } else {
      requests.push({
        addSheet: {
          properties: {
            title: tab,
            gridProperties: {frozenRowCount: 1},
          },
        },
      });
    }
  }

  if (requests.length > 0) {
    await googleFetch(
      accessToken,
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({requests}),
      }
    );
  }

  // Ensure Row 1 headers exist on every tab without overwriting existing data rows.
  const ranges = SHEET_TABS.map((tab) => encodeURIComponent(`'${tab}'!1:1`)).join('&ranges=');
  const headerRes = await googleFetch(
    accessToken,
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchGet?ranges=${ranges}`
  );
  const headerData = (await headerRes.json()) as {
    valueRanges?: {range?: string; values?: string[][]}[];
  };

  const updates: {range: string; values: string[][]}[] = [];
  SHEET_TABS.forEach((tab, idx) => {
    const existingRow = headerData.valueRanges?.[idx]?.values?.[0] || [];
    if (existingRow.length === 0) {
      updates.push({
        range: `'${tab}'!A1`,
        values: [[...SHEET_HEADERS[tab]]],
      });
    }
  });

  if (updates.length > 0) {
    await googleFetch(
      accessToken,
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: updates,
        }),
      }
    );
  }
}

export async function initializeWorkspace(
  accessToken: string
): Promise<GoogleWorkspaceConfig> {
  return withWriteLock(async () => {
    const current = readGoogleConfig();
    const verifiedEmail = await verifyGoogleUserEmail(accessToken);
    if (!verifiedEmail) {
      throw new GoogleApiError(
        401,
        'Could not verify the connected Google account email. Reconnect with a verified Google account.'
      );
    }
    if (current.connectedEmail && current.connectedEmail.toLowerCase() !== verifiedEmail) {
      throw new GoogleApiError(
        403,
        `This workspace is already linked to ${current.connectedEmail}. Disconnect first before switching Google accounts.`
      );
    }
    const resolvedEmail = verifiedEmail;

    // 1. Root folder: reuse saved -> search by name -> create once.
    let rootFolderId = current.rootFolderId;
    if (!rootFolderId || !(await driveFileExists(accessToken, rootFolderId))) {
      rootFolderId = await findFolderByName(accessToken, DRIVE_ROOT_FOLDER_NAME);
      if (!rootFolderId) {
        rootFolderId = await createDriveFolder(accessToken, DRIVE_ROOT_FOLDER_NAME);
      }
    }

    // 2. All 6 subfolders: reuse saved -> search by name inside root -> create once.
    const subfolders: Partial<Record<DriveSubfolderName, string>> = {};
    for (const sub of DRIVE_SUBFOLDERS) {
      let subId = current.subfolders[sub] || null;
      if (!subId || !(await driveFileExists(accessToken, subId))) {
        subId = await findFolderByName(accessToken, sub, rootFolderId);
        if (!subId) {
          subId = await createDriveFolder(accessToken, sub, rootFolderId);
        }
      }
      subfolders[sub] = subId;
    }

    // 3. Portfolio-Database spreadsheet: reuse saved -> search by name inside root -> create once.
    let spreadsheetId = current.spreadsheetId;
    if (!spreadsheetId || !(await driveFileExists(accessToken, spreadsheetId))) {
      spreadsheetId = await findSpreadsheetByName(accessToken, SPREADSHEET_NAME, rootFolderId);
      if (!spreadsheetId) {
        const createRes = await googleFetch(
          accessToken,
          'https://sheets.googleapis.com/v4/spreadsheets?fields=spreadsheetId',
          {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              properties: {title: SPREADSHEET_NAME},
              sheets: SHEET_TABS.map((title) => ({
                properties: {title, gridProperties: {frozenRowCount: 1}},
              })),
            }),
          }
        );
        const created = (await createRes.json()) as {spreadsheetId?: string};
        if (!created.spreadsheetId) {
          throw new GoogleApiError(500, 'Failed to create Portfolio-Database spreadsheet.');
        }
        spreadsheetId = created.spreadsheetId;

        // Move spreadsheet into Nexora-Portfolio-Database folder.
        await googleFetch(
          accessToken,
          `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(spreadsheetId)}?addParents=${encodeURIComponent(rootFolderId)}&fields=id`,
          {method: 'PATCH'}
        );
      }
    }

    // 4. Ensure all 16 tabs & Row 1 headers exist without deleting any existing records.
    await ensureSpreadsheetTabs(accessToken, spreadsheetId);

    const saved = saveGoogleConfig({
      ...current,
      spreadsheetId,
      rootFolderId,
      subfolders,
      connectedEmail: resolvedEmail,
      lastSyncedAt: new Date().toISOString(),
    });

    return saved;
  });
}

function rowsToRecords(tab: SheetTabName, values: string[][] | undefined): SheetRowRecord[] {
  const headers = SHEET_HEADERS[tab];
  if (!values || values.length <= 1) return [];
  const rowHeaders = values[0]?.length ? values[0] : [...headers];
  const records: SheetRowRecord[] = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i] || [];
    if (row.every((cell) => !String(cell ?? '').trim())) continue;
    const obj: SheetRowRecord = {};
    for (const h of headers) {
      const colIdx = rowHeaders.indexOf(h);
      obj[h] = colIdx >= 0 ? String(row[colIdx] ?? '') : '';
    }
    if (!obj.id) continue;
    records.push(obj);
  }
  return records;
}

function recordToRow(tab: SheetTabName, record: SheetRowRecord): string[] {
  const headers = SHEET_HEADERS[tab];
  return headers.map((h) => String(record[h] ?? ''));
}

export async function readAllSheets(
  accessToken: string,
  spreadsheetId?: string
): Promise<Record<SheetTabName, SheetRowRecord[]>> {
  const id = spreadsheetId || readGoogleConfig().spreadsheetId;
  if (!id) {
    throw new GoogleApiError(400, 'Google Sheets workspace is not initialized yet. Click Initialize Workspace first.');
  }

  const ranges = SHEET_TABS.map((tab) => `ranges=${encodeURIComponent(`'${tab}'!A1:AZ500`)}`).join('&');
  const res = await googleFetch(
    accessToken,
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values:batchGet?${ranges}`
  );
  const data = (await res.json()) as {
    valueRanges?: {values?: string[][]}[];
  };

  const result = {} as Record<SheetTabName, SheetRowRecord[]>;
  SHEET_TABS.forEach((tab, idx) => {
    result[tab] = rowsToRecords(tab, data.valueRanges?.[idx]?.values);
  });
  return result;
}

async function readSheetWithRowNumbers(
  accessToken: string,
  spreadsheetId: string,
  tab: SheetTabName
): Promise<{headers: string[]; rows: {rowNumber: number; record: SheetRowRecord}[]}> {
  const res = await googleFetch(
    accessToken,
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(`'${tab}'!A1:AZ1000`)}`
  );
  const data = (await res.json()) as {values?: string[][]};
  const values = data.values || [];
  const defaultHeaders = [...SHEET_HEADERS[tab]];
  const headers = values[0]?.length ? values[0] : defaultHeaders;
  const rows: {rowNumber: number; record: SheetRowRecord}[] = [];

  for (let i = 1; i < values.length; i++) {
    const rawRow = values[i] || [];
    if (rawRow.every((cell) => !String(cell ?? '').trim())) continue;
    const obj: SheetRowRecord = {};
    for (const h of defaultHeaders) {
      const idx = headers.indexOf(h);
      obj[h] = idx >= 0 ? String(rawRow[idx] ?? '') : '';
    }
    if (!obj.id) continue;
    rows.push({rowNumber: i + 1, record: obj});
  }
  return {headers: defaultHeaders, rows};
}

function getColumnLetter(colCount: number): string {
  let num = colCount;
  let letter = '';
  while (num > 0) {
    const rem = (num - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    num = Math.floor((num - 1) / 26);
  }
  return letter || 'A';
}

export async function upsertSheetRecord(
  accessToken: string,
  tab: SheetTabName,
  incoming: Partial<SheetRowRecord>,
  expectedUpdatedAt?: string
): Promise<{record: SheetRowRecord; action: 'created' | 'updated'}> {
  return withWriteLock(async () => {
    const cfg = readGoogleConfig();
    if (!cfg.spreadsheetId) {
      throw new GoogleApiError(400, 'Google Sheets workspace is not initialized yet.');
    }
    const headers = SHEET_HEADERS[tab];
    const now = new Date().toISOString();
    const {rows} = await readSheetWithRowNumbers(accessToken, cfg.spreadsheetId, tab);

    const requestedId = String(incoming.id || '').trim();
    const safeId = requestedId || `${tab.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`;
    const existing = rows.find((r) => r.record.id === safeId);

    if (existing && expectedUpdatedAt && existing.record.updatedAt && existing.record.updatedAt !== expectedUpdatedAt) {
      throw new GoogleApiError(
        409,
        `Conflict detected: "${safeId}" was modified elsewhere (${existing.record.updatedAt}). Refresh and try again.`
      );
    }

    const merged: SheetRowRecord = {};
    for (const h of headers) {
      if (h === 'id') {
        merged[h] = safeId;
      } else if (h === 'createdAt') {
        merged[h] = existing?.record.createdAt || now;
      } else if (h === 'updatedAt') {
        merged[h] = now;
      } else if (h === 'published') {
        const raw = incoming[h] ?? existing?.record[h] ?? 'true';
        merged[h] = String(raw).toLowerCase() === 'false' ? 'false' : 'true';
      } else if (h === 'visibility') {
        const rawVis = String(incoming[h] ?? existing?.record[h] ?? '').trim().toLowerCase();
        if (['draft', 'published', 'hidden', 'archived'].includes(rawVis)) {
          merged[h] = rawVis;
          merged.published = rawVis === 'published' ? 'true' : 'false';
        } else {
          merged[h] = merged.published === 'false' ? 'hidden' : 'published';
        }
      } else {
        // Strip accidental secret-like fields strictly via explicit header allowlist above.
        merged[h] = String(incoming[h] ?? existing?.record[h] ?? '');
      }
    }

    const lastCol = getColumnLetter(headers.length);
    const values = [recordToRow(tab, merged)];

    if (existing) {
      const range = `'${tab}'!A${existing.rowNumber}:${lastCol}${existing.rowNumber}`;
      await googleFetch(
        accessToken,
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=RAW`,
        {
          method: 'PUT',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({values}),
        }
      );
    } else {
      const range = `'${tab}'!A1:${lastCol}1`;
      await googleFetch(
        accessToken,
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({values}),
        }
      );
    }

    await rebuildPublishedCache(accessToken, cfg.spreadsheetId);
    return {record: merged, action: existing ? 'updated' : 'created'};
  });
}

export async function deleteSheetRecord(
  accessToken: string,
  tab: SheetTabName,
  recordId: string
): Promise<boolean> {
  return withWriteLock(async () => {
    const cfg = readGoogleConfig();
    if (!cfg.spreadsheetId) {
      throw new GoogleApiError(400, 'Google Sheets workspace is not initialized yet.');
    }
    const {rows} = await readSheetWithRowNumbers(accessToken, cfg.spreadsheetId, tab);
    const target = rows.find((r) => r.record.id === recordId);
    if (!target) return false;

    const metaRes = await googleFetch(
      accessToken,
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}?fields=sheets.properties(sheetId,title)`
    );
    const meta = (await metaRes.json()) as {
      sheets?: {properties?: {sheetId?: number; title?: string}}[];
    };
    const sheetId = meta.sheets?.find((s) => s.properties?.title === tab)?.properties?.sheetId;
    if (sheetId === undefined) {
      throw new GoogleApiError(500, `Sheet tab "${tab}" metadata not found.`);
    }

    await googleFetch(
      accessToken,
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          requests: [
            {
              deleteDimension: {
                range: {
                  sheetId,
                  dimension: 'ROWS',
                  startIndex: target.rowNumber - 1,
                  endIndex: target.rowNumber,
                },
              },
            },
          ],
        }),
      }
    );

    await rebuildPublishedCache(accessToken, cfg.spreadsheetId);
    return true;
  });
}

export async function reorderSheetRecords(
  accessToken: string,
  tab: SheetTabName,
  orderedIds: string[]
): Promise<number> {
  return withWriteLock(async () => {
    const cfg = readGoogleConfig();
    if (!cfg.spreadsheetId) {
      throw new GoogleApiError(400, 'Google Sheets workspace is not initialized yet.');
    }
    const headers = SHEET_HEADERS[tab];
    const orderColIdx = headers.indexOf('order');
    const updatedColIdx = headers.indexOf('updatedAt');
    if (orderColIdx === -1) {
      throw new GoogleApiError(400, `Sheet "${tab}" does not support ordering.`);
    }

    const {rows} = await readSheetWithRowNumbers(accessToken, cfg.spreadsheetId, tab);
    const now = new Date().toISOString();
    const orderCol = getColumnLetter(orderColIdx + 1);
    const updatedCol = updatedColIdx >= 0 ? getColumnLetter(updatedColIdx + 1) : null;
    const data: {range: string; values: string[][]}[] = [];

    orderedIds.forEach((id, idx) => {
      const match = rows.find((r) => r.record.id === id);
      if (!match) return;
      data.push({
        range: `'${tab}'!${orderCol}${match.rowNumber}`,
        values: [[String(idx + 1)]],
      });
      if (updatedCol) {
        data.push({
          range: `'${tab}'!${updatedCol}${match.rowNumber}`,
          values: [[now]],
        });
      }
    });

    if (data.length > 0) {
      await googleFetch(
        accessToken,
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}/values:batchUpdate`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({valueInputOption: 'RAW', data}),
        }
      );
      await rebuildPublishedCache(accessToken, cfg.spreadsheetId);
    }

    return data.length;
  });
}

function parseBool(raw: string | undefined, fallback = true): boolean {
  if (raw === undefined || raw === '') return fallback;
  return String(raw).trim().toLowerCase() !== 'false' && String(raw).trim() !== '0';
}

function parseJsonArray<T>(raw: string | undefined): T[] {
  if (!raw || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function isPublicRow(row: SheetRowRecord): boolean {
  const vis = (row.visibility || '').trim().toLowerCase();
  if (vis === 'draft' || vis === 'hidden' || vis === 'archived') return false;
  return parseBool(row.published, true);
}

function byOrder(a: SheetRowRecord, b: SheetRowRecord): number {
  return (Number(a.order) || 0) - (Number(b.order) || 0);
}

function mediaUrlForDriveId(driveFileId: string | undefined, publishedMediaSet: Set<string>): string | undefined {
  if (!driveFileId || !isValidGoogleId(driveFileId)) return undefined;
  return publishedMediaSet.has(driveFileId) ? `/api/portfolio/media/${encodeURIComponent(driveFileId)}` : undefined;
}

export function buildPublishedSnapshotFromSheets(
  sheets: Record<SheetTabName, SheetRowRecord[]>
): GoogleSyncCache {
  const mediaRows = sheets['Media-Registry'] || [];
  const publishedMediaIds = mediaRows
    .filter((row) => isPublicRow(row) && isValidGoogleId(row.driveFileId))
    .map((row) => row.driveFileId);
  const mediaSet = new Set(publishedMediaIds);

  const profileRow = (sheets.Profile || []).find(isPublicRow) || null;
  const contactRow = (sheets.Contact || []).find(isPublicRow) || null;
  const aboutRows = (sheets.About || []).filter(isPublicRow).sort(byOrder);
  const settingsRow = (sheets['Website-Settings'] || []).find(isPublicRow) || null;

  const profile = profileRow
    ? {
        fullName: profileRow.fullName || '',
        brandLabel: profileRow.brandLabel || profileRow.fullName || '',
        role: profileRow.role || '',
        location: contactRow?.location || profileRow.location || '',
        tagline: profileRow.tagline || '',
        intro: profileRow.intro || '',
        aboutParagraphs: aboutRows.map((r) => r.content).filter(Boolean),
        publicEmail: contactRow?.publicEmail || '',
        portraitUrl: mediaUrlForDriveId(profileRow.portraitDriveFileId, mediaSet) || profileRow.portraitUrl || '',
        logoUrl: mediaUrlForDriveId(profileRow.logoDriveFileId, mediaSet) || '',
        resumeUrl: mediaUrlForDriveId(profileRow.resumeDriveFileId, mediaSet) || '',
        published: true,
        visibility: 'published',
      }
    : null;

  const settings = settingsRow
    ? {
        siteTitle: settingsRow.siteTitle || '',
        metaDescription: settingsRow.metaDescription || '',
        copyrightLabel: settingsRow.copyrightLabel || '',
        showHero: parseBool(settingsRow.showHero, true),
        showAbout: parseBool(settingsRow.showAbout, true),
        showWhatIDo: parseBool(settingsRow.showWhatIDo, true),
        showSkills: parseBool(settingsRow.showSkills, true),
        showProjects: parseBool(settingsRow.showProjects, true),
        showExperience: parseBool(settingsRow.showExperience, true),
        showEducation: parseBool(settingsRow.showEducation, true),
        showCertificates: parseBool(settingsRow.showCertificates, true),
        showAchievements: parseBool(settingsRow.showAchievements, true),
        showPublications: parseBool(settingsRow.showPublications, true),
        showRecommendations: parseBool(settingsRow.showRecommendations, true),
        showResume: parseBool(settingsRow.showResume, true),
        showContact: parseBool(settingsRow.showContact, true),
        freelanceEnabled: parseBool(settingsRow.freelanceEnabled, true),
        freelanceTitle: settingsRow.freelanceTitle || '',
        freelanceDescription: settingsRow.freelanceDescription || '',
        freelanceButtonLabel: settingsRow.freelanceButtonLabel || '',
        freelanceUrl: settingsRow.freelanceUrl || '',
        published: true,
        visibility: 'published',
      }
    : null;

  return {
    updatedAt: new Date().toISOString(),
    spreadsheetId: readGoogleConfig().spreadsheetId || '',
    publishedMediaIds,
    snapshot: {
      profile,
      settings,
      whatIDo: (sheets['What-I-Do'] || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          capabilities: parseJsonArray<string>(r.capabilitiesJson),
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      socialLinks: (sheets['Social-Links'] || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          label: r.label,
          url: r.url,
          handle: r.handle,
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      education: (sheets.Education || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          degree: r.degree,
          institution: r.institution,
          department: r.department,
          period: r.period,
          location: r.location,
          summary: r.summary,
          coursework: parseJsonArray<string>(r.courseworkJson),
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      skills: (sheets.Skills || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          name: r.name,
          category: r.category,
          level: r.level || 'Familiar',
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      projects: (sheets.Projects || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          year: r.year,
          role: r.role,
          duration: r.duration,
          status: r.status || 'Pending Verification',
          summary: r.summary,
          challenge: r.challenge,
          objectives: parseJsonArray<string>(r.objectivesJson),
          features: parseJsonArray<string>(r.featuresJson),
          architecture: r.architecture,
          solution: r.solution,
          outcomes: parseJsonArray<string>(r.outcomesJson),
          primaryStack: parseJsonArray<string>(r.primaryStackJson),
          techGroups: parseJsonArray<Record<string, unknown>>(r.techGroupsJson),
          coverImageUrl: mediaUrlForDriveId(r.coverDriveFileId, mediaSet) || r.coverImageUrl || '',
          coverImageAlt: r.coverImageAlt,
          screenshots: parseJsonArray<Record<string, unknown>>(r.screenshotsJson),
          liveUrl: r.liveUrl,
          sourceUrl: r.sourceUrl,
          featured: parseBool(r.featured, false),
          verificationNote: r.verificationNote,
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      experience: (sheets.Experience || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          organization: r.organization,
          role: r.role,
          employmentType: r.employmentType,
          period: r.period,
          startDate: r.startDate,
          endDate: r.endDate,
          location: r.location,
          mode: r.mode,
          status: r.status,
          logoUrl: mediaUrlForDriveId(r.logoDriveFileId, mediaSet) || '',
          summary: r.summary,
          responsibilities: parseJsonArray<string>(r.responsibilitiesJson),
          technologies: parseJsonArray<string>(r.technologiesJson),
          skillsDeveloped: parseJsonArray<string>(r.skillsDevelopedJson),
          achievements: parseJsonArray<string>(r.achievementsJson),
          documentUrl: mediaUrlForDriveId(r.documentDriveFileId, mediaSet) || '',
          documentFileName: r.documentFileName,
          documentType: r.documentType,
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      certificates: (sheets.Certificates || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          title: r.title,
          issuer: r.issuer,
          issueDate: r.issueDate,
          credentialId: r.credentialId,
          fileName: r.fileName || 'PDF pending upload',
          fileSizeBytes: Number(r.fileSizeBytes) || 0,
          pdfUrl: mediaUrlForDriveId(r.driveFileId, mediaSet),
          thumbnailUrl: mediaUrlForDriveId(r.thumbnailDriveFileId, mediaSet),
          pendingPdf: parseBool(r.pendingPdf, !r.driveFileId),
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      achievements: (sheets.Achievements || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          organization: r.organization,
          date: r.date,
          description: r.description,
          proofUrl: r.proofUrl,
          mediaUrl: mediaUrlForDriveId(r.mediaDriveFileId, mediaSet) || '',
          mediaType: r.mediaType,
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      researchPapers: (sheets['Research-Publications'] || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          title: r.title,
          abstract: r.abstract,
          authors: parseJsonArray<string>(r.authorsJson),
          publicationInfo: r.publicationInfo,
          category: r.category,
          keywords: parseJsonArray<string>(r.keywordsJson),
          publicationDate: r.publicationDate,
          methodology: r.methodology,
          tableOfContents: parseJsonArray<string>(r.tableOfContentsJson),
          chapters: parseJsonArray<Record<string, unknown>>(r.chaptersJson),
          references: parseJsonArray<string>(r.referencesJson),
          pdfUrl: mediaUrlForDriveId(r.driveFileId, mediaSet),
          fileName: r.fileName,
          fileSizeBytes: Number(r.fileSizeBytes) || 0,
          coverImageUrl: mediaUrlForDriveId(r.coverDriveFileId, mediaSet),
          doiOrUrl: r.doiOrUrl,
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      resumes: (sheets.Resume || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          label: r.label,
          notes: r.notes,
          fileName: r.fileName,
          fileSizeBytes: Number(r.fileSizeBytes) || 0,
          pdfUrl: mediaUrlForDriveId(r.driveFileId, mediaSet) || '',
          pdfStoragePath: r.driveFileId || '',
          isActive: parseBool(r.isActive, false),
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
      recommendations: (sheets.Recommendations || [])
        .filter(isPublicRow)
        .sort(byOrder)
        .map((r) => ({
          id: r.id,
          authorName: r.authorName,
          authorRole: r.authorRole,
          organization: r.organization,
          relationship: r.relationship,
          quote: r.quote,
          date: r.date,
          order: Number(r.order) || 1,
          published: true,
          visibility: 'published',
        })),
    },
  };
}

export async function rebuildPublishedCache(
  accessToken: string,
  spreadsheetId?: string
): Promise<GoogleSyncCache> {
  const sheets = await readAllSheets(accessToken, spreadsheetId);
  const cache = buildPublishedSnapshotFromSheets(sheets);
  writeJsonAtomic(PUBLISHED_CACHE_FILE, cache);
  const cfg = readGoogleConfig();
  saveGoogleConfig({...cfg, lastSyncedAt: cache.updatedAt});
  return cache;
}

export async function migrateRecordsToSheets(
  accessToken: string,
  mappedTabs: Partial<Record<SheetTabName, SheetRowRecord[]>>,
  overwriteExisting: boolean
): Promise<{
  created: number;
  updated: number;
  skipped: number;
  perTab: Record<string, {created: number; updated: number; skipped: number}>;
}> {
  return withWriteLock(async () => {
    const cfg = readGoogleConfig();
    if (!cfg.spreadsheetId) {
      throw new GoogleApiError(400, 'Initialize the Google Workspace folder and spreadsheet first.');
    }
    const existingAll = await readAllSheets(accessToken, cfg.spreadsheetId);
    const now = new Date().toISOString();
    const batchData: {range: string; values: string[][]}[] = [];
    const perTab: Record<string, {created: number; updated: number; skipped: number}> = {};
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const tab of SHEET_TABS) {
      const incomingRows = mappedTabs[tab];
      if (!incomingRows || incomingRows.length === 0) continue;

      const existingRows = existingAll[tab] || [];
      const byId = new Map(existingRows.map((r) => [r.id, r]));
      const headers = SHEET_HEADERS[tab];
      const nextRows: SheetRowRecord[] = [...existingRows];
      const stat = {created: 0, updated: 0, skipped: 0};

      for (const raw of incomingRows) {
        const id = String(raw.id || '').trim();
        if (!id) continue;
        const found = byId.get(id);
        if (found) {
          if (!overwriteExisting) {
            stat.skipped += 1;
            continue;
          }
          const idx = nextRows.findIndex((r) => r.id === id);
          const merged: SheetRowRecord = {};
          for (const h of headers) {
            if (h === 'createdAt') merged[h] = found.createdAt || now;
            else if (h === 'updatedAt') merged[h] = now;
            else merged[h] = String(raw[h] ?? found[h] ?? '');
          }
          nextRows[idx] = merged;
          byId.set(id, merged);
          stat.updated += 1;
        } else {
          const fresh: SheetRowRecord = {};
          for (const h of headers) {
            if (h === 'createdAt' || h === 'updatedAt') fresh[h] = now;
            else fresh[h] = String(raw[h] ?? '');
          }
          nextRows.push(fresh);
          byId.set(id, fresh);
          stat.created += 1;
        }
      }

      if (stat.created > 0 || stat.updated > 0) {
        batchData.push({
          range: `'${tab}'!A1`,
          values: [[...headers], ...nextRows.map((r) => recordToRow(tab, r))],
        });
      }

      perTab[tab] = stat;
      created += stat.created;
      updated += stat.updated;
      skipped += stat.skipped;
    }

    if (batchData.length > 0) {
      await googleFetch(
        accessToken,
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(cfg.spreadsheetId)}/values:batchUpdate`,
        {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({valueInputOption: 'RAW', data: batchData}),
        }
      );
      await rebuildPublishedCache(accessToken, cfg.spreadsheetId);
    }

    return {created, updated, skipped, perTab};
  });
}

export function validateBinaryUpload(
  fileBase64: string,
  mimeTypeRaw: string,
  fileNameRaw: string
): {buffer: Buffer; mimeType: string; fileName: string} {
  const mimeType = mimeTypeRaw.trim().toLowerCase();
  const isPdf = mimeType === 'application/pdf';
  const isImage = ALLOWED_IMAGE_MIMES.has(mimeType);
  if (!isPdf && !isImage) {
    throw new GoogleApiError(400, 'Only PDF, JPEG, PNG, and WEBP files are accepted.');
  }

  const stripped = fileBase64.replace(/^data:[^;]+;base64,/, '').trim();
  if (!stripped) {
    throw new GoogleApiError(400, 'File content is empty.');
  }
  const buffer = Buffer.from(stripped, 'base64');
  if (buffer.length === 0) {
    throw new GoogleApiError(400, 'Decoded file is empty.');
  }

  const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (buffer.length > maxBytes) {
    throw new GoogleApiError(
      413,
      `File exceeds the ${isPdf ? '10 MB PDF' : '5 MB image'} upload limit.`
    );
  }

  // Verify authentic magic header bytes so disguised payloads are rejected.
  if (isPdf && buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
    throw new GoogleApiError(400, 'Uploaded file is not a valid PDF document.');
  }
  if (mimeType === 'image/jpeg' && !(buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)) {
    throw new GoogleApiError(400, 'Uploaded file is not a valid JPEG image.');
  }
  if (
    mimeType === 'image/png' &&
    !(buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47)
  ) {
    throw new GoogleApiError(400, 'Uploaded file is not a valid PNG image.');
  }
  if (
    mimeType === 'image/webp' &&
    !(
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  ) {
    throw new GoogleApiError(400, 'Uploaded file is not a valid WEBP image.');
  }

  return {
    buffer,
    mimeType,
    fileName: sanitizeFileName(fileNameRaw, mimeType),
  };
}

export async function uploadFileToDrive(
  accessToken: string,
  params: {
    folderName: DriveSubfolderName;
    fileName: string;
    mimeType: string;
    buffer: Buffer;
    linkedTab?: string;
    linkedRecordId?: string;
    notes?: string;
    published?: boolean;
  }
): Promise<{driveFileId: string; mediaRecord: SheetRowRecord}> {
  const cfg = readGoogleConfig();
  const folderId = cfg.subfolders[params.folderName];
  if (!cfg.spreadsheetId || !folderId) {
    throw new GoogleApiError(400, 'Initialize the Google Workspace folder structure first.');
  }

  const boundary = `nexora-${crypto.randomUUID()}`;
  const metadata = JSON.stringify({
    name: params.fileName,
    parents: [folderId],
    mimeType: params.mimeType,
  });

  const bodyBuffer = Buffer.concat([
    Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: ${params.mimeType}\r\n\r\n`,
      'utf8'
    ),
    params.buffer,
    Buffer.from(`\r\n--${boundary}--`, 'utf8'),
  ]);

  const uploadRes = await googleFetch(
    accessToken,
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size',
    {
      method: 'POST',
      headers: {'Content-Type': `multipart/related; boundary=${boundary}`},
      body: bodyBuffer,
    }
  );
  const created = (await uploadRes.json()) as {id?: string};
  if (!created.id || !isValidGoogleId(created.id)) {
    throw new GoogleApiError(500, 'Google Drive upload succeeded without returning a file ID.');
  }

  const isPub = Boolean(params.published);
  if (isPub) {
    writeCachedPublicMedia(created.id, params.mimeType, params.buffer);
  }

  const {record} = await upsertSheetRecord(accessToken, 'Media-Registry', {
    id: `media-${created.id.slice(0, 20)}`,
    driveFileId: created.id,
    fileName: params.fileName,
    mimeType: params.mimeType,
    fileSizeBytes: String(params.buffer.length),
    folderName: params.folderName,
    linkedTab: params.linkedTab || '',
    linkedRecordId: params.linkedRecordId || '',
    notes: params.notes || '',
    published: isPub ? 'true' : 'false',
    visibility: isPub ? 'published' : 'hidden',
  });

  return {driveFileId: created.id, mediaRecord: record};
}

export async function replaceFileInDrive(
  accessToken: string,
  driveFileId: string,
  params: {fileName: string; mimeType: string; buffer: Buffer}
): Promise<SheetRowRecord | null> {
  if (!isValidGoogleId(driveFileId)) {
    throw new GoogleApiError(400, 'Invalid Drive file ID.');
  }
  await assertFileInWorkspaceFolder(accessToken, driveFileId);

  await googleFetch(
    accessToken,
    `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(driveFileId)}?uploadType=media`,
    {
      method: 'PATCH',
      headers: {'Content-Type': params.mimeType},
      body: new Uint8Array(params.buffer),
    }
  );

  await googleFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}`,
    {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: params.fileName}),
    }
  );

  const sheets = await readAllSheets(accessToken);
  const existing = (sheets['Media-Registry'] || []).find((r) => r.driveFileId === driveFileId);
  if (!existing) return null;

  const isPub = isPublicRow(existing);
  if (isPub) {
    writeCachedPublicMedia(driveFileId, params.mimeType, params.buffer);
  } else {
    removeCachedPublicMedia(driveFileId);
  }

  const {record} = await upsertSheetRecord(accessToken, 'Media-Registry', {
    ...existing,
    fileName: params.fileName,
    mimeType: params.mimeType,
    fileSizeBytes: String(params.buffer.length),
  });
  return record;
}

export async function downloadFileFromDrive(
  accessToken: string,
  driveFileId: string
): Promise<{buffer: Buffer; mimeType: string; fileName: string}> {
  if (!isValidGoogleId(driveFileId)) {
    throw new GoogleApiError(400, 'Invalid Drive file ID.');
  }
  await assertFileInWorkspaceFolder(accessToken, driveFileId);

  const metaRes = await googleFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?fields=id,name,mimeType`
  );
  const meta = (await metaRes.json()) as {name?: string; mimeType?: string};
  const binRes = await googleFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}?alt=media`
  );
  const arrayBuffer = await binRes.arrayBuffer();
  const mimeType = meta.mimeType || 'application/octet-stream';
  return {
    buffer: Buffer.from(arrayBuffer),
    mimeType,
    fileName: sanitizeFileName(meta.name || 'file', mimeType),
  };
}

export async function deleteFileFromDrive(
  accessToken: string,
  driveFileId: string,
  mediaRecordId?: string
): Promise<void> {
  if (!isValidGoogleId(driveFileId)) {
    throw new GoogleApiError(400, 'Invalid Drive file ID.');
  }
  await assertFileInWorkspaceFolder(accessToken, driveFileId);

  try {
    await googleFetch(
      accessToken,
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveFileId)}`,
      {method: 'DELETE'}
    );
  } catch (err) {
    if (!(err instanceof GoogleApiError && err.status === 404)) throw err;
  }

  removeCachedPublicMedia(driveFileId);

  if (mediaRecordId) {
    await deleteSheetRecord(accessToken, 'Media-Registry', mediaRecordId);
  } else {
    const sheets = await readAllSheets(accessToken);
    const match = (sheets['Media-Registry'] || []).find((r) => r.driveFileId === driveFileId);
    if (match) {
      await deleteSheetRecord(accessToken, 'Media-Registry', match.id);
    }
  }
}

export async function toggleMediaPublished(
  accessToken: string,
  driveFileId: string,
  published: boolean
): Promise<SheetRowRecord> {
  if (!isValidGoogleId(driveFileId)) {
    throw new GoogleApiError(400, 'Invalid Drive file ID.');
  }
  const sheets = await readAllSheets(accessToken);
  const existing = (sheets['Media-Registry'] || []).find((r) => r.driveFileId === driveFileId);
  if (!existing) {
    throw new GoogleApiError(404, 'File record not found in Media-Registry.');
  }

  if (published) {
    const file = await downloadFileFromDrive(accessToken, driveFileId);
    writeCachedPublicMedia(driveFileId, file.mimeType, file.buffer);
  } else {
    removeCachedPublicMedia(driveFileId);
  }

  const {record} = await upsertSheetRecord(accessToken, 'Media-Registry', {
    ...existing,
    published: published ? 'true' : 'false',
    visibility: published ? 'published' : 'hidden',
  });
  return record;
}
