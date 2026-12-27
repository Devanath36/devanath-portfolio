import {clearCachedGoogleToken, getGoogleAccessToken} from '../lib/googleAuth';
import type {PortfolioSnapshot} from '../types/portfolio';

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

export type SheetRowRecord = Record<string, string>;

export interface GoogleWorkspaceConfig {
  spreadsheetId: string | null;
  spreadsheetUrl: string | null;
  rootFolderId: string | null;
  subfolders: Partial<Record<DriveSubfolderName, string>>;
  connectedEmail: string | null;
  lastSyncedAt: string | null;
  useGooglePublicSource: boolean;
}

export interface ServerGoogleOAuthStatus {
  mode: 'server-oauth' | 'preview-popup';
  serverOAuthConfigured: boolean;
  encryptionConfigured: boolean;
  isDynamicPreview: boolean;
  missingVars: string[];
  redirectUri: string | null;
  expectedCallbackPath: string;
  scopes: string[];
  connectedEmail: string | null;
  hasRefreshToken: boolean;
  tokenExpiresAt: number | null;
  lastRefreshedAt: string | null;
  grantedScopes: string[];
  revoked: boolean;
  lastError: string | null;
}

export interface DiagnosticCheckResult {
  id: string;
  label: string;
  status: 'pass' | 'fail' | 'skipped';
  detail: string;
}

export interface WorkspaceDiagnosticsReport {
  passed: boolean;
  executedAt: string;
  mode: 'server-oauth' | 'preview-popup';
  checks: DiagnosticCheckResult[];
}

export interface GoogleWorkspaceStatus {
  config: GoogleWorkspaceConfig;
  oauth: ServerGoogleOAuthStatus;
  sheetHeaders: Record<SheetTabName, readonly string[]>;
  cacheAvailable: boolean;
  cacheUpdatedAt: string | null;
  publishedMediaCount: number;
}

export interface MigrationIssue {
  tab: SheetTabName;
  recordId: string;
  field: string;
  note: string;
}

export interface MigrationPreview {
  mappedTabs: Record<SheetTabName, SheetRowRecord[]>;
  counts: Record<SheetTabName, number>;
  totalRecords: number;
  issues: MigrationIssue[];
  mediaInventory: {
    id: string;
    label: string;
    sourcePath: string;
    suggestedFolder: DriveSubfolderName;
    status: string;
  }[];
}

// Tracks whether the server currently holds an encrypted persistent refresh token.
let serverRefreshTokenActive = false;

export function setServerRefreshTokenActive(active: boolean): void {
  serverRefreshTokenActive = active;
}

async function parseApiResponse<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: string;
      googleAuthExpired?: boolean;
      googleAuthRevoked?: boolean;
    };
    if (body.googleAuthExpired) {
      clearCachedGoogleToken();
    }
    if (body.googleAuthRevoked) {
      serverRefreshTokenActive = false;
    }
    throw new Error(body.error || 'Authorization required. Please reconnect your Google account.');
  }
  const data = (await res.json().catch(() => ({}))) as T & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data;
}

function buildHeaders(requiresGoogleToken: boolean, json = true): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (json) headers['Content-Type'] = 'application/json';
  if (requiresGoogleToken) {
    const token = getGoogleAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else if (!serverRefreshTokenActive) {
      throw new Error('Connect your Google account first to access Google Drive and Sheets.');
    }
  }
  return headers;
}

export async function fetchGoogleStatus(): Promise<GoogleWorkspaceStatus> {
  const res = await fetch('/api/google/status', {
    method: 'GET',
    credentials: 'include',
    headers: buildHeaders(false, false),
  });
  const data = await parseApiResponse<GoogleWorkspaceStatus>(res);
  serverRefreshTokenActive = Boolean(data.oauth?.hasRefreshToken && !data.oauth?.revoked);
  return data;
}

