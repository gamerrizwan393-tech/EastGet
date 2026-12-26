import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AdSlotConfig,
  ContentSettings,
  CreatorTool,
  DownloadRecord,
  PlatformInfo,
  SystemSettings,
  ThemeSettings,
  UserAccount,
  WebsiteSettings,
} from '../types';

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

const app = initializeApp(firebaseConfig);

// CRITICAL: pass explicit firestoreDatabaseId from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAP_ADMIN_EMAIL = 'gamerrizwan393@gmail.com';

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export async function signInWithGoogleFirebase(): Promise<FirebaseUser> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signInEmailFirebase(email: string, password: string): Promise<FirebaseUser> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signUpEmailFirebase(email: string, password: string): Promise<FirebaseUser> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Verification email optional if provider limits apply
  }
  return cred.user;
}

export async function resetPasswordFirebase(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

function safeRemoteUrl(url: string, fallback: string): string {
  if (!url) return fallback;
  if (url.startsWith('data:')) return fallback; // Never store base64 blobs in Firestore
  return url.slice(0, 1024);
}

export async function upsertUserProfileToCloud(
  fbUser: FirebaseUser,
  account: UserAccount,
  favoriteToolIds: string[],
  isAdminFlag: boolean
): Promise<void> {
  const path = `users/${fbUser.uid}`;
  try {
    const ref = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        userId: fbUser.uid,
        fullName: (account.fullName || fbUser.displayName || 'Creator').slice(0, 100),
        username: (account.username || (fbUser.email || 'creator').split('@')[0]).replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 40) || 'creator',
        email: (fbUser.email || account.email).slice(0, 160),
        bio: (account.bio || '').slice(0, 500),
        avatarUrl: safeRemoteUrl(account.avatarUrl, './assets/aistudio/download_503670f1.jpeg'),
        coverUrl: safeRemoteUrl(account.coverUrl, ''),
        joinDate: account.joinDate.slice(0, 32),
        role: isAdminFlag ? 'Super Admin' : 'User',
        status: 'Active',
        downloadsCount: Math.max(0, account.downloadsCount || 0),
        conversionsCount: Math.max(0, account.conversionsCount || 0),
        verified: Boolean(fbUser.emailVerified),
        favoriteToolIds: favoriteToolIds.slice(0, 50),
        notifications: account.notifications,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserProfileFromCloud(uid: string): Promise<(Partial<UserAccount> & { favoriteToolIds?: string[] }) | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      id: uid,
      fullName: d.fullName,
      username: d.username,
      email: d.email,
      bio: d.bio,
      avatarUrl: d.avatarUrl,
      coverUrl: d.coverUrl,
      joinDate: d.joinDate,
      role: d.role,
      status: d.status,
      downloadsCount: d.downloadsCount ?? 0,
      conversionsCount: d.conversionsCount ?? 0,
      verified: Boolean(d.verified),
      notifications: d.notifications,
      favoriteToolIds: Array.isArray(d.favoriteToolIds) ? d.favoriteToolIds : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileInCloud(
  uid: string,
  updates: Partial<Pick<UserAccount, 'fullName' | 'username' | 'email' | 'bio' | 'avatarUrl' | 'coverUrl'>>
): Promise<void> {
  const path = `users/${uid}`;
  const cleaned: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.fullName !== undefined) cleaned.fullName = updates.fullName.slice(0, 100);
  if (updates.username !== undefined) cleaned.username = updates.username.slice(0, 40);
  if (updates.email !== undefined) cleaned.email = updates.email.slice(0, 160);
  if (updates.bio !== undefined) cleaned.bio = updates.bio.slice(0, 500);
  if (updates.avatarUrl !== undefined && !updates.avatarUrl.startsWith('data:')) {
    cleaned.avatarUrl = updates.avatarUrl.slice(0, 1024);
  }
  if (updates.coverUrl !== undefined && !updates.coverUrl.startsWith('data:')) {
    cleaned.coverUrl = updates.coverUrl.slice(0, 1024);
  }
  try {
    await updateDoc(doc(db, 'users', uid), cleaned);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserFavoritesInCloud(uid: string, favoriteToolIds: string[]): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      favoriteToolIds: favoriteToolIds.slice(0, 50),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserNotificationsInCloud(
  uid: string,
  notifications: UserAccount['notifications']
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      notifications,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserDownloadsFromCloud(uid: string): Promise<DownloadRecord[]> {
  const path = `users/${uid}/downloads`;
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        userId: d.userId,
        title: d.title,
        platform: d.platform,
        originalUrl: d.originalUrl,
        thumbnail: d.thumbnail || '',
        duration: d.duration || '0:00',
        quality: d.quality,
        format: d.format,
        fileSize: d.fileSize || '—',
        dateTime: d.dateTime || '',
        favorite: Boolean(d.favorite),
        saved: Boolean(d.saved),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDownloadToCloud(uid: string, record: DownloadRecord): Promise<void> {
  const path = `users/${uid}/downloads/${record.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'downloads', record.id), {
      userId: uid,
      title: record.title.slice(0, 240),
      platform: record.platform,
      originalUrl: record.originalUrl.slice(0, 1024),
      thumbnail: safeRemoteUrl(record.thumbnail, ''),
      duration: record.duration.slice(0, 32),
      quality: record.quality.slice(0, 32),
      format: record.format,
      fileSize: record.fileSize.slice(0, 32),
      dateTime: record.dateTime.slice(0, 40),
      favorite: Boolean(record.favorite),
      saved: Boolean(record.saved),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDownloadFlagsInCloud(
  uid: string,
  downloadId: string,
  flags: { favorite: boolean; saved: boolean }
): Promise<void> {
  const path = `users/${uid}/downloads/${downloadId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'downloads', downloadId), {
      favorite: flags.favorite,
      saved: flags.saved,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDownloadFromCloud(uid: string, downloadId: string): Promise<void> {
  const path = `users/${uid}/downloads/${downloadId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'downloads', downloadId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteConfigToCloud(
  key: 'website' | 'theme' | 'content',
  data: WebsiteSettings | ThemeSettings | ContentSettings
): Promise<void> {
  const path = `siteConfig/${key}`;
  try {
    await setDoc(doc(db, 'siteConfig', key), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdToCloud(ad: AdSlotConfig): Promise<void> {
  const path = `ads/${ad.id}`;
  try {
    await setDoc(doc(db, 'ads', ad.id), {
      name: ad.name.slice(0, 120),
      placement: ad.placement.slice(0, 40),
      sizeLabel: ad.sizeLabel.slice(0, 80),
      device: ad.device,
      enabled: ad.enabled,
      headline: ad.headline.slice(0, 160),
      description: ad.description.slice(0, 400),
      ctaLabel: ad.ctaLabel.slice(0, 60),
      ctaUrl: ad.ctaUrl.slice(0, 500),
      customCode: ad.customCode.slice(0, 4000),
      impressions: ad.impressions,
      clicks: ad.clicks,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdFromCloud(adId: string): Promise<void> {
  const path = `ads/${adId}`;
  try {
    await deleteDoc(doc(db, 'ads', adId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveToolToCloud(tool: CreatorTool): Promise<void> {
  const path = `tools/${tool.id}`;
  try {
    await setDoc(doc(db, 'tools', tool.id), {
      slug: tool.slug.slice(0, 80),
      name: tool.name.slice(0, 80),
      category: tool.category,
      shortDesc: tool.shortDesc.slice(0, 200),
      description: tool.description.slice(0, 600),
      iconName: tool.iconName.slice(0, 40),
      accentFrom: tool.accentFrom.slice(0, 20),
      accentTo: tool.accentTo.slice(0, 20),
      enabled: tool.enabled,
      order: tool.order,
      acceptedTypes: tool.acceptedTypes.slice(0, 80),
      acceptedLabel: tool.acceptedLabel.slice(0, 100),
      outputLabel: tool.outputLabel.slice(0, 100),
      usesCount: tool.usesCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteToolFromCloud(toolId: string): Promise<void> {
  const path = `tools/${toolId}`;
  try {
    await deleteDoc(doc(db, 'tools', toolId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePlatformToCloud(platform: PlatformInfo): Promise<void> {
  const path = `platforms/${platform.id}`;
  try {
    await setDoc(doc(db, 'platforms', platform.id), {
      name: platform.name.slice(0, 60),
      tagline: platform.tagline.slice(0, 100),
      description: platform.description.slice(0, 500),
      accentHex: platform.accentHex.slice(0, 20),
      secondaryHex: platform.secondaryHex.slice(0, 20),
      enabled: platform.enabled,
      dailyLimit: platform.dailyLimit,
      maxQuality: platform.maxQuality.slice(0, 16),
      formats: platform.formats.slice(0, 10),
      sampleUrls: platform.sampleUrls.slice(0, 10),
      domains: platform.domains.slice(0, 20),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSystemConfigToCloud(system: SystemSettings): Promise<void> {
  const path = 'systemConfig/settings';
  try {
    await setDoc(doc(db, 'systemConfig', 'settings'), {
      ...system,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitContactMessageToCloud(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = `msg_${Date.now()}`;
  const path = `contactMessages/${id}`;
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: payload.name.trim().slice(0, 100),
      email: payload.email.trim().slice(0, 160),
      subject: payload.subject.trim().slice(0, 160),
      message: payload.message.trim().slice(0, 2000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserCountsInCloud(
  uid: string,
  counts: { downloadsCount?: number; conversionsCount?: number }
): Promise<void> {
  const path = `users/${uid}`;
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof counts.downloadsCount === 'number') {
    payload.downloadsCount = Math.max(0, counts.downloadsCount);
  }
  if (typeof counts.conversionsCount === 'number') {
    payload.conversionsCount = Math.max(0, counts.conversionsCount);
  }
  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserProfileFromCloud(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublicConfigFromCloud(): Promise<{
  website?: Partial<WebsiteSettings>;
  theme?: Partial<ThemeSettings>;
  content?: Partial<ContentSettings>;
}> {
  const result: {
    website?: Partial<WebsiteSettings>;
    theme?: Partial<ThemeSettings>;
    content?: Partial<ContentSettings>;
  } = {};
  try {
    const snap = await getDocs(query(collection(db, 'siteConfig'), limit(10)));
    snap.forEach((docSnap) => {
      const data = { ...docSnap.data() } as Record<string, unknown>;
      delete data.updatedAt;
      if (docSnap.id === 'website') result.website = data as Partial<WebsiteSettings>;
      if (docSnap.id === 'theme') result.theme = data as Partial<ThemeSettings>;
      if (docSnap.id === 'content') result.content = data as Partial<ContentSettings>;
    });
  } catch {
    // Public config falls back cleanly to local defaults when empty or offline
  }
  return result;
}

export async function fetchPublicAdsFromCloud(): Promise<AdSlotConfig[] | null> {
  try {
    const snap = await getDocs(query(collection(db, 'ads'), limit(50)));
    if (snap.empty) return null;
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        name: d.name,
        placement: d.placement,
        sizeLabel: d.sizeLabel || '',
        device: d.device || 'all',
        enabled: Boolean(d.enabled),
        headline: d.headline || '',
        description: d.description || '',
        ctaLabel: d.ctaLabel || '',
        ctaUrl: d.ctaUrl || '',
        customCode: d.customCode || '',
        impressions: Number(d.impressions || 0),
        clicks: Number(d.clicks || 0),
      } as AdSlotConfig;
    });
  } catch {
    return null;
  }
}

export async function fetchPublicToolsFromCloud(): Promise<CreatorTool[] | null> {
  try {
    const snap = await getDocs(query(collection(db, 'tools'), limit(50)));
    if (snap.empty) return null;
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        slug: d.slug,
        name: d.name,
        category: d.category,
        shortDesc: d.shortDesc || '',
        description: d.description || '',
        iconName: d.iconName || 'Sparkles',
        accentFrom: d.accentFrom || '#6BD8EF',
        accentTo: d.accentTo || '#B084F5',
        enabled: Boolean(d.enabled),
        order: Number(d.order || 0),
        acceptedTypes: d.acceptedTypes || '*/*',
        acceptedLabel: d.acceptedLabel || '',
        outputLabel: d.outputLabel || '',
        usesCount: Number(d.usesCount || 0),
      } as CreatorTool;
    });
  } catch {
    return null;
  }
}

export async function fetchPublicPlatformsFromCloud(): Promise<PlatformInfo[] | null> {
  try {
    const snap = await getDocs(query(collection(db, 'platforms'), limit(20)));
    if (snap.empty) return null;
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        name: d.name,
        tagline: d.tagline || '',
        description: d.description || '',
        accentHex: d.accentHex || '#6BD8EF',
        secondaryHex: d.secondaryHex || '#B084F5',
        enabled: Boolean(d.enabled),
        dailyLimit: Number(d.dailyLimit || 0),
        maxQuality: d.maxQuality || '1080p',
        formats: Array.isArray(d.formats) ? d.formats : ['MP4', 'MP3'],
        sampleUrls: Array.isArray(d.sampleUrls) ? d.sampleUrls : [],
        domains: Array.isArray(d.domains) ? d.domains : [],
      } as PlatformInfo;
    });
  } catch {
    return null;
  }
}

