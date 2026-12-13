import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GithubAuthProvider,
  GoogleAuthProvider,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();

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

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }
  const token = await user.getIdToken();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}

export interface PrivateFirestoreProfilePayload {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  locationAddress?: string;
  locationCity?: string;
  locationRegion?: string;
  locationCountry?: string;
  bio?: string;
  avatarPreset?: string;
  avatarBg?: string;
  avatarIcon?: string;
  sharingConsent?: boolean;
  provider?: 'password' | 'google' | 'github';
  activePhase?: number;
}

export async function syncAuroraUserProfile(
  user: User,
  details: PrivateFirestoreProfilePayload
): Promise<void> {
  if (!user.emailVerified || !user.email) {
    return;
  }

  const profilePath = `users/${user.uid}/private/profile`;
  const profileRef = doc(db, 'users', user.uid, 'private', 'profile');

  try {
    const existingSnap = await getDoc(profileRef);
    const safeFirst = details.firstName.trim().slice(0, 80) || 'Aurora';
    const safeLast = details.lastName.trim().slice(0, 80) || 'Member';
    const safeEmail = user.email.trim().slice(0, 254);
    const safePhase = Math.min(3, Math.max(1, Math.trunc(details.activePhase ?? 1)));
    const safeProvider = details.provider ?? 'password';

    const optionalFields: Record<string, string | boolean> = {};
    if (typeof details.dateOfBirth === 'string') {
      optionalFields['dateOfBirth'] = details.dateOfBirth.trim().slice(0, 20);
    }
    if (typeof details.locationAddress === 'string') {
      optionalFields['locationAddress'] = details.locationAddress.trim().slice(0, 300);
    }
    if (typeof details.locationCity === 'string') {
      optionalFields['locationCity'] = details.locationCity.trim().slice(0, 120);
    }
    if (typeof details.locationRegion === 'string') {
      optionalFields['locationRegion'] = details.locationRegion.trim().slice(0, 120);
    }
    if (typeof details.locationCountry === 'string') {
      optionalFields['locationCountry'] = details.locationCountry.trim().slice(0, 120);
    }
    if (typeof details.bio === 'string') {
      optionalFields['bio'] = details.bio.trim().slice(0, 500);
    }
    if (typeof details.avatarPreset === 'string') {
      optionalFields['avatarPreset'] = details.avatarPreset.trim().slice(0, 40);
    }
    if (typeof details.avatarBg === 'string') {
      optionalFields['avatarBg'] = details.avatarBg.trim().slice(0, 32);
    }
    if (typeof details.avatarIcon === 'string') {
      optionalFields['avatarIcon'] = details.avatarIcon.trim().slice(0, 32);
    }

    if (!existingSnap.exists()) {
      await setDoc(profileRef, {
        uid: user.uid,
        firstName: safeFirst,
        lastName: safeLast,
        email: safeEmail,
        provider: safeProvider,
        activePhase: safePhase,
        sharingConsent: false,
        ...optionalFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        profileRef,
        {
          firstName: safeFirst,
          lastName: safeLast,
          activePhase: safePhase,
          ...(typeof details.sharingConsent === 'boolean'
            ? { sharingConsent: details.sharingConsent }
            : {}),
          ...optionalFields,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function syncUserToCloudSql(details?: {
  firstName?: string;
  lastName?: string;
  provider?: string;
}): Promise<{ isOwner: boolean }> {
  try {
    const res = await authFetch('/api/auth/sync', {
      method: 'POST',
      body: JSON.stringify(details ?? {}),
    });
    if (!res.ok) {
      return { isOwner: false };
    }
    const data = (await res.json()) as { isOwner?: boolean };
    return { isOwner: Boolean(data.isOwner) };
  } catch {
    return { isOwner: false };
  }
}