export async function fetchServerGoogleAuthUrl(): Promise<{url: string; redirectUri: string}> {
  const res = await fetch('/api/google/oauth/url', {
    method: 'GET',
    credentials: 'include',
    headers: buildHeaders(false, false),
  });
  return parseApiResponse(res);
}

export async function testServerGoogleTokenRefresh(): Promise<{
  ok: boolean;
  connectedEmail: string | null;
  lastRefreshedAt: string | null;
  tokenExpiresAt: number | null;
  grantedScopes: string[];
}> {
  const res = await fetch('/api/google/oauth/test-refresh', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(false),
    body: JSON.stringify({}),
  });
  return parseApiResponse(res);
}

export async function runWorkspaceDiagnostics(): Promise<WorkspaceDiagnosticsReport> {
  const res = await fetch('/api/google/diagnostics', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({}),
  });
  return parseApiResponse(res);
}

export async function initializeGoogleWorkspace(): Promise<GoogleWorkspaceConfig> {
  const res = await fetch('/api/google/initialize', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({}),
  });
  const data = await parseApiResponse<{config: GoogleWorkspaceConfig}>(res);
  return data.config;
}

export async function fetchAllGoogleSheets(): Promise<{
  sheets: Record<SheetTabName, SheetRowRecord[]>;
  cacheUpdatedAt: string | null;
}> {
  const res = await fetch('/api/google/sheets', {
    method: 'GET',
    credentials: 'include',
    headers: buildHeaders(true, false),
  });
  return parseApiResponse(res);
}

export async function syncGooglePublicCache(): Promise<{
  updatedAt: string;
  publishedMediaCount: number;
}> {
  const res = await fetch('/api/google/sync', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({}),
  });
  return parseApiResponse(res);
}

export async function setGooglePublicSourceEnabled(enabled: boolean): Promise<GoogleWorkspaceConfig> {
  const res = await fetch('/api/google/public-source', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(false),
    body: JSON.stringify({enabled}),
  });
  const data = await parseApiResponse<{config: GoogleWorkspaceConfig}>(res);
  return data.config;
}

export async function disconnectGoogleWorkspaceServer(clearPublicSource = false): Promise<{
  config: GoogleWorkspaceConfig;
  revokedUpstream: boolean;
}> {
  const res = await fetch('/api/google/disconnect', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(false),
    body: JSON.stringify({clearPublicSource}),
  });
  const data = await parseApiResponse<{config: GoogleWorkspaceConfig; revokedUpstream: boolean}>(
    res
  );
  serverRefreshTokenActive = false;
  return data;
}

export async function upsertGoogleSheetRecord(
  tab: SheetTabName,
  record: Partial<SheetRowRecord>,
  expectedUpdatedAt?: string
): Promise<{record: SheetRowRecord; action: 'created' | 'updated'}> {
  const res = await fetch(`/api/google/sheets/${encodeURIComponent(tab)}`, {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({record, expectedUpdatedAt}),
  });
  return parseApiResponse(res);
}

