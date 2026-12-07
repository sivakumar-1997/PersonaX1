import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db } from './firebase';
import type {
  ExampleCompany,
  IcpFormInput,
  IcpResult,
  ProviderConfig,
  SavedIcpProfile,
} from '../types/icp';
import {
  BLUEPRINT_LIMITS,
  normalizeExampleCompanies,
  normalizeProviderConfig,
  normalizeUrl,
  sanitizeExampleCompaniesList,
  sanitizeProfileForFirestore,
} from '../utils/icpLogic';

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

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const email = (user.email ?? '').trim().slice(0, 254);
  const displayName = (user.displayName ?? '').trim().slice(0, 120);

  if (!email) return;

  try {
    let snap;
    try {
      snap = await getDocFromServer(userRef);
    } catch {
      snap = await getDoc(userRef);
    }

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (existing?.email !== email || (existing?.displayName ?? '') !== displayName) {
        await updateDoc(userRef, {
          email,
          displayName,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function generateSafeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `icp_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export async function saveIcpProfile(
  uid: string,
  input: IcpFormInput,
  result: IcpResult
): Promise<string> {
  if (auth.currentUser && auth.currentUser.uid === uid) {
    await ensureUserProfile(auth.currentUser);
  }

  const profileId = generateSafeId();
  const path = `users/${uid}/icpProfiles/${profileId}`;
  const sanitized = sanitizeProfileForFirestore(uid, input, result);

  try {
    await setDoc(doc(db, 'users', uid, 'icpProfiles', profileId), {
      ...sanitized,
      createdAt: serverTimestamp(),
    });
    return profileId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToSavedProfiles(
  uid: string,
  onData: (profiles: SavedIcpProfile[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = `users/${uid}/icpProfiles`;
  const q = query(
    collection(db, 'users', uid, 'icpProfiles'),
    where('ownerId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavedIcpProfile[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          const ts = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            ownerId: String(data.ownerId ?? uid),
            productName: String(data.productName ?? ''),
            productUrl: String(data.productUrl ?? ''),
            featuresAndPricing: String(data.featuresAndPricing ?? ''),
            existingCustomers: String(data.existingCustomers ?? ''),
            summary: data.summary,
            personas: Array.isArray(data.personas)
              ? data.personas.map((p: Record<string, unknown>) => ({
                  buyerType: String(p?.buyerType ?? 'Buyer'),
                  roleTitle: String(p?.roleTitle ?? 'Stakeholder'),
                  topPainPoints: Array.isArray(p?.topPainPoints)
                    ? p.topPainPoints.map(String)
                    : [],
                  likelyObjections: Array.isArray(p?.likelyObjections)
                    ? p.likelyObjections.map(String)
                    : [],
                  oneLinePitch: String(p?.oneLinePitch ?? ''),
                  reasonBehindChoice: String(p?.reasonBehindChoice ?? ''),
                }))
              : [],
            exampleCompanies: normalizeExampleCompanies(data.exampleCompanies),
            reasoningBreakdown: Array.isArray(data.reasoningBreakdown)
              ? data.reasoningBreakdown
              : [],
            sources: Array.isArray(data.sources) ? data.sources : [],
            createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs)
        .slice(0, 20);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function deleteSavedProfile(uid: string, profileId: string): Promise<void> {
  const path = `users/${uid}/icpProfiles/${profileId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'icpProfiles', profileId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateIcpProfileCompanies(
  uid: string,
  profileId: string,
  companies: ExampleCompany[]
): Promise<void> {
  const path = `users/${uid}/icpProfiles/${profileId}`;
  const sanitized = sanitizeExampleCompaniesList(companies);
  try {
    await updateDoc(doc(db, 'users', uid, 'icpProfiles', profileId), {
      exampleCompanies: sanitized,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadProviderConfig(uid: string): Promise<ProviderConfig | null> {
  const path = `users/${uid}/settings/provider`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'settings', 'provider'));
    if (!snap.exists()) {
      return null;
    }
    return normalizeProviderConfig(snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveProviderConfig(
  uid: string,
  config: ProviderConfig
): Promise<void> {
  const path = `users/${uid}/settings/provider`;
  const normalized = normalizeProviderConfig(config);
  try {
    await setDoc(doc(db, 'users', uid, 'settings', 'provider'), {
      ownerId: uid,
      provider: normalized.provider,
      model: normalized.model,
      baseUrl: normalized.baseUrl,
      searchAdapter: normalized.searchAdapter,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadDemoProduct(uid: string): Promise<IcpFormInput | null> {
  const path = `users/${uid}/settings/demoProduct`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'settings', 'demoProduct'));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return {
      productName: String(data.productName ?? ''),
      productUrl: String(data.productUrl ?? ''),
      featuresAndPricing: String(data.featuresAndPricing ?? ''),
      existingCustomers: String(data.existingCustomers ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDemoProduct(
  uid: string,
  input: IcpFormInput
): Promise<void> {
  const path = `users/${uid}/settings/demoProduct`;
  try {
    await setDoc(doc(db, 'users', uid, 'settings', 'demoProduct'), {
      ownerId: uid,
      productName: input.productName.trim().slice(0, BLUEPRINT_LIMITS.productNameMax),
      productUrl: normalizeUrl(input.productUrl).slice(0, BLUEPRINT_LIMITS.productUrlMax),
      featuresAndPricing: input.featuresAndPricing
        .trim()
        .slice(0, BLUEPRINT_LIMITS.featuresAndPricingMax),
      existingCustomers: input.existingCustomers
        .trim()
        .slice(0, BLUEPRINT_LIMITS.existingCustomersMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetDemoProduct(uid: string): Promise<void> {
  const path = `users/${uid}/settings/demoProduct`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'settings', 'demoProduct'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
