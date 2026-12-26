import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  History,
  Home,
  Info,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  User,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute } from '../types';
import { EasyGetLogo, SafeImage } from './BrandAndMedia';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';

const NAV_ITEMS: { label: string; route: AppRoute; matchRoutes: AppRoute[] }[] = [
  { label: 'Home', route: 'home', matchRoutes: ['home'] },
  {
    label: 'Downloader',
    route: 'downloader',
    matchRoutes: [
      'downloader',
      'downloader-youtube',
      'downloader-facebook',
      'downloader-tiktok',
      'downloader-instagram',
    ],
  },
  { label: 'Tools', route: 'tools', matchRoutes: ['tools', 'tool-detail'] },
  { label: 'History', route: 'history', matchRoutes: ['history', 'favorites'] },
  { label: 'Profile', route: 'profile', matchRoutes: ['profile', 'profile-edit', 'settings'] },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    route,
    navigate,
    darkMode,
    toggleDarkMode,
    currentUser,
    isAdminAuthorized,
    website,
    content,
    toasts,
    dismissToast,
    confirmDialog,
    closeConfirm,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthScreen =
    route === 'login' ||
    route === 'signup' ||
    route === 'forgot-password' ||
    route === 'verify-email' ||
    route === 'admin-login';

  const isAdminWorkspace = route === 'admin';
  const showMaintenanceGate = website.maintenanceMode && !isAdminAuthorized && route !== 'admin-login' && route !== 'maintenance';

  const activeAnnouncement = content.announcements.find(
    (a) => a.enabled && a.id !== 'ann_1' && !a.text.toLowerCase().includes('4 video downloader engines')
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* Global Toasts */}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[80] flex flex-col gap-2.5 w-[min(360px,calc(100vw-2rem))] pointer-events-none"
      >
        {toasts.map((t) => {
          const icon =
            t.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            ) : t.type === 'error' ? (
              <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            ) : t.type === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-[#6BD8EF] shrink-0 mt-0.5" />
            );
          return (
            <div
              key={t.id}
              className="pointer-events-auto eg-surface rounded-2xl p-3.5 shadow-2xl flex items-start gap-3"
            >
              {icon}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#172033] dark:text-white leading-snug">
                  {t.title}
                </p>
                {t.message && (
                  <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                    {t.message}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(t.id)}
                className="text-[#55607A] dark:text-[#B4B8D4] hover:text-[#172033] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog Modal */}
      {confirmDialog?.open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-[#080B1A]/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="eg-surface w-full max-w-md rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    confirmDialog.destructive
                      ? 'bg-rose-500/15 text-rose-500'
                      : 'bg-[#7D8FF5]/15 text-[#7D8FF5]'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </span>
                <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
                  {confirmDialog.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeConfirm}
                className="text-[#55607A] dark:text-[#B4B8D4] hover:text-[#172033] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
              {confirmDialog.message}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeConfirm}
                className="eg-btn-ghost px-4 py-2 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = confirmDialog.onConfirm;
                  closeConfirm();
                  fn();
                }}
                className={`px-4 py-2 text-sm font-semibold rounded-[14px] whitespace-nowrap shrink-0 transition-transform hover:-translate-y-0.5 ${
                  confirmDialog.destructive
                    ? 'bg-rose-500 text-white hover:bg-rose-600'
                    : 'eg-btn-gradient'
                }`}
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Announcement Bar (only on non-admin public pages) */}
      {!isAdminWorkspace && !isAuthScreen && activeAnnouncement && (
        <div className="w-full px-4 py-2 bg-gradient-to-r from-[#6BD8EF]/20 via-[#B084F5]/20 to-[#F3A6F5]/20 border-b border-[#7D8FF5]/20 text-center text-xs font-medium text-[#172033] dark:text-white">
          <span className="max-w-5xl mx-auto inline-block truncate align-bottom">
            {activeAnnouncement.text}
          </span>
        </div>
      )}

      {/* Primary Header (hidden inside Super Admin shell which has its own header) */}
      {!isAdminWorkspace && (
        <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#F8F7FF]/85 dark:bg-[#080B1A]/82 border-b border-[#7D8FF5]/18">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
            <EasyGetLogo onClick={() => navigate('home')} />

            {/* Desktop Nav */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
              {NAV_ITEMS.map((item) => {
                const active = item.matchRoutes.includes(route);
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => navigate(item.route)}
                    className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                      active
                        ? 'text-[#172033] dark:text-white border-[#B084F5]'
                        : 'text-[#55607A] dark:text-[#B4B8D4] border-transparent hover:text-[#172033] dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-10 h-10 rounded-full eg-surface-elevated flex items-center justify-center text-[#172033] dark:text-white hover:border-[#6BD8EF] transition-colors shrink-0"
              >
                {darkMode ? <Sun className="w-4 h-4 text-[#F6BFF2]" /> : <Moon className="w-4 h-4 text-[#7D8FF5]" />}
              </button>

              <PWAInstallButton variant="header" />

              {isAdminAuthorized && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold eg-btn-ghost whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6BD8EF]" />
                  <span>Admin</span>
                </button>
              )}

              {currentUser ? (
                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  className="hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full eg-surface-elevated hover:border-[#B084F5] transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-white/25">
                    <SafeImage
                      src={currentUser.avatarUrl}
                      alt={currentUser.fullName}
                      className="w-full h-full object-cover"
                    />
                  </span>
                  <span className="text-xs font-semibold text-[#172033] dark:text-white max-w-[96px] truncate">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('login')}
                    className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold eg-btn-ghost whitespace-nowrap shrink-0"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('signup')}
                    className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold eg-btn-gradient whitespace-nowrap shrink-0"
                  >
                    Signup
                  </button>
                </>
              )}

              <button
                type="button"
                aria-label="Toggle menu"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="lg:hidden w-10 h-10 rounded-full eg-surface-elevated flex items-center justify-center text-[#172033] dark:text-white shrink-0"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-[#7D8FF5]/18 bg-[#F8F7FF] dark:bg-[#0E1329] px-4 py-4 flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => {
                    navigate(item.route);
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#7D8FF5]/12 text-[#172033] dark:text-white"
                >
                  {item.label}
                </button>
              ))}
              <div className="h-px bg-[#7D8FF5]/18 my-1" />
              <PWAInstallButton variant="drawer" />
              <div className={isAdminAuthorized ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 gap-2'}>
                {isAdminAuthorized && (
                  <button
                    type="button"
                    onClick={() => {
                      navigate('admin');
                      setMobileMenuOpen(false);
                    }}
                    className="eg-btn-ghost py-2.5 text-xs font-semibold text-center"
                  >
                    Admin Panel
                  </button>
                )}
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      navigate('profile');
                      setMobileMenuOpen(false);
                    }}
                    className="eg-btn-gradient py-2.5 text-xs font-semibold text-center"
                  >
                    My Profile
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      navigate('login');
                      setMobileMenuOpen(false);
                    }}
                    className="eg-btn-gradient py-2.5 text-xs font-semibold text-center"
                  >
                    Login / Signup
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-3 pt-2 text-xs text-[#55607A] dark:text-[#B4B8D4]">
                {(['faq', 'contact', 'privacy', 'terms'] as AppRoute[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      navigate(r);
                      setMobileMenuOpen(false);
                    }}
                    className="capitalize hover:text-[#6BD8EF]"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
        </header>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${!isAdminWorkspace && !isAuthScreen ? 'pb-24 lg:pb-0' : ''}`}>
        {showMaintenanceGate ? (
          <div className="max-w-xl mx-auto px-6 py-24 text-center flex flex-col items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F3A6F5] to-[#7D8FF5] flex items-center justify-center text-[#080B1A] shadow-xl">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="font-display font-bold text-3xl text-[#172033] dark:text-white">
              Scheduled Maintenance
            </h1>
            <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
              {website.maintenanceMessage}
            </p>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="eg-btn-ghost px-5 py-2.5 text-sm font-semibold"
            >
              Sign In
            </button>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Footer (hidden on Admin workspace) */}
      {!isAdminWorkspace && (
        <footer className="mt-16 border-t border-[#7D8FF5]/18 bg-[#FFFFFF]/65 dark:bg-[#0C1024]/75 backdrop-blur-xl pb-20 lg:pb-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="flex flex-col gap-3">
                <EasyGetLogo onClick={() => navigate('home')} />
                <p className="text-xs font-medium text-[#7D8FF5] dark:text-[#6BD8EF]">
                  {website.tagline}
                </p>
                <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] leading-relaxed max-w-xs">
                  Download authorized videos, convert audio & images, and manage creator media from one fast workspace.
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-display font-semibold text-sm text-[#172033] dark:text-white">
                  Downloaders
                </h3>
                <button type="button" onClick={() => navigate('downloader-youtube')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">YouTube Downloader</button>
                <button type="button" onClick={() => navigate('downloader-facebook')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Facebook Downloader</button>
                <button type="button" onClick={() => navigate('downloader-tiktok')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">TikTok Downloader</button>
                <button type="button" onClick={() => navigate('downloader-instagram')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Instagram Downloader</button>
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-display font-semibold text-sm text-[#172033] dark:text-white">
                  Workspace
                </h3>
                <button type="button" onClick={() => navigate('tools')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Creator Tools (12)</button>
                <button type="button" onClick={() => navigate('history')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Download History</button>
                <button type="button" onClick={() => navigate('favorites')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Favorites</button>
                <button type="button" onClick={() => navigate('profile')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">User Profile</button>
                {isAdminAuthorized && (
                  <button type="button" onClick={() => navigate('admin')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#F3A6F5]">Super Admin Panel</button>
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                <h3 className="font-display font-semibold text-sm text-[#172033] dark:text-white">
                  Support & Legal
                </h3>
                <button type="button" onClick={() => navigate('faq')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">FAQ</button>
                <button type="button" onClick={() => navigate('contact')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Contact Us</button>
                <button type="button" onClick={() => navigate('privacy')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Privacy Policy</button>
                <button type="button" onClick={() => navigate('terms')} className="text-left text-xs text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]">Terms of Service</button>
                <div className="flex items-center gap-3 pt-1">
                  <button type="button" onClick={() => navigate('maintenance')} className="text-left text-[11px] text-[#55607A] dark:text-[#B4B8D4] hover:text-[#F3A6F5]">Maintenance</button>
                  <span aria-hidden="true" className="text-[#55607A]/50">·</span>
                  <button type="button" onClick={() => navigate('404')} className="text-left text-[11px] text-[#55607A] dark:text-[#B4B8D4] hover:text-[#F3A6F5]">404 Screen</button>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#7D8FF5]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#55607A] dark:text-[#B4B8D4]">
              <p>{website.footerText}</p>
              <div className="flex items-center gap-4">
                <a href={website.socialLinks.youtube} target="_blank" rel="noreferrer" className="hover:text-[#6BD8EF]">YouTube</a>
                <a href={website.socialLinks.facebook} target="_blank" rel="noreferrer" className="hover:text-[#6BD8EF]">Facebook</a>
                <a href={website.socialLinks.tiktok} target="_blank" rel="noreferrer" className="hover:text-[#6BD8EF]">TikTok</a>
                <a href={website.socialLinks.instagram} target="_blank" rel="noreferrer" className="hover:text-[#6BD8EF]">Instagram</a>
              </div>
            </div>
          </div>
        </footer>
      )}

      {/* Mobile App-like Bottom Navigation */}
      {!isAdminWorkspace && !isAuthScreen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 px-3 grid grid-cols-5 items-center bg-[#FFFFFF]/92 dark:bg-[#0B0F24]/92 backdrop-blur-xl border-t border-[#7D8FF5]/20"
        >
          {[
            { label: 'Home', route: 'home' as AppRoute, icon: Home, active: route === 'home' },
            {
              label: 'Download',
              route: 'downloader' as AppRoute,
              icon: Download,
              active: route.startsWith('downloader'),
            },
            {
              label: 'Tools',
              route: 'tools' as AppRoute,
              icon: Wrench,
              active: route === 'tools' || route === 'tool-detail',
            },
            {
              label: 'History',
              route: 'history' as AppRoute,
              icon: History,
              active: route === 'history' || route === 'favorites',
            },
            {
              label: 'Profile',
              route: 'profile' as AppRoute,
              icon: User,
              active: route === 'profile' || route === 'profile-edit' || route === 'settings',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-xl transition-colors ${
                  item.active
                    ? 'text-[#7D8FF5] dark:text-[#6BD8EF]'
                    : 'text-[#55607A] dark:text-[#B4B8D4]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold leading-none">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
      <OfflineIndicator />
    </div>
  );
};