export async function deleteGoogleSheetRecord(tab: SheetTabName, id: string): Promise<void> {
  const res = await fetch(
    `/api/google/sheets/${encodeURIComponent(tab)}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      credentials: 'include',
      headers: buildHeaders(true, false),
    }
  );
  await parseApiResponse(res);
}

export async function reorderGoogleSheetRecords(
  tab: SheetTabName,
  orderedIds: string[]
): Promise<void> {
  const res = await fetch(`/api/google/sheets/${encodeURIComponent(tab)}/reorder`, {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({orderedIds}),
  });
  await parseApiResponse(res);
}

export async function runGoogleMigration(
  mappedTabs: Partial<Record<SheetTabName, SheetRowRecord[]>>,
  overwriteExisting: boolean
): Promise<{
  created: number;
  updated: number;
  skipped: number;
  perTab: Record<string, {created: number; updated: number; skipped: number}>;
}> {
  const res = await fetch('/api/google/migrate', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({mappedTabs, overwriteExisting}),
  });
  return parseApiResponse(res);
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadDriveMedia(params: {
  file: File;
  folderName: DriveSubfolderName;
  linkedTab?: string;
  linkedRecordId?: string;
  notes?: string;
  published?: boolean;
}): Promise<{driveFileId: string; mediaRecord: SheetRowRecord}> {
  const fileBase64 = await readFileAsBase64(params.file);
  const res = await fetch('/api/google/drive/upload', {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({
      folderName: params.folderName,
      fileName: params.file.name,
      mimeType: params.file.type,
      fileBase64,
      linkedTab: params.linkedTab || '',
      linkedRecordId: params.linkedRecordId || '',
      notes: params.notes || '',
      published: Boolean(params.published),
    }),
  });
  return parseApiResponse(res);
}

export async function replaceDriveMedia(
  driveFileId: string,
  file: File
): Promise<{mediaRecord: SheetRowRecord | null}> {
  const fileBase64 = await readFileAsBase64(file);
  const res = await fetch(`/api/google/drive/file/${encodeURIComponent(driveFileId)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      fileBase64,
    }),
  });
  return parseApiResponse(res);
}

export async function deleteDriveMedia(driveFileId: string, mediaRecordId?: string): Promise<void> {
  const qs = mediaRecordId ? `?mediaRecordId=${encodeURIComponent(mediaRecordId)}` : '';
  const res = await fetch(`/api/google/drive/file/${encodeURIComponent(driveFileId)}${qs}`, {
    method: 'DELETE',
    credentials: 'include',
    headers: buildHeaders(true, false),
  });
  await parseApiResponse(res);
}

export async function setDriveMediaPublished(
  driveFileId: string,
  published: boolean
): Promise<{mediaRecord: SheetRowRecord}> {
  const res = await fetch(`/api/google/drive/file/${encodeURIComponent(driveFileId)}/publish`, {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(true),
    body: JSON.stringify({published}),
  });
  return parseApiResponse(res);
}

