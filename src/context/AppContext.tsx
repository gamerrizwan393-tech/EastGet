import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  deleteAdFromCloud,
  deleteDownloadFromCloud,
  deleteToolFromCloud,
  deleteUserProfileFromCloud,
  fetchPublicAdsFromCloud,
  fetchPublicConfigFromCloud,
  fetchPublicPlatformsFromCloud,
  fetchPublicToolsFromCloud,
  fetchUserDownloadsFromCloud,
  fetchUserProfileFromCloud,
  resetPasswordFirebase,
  saveAdToCloud,
  saveDownloadToCloud,
  savePlatformToCloud,
  saveSiteConfigToCloud,
  saveSystemConfigToCloud,
  saveToolToCloud,
  signInEmailFirebase,
  signInWithGoogleFirebase,
  signOutFirebase,
  signUpEmailFirebase,
  testConnection,
  updateDownloadFlagsInCloud,
  updateUserCountsInCloud,
  updateUserFavoritesInCloud,
  updateUserNotificationsInCloud,
  updateUserProfileInCloud,
  upsertUserProfileToCloud,
} from '../lib/firebase';
import {
  DEFAULT_THEME,
  INITIAL_ADS,
  INITIAL_CONTENT,
  INITIAL_HISTORY,
  INITIAL_PLATFORMS,
  INITIAL_SYSTEM_SETTINGS,
  INITIAL_TOOLS,
  INITIAL_USERS,
  INITIAL_WEBSITE_SETTINGS,
} from '../data/seedData';
import type {
  AdminSection,
  AdSlotConfig,
  AppRoute,
  ConfirmDialogState,
  ContentSettings,
  CreatorTool,
  DownloadRecord,
  PlatformId,
  PlatformInfo,
  ProfileTab,
  SystemSettings,
  ThemeSettings,
  ToastItem,
  UserAccount,
  WebsiteSettings,
} from '../types';

const STORAGE_KEY = 'easyget_state_v1';

interface PersistedState {
  darkMode: boolean;
  users: UserAccount[];
  currentUserId: string | null;
  history: DownloadRecord[];
  favoriteToolIds: string[];
  platforms: PlatformInfo[];
  tools: CreatorTool[];
  ads: AdSlotConfig[];
  website: WebsiteSettings;
  theme: ThemeSettings;
  content: ContentSettings;
  system: SystemSettings;
  pendingVerifyEmail: string;
}

function loadInitialState(): PersistedState {
  const fallback: PersistedState = {
    darkMode: true,
    users: INITIAL_USERS,
    currentUserId: 'usr_creator_1',
    history: INITIAL_HISTORY,
    favoriteToolIds: ['tool_1', 'tool_3', 'tool_6', 'tool_9', 'tool_10'],
    platforms: INITIAL_PLATFORMS,
    tools: INITIAL_TOOLS,
    ads: INITIAL_ADS,
    website: INITIAL_WEBSITE_SETTINGS,
    theme: DEFAULT_THEME,
    content: INITIAL_CONTENT,
    system: INITIAL_SYSTEM_SETTINGS,
    pendingVerifyEmail: '',
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...fallback,
      ...parsed,
      website: { ...INITIAL_WEBSITE_SETTINGS, ...(parsed.website || {}) },
      theme: { ...DEFAULT_THEME, ...(parsed.theme || {}) },
      content: { ...INITIAL_CONTENT, ...(parsed.content || {}) },
      system: { ...INITIAL_SYSTEM_SETTINGS, ...(parsed.system || {}) },
    };
  } catch {
    return fallback;
  }
}

const VALID_ROUTES: AppRoute[] = [
  'home',
  'downloader',
  'downloader-youtube',
  'downloader-facebook',
  'downloader-tiktok',
  'downloader-instagram',
  'tools',
  'tool-detail',
  'history',
  'favorites',
  'profile',
  'profile-edit',
  'settings',
  'login',
  'signup',
  'forgot-password',
  'verify-email',
  'admin-login',
  'admin',
  'contact',
  'faq',
  'privacy',
  'terms',
  'maintenance',
  '404',
];

function parseHash(): { route: AppRoute; param: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home', param: null };
  const [head, rest] = raw.split('/');
  if (head === 'tool' && rest) return { route: 'tool-detail', param: rest };
  if (VALID_ROUTES.includes(head as AppRoute)) {
    return { route: head as AppRoute, param: rest || null };
  }
  return { route: '404', param: raw };
}

interface AppContextValue {
  route: AppRoute;
  routeParam: string | null;
  navigate: (route: AppRoute, param?: string | null) => void;
  pendingDownloaderUrl: string;
  setPendingDownloaderUrl: (url: string) => void;
  adminSection: AdminSection;
  setAdminSection: (section: AdminSection) => void;
  profileTab: ProfileTab;
  setProfileTab: (tab: ProfileTab) => void;

  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;

