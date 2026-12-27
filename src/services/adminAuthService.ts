export interface AdminAuthStatus {
  configured: boolean;
  source: 'env' | 'setup' | 'unconfigured';
  authenticated: boolean;
  userId: string | null;
  expiresAt: number | null;
  recoveryEmailConfigured: boolean;
  serverMailConfigured: boolean;
}

export interface ForgotPasswordServerResult {
  recoveryConfigured: boolean;
  message: string;
  setupInstructions: string[];
}

const REQUEST_HEADERS = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'XMLHttpRequest',
};

async function readJson<T>(res: Response): Promise<T & {error?: string}> {
  const data = (await res.json().catch(() => ({}))) as T & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}.`);
  }
  return data;
}

export async function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  const res = await fetch('/api/auth/status', {
    method: 'GET',
    credentials: 'include',
    headers: {'X-Requested-With': 'XMLHttpRequest'},
    cache: 'no-store',
  });
  return readJson<AdminAuthStatus>(res);
}

export async function setupAdminAccount(payload: {
  userId: string;
  password: string;
  recoveryEmail?: string;
}): Promise<{authenticated: true; userId: string; expiresAt: number; source: 'setup'}> {
  const res = await fetch('/api/auth/setup', {
    method: 'POST',
    credentials: 'include',
    headers: REQUEST_HEADERS,
    body: JSON.stringify(payload),
  });
  return readJson(res);
}

export async function loginAdminWithPassword(payload: {
  userId: string;
  password: string;
}): Promise<{authenticated: true; userId: string; expiresAt: number; source: 'env' | 'setup'}> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: REQUEST_HEADERS,
    body: JSON.stringify(payload),
  });
  return readJson(res);
}

export async function logoutAdminSession(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
    headers: REQUEST_HEADERS,
  }).catch(() => undefined);
}

export async function changeAdminServerPassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ok: true; userId: string; expiresAt: number}> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    credentials: 'include',
    headers: REQUEST_HEADERS,
    body: JSON.stringify(payload),
  });
  return readJson(res);
}

export async function requestServerPasswordRecovery(
  email: string
): Promise<ForgotPasswordServerResult> {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    credentials: 'include',
    headers: REQUEST_HEADERS,
    body: JSON.stringify({email}),
  });
  return readJson<ForgotPasswordServerResult>(res);
}
