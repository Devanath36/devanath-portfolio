import {initializeApp} from 'firebase/app';
import {
  EmailAuthProvider,
  getAuth,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {doc, getDocFromServer, getFirestore} from 'firebase/firestore';
import {getStorage} from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const ADMIN_EMAIL = 'devanathdevanath36@gmail.com';
export const FIREBASE_PROJECT_INFO = {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
  storageBucket: firebaseConfig.storageBucket,
} as const;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInAdminWithEmail(email: string, password: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) {
    throw new Error('Enter both your User ID and password.');
  }
  return signInWithEmailAndPassword(auth, normalized, password);
}

export async function sendAdminPasswordReset(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    throw new Error('Enter the verified administrator recovery email address.');
  }
  if (normalized !== ADMIN_EMAIL.toLowerCase()) {
    throw new Error(
      'Password recovery is restricted to the verified administrator recovery email address.'
    );
  }
  return sendPasswordResetEmail(auth, normalized);
}

export async function changeAdminPassword(currentPassword: string, newPassword: string) {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Database session is not signed in with a password credential.');
  }
  if (newPassword.length < 8) {
    throw new Error('New password must be at least 8 characters long.');
  }
  if (!currentPassword) {
    throw new Error('Enter your current password to confirm this change.');
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function signOutAdmin() {
  return signOut(auth);
}

export function isVerifiedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean
): boolean {
  return Boolean(emailVerified && email && email.toLowerCase() === ADMIN_EMAIL);
}

export function readableAuthError(err: unknown): string {
  const code = (err as {code?: string})?.code || '';
  const message = err instanceof Error ? err.message : String(err);
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid administrator email or password for database access.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes before retrying.';
    case 'auth/operation-not-allowed':
      return 'Email/Password authentication is not enabled yet in Firebase Console. Enable it under Authentication → Sign-in method to sync Firestore and Storage writes or send recovery emails.';
    case 'auth/requires-recent-login':
      return 'For security, please sign out and sign back in before changing your password.';
    case 'auth/weak-password':
      return 'Choose a stronger password with at least 8 characters.';
    case 'auth/network-request-failed':
      return 'Network error communicating with authentication services. Check your connection and retry.';
    default:
      return message || 'Authentication request failed.';
  }
}