  users: UserAccount[];
  currentUser: UserAccount | null;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  firebaseConnected: boolean;
  isFirebaseSignedIn: boolean;
  isAdminAuthorized: boolean;
  login: (identifier: string, password: string) => { ok: boolean; error?: string; user?: UserAccount };
  loginWithGoogle: () => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  loginWithFirebaseEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  signup: (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) => { ok: boolean; error?: string };
  signupWithFirebaseEmail: (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  sendFirebasePasswordReset: (email: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<UserAccount>) => void;
  changePassword: (current: string, next: string) => { ok: boolean; error?: string };
  deleteCurrentAccount: () => void;
  pendingVerifyEmail: string;
  setPendingVerifyEmail: (email: string) => void;
  verifyEmail: () => void;

  history: DownloadRecord[];
  userHistory: DownloadRecord[];
  addDownloadRecord: (record: Omit<DownloadRecord, 'id' | 'dateTime' | 'userId'>) => DownloadRecord;
  toggleFavorite: (id: string) => void;
  toggleSaved: (id: string) => void;
  deleteHistoryItem: (id: string) => void;
  clearUserHistory: () => void;

  favoriteToolIds: string[];
  toggleFavoriteTool: (toolId: string) => void;

  platforms: PlatformInfo[];
  updatePlatform: (id: PlatformId, updates: Partial<PlatformInfo>) => void;

  tools: CreatorTool[];
  addTool: (tool: Omit<CreatorTool, 'id' | 'usesCount' | 'order'>) => void;
  updateTool: (id: string, updates: Partial<CreatorTool>) => void;
  deleteTool: (id: string) => void;
  reorderTool: (id: string, direction: 'up' | 'down') => void;
  incrementToolUse: (id: string) => void;

  ads: AdSlotConfig[];
  addAd: (ad: Omit<AdSlotConfig, 'id' | 'impressions' | 'clicks'>) => void;
  updateAd: (id: string, updates: Partial<AdSlotConfig>) => void;
  deleteAd: (id: string) => void;

  website: WebsiteSettings;
  updateWebsite: (updates: Partial<WebsiteSettings>) => void;

  theme: ThemeSettings;
  updateTheme: (updates: Partial<ThemeSettings>) => void;
  resetTheme: () => void;

  content: ContentSettings;
  updateContent: (updates: Partial<ContentSettings>) => void;

  system: SystemSettings;
  updateSystem: (updates: Partial<SystemSettings>) => void;
  logActivity: (action: string, target: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (json: string) => { ok: boolean; error?: string };

  // Admin user ops
  updateUserByAdmin: (id: string, updates: Partial<UserAccount>) => void;
  deleteUserByAdmin: (id: string) => void;

  // UI helpers
  toasts: ToastItem[];
  notify: (type: ToastItem['type'], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
  confirmDialog: ConfirmDialogState | null;
  askConfirm: (options: Omit<ConfirmDialogState, 'open'>) => void;
  closeConfirm: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [initialHash] = useState(() => parseHash());
  const [route, setRoute] = useState<AppRoute>(initialHash.route);
  const [routeParam, setRouteParam] = useState<string | null>(initialHash.param);
  const [pendingDownloaderUrl, setPendingDownloaderUrl] = useState('');
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard');
  const [profileTab, setProfileTab] = useState<ProfileTab>('overview');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firebaseConnected, setFirebaseConnected] = useState(false);
  const stateRef = useRef<PersistedState>(state);
  const themeSyncTimerRef = useRef<number | null>(null);
  stateRef.current = state;

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota full — ignore gracefully
    }
  }, [state]);

  // Verify Firestore connection and load any published public config once on mount
  useEffect(() => {
    let active = true;
    testConnection().then((ok) => {
      if (active) setFirebaseConnected(ok);
    });
    Promise.all([
      fetchPublicConfigFromCloud(),
      fetchPublicAdsFromCloud(),
      fetchPublicToolsFromCloud(),
      fetchPublicPlatformsFromCloud(),
    ])
      .then(([cfg, cloudAds, cloudTools, cloudPlatforms]) => {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          website: cfg.website ? { ...prev.website, ...cfg.website } : prev.website,
          theme: cfg.theme ? { ...prev.theme, ...cfg.theme } : prev.theme,
          content: cfg.content ? { ...prev.content, ...cfg.content } : prev.content,
          ads: cloudAds && cloudAds.length > 0 ? cloudAds : prev.ads,
          tools: cloudTools && cloudTools.length > 0 ? cloudTools : prev.tools,
          platforms: cloudPlatforms && cloudPlatforms.length > 0 ? cloudPlatforms : prev.platforms,
        }));
      })
      .catch(() => {
        // Offline or unseeded Firestore — stay on local state gracefully
      });
    return () => {
      active = false;
      if (themeSyncTimerRef.current) {
        window.clearTimeout(themeSyncTimerRef.current);
      }
    };
  }, []);

  // Listen to Firebase Auth state and hydrate cloud profile + download history
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);
      if (!fbUser) return;

      const isBootstrap = Boolean(fbUser.emailVerified && fbUser.email === BOOTSTRAP_ADMIN_EMAIL);
      const baseEmail = (fbUser.email || 'creator@easyget.app').toLowerCase();
      const baseUsername =
        baseEmail.split('@')[0].replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 40) || 'creator';
      const baseAccount: UserAccount = {
        id: fbUser.uid,
        fullName: fbUser.displayName || baseUsername,
        username: baseUsername,
        email: baseEmail,
        password: '',
        role: isBootstrap ? 'Super Admin' : 'User',
        status: 'Active',
        bio: 'EasyGet creator saving authorized media and crafting content.',
        avatarUrl: fbUser.photoURL || stateRef.current.website.logoUrl,
        coverUrl: INITIAL_USERS[1].coverUrl,
        joinDate: new Date().toISOString().slice(0, 10),
        downloadsCount: 0,
        conversionsCount: 0,
        verified: Boolean(fbUser.emailVerified),
        notifications: {
          downloadComplete: true,
          toolUpdates: true,
          securityAlerts: true,
          productNews: false,
        },
      };

      try {
        await upsertUserProfileToCloud(fbUser, baseAccount, stateRef.current.favoriteToolIds, isBootstrap);
        const [cloudProfile, cloudDownloads] = await Promise.all([
          fetchUserProfileFromCloud(fbUser.uid),
          fetchUserDownloadsFromCloud(fbUser.uid),
        ]);

        const mergedUser: UserAccount = {
          ...baseAccount,
          ...(cloudProfile || {}),
          id: fbUser.uid,
          role: isBootstrap ? 'Super Admin' : (cloudProfile?.role || baseAccount.role),
          verified: Boolean(fbUser.emailVerified || cloudProfile?.verified),
          notifications: cloudProfile?.notifications || baseAccount.notifications,
        };

        setState((prev) => {
          const otherUsers = prev.users.filter((u) => u.id !== fbUser.uid);
          const otherHistory = prev.history.filter((h) => h.userId !== fbUser.uid);
          return {
            ...prev,
            users: [mergedUser, ...otherUsers],
            currentUserId: fbUser.uid,
            history: [...cloudDownloads, ...otherHistory],
            favoriteToolIds:
              cloudProfile?.favoriteToolIds && cloudProfile.favoriteToolIds.length > 0
                ? cloudProfile.favoriteToolIds
                : prev.favoriteToolIds,
          };
        });
      } catch (err) {
        console.warn('Firebase profile hydration skipped:', err);
      }
    });
    return () => unsub();
  }, []);

  // Apply Dark/Light class + Live Theme CSS variables
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const t = state.theme;
    root.style.setProperty('--eg-pink-pastel', t.pastelPink);
    root.style.setProperty('--eg-pink-neon', t.neonPink);
    root.style.setProperty('--eg-purple', t.purple);
    root.style.setProperty('--eg-periwinkle', t.periwinkle);
    root.style.setProperty('--eg-cyan', t.cyan);
    root.style.setProperty('--eg-dark-bg', t.darkBg);
    root.style.setProperty('--eg-dark-card', t.darkCard);
    root.style.setProperty('--eg-light-bg', t.lightBg);
    root.style.setProperty('--eg-light-card', t.lightCard);
    root.style.setProperty('--eg-btn-radius', `${t.buttonRadius}px`);
    root.style.setProperty('--eg-font-display', `"${t.fontFamily}", system-ui, sans-serif`);
    root.style.setProperty(
      '--eg-font-body',
      t.fontFamily === 'Outfit' ? '"Plus Jakarta Sans", system-ui, sans-serif' : `"${t.fontFamily}", system-ui, sans-serif`
    );

    if (t.buttonStyle === 'solid') {
      root.style.setProperty('--eg-gradient-primary', t.periwinkle);
    } else if (t.buttonStyle === 'neon-outline') {
      root.style.setProperty(
        '--eg-gradient-primary',
        `linear-gradient(135deg, ${t.cyan} 0%, ${t.neonPink} 100%)`
      );
    } else {
      root.style.setProperty(
        '--eg-gradient-primary',
        `linear-gradient(135deg, ${t.cyan} 0%, ${t.periwinkle} 36%, ${t.purple} 70%, ${t.neonPink} 100%)`
      );
    }
  }, [state.darkMode, state.theme]);

  // Sync document title from website settings
  useEffect(() => {
    document.title = state.website.seoTitle || `${state.website.siteName} — ${state.website.tagline}`;
  }, [state.website.siteName, state.website.tagline, state.website.seoTitle]);

  // Hash navigation listener
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setRouteParam(parsed.param);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, param?: string | null) => {
    const nextHash =
      nextRoute === 'home'
        ? '#/'
        : nextRoute === 'tool-detail' && param
          ? `#/tool/${param}`
          : `#/${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);
    setRouteParam(param ?? null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const notify = useCallback((type: ToastItem['type'], title: string, message?: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const askConfirm = useCallback((options: Omit<ConfirmDialogState, 'open'>) => {
    setConfirmDialog({ ...options, open: true });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId]
  );

  const isBootstrapAdmin = useMemo(
    () => Boolean(firebaseUser && firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL),
    [firebaseUser]
  );

  const isAdminAuthorized = useMemo(
    () =>
      Boolean(
        isBootstrapAdmin ||
          (currentUser &&
            currentUser.status === 'Active' &&
            (currentUser.role === 'Super Admin' || currentUser.role === 'Admin' || currentUser.role === 'Moderator'))
      ),
    [currentUser, isBootstrapAdmin]
  );

  const canSyncAdmin = useCallback(() => {
    if (!auth.currentUser) return false;
    if (auth.currentUser.emailVerified && auth.currentUser.email === BOOTSTRAP_ADMIN_EMAIL) return true;
    const activeUser = stateRef.current.users.find((u) => u.id === auth.currentUser?.uid);
    return Boolean(
      activeUser &&
        activeUser.status === 'Active' &&
        (activeUser.role === 'Super Admin' || activeUser.role === 'Admin' || activeUser.role === 'Moderator')
    );
  }, []);

  const userHistory = useMemo(() => {
    if (!currentUser) return state.history.slice(0, 12);
    return state.history.filter((item) => item.userId === currentUser.id);
  }, [state.history, currentUser]);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setDarkMode = useCallback((dark: boolean) => {
    setState((prev) => ({ ...prev, darkMode: dark }));
  }, []);

  const nowStamp = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const logActivity = useCallback((action: string, target: string) => {
    setState((prev) => {
      const actorUser = prev.users.find((u) => u.id === prev.currentUserId);
      const entry = {
        id: `act_${Date.now()}`,
        timestamp: nowStamp(),
        actor: actorUser?.fullName || 'System',
        role: actorUser?.role || 'Super Admin',
        action,
        target,
      };
      return {
        ...prev,
        system: {
          ...prev.system,
          activityLogs: [entry, ...prev.system.activityLogs].slice(0, 60),
        },
      };
    });
  }, []);

  const login = useCallback((identifier: string, password: string) => {
    const clean = identifier.trim().toLowerCase();
    if (!clean || !password) {
      return { ok: false, error: 'Please enter both username/email and password.' };
    }
    const found = state.users.find(
      (u) => u.email.toLowerCase() === clean || u.username.toLowerCase() === clean
    );
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid credentials. Check your username/email and password.' };
    }
    if (found.status === 'Banned') {
      return { ok: false, error: 'This account has been banned by an administrator.' };
    }
    if (found.status === 'Suspended') {
      return { ok: false, error: 'This account is temporarily suspended. Contact support.' };
    }
    setState((prev) => ({ ...prev, currentUserId: found.id }));
    return { ok: true, user: found };
  }, [state.users]);

  const signup = useCallback(
    (payload: { fullName: string; username: string; email: string; password: string }) => {
      const email = payload.email.trim().toLowerCase();
      const username = payload.username.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      if (state.users.some((u) => u.username.toLowerCase() === username)) {
        return { ok: false, error: 'That username is already taken.' };
      }
      const newUser: UserAccount = {
        id: `usr_${Date.now()}`,
        fullName: payload.fullName.trim(),
        username,
        email,
        password: payload.password,
        role: 'User',
        status: 'Active',
        bio: 'EasyGet creator saving authorized media and crafting content.',
        avatarUrl: state.website.logoUrl,
        coverUrl: INITIAL_USERS[1].coverUrl,
        joinDate: new Date().toISOString().slice(0, 10),
        downloadsCount: 0,
        conversionsCount: 0,
        verified: false,
        notifications: {
          downloadComplete: true,
          toolUpdates: true,
          securityAlerts: true,
          productNews: false,
        },
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
        pendingVerifyEmail: email,
      }));
      return { ok: true };
    },
    [state.users, state.website.logoUrl]
  );

  const loginWithGoogle = useCallback(async () => {
    try {
      const fbUser = await signInWithGoogleFirebase();
      const isBootstrap = Boolean(fbUser.emailVerified && fbUser.email === BOOTSTRAP_ADMIN_EMAIL);
      const email = (fbUser.email || '').toLowerCase();
      const username = email.split('@')[0].replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 40) || 'creator';
      const userObj: UserAccount = {
        id: fbUser.uid,
        fullName: fbUser.displayName || username,
        username,
        email,
        password: '',
        role: isBootstrap ? 'Super Admin' : 'User',
        status: 'Active',
        bio: 'EasyGet creator saving authorized media and crafting content.',
        avatarUrl: fbUser.photoURL || stateRef.current.website.logoUrl,
        coverUrl: INITIAL_USERS[1].coverUrl,
        joinDate: new Date().toISOString().slice(0, 10),
        downloadsCount: 0,
        conversionsCount: 0,
        verified: Boolean(fbUser.emailVerified),
        notifications: {
          downloadComplete: true,
          toolUpdates: true,
          securityAlerts: true,
          productNews: false,
        },
      };
      return { ok: true, user: userObj };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('popup-closed-by-user')) {
        return { ok: false, error: 'Sign-in popup was closed before completing.' };
      }
      return { ok: false, error: msg };
    }
  }, []);

  const loginWithFirebaseEmail = useCallback(async (email: string, password: string) => {
    try {
      const fbUser = await signInEmailFirebase(email.trim(), password);
      const isBootstrap = Boolean(fbUser.emailVerified && fbUser.email === BOOTSTRAP_ADMIN_EMAIL);
      const username = (fbUser.email || 'creator').split('@')[0];
      const userObj: UserAccount = {
        id: fbUser.uid,
        fullName: fbUser.displayName || username,
        username,
        email: fbUser.email || email,
        password: '',
        role: isBootstrap ? 'Super Admin' : 'User',
        status: 'Active',
        bio: '',
        avatarUrl: fbUser.photoURL || stateRef.current.website.logoUrl,
        coverUrl: INITIAL_USERS[1].coverUrl,
        joinDate: new Date().toISOString().slice(0, 10),
        downloadsCount: 0,
        conversionsCount: 0,
        verified: Boolean(fbUser.emailVerified),
        notifications: {
          downloadComplete: true,
          toolUpdates: true,
          securityAlerts: true,
          productNews: false,
        },
      };
      return { ok: true, user: userObj };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Firebase email sign-in failed.';
      if (msg.includes('operation-not-allowed')) {
        return {
          ok: false,
          error: 'Email/Password sign-in is not enabled in Firebase Console yet. Use Google Sign-In or enable Email/Password under Firebase Authentication.',
        };
      }
      return { ok: false, error: msg };
    }
  }, []);

  const signupWithFirebaseEmail = useCallback(
    async (payload: { fullName: string; username: string; email: string; password: string }) => {
      try {
        const fbUser = await signUpEmailFirebase(payload.email.trim(), payload.password);
        const newAccount: UserAccount = {
          id: fbUser.uid,
          fullName: payload.fullName.trim(),
          username: payload.username.trim().toLowerCase(),
          email: payload.email.trim().toLowerCase(),
          password: '',
          role: 'User',
          status: 'Active',
          bio: 'EasyGet creator saving authorized media and crafting content.',
          avatarUrl: stateRef.current.website.logoUrl,
          coverUrl: INITIAL_USERS[1].coverUrl,
          joinDate: new Date().toISOString().slice(0, 10),
          downloadsCount: 0,
          conversionsCount: 0,
          verified: Boolean(fbUser.emailVerified),
          notifications: {
            downloadComplete: true,
            toolUpdates: true,
            securityAlerts: true,
            productNews: false,
          },
        };
        await upsertUserProfileToCloud(fbUser, newAccount, stateRef.current.favoriteToolIds, false);
        setState((prev) => ({
          ...prev,
          users: [newAccount, ...prev.users.filter((u) => u.id !== fbUser.uid)],
          currentUserId: fbUser.uid,
          pendingVerifyEmail: newAccount.email,
        }));
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Firebase signup failed.';
        if (msg.includes('operation-not-allowed')) {
          return {
            ok: false,
            error: 'Email/Password signup is not enabled in Firebase Console yet. Use Continue with Google instead.',
          };
        }
        return { ok: false, error: msg };
      }
    },
    []
  );

  const sendFirebasePasswordReset = useCallback(async (email: string) => {
    try {
      await resetPasswordFirebase(email.trim());
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not send reset email.';
      return { ok: false, error: msg };
    }
  }, []);

  const logout = useCallback(() => {
    if (auth.currentUser) {
      signOutFirebase().catch((err) => console.warn('Firebase sign-out warning:', err));
    }
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('info', 'Signed out', 'You have been logged out of EasyGet.');
    navigate('home');
  }, [notify, navigate]);

  const updateProfile = useCallback((updates: Partial<UserAccount>) => {
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      return {
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...updates } : u)),
      };
    });
    if (auth.currentUser) {
      const profileUpdates: Partial<
        Pick<UserAccount, 'fullName' | 'username' | 'email' | 'bio' | 'avatarUrl' | 'coverUrl'>
      > = {};
      if (updates.fullName !== undefined) profileUpdates.fullName = updates.fullName;
      if (updates.username !== undefined) profileUpdates.username = updates.username;
      if (updates.email !== undefined) profileUpdates.email = updates.email;
      if (updates.bio !== undefined) profileUpdates.bio = updates.bio;
      if (updates.avatarUrl !== undefined) profileUpdates.avatarUrl = updates.avatarUrl;
      if (updates.coverUrl !== undefined) profileUpdates.coverUrl = updates.coverUrl;
      if (Object.keys(profileUpdates).length > 0) {
        updateUserProfileInCloud(auth.currentUser.uid, profileUpdates).catch((err) =>
          console.warn('Cloud profile sync deferred:', err)
        );
      }
      if (updates.notifications !== undefined) {
        updateUserNotificationsInCloud(auth.currentUser.uid, updates.notifications).catch((err) =>
          console.warn('Cloud notifications sync deferred:', err)
        );
      }
    }
  }, []);

  const changePassword = useCallback(
    (current: string, next: string) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      if (currentUser.password !== current) {
        return { ok: false, error: 'Current password does not match.' };
      }
      if (next.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      updateProfile({ password: next });
      return { ok: true };
    },
    [currentUser, updateProfile]
  );

  const deleteCurrentAccount = useCallback(() => {
    const fbUid = auth.currentUser?.uid;
    if (fbUid) {
      deleteUserProfileFromCloud(fbUid)
        .then(() => signOutFirebase())
        .catch((err) => console.warn('Cloud account delete warning:', err));
    }
    setState((prev) => {
      if (!prev.currentUserId) return prev;
      const targetId = prev.currentUserId;
      return {
        ...prev,
        users: prev.users.filter((u) => u.id !== targetId),
        history: prev.history.filter((h) => h.userId !== targetId),
        currentUserId: null,
      };
    });
    notify('warning', 'Account deleted', 'Your profile and personal download history were removed.');
    navigate('home');
  }, [notify, navigate]);

  const setPendingVerifyEmail = useCallback((email: string) => {
    setState((prev) => ({ ...prev, pendingVerifyEmail: email }));
  }, []);

  const verifyEmail = useCallback(() => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === prev.currentUserId || u.email === prev.pendingVerifyEmail
          ? { ...u, verified: true }
          : u
      ),
      pendingVerifyEmail: '',
    }));
    notify('success', 'Email verified', 'Your EasyGet account is now verified.');
  }, [notify]);

  const addDownloadRecord = useCallback(
    (record: Omit<DownloadRecord, 'id' | 'dateTime' | 'userId'>) => {
      const uid = auth.currentUser?.uid || state.currentUserId || 'usr_creator_1';
      const entry: DownloadRecord = {
        ...record,
        id: `dl_${Date.now()}`,
        userId: uid,
        dateTime: nowStamp(),
      };
      setState((prev) => {
        const nextUsers = prev.users.map((u) =>
          u.id === entry.userId ? { ...u, downloadsCount: u.downloadsCount + 1 } : u
        );
        if (auth.currentUser && entry.userId === auth.currentUser.uid) {
          const updated = nextUsers.find((u) => u.id === entry.userId);
          saveDownloadToCloud(auth.currentUser.uid, entry).catch((err) =>
            console.warn('Cloud download sync deferred:', err)
          );
          if (updated) {
            updateUserCountsInCloud(auth.currentUser.uid, {
              downloadsCount: updated.downloadsCount,
            }).catch((err) => console.warn('Cloud count sync deferred:', err));
          }
        }
        return {
          ...prev,
          history: [entry, ...prev.history],
          users: nextUsers,
        };
      });
      return entry;
    },
    [state.currentUserId]
  );

  const toggleFavorite = useCallback((id: string) => {
    setState((prev) => {
      const nextHistory = prev.history.map((item) =>
        item.id === id ? { ...item, favorite: !item.favorite } : item
      );
      const updated = nextHistory.find((item) => item.id === id);
      if (auth.currentUser && updated && updated.userId === auth.currentUser.uid) {
        updateDownloadFlagsInCloud(auth.currentUser.uid, id, {
          favorite: updated.favorite,
          saved: updated.saved,
        }).catch((err) => console.warn('Cloud favorite sync deferred:', err));
      }
      return { ...prev, history: nextHistory };
    });
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setState((prev) => {
      const nextHistory = prev.history.map((item) =>
        item.id === id ? { ...item, saved: !item.saved } : item
      );
      const updated = nextHistory.find((item) => item.id === id);
      if (auth.currentUser && updated && updated.userId === auth.currentUser.uid) {
        updateDownloadFlagsInCloud(auth.currentUser.uid, id, {
          favorite: updated.favorite,
          saved: updated.saved,
        }).catch((err) => console.warn('Cloud saved sync deferred:', err));
      }
      return { ...prev, history: nextHistory };
    });
  }, []);

  const deleteHistoryItem = useCallback((id: string) => {
    if (auth.currentUser) {
      const target = stateRef.current.history.find((item) => item.id === id);
      if (target && target.userId === auth.currentUser.uid) {
        deleteDownloadFromCloud(auth.currentUser.uid, id).catch((err) =>
          console.warn('Cloud delete sync deferred:', err)
        );
      }
    }
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((item) => item.id !== id),
    }));
  }, []);

  const clearUserHistory = useCallback(() => {
    const fbUid = auth.currentUser?.uid;
    if (fbUid) {
      const toDelete = stateRef.current.history.filter((item) => item.userId === fbUid).slice(0, 50);
      toDelete.forEach((item) => {
        deleteDownloadFromCloud(fbUid, item.id).catch((err) =>
          console.warn('Cloud clear sync deferred:', err)
        );
      });
    }
    setState((prev) => {
      const targetId = prev.currentUserId;
      return {
        ...prev,
        history: targetId ? prev.history.filter((item) => item.userId !== targetId) : [],
      };
    });
  }, []);

  const toggleFavoriteTool = useCallback((toolId: string) => {
    setState((prev) => {
      const exists = prev.favoriteToolIds.includes(toolId);
      const nextFavs = exists
        ? prev.favoriteToolIds.filter((id) => id !== toolId)
        : [...prev.favoriteToolIds, toolId];
      if (auth.currentUser) {
        updateUserFavoritesInCloud(auth.currentUser.uid, nextFavs).catch((err) =>
          console.warn('Cloud favorite tools sync deferred:', err)
        );
      }
      return { ...prev, favoriteToolIds: nextFavs };
    });
  }, []);

  const updatePlatform = useCallback(
    (id: PlatformId, updates: Partial<PlatformInfo>) => {
      setState((prev) => {
        const nextPlatforms = prev.platforms.map((p) => (p.id === id ? { ...p, ...updates } : p));
        const updated = nextPlatforms.find((p) => p.id === id);
        if (updated && canSyncAdmin()) {
          savePlatformToCloud(updated).catch((err) =>
            console.warn('Cloud platform sync deferred:', err)
          );
        }
        return { ...prev, platforms: nextPlatforms };
      });
      logActivity('Updated Platform', id);
    },
    [logActivity, canSyncAdmin]
  );

  const addTool = useCallback(
    (tool: Omit<CreatorTool, 'id' | 'usesCount' | 'order'>) => {
      setState((prev) => {
        const newTool: CreatorTool = {
          ...tool,
          id: `tool_${Date.now()}`,
          usesCount: 0,
          order: prev.tools.length + 1,
        };
        if (canSyncAdmin()) {
          saveToolToCloud(newTool).catch((err) => console.warn('Cloud tool add deferred:', err));
        }
        return { ...prev, tools: [...prev.tools, newTool] };
      });
      logActivity('Added Tool', tool.name);
    },
    [logActivity, canSyncAdmin]
  );

  const updateTool = useCallback(
    (id: string, updates: Partial<CreatorTool>) => {
      setState((prev) => {
        const nextTools = prev.tools.map((t) => (t.id === id ? { ...t, ...updates } : t));
        const updated = nextTools.find((t) => t.id === id);
        if (updated && canSyncAdmin()) {
          saveToolToCloud(updated).catch((err) => console.warn('Cloud tool sync deferred:', err));
        }
        return { ...prev, tools: nextTools };
      });
      logActivity('Updated Tool', updates.name || id);
    },
    [logActivity, canSyncAdmin]
  );

  const deleteTool = useCallback(
    (id: string) => {
      if (canSyncAdmin()) {
        deleteToolFromCloud(id).catch((err) => console.warn('Cloud tool delete deferred:', err));
      }
      setState((prev) => ({
        ...prev,
        tools: prev.tools.filter((t) => t.id !== id),
      }));
      logActivity('Deleted Tool', id);
    },
    [logActivity, canSyncAdmin]
  );

  const reorderTool = useCallback(
    (id: string, direction: 'up' | 'down') => {
      setState((prev) => {
        const sorted = [...prev.tools].sort((a, b) => a.order - b.order);
        const idx = sorted.findIndex((t) => t.id === id);
        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return prev;
        const copy = [...sorted];
        [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
        const reordered = copy.map((t, i) => ({ ...t, order: i + 1 }));
        if (canSyncAdmin()) {
          saveToolToCloud(reordered[idx]).catch(() => {});
          saveToolToCloud(reordered[swapIdx]).catch(() => {});
        }
        return { ...prev, tools: reordered };
      });
    },
    [canSyncAdmin]
  );

  const incrementToolUse = useCallback((id: string) => {
    setState((prev) => {
      const nextUsers = prev.users.map((u) =>
        u.id === prev.currentUserId ? { ...u, conversionsCount: u.conversionsCount + 1 } : u
      );
      if (auth.currentUser && prev.currentUserId === auth.currentUser.uid) {
        const updated = nextUsers.find((u) => u.id === auth.currentUser?.uid);
        if (updated) {
          updateUserCountsInCloud(auth.currentUser.uid, {
            conversionsCount: updated.conversionsCount,
          }).catch((err) => console.warn('Cloud conversion count deferred:', err));
        }
      }
      return {
        ...prev,
        tools: prev.tools.map((t) => (t.id === id ? { ...t, usesCount: t.usesCount + 1 } : t)),
        users: nextUsers,
      };
    });
  }, []);

  const addAd = useCallback(
    (ad: Omit<AdSlotConfig, 'id' | 'impressions' | 'clicks'>) => {
      const newAd: AdSlotConfig = { ...ad, id: `ad_${Date.now()}`, impressions: 0, clicks: 0 };
      if (canSyncAdmin()) {
        saveAdToCloud(newAd).catch((err) => console.warn('Cloud ad add deferred:', err));
      }
      setState((prev) => ({ ...prev, ads: [...prev.ads, newAd] }));
      logActivity('Added Ad Slot', ad.name);
    },
    [logActivity, canSyncAdmin]
  );

  const updateAd = useCallback(
    (id: string, updates: Partial<AdSlotConfig>) => {
      setState((prev) => {
        const nextAds = prev.ads.map((a) => (a.id === id ? { ...a, ...updates } : a));
        const updated = nextAds.find((a) => a.id === id);
        if (updated && canSyncAdmin()) {
          saveAdToCloud(updated).catch((err) => console.warn('Cloud ad sync deferred:', err));
        }
        return { ...prev, ads: nextAds };
      });
      logActivity('Updated Ad Slot', updates.name || id);
    },
    [logActivity, canSyncAdmin]
  );

  const deleteAd = useCallback(
    (id: string) => {
      if (canSyncAdmin()) {
        deleteAdFromCloud(id).catch((err) => console.warn('Cloud ad delete deferred:', err));
      }
      setState((prev) => ({
        ...prev,
        ads: prev.ads.filter((a) => a.id !== id),
      }));
      logActivity('Deleted Ad Slot', id);
    },
    [logActivity, canSyncAdmin]
  );

  const updateWebsite = useCallback(
    (updates: Partial<WebsiteSettings>) => {
      setState((prev) => {
        const nextWebsite = { ...prev.website, ...updates };
        if (canSyncAdmin()) {
          saveSiteConfigToCloud('website', nextWebsite).catch((err) =>
            console.warn('Cloud website sync deferred:', err)
          );
        }
        return { ...prev, website: nextWebsite };
      });
      logActivity('Updated Website Settings', Object.keys(updates).join(', '));
    },
    [logActivity, canSyncAdmin]
  );

  const updateTheme = useCallback(
    (updates: Partial<ThemeSettings>) => {
      setState((prev) => {
        const nextTheme = { ...prev.theme, ...updates };
        if (canSyncAdmin()) {
          if (themeSyncTimerRef.current) {
            window.clearTimeout(themeSyncTimerRef.current);
          }
          themeSyncTimerRef.current = window.setTimeout(() => {
            saveSiteConfigToCloud('theme', nextTheme).catch((err) =>
              console.warn('Cloud theme sync deferred:', err)
            );
          }, 1000);
        }
        return { ...prev, theme: nextTheme };
      });
    },
    [canSyncAdmin]
  );

  const resetTheme = useCallback(() => {
    if (canSyncAdmin()) {
      saveSiteConfigToCloud('theme', DEFAULT_THEME).catch((err) =>
        console.warn('Cloud theme reset deferred:', err)
      );
    }
    setState((prev) => ({
      ...prev,
      theme: DEFAULT_THEME,
      darkMode: true,
    }));
    logActivity('Reset Theme', 'Pastel Neon Default');
  }, [logActivity, canSyncAdmin]);

  const updateContent = useCallback(
    (updates: Partial<ContentSettings>) => {
      setState((prev) => {
        const nextContent = { ...prev.content, ...updates };
        if (canSyncAdmin()) {
          saveSiteConfigToCloud('content', nextContent).catch((err) =>
            console.warn('Cloud content sync deferred:', err)
          );
        }
        return { ...prev, content: nextContent };
      });
      logActivity('Updated Content', Object.keys(updates).join(', '));
    },
    [logActivity, canSyncAdmin]
  );

  const updateSystem = useCallback(
    (updates: Partial<SystemSettings>) => {
      setState((prev) => {
        const nextSystem = { ...prev.system, ...updates };
        if (canSyncAdmin()) {
          saveSystemConfigToCloud(nextSystem).catch((err) =>
            console.warn('Cloud system sync deferred:', err)
          );
        }
        return { ...prev, system: nextSystem };
      });
      logActivity('Updated System Settings', Object.keys(updates).join(', '));
    },
    [logActivity, canSyncAdmin]
  );

  const updateUserByAdmin = useCallback(
    (id: string, updates: Partial<UserAccount>) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === id ? { ...u, ...updates } : u)),
      }));
      logActivity('Updated User', `${id} (${Object.keys(updates).join(', ')})`);
    },
    [logActivity]
  );

  const deleteUserByAdmin = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== id),
      }));
      logActivity('Deleted User', id);
    },
    [logActivity]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importBackupJson = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Partial<PersistedState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Backup JSON must be an object.' };
      }
      setState((prev) => ({
        ...prev,
        ...parsed,
        website: { ...prev.website, ...(parsed.website || {}) },
        theme: { ...prev.theme, ...(parsed.theme || {}) },
        content: { ...prev.content, ...(parsed.content || {}) },
        system: { ...prev.system, ...(parsed.system || {}) },
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON file. Could not restore backup.' };
    }
  }, []);

  const value: AppContextValue = {
    route,
    routeParam,
    navigate,
    pendingDownloaderUrl,
    setPendingDownloaderUrl,
    adminSection,
    setAdminSection,
    profileTab,
    setProfileTab,
    darkMode: state.darkMode,
    toggleDarkMode,
    setDarkMode,
    users: state.users,
    currentUser,
    firebaseUser,
    authReady,
    firebaseConnected,
    isFirebaseSignedIn: Boolean(firebaseUser),
    isAdminAuthorized,
    login,
    loginWithGoogle,
    loginWithFirebaseEmail,
    signup,
    signupWithFirebaseEmail,
    sendFirebasePasswordReset,
    logout,
    updateProfile,
    changePassword,
    deleteCurrentAccount,
    pendingVerifyEmail: state.pendingVerifyEmail,
    setPendingVerifyEmail,
    verifyEmail,
    history: state.history,
    userHistory,
    addDownloadRecord,
    toggleFavorite,
    toggleSaved,
    deleteHistoryItem,
    clearUserHistory,
    favoriteToolIds: state.favoriteToolIds,
    toggleFavoriteTool,
    platforms: state.platforms,
    updatePlatform,
    tools: [...state.tools].sort((a, b) => a.order - b.order),
    addTool,
    updateTool,
    deleteTool,
    reorderTool,
    incrementToolUse,
    ads: state.ads,
    addAd,
    updateAd,
    deleteAd,
    website: state.website,
    updateWebsite,
    theme: state.theme,
    updateTheme,
    resetTheme,
    content: state.content,
    updateContent,
    system: state.system,
    updateSystem,
    logActivity,
    exportBackupJson,
    importBackupJson,
    updateUserByAdmin,
    deleteUserByAdmin,
    toasts,
    notify,
    dismissToast,
    confirmDialog,
    askConfirm,
    closeConfirm,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
