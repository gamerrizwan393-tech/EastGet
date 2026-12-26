export type PlatformId = 'youtube' | 'facebook' | 'tiktok' | 'instagram';

export type UserRole = 'Super Admin' | 'Admin' | 'Moderator' | 'User';

export type UserStatus = 'Active' | 'Suspended' | 'Banned';

export type VideoQuality =
  | '144p'
  | '240p'
  | '360p'
  | '480p'
  | '720p'
  | '1080p'
  | '1440p'
  | '4K'
  | '8K';

export type MediaFormat = 'MP4' | 'MP3';

export type ToolCategory = 'video' | 'image' | 'document';

export type AppRoute =
  | 'home'
  | 'downloader'
  | 'downloader-youtube'
  | 'downloader-facebook'
  | 'downloader-tiktok'
  | 'downloader-instagram'
  | 'tools'
  | 'tool-detail'
  | 'history'
  | 'favorites'
  | 'profile'
  | 'profile-edit'
  | 'settings'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'admin-login'
  | 'admin'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'maintenance'
  | '404';

export type AdminSection =
  | 'dashboard'
  | 'users'
  | 'ads'
  | 'website'
  | 'theme'
  | 'tools'
  | 'downloads'
  | 'content'
  | 'system';

export type ProfileTab =
  | 'overview'
  | 'history'
  | 'favorites'
  | 'saved'
  | 'account'
  | 'password'
  | 'notifications'
  | 'appearance'
  | 'delete';

export interface PlatformInfo {
  id: PlatformId;
  name: string;
  tagline: string;
  description: string;
  accentHex: string;
  secondaryHex: string;
  enabled: boolean;
  dailyLimit: number;
  maxQuality: VideoQuality;
  formats: MediaFormat[];
  sampleUrls: string[];
  domains: string[];
}

export interface QualityOption {
  quality: VideoQuality;
  label: string;
  fileSize: string;
  fps: string;
  codec: string;
  format: MediaFormat;
}

export interface AnalyzedVideo {
  id: string;
  url: string;
  platform: PlatformId;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
  authorizedNote: string;
  availableQualities: VideoQuality[];
  availableFormats: MediaFormat[];
  options: QualityOption[];
  mp3Size: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  joinDate: string;
  downloadsCount: number;
  conversionsCount: number;
  verified: boolean;
  notifications: {
    downloadComplete: boolean;
    toolUpdates: boolean;
    securityAlerts: boolean;
    productNews: boolean;
  };
}

export interface DownloadRecord {
  id: string;
  userId: string;
  title: string;
  platform: PlatformId;
  originalUrl: string;
  thumbnail: string;
  duration: string;
  quality: VideoQuality | '320kbps';
  format: MediaFormat;
  fileSize: string;
  dateTime: string;
  favorite: boolean;
  saved: boolean;
}

export interface CreatorTool {
  id: string;
  slug: string;
  name: string;
  category: ToolCategory;
  shortDesc: string;
  description: string;
  iconName: string;
  accentFrom: string;
  accentTo: string;
  enabled: boolean;
  order: number;
  acceptedTypes: string;
  acceptedLabel: string;
  outputLabel: string;
  usesCount: number;
}

export type AdPlacement =
  | 'top-banner'
  | 'home-middle'
  | 'home-bottom'
  | 'desktop-sidebar'
  | 'download-result'
  | 'creator-tools'
  | 'mobile-banner';

export interface AdSlotConfig {
  id: string;
  name: string;
  placement: AdPlacement;
  sizeLabel: string;
  device: 'all' | 'desktop' | 'mobile';
  enabled: boolean;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  customCode: string;
  impressions: number;
  clicks: number;
}

export interface WebsiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  heroHeading: string;
  heroSubtitle: string;
  footerText: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  seoTitle: string;
  seoDescription: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  extractorApiUrl?: string;
  socialLinks: {
    youtube: string;
    facebook: string;
    tiktok: string;
    instagram: string;
    twitter: string;
  };
}

export interface ThemeSettings {
  defaultMode: 'dark' | 'light';
  pastelPink: string;
  neonPink: string;
  purple: string;
  periwinkle: string;
  cyan: string;
  darkBg: string;
  darkCard: string;
  lightBg: string;
  lightCard: string;
  fontFamily: 'Outfit' | 'Plus Jakarta Sans' | 'Manrope';
  buttonStyle: 'gradient' | 'neon-outline' | 'solid';
  buttonRadius: number;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface PolicySection {
  id: string;
  title: string;
  body: string;
}

export interface AnnouncementBanner {
  id: string;
  text: string;
  enabled: boolean;
  type: 'info' | 'promo' | 'warning';
}

export interface ContentSettings {
  faqs: FaqItem[];
  privacyPolicy: PolicySection[];
  termsOfService: PolicySection[];
  announcements: AnnouncementBanner[];
  homePromoBanner: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  source: string;
  message: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  target: string;
}

export interface RolePermission {
  role: UserRole;
  manageUsers: boolean;
  manageAds: boolean;
  manageSettings: boolean;
  manageTheme: boolean;
  manageTools: boolean;
  manageDownloads: boolean;
  manageContent: boolean;
  manageSystem: boolean;
}

export interface SystemSettings {
  apiEndpoint: string;
  apiRateLimitPerMin: number;
  maxUploadMb: number;
  cdnEnabled: boolean;
  cacheTtlSeconds: number;
  webhookUrl: string;
  services: {
    id: string;
    name: string;
    status: 'Operational' | 'Degraded' | 'Maintenance';
    uptime: string;
  }[];
  errorLogs: SystemLog[];
  activityLogs: ActivityLog[];
  rolePermissions: RolePermission[];
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}

export interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
}