export async function fetchDriveMediaBlob(driveFileId: string, download = false): Promise<Blob> {
  const qs = download ? '?download=1' : '';
  const res = await fetch(`/api/google/drive/file/${encodeURIComponent(driveFileId)}${qs}`, {
    method: 'GET',
    credentials: 'include',
    headers: buildHeaders(true, false),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as {error?: string};
    throw new Error(err.error || `Failed to load Drive file (${res.status}).`);
  }
  return res.blob();
}

export async function fetchPublicGoogleSnapshot(): Promise<{
  enabled: boolean;
  updatedAt: string | null;
  snapshot: PortfolioSnapshot | null;
}> {
  const res = await fetch('/api/portfolio/public', {method: 'GET'});
  if (!res.ok) {
    return {enabled: false, updatedAt: null, snapshot: null};
  }
  return (await res.json()) as {
    enabled: boolean;
    updatedAt: string | null;
    snapshot: PortfolioSnapshot | null;
  };
}

export function buildMigrationPreview(snapshot: PortfolioSnapshot): MigrationPreview {
  const mappedTabs = {} as Record<SheetTabName, SheetRowRecord[]>;
  for (const tab of SHEET_TABS) {
    mappedTabs[tab] = [];
  }
  const issues: MigrationIssue[] = [];
  const mediaInventory: MigrationPreview['mediaInventory'] = [];

  if (snapshot.profile) {
    const p = snapshot.profile;
    mappedTabs.Profile.push({
      id: 'profile-main',
      fullName: p.fullName || '',
      brandLabel: p.brandLabel || '',
      role: p.role || '',
      location: p.location || '',
      tagline: p.tagline || '',
      intro: p.intro || '',
      portraitDriveFileId: '',
      portraitUrl: p.portraitUrl || '',
      logoDriveFileId: '',
      resumeDriveFileId: '',
      order: '1',
      published: p.published === false ? 'false' : 'true',
      visibility: p.visibility || (p.published === false ? 'hidden' : 'published'),
    });

    if (p.portraitUrl && !p.portraitUrl.startsWith('https://')) {
      issues.push({
        tab: 'Profile',
        recordId: 'profile-main',
        field: 'portraitUrl',
        note: 'Uses a local bundled asset path. Upload portrait image to Google Drive (Other-Media) to assign a Drive file ID.',
      });
      mediaInventory.push({
        id: 'profile-portrait',
        label: 'Profile Portrait',
        sourcePath: p.portraitUrl,
        suggestedFolder: 'Other-Media',
        status: 'Local bundled image (manual upload recommended)',
      });
    }

    (p.aboutParagraphs || []).forEach((content, idx) => {
      mappedTabs.About.push({
        id: `about-${idx + 1}`,
        paragraphIndex: String(idx + 1),
        content,
        order: String(idx + 1),
        published: 'true',
        visibility: 'published',
      });
    });

    mappedTabs.Contact.push({
      id: 'contact-main',
      publicEmail: p.publicEmail || '',
      location: p.location || '',
      availabilityNote: '',
      order: '1',
      published: 'true',
      visibility: 'published',
    });

    if (!p.publicEmail) {
      issues.push({
        tab: 'Contact',
        recordId: 'contact-main',
        field: 'publicEmail',
        note: 'Currently blank (kept private until you add an approved public email).',
      });
    }
  }

  for (const item of snapshot.whatIDo) {
    mappedTabs['What-I-Do'].push({
      id: item.id,
      title: item.title,
      description: item.description,
      capabilitiesJson: JSON.stringify(item.capabilities || []),
      order: String(item.order || 1),
      published: item.published === false ? 'false' : 'true',
      visibility: item.visibility || (item.published === false ? 'hidden' : 'published'),
    });
  }

  for (const s of snapshot.skills) {
    mappedTabs.Skills.push({
      id: s.id,
      name: s.name,
      category: s.category,
      level: s.level,
      order: String(s.order || 1),
      published: s.published === false ? 'false' : 'true',
      visibility: s.visibility || (s.published === false ? 'hidden' : 'published'),
    });
  }

  for (const proj of snapshot.projects) {
    mappedTabs.Projects.push({
      id: proj.id,
      title: proj.title,
      category: proj.category,
      year: proj.year || '',
      role: proj.role || '',
      duration: proj.duration || '',
      status: proj.status || 'Pending Verification',
      summary: proj.summary,
      challenge: proj.challenge || '',
      objectivesJson: JSON.stringify(proj.objectives || []),
      featuresJson: JSON.stringify(proj.features || []),
      architecture: proj.architecture || '',
      solution: proj.solution || '',
      outcomesJson: JSON.stringify(proj.outcomes || []),
      primaryStackJson: JSON.stringify(proj.primaryStack || []),
      techGroupsJson: JSON.stringify(proj.techGroups || []),
      coverDriveFileId: '',
      coverImageUrl: proj.coverImageUrl?.startsWith('https://') ? proj.coverImageUrl : '',
      coverImageAlt: proj.coverImageAlt || '',
      screenshotsJson: JSON.stringify(proj.screenshots || []),
      liveUrl: proj.liveUrl || '',
      sourceUrl: proj.sourceUrl || '',
      featured: proj.featured ? 'true' : 'false',
      verificationNote: proj.verificationNote || '',
      order: String(proj.order || 1),
      published: proj.published === false ? 'false' : 'true',
      visibility: proj.visibility || (proj.published === false ? 'hidden' : 'published'),
    });

    if (proj.coverImageUrl && !proj.coverImageUrl.startsWith('https://')) {
      issues.push({
        tab: 'Projects',
        recordId: proj.id,
        field: 'coverImageUrl',
        note: 'Bundled cover image cannot be auto-uploaded from browser import. Upload manually to Drive (Project-Images) if desired.',
      });
      mediaInventory.push({
        id: proj.id,
        label: `${proj.title} (cover)`,
        sourcePath: proj.coverImageUrl,
        suggestedFolder: 'Project-Images',
        status: 'Local bundled image (manual upload recommended)',
      });
    }
  }

  for (const exp of snapshot.experience) {
    mappedTabs.Experience.push({
      id: exp.id,
      organization: exp.organization,
      role: exp.role,
      employmentType: exp.employmentType || '',
      period: exp.period,
      startDate: exp.startDate || '',
      endDate: exp.endDate || '',
      location: exp.location || '',
      mode: exp.mode || '',
      status: exp.status || '',
      logoDriveFileId: '',
      summary: exp.summary || '',
      responsibilitiesJson: JSON.stringify(exp.responsibilities || []),
      technologiesJson: JSON.stringify(exp.technologies || []),
      skillsDevelopedJson: JSON.stringify(exp.skillsDeveloped || []),
      achievementsJson: JSON.stringify(exp.achievements || []),
      documentDriveFileId: '',
      documentFileName: exp.documentFileName || '',
      documentType: exp.documentType || '',
      order: String(exp.order || 1),
      published: exp.published === false ? 'false' : 'true',
      visibility: exp.visibility || (exp.published === false ? 'hidden' : 'published'),
    });
  }

  for (const edu of snapshot.education) {
    mappedTabs.Education.push({
      id: edu.id,
      degree: edu.degree,
      institution: edu.institution,
      department: edu.department || '',
      period: edu.period,
      location: edu.location || '',
      summary: edu.summary || '',
      courseworkJson: JSON.stringify(edu.coursework || []),
      order: String(edu.order || 1),
      published: edu.published === false ? 'false' : 'true',
      visibility: edu.visibility || (edu.published === false ? 'hidden' : 'published'),
    });
  }

  for (const cert of snapshot.certificates) {
    mappedTabs.Certificates.push({
      id: cert.id,
      title: cert.title,
      issuer: cert.issuer,
      issueDate: cert.issueDate || '',
      credentialId: cert.credentialId || '',
      fileName: cert.fileName || 'PDF pending upload',
      fileSizeBytes: String(cert.fileSizeBytes || 0),
      driveFileId: '',
      thumbnailDriveFileId: '',
      pendingPdf: cert.pendingPdf || !cert.pdfUrl ? 'true' : 'false',
      order: String(cert.order || 1),
      published: cert.published === false ? 'false' : 'true',
      visibility: cert.visibility || (cert.published === false ? 'hidden' : 'published'),
    });

    if (!cert.pdfUrl) {
      issues.push({
        tab: 'Certificates',
        recordId: cert.id,
        field: 'driveFileId',
        note: 'No PDF attached yet. Upload PDF inside Drive File Manager (Certificates folder).',
      });
    }
  }

  for (const paper of snapshot.researchPapers) {
    mappedTabs['Research-Publications'].push({
      id: paper.id,
      title: paper.title,
      abstract: paper.abstract,
      authorsJson: JSON.stringify(paper.authors || []),
      publicationInfo: paper.publicationInfo || '',
      category: paper.category,
      keywordsJson: JSON.stringify(paper.keywords || []),
      publicationDate: paper.publicationDate || '',
      methodology: paper.methodology || '',
      tableOfContentsJson: JSON.stringify(paper.tableOfContents || []),
      chaptersJson: JSON.stringify(paper.chapters || []),
      referencesJson: JSON.stringify(paper.references || []),
      driveFileId: '',
      fileName: paper.fileName || '',
      fileSizeBytes: String(paper.fileSizeBytes || 0),
      coverDriveFileId: '',
      doiOrUrl: paper.doiOrUrl || '',
      order: String(paper.order || 1),
      published: paper.published === false ? 'false' : 'true',
      visibility: paper.visibility || (paper.published === false ? 'hidden' : 'published'),
    });
  }

  for (const ach of snapshot.achievements) {
    mappedTabs.Achievements.push({
      id: ach.id,
      title: ach.title,
      category: ach.category,
      organization: ach.organization || '',
      date: ach.date || '',
      description: ach.description || '',
      proofUrl: ach.proofUrl || '',
      mediaDriveFileId: '',
      mediaType: ach.mediaType || '',
      order: String(ach.order || 1),
      published: ach.published === false ? 'false' : 'true',
      visibility: ach.visibility || (ach.published === false ? 'hidden' : 'published'),
    });
  }

  for (const rec of snapshot.recommendations) {
    mappedTabs.Recommendations.push({
      id: rec.id,
      authorName: rec.authorName,
      authorRole: rec.authorRole || '',
      organization: rec.organization || '',
      relationship: rec.relationship || '',
      quote: rec.quote,
      date: rec.date || '',
      order: String(rec.order || 1),
      published: rec.published === false ? 'false' : 'true',
      visibility: rec.visibility || (rec.published === false ? 'hidden' : 'published'),
    });
  }

  for (const r of snapshot.resumes) {
    mappedTabs.Resume.push({
      id: r.id,
      label: r.label,
      notes: r.notes || '',
      fileName: r.fileName,
      fileSizeBytes: String(r.fileSizeBytes || 0),
      driveFileId: '',
      isActive: r.isActive ? 'true' : 'false',
      order: String(r.order || 1),
      published: r.published === false ? 'false' : 'true',
      visibility: r.visibility || (r.published === false ? 'hidden' : 'published'),
    });
  }

  for (const link of snapshot.socialLinks) {
    mappedTabs['Social-Links'].push({
      id: link.id,
      label: link.label,
      url: link.url,
      handle: link.handle,
      order: String(link.order || 1),
      published: link.published === false ? 'false' : 'true',
      visibility: link.visibility || (link.published === false ? 'hidden' : 'published'),
    });
  }

  if (snapshot.settings) {
    const st = snapshot.settings;
    mappedTabs['Website-Settings'].push({
      id: 'settings-main',
      siteTitle: st.siteTitle,
      metaDescription: st.metaDescription,
      copyrightLabel: st.copyrightLabel,
      showHero: st.showHero === false ? 'false' : 'true',
      showAbout: st.showAbout === false ? 'false' : 'true',
      showWhatIDo: st.showWhatIDo === false ? 'false' : 'true',
      showSkills: st.showSkills === false ? 'false' : 'true',
      showProjects: st.showProjects === false ? 'false' : 'true',
      showExperience: st.showExperience === false ? 'false' : 'true',
      showEducation: st.showEducation === false ? 'false' : 'true',
      showCertificates: st.showCertificates === false ? 'false' : 'true',
      showAchievements: st.showAchievements === false ? 'false' : 'true',
      showPublications: st.showPublications === false ? 'false' : 'true',
      showRecommendations: st.showRecommendations === false ? 'false' : 'true',
      showResume: st.showResume === false ? 'false' : 'true',
      showContact: st.showContact === false ? 'false' : 'true',
      freelanceEnabled: st.freelanceEnabled === false ? 'false' : 'true',
      freelanceTitle: st.freelanceTitle || '',
      freelanceDescription: st.freelanceDescription || '',
      freelanceButtonLabel: st.freelanceButtonLabel || '',
      freelanceUrl: st.freelanceUrl || '',
      published: 'true',
      visibility: 'published',
    });
  }

  const counts = {} as Record<SheetTabName, number>;
  let totalRecords = 0;
  for (const tab of SHEET_TABS) {
    counts[tab] = mappedTabs[tab].length;
    totalRecords += mappedTabs[tab].length;
  }

  return {
    mappedTabs,
    counts,
    totalRecords,
    issues,
    mediaInventory,
  };
}
