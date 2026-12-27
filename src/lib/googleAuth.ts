import {GoogleAuthProvider, onAuthStateChanged, signInWithPopup, type User} from 'firebase/auth';
import {auth} from './firebase';

/**
 * Minimal Google Workspace OAuth scope (least privilege):
 * - drive.file: access only files, folders, and Google Sheets spreadsheets created
 *   or explicitly opened by this app (Nexora-Portfolio-Database / Portfolio-Database).
 *   Does NOT grant access to unrelated personal Drive files or other spreadsheets.
 */
export const GOOGLE_WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
] as const;

const workspaceProvider = new GoogleAuthProvider();
for (const scope of GOOGLE_WORKSPACE_SCOPES) {
  workspaceProvider.addScope(scope);
}
workspaceProvider.setCustomParameters({
  prompt: 'select_account',
});

// Access token is kept strictly in JS memory — never localStorage or sessionStorage.
let cachedAccessToken: string | null = null;
let cachedGoogleEmail: string | null = null;
let isConnecting = false;

export interface GoogleWorkspaceSessionState {
  connected: boolean;
  email: string | null;
}

export function initGoogleWorkspaceAuth(
  onChange: (state: GoogleWorkspaceSessionState) => void
): () => void {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (!user && !isConnecting) {
      cachedAccessToken = null;
      cachedGoogleEmail = null;
      onChange({connected: false, email: null});
      return;
    }
    if (user && cachedAccessToken) {
      onChange({connected: true, email: cachedGoogleEmail || user.email || null});
    } else if (!isConnecting) {
      onChange({connected: false, email: null});
    }
  });
}

export async function connectGoogleWorkspaceAccount(): Promise<GoogleWorkspaceSessionState> {
  isConnecting = true;
  try {
    const result = await signInWithPopup(auth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google sign-in completed without returning a Drive/Sheets access token.');
    }
    cachedAccessToken = credential.accessToken;
    cachedGoogleEmail = result.user.email?.toLowerCase() || null;
    return {
      connected: true,
      email: cachedGoogleEmail,
    };
  } finally {
    isConnecting = false;
  }
}

export async function disconnectGoogleWorkspaceAccount(): Promise<void> {
  cachedAccessToken = null;
  cachedGoogleEmail = null;
  await auth.signOut();
}

export function getGoogleAccessToken(): string | null {
  return cachedAccessToken;
}

export function getGoogleConnectedEmail(): string | null {
  return cachedGoogleEmail;
}

export function clearCachedGoogleToken(): void {
  cachedAccessToken = null;
}
