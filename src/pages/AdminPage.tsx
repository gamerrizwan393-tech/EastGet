import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from 'recharts';
import {
  ArrowLeft,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  FileText,
  Globe,
  Megaphone,
  Menu,
  Moon,
  Palette,
  Plus,
  Search,
  Server,
  ShieldAlert,
  Sun,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ADMIN_ANALYTICS } from '../data/seedData';
import type { AdminSection, AdPlacement, UserRole, UserStatus } from '../types';
import { EasyGetLogo, PlatformIcon3D } from '../components/BrandAndMedia';
import {
  AdminContentPanel,
  AdminSystemPanel,
  AdminThemePanel,
  AdminToolsPanel,
  AdminWebsitePanel,
} from './AdminPanelsExtra';

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'ads', label: 'Advertisements', icon: Megaphone },
  { id: 'website', label: 'Website Settings', icon: Globe },
  { id: 'theme', label: 'Theme Manager', icon: Palette },
  { id: 'tools', label: 'Tool Management', icon: Wrench },
  { id: 'downloads', label: 'Downloads', icon: CloudDownload },
  { id: 'content', label: 'Content & FAQ', icon: FileText },
  { id: 'system', label: 'System & Roles', icon: Server },
];

export const AdminPage: React.FC = () => {
  const {
    currentUser,
    isAdminAuthorized,
    loginWithGoogle,
    adminSection,
    setAdminSection,
    darkMode,
    toggleDarkMode,
    navigate,
    users,
    history,
    tools,
    ads,
    platforms,
    updateUserByAdmin,
    deleteUserByAdmin,
    addAd,
    updateAd,
    deleteAd,
    updatePlatform,
    deleteHistoryItem,
    askConfirm,
    notify,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // User search & filter
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  // New Ad form
  const [adName, setAdName] = useState('');
  const [adPlacement, setAdPlacement] = useState<AdPlacement>('home-middle');
  const [adDevice, setAdDevice] = useState<'all' | 'desktop' | 'mobile'>('all');
  const [adHeadline, setAdHeadline] = useState('');
  const [adCode, setAdCode] = useState('');

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, roleFilter]);

  if (!isAdminAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="eg-surface max-w-md w-full rounded-3xl p-8 text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
            Owner Access Only
          </h1>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
            Sign in with the verified Google account that owns this Firebase project to open the Admin Panel.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button type="button" onClick={() => navigate('home')} className="eg-btn-ghost px-4 py-2.5 text-xs font-semibold">
              Return Home
            </button>
            <button
              type="button"
              onClick={async () => {
                const res = await loginWithGoogle();
                if (!res.ok) {
                  notify('error', 'Sign-in failed', res.error || 'Could not verify Google account.');
                  return;
                }
                if (!(res.user?.verified && res.user?.role === 'Super Admin')) {
                  notify('error', 'Access denied', 'This Google account is not authorized for the Admin Panel.');
                }
              }}
              className="eg-btn-gradient px-5 py-2.5 text-xs font-bold"
            >
              Continue with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalImpressions = ads.reduce((acc, a) => acc + a.impressions, 0);
  const totalClicks = ads.reduce((acc, a) => acc + a.clicks, 0);

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adName.trim()) return;
    addAd({
      name: adName.trim(),
      placement: adPlacement,
      sizeLabel: adPlacement === 'top-banner' ? '720×300' : 'Responsive Slot',
      device: adDevice,
      enabled: true,
      headline: adHeadline.trim() || adName.trim(),
      description: 'Managed from Super Admin Advertisement Panel.',
      ctaLabel: 'Learn More',
      ctaUrl: '#tools',
      customCode: adCode.trim(),
    });
    setAdName('');
    setAdHeadline('');
    setAdCode('');
    notify('success', 'Advertisement added');
  };

  return (
    <div className="min-h-screen flex bg-[#F8F7FF] dark:bg-[#080B1A] text-[#172033] dark:text-white">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[#7D8FF5]/18 bg-white/80 dark:bg-[#0D1126]/85 backdrop-blur-xl transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#7D8FF5]/15">
          <EasyGetLogo size="sm" showText={!collapsed} onClick={() => navigate('home')} />
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Collapse sidebar"
            className="w-8 h-8 rounded-lg eg-surface-elevated flex items-center justify-center text-[#55607A] dark:text-[#B4B8D4]"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = adminSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAdminSection(item.id)}
                title={item.label}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'eg-btn-gradient'
                    : 'text-[#55607A] dark:text-[#B4B8D4] hover:bg-[#7D8FF5]/12 hover:text-[#172033] dark:hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#7D8FF5]/15">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`w-full eg-btn-ghost py-2.5 text-xs font-semibold flex items-center justify-center gap-2`}
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            {!collapsed && <span>Back to Site</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-[#080B1A]/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[82vw] h-full bg-white dark:bg-[#0D1126] border-r border-[#7D8FF5]/20 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#7D8FF5]/15">
              <EasyGetLogo size="sm" onClick={() => navigate('home')} />
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close drawer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 flex-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setAdminSection(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold ${
                      adminSection === item.id
                        ? 'eg-btn-gradient'
                        : 'text-[#55607A] dark:text-[#B4B8D4]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button type="button" onClick={() => navigate('home')} className="eg-btn-ghost py-2.5 text-xs font-semibold">
              Back to Website
            </button>
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/80 dark:bg-[#0D1126]/82 backdrop-blur-xl border-b border-[#7D8FF5]/18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg eg-surface-elevated flex items-center justify-center shrink-0"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg leading-tight truncate">
                Super Admin Command Center
              </h1>
              <p className="text-[11px] text-[#55607A] dark:text-[#B4B8D4] truncate">
                {currentUser?.fullName} · {currentUser?.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full eg-surface-elevated flex items-center justify-center"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F6BFF2]" /> : <Moon className="w-4 h-4 text-[#7D8FF5]" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="hidden sm:inline-flex eg-btn-ghost px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              View Site
            </button>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
          {/* 1. DASHBOARD */}
          {adminSection === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: (128445 + users.length).toLocaleString(), sub: `+${ADMIN_ANALYTICS.newUsersToday} new today` },
                  { label: 'Active Users', value: ADMIN_ANALYTICS.activeUsers.toLocaleString(), sub: 'Last 24 hours' },
                  { label: 'Total Downloads', value: (2940807 + history.length).toLocaleString(), sub: '48,920 daily avg' },
                  { label: 'Website Visitors', value: ADMIN_ANALYTICS.totalVisitors.toLocaleString(), sub: '7-day window' },
                  { label: 'Ad Impressions', value: `${(totalImpressions / 1_000_000).toFixed(2)}M`, sub: `${totalClicks.toLocaleString()} clicks` },
                  { label: 'Active Tools', value: `${tools.filter((t) => t.enabled).length} / ${tools.length}`, sub: 'Creator suite' },
                  { label: 'Storage Used', value: `${ADMIN_ANALYTICS.storageUsedTb} TB`, sub: `of ${ADMIN_ANALYTICS.storageTotalTb} TB` },
                  { label: 'Active Platforms', value: `${platforms.filter((p) => p.enabled).length} / 4`, sub: 'YT · FB · TT · IG' },
                ].map((kpi) => (
                  <div key={kpi.label} className="eg-surface rounded-2xl p-5">
                    <p className="text-xs font-medium text-[#55607A] dark:text-[#B4B8D4]">{kpi.label}</p>
                    <p className="font-display font-bold text-2xl tabular-nums text-[#172033] dark:text-white mt-1">
                      {kpi.value}
                    </p>
                    <p className="text-[11px] font-mono text-[#7D8FF5] dark:text-[#6BD8EF] mt-1">
                      {kpi.sub}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Daily Downloads & Visitors Area Chart */}
                <div className="xl:col-span-8 eg-surface rounded-2xl p-6 flex flex-col gap-4">
                  <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
                    Daily Downloads & Visitors
                  </h2>
                  <div className="w-full h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={ADMIN_ANALYTICS.dailyDownloadsSeries}>
                        <defs>
                          <linearGradient id="egDlGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6BD8EF" stopOpacity={0.5} />
                            <stop offset="95%" stopColor="#6BD8EF" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="egVisGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#F3A6F5" stopOpacity={0.45} />
                            <stop offset="95%" stopColor="#F3A6F5" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(125,143,245,0.16)" />
                        <XAxis dataKey="day" stroke="#7D8FF5" fontSize={12} />
                        <YAxis stroke="#7D8FF5" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: darkMode ? '#151A35' : '#FFFFFF',
                            borderColor: 'rgba(125,143,245,0.3)',
                            borderRadius: 12,
                            color: darkMode ? '#FFFFFF' : '#172033',
                          }}
                        />
                        <Area type="monotone" dataKey="visitors" stroke="#F3A6F5" fill="url(#egVisGrad)" strokeWidth={2} />
                        <Area type="monotone" dataKey="downloads" stroke="#6BD8EF" fill="url(#egDlGrad)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Platform Breakdown Pie */}
                <div className="xl:col-span-4 eg-surface rounded-2xl p-6 flex flex-col gap-4">
                  <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
                    Platform Statistics
                  </h2>
                  <div className="w-full h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ADMIN_ANALYTICS.platformShare}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {ADMIN_ANALYTICS.platformShare.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: darkMode ? '#151A35' : '#FFFFFF',
                            borderColor: 'rgba(125,143,245,0.3)',
                            borderRadius: 12,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {ADMIN_ANALYTICS.platformShare.map((p) => (
                      <div key={p.name} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg eg-surface-elevated">
                        <span className="font-medium">{p.name}</span>
                        <span className="font-mono font-semibold tabular-nums" style={{ color: p.color }}>
                          {p.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tool Usage Bar Chart */}
              <div className="eg-surface rounded-2xl p-6 flex flex-col gap-4">
                <h2 className="font-display font-bold text-lg text-[#172033] dark:text-white">
                  Top Creator Tool Usage
                </h2>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tools.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(125,143,245,0.16)" />
                      <XAxis dataKey="name" stroke="#7D8FF5" fontSize={11} angle={-12} textAnchor="end" height={50} />
                      <YAxis stroke="#7D8FF5" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: darkMode ? '#151A35' : '#FFFFFF',
                          borderColor: 'rgba(125,143,245,0.3)',
                          borderRadius: 12,
                        }}
                      />
                      <Bar dataKey="usesCount" fill="#B084F5" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {/* 2. USER MANAGEMENT */}
          {adminSection === 'users' && (
            <div className="flex flex-col gap-5">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                  User Management ({filteredUsers.length})
                </h2>
                <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                  Search, assign roles, suspend, ban/unban, or delete user accounts.
                </p>
              </div>

              <div className="eg-surface rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#55607A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email, or username..."
                    className="eg-input w-full h-10 pl-9 pr-3 text-sm"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
                  className="eg-input h-10 px-3 text-xs font-semibold"
                >
                  <option value="all">All Roles</option>
                  <option value="Super Admin">Super Admin</option>
                  <option value="Admin">Admin</option>
                  <option value="Moderator">Moderator</option>
                  <option value="User">User</option>
                </select>
              </div>

              <div className="eg-surface rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#7D8FF5]/10 text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                      <tr>
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Downloads</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#7D8FF5]/12">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-[#7D8FF5]/6">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[#172033] dark:text-white">{u.fullName}</p>
                            <p className="text-xs font-mono text-[#55607A] dark:text-[#B4B8D4]">{u.email} · @{u.username}</p>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.role}
                              onChange={(e) => {
                                updateUserByAdmin(u.id, { role: e.target.value as UserRole });
                                notify('success', 'Role updated', `${u.fullName} is now ${e.target.value}.`);
                              }}
                              className="eg-input h-8 px-2 text-xs font-semibold"
                            >
                              <option>Super Admin</option>
                              <option>Admin</option>
                              <option>Moderator</option>
                              <option>User</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={u.status}
                              onChange={(e) => {
                                updateUserByAdmin(u.id, { status: e.target.value as UserStatus });
                                notify('info', 'Status changed', `${u.fullName}: ${e.target.value}.`);
                              }}
                              className="eg-input h-8 px-2 text-xs font-semibold"
                            >
                              <option>Active</option>
                              <option>Suspended</option>
                              <option>Banned</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">
                            {u.downloadsCount.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                askConfirm({
                                  title: 'Delete User?',
                                  message: `Remove ${u.fullName} (${u.email}) permanently?`,
                                  confirmLabel: 'Delete',
                                  destructive: true,
                                  onConfirm: () => {
                                    deleteUserByAdmin(u.id);
                                    notify('info', 'User removed', u.fullName);
                                  },
                                })
                              }
                              className="p-2 rounded-lg text-[#55607A] hover:text-rose-500"
                              aria-label="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. ADVERTISEMENT MANAGEMENT */}
          {adminSection === 'ads' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                  Advertisement Management ({ads.length})
                </h2>
                <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                  Add ad code, toggle desktop & mobile placements, edit headlines, or preview active ads.
                </p>
              </div>

              <form onSubmit={handleAddAd} className="eg-surface rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Slot Name</span>
                  <input value={adName} onChange={(e) => setAdName(e.target.value)} placeholder="Promo Mid Banner" className="eg-input h-10 px-3 text-sm" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Placement</span>
                  <select value={adPlacement} onChange={(e) => setAdPlacement(e.target.value as AdPlacement)} className="eg-input h-10 px-3 text-xs">
                    <option value="top-banner">Top Banner (720×300)</option>
                    <option value="home-middle">Homepage Middle</option>
                    <option value="home-bottom">Homepage Bottom</option>
                    <option value="desktop-sidebar">Desktop Sidebar</option>
                    <option value="download-result">Download Result</option>
                    <option value="creator-tools">Creator Tools</option>
                    <option value="mobile-banner">Mobile Banner</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Device</span>
                  <select value={adDevice} onChange={(e) => setAdDevice(e.target.value as 'all' | 'desktop' | 'mobile')} className="eg-input h-10 px-3 text-xs">
                    <option value="all">Desktop & Mobile</option>
                    <option value="desktop">Desktop Only</option>
                    <option value="mobile">Mobile Only</option>
                  </select>
                </label>
                <button type="submit" className="eg-btn-gradient h-10 text-xs font-bold inline-flex items-center justify-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  <span>Add Ad Slot</span>
                </button>
                <input value={adHeadline} onChange={(e) => setAdHeadline(e.target.value)} placeholder="Headline text..." className="eg-input h-10 px-3 text-xs md:col-span-2" />
                <input value={adCode} onChange={(e) => setAdCode(e.target.value)} placeholder="Optional custom ad code snippet..." className="eg-input h-10 px-3 font-mono text-xs md:col-span-2" />
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ads.map((ad) => (
                  <div key={ad.id} className="eg-surface rounded-2xl p-5 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display font-bold text-base text-[#172033] dark:text-white">{ad.name}</p>
                        <p className="text-[11px] font-mono text-[#55607A] dark:text-[#B4B8D4]">
                          {ad.placement} · {ad.device} · {ad.impressions.toLocaleString()} impr
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <input
                          type="checkbox"
                          checked={ad.enabled}
                          onChange={(e) => updateAd(ad.id, { enabled: e.target.checked })}
                          className="w-4 h-4 accent-[#6BD8EF]"
                        />
                        <button
                          type="button"
                          onClick={() => deleteAd(ad.id)}
                          aria-label="Delete ad"
                          className="text-[#55607A] hover:text-rose-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      value={ad.headline}
                      onChange={(e) => updateAd(ad.id, { headline: e.target.value })}
                      className="eg-input h-9 px-3 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={ad.customCode}
                      placeholder="Paste optional ad code (e.g. AdSense snippet)"
                      onChange={(e) => updateAd(ad.id, { customCode: e.target.value })}
                      className="eg-input p-2.5 font-mono text-[11px]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. DOWNLOAD MANAGEMENT */}
          {adminSection === 'downloads' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                  Download Management
                </h2>
                <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                  Configure platform availability, daily limits, and review recent download records.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {platforms.map((p) => (
                  <div key={p.id} className="eg-surface rounded-2xl p-5 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <PlatformIcon3D platform={p.id} size="sm" />
                        <span className="font-display font-bold text-base">{p.name}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={p.enabled}
                        onChange={(e) => updatePlatform(p.id, { enabled: e.target.checked })}
                        className="w-4 h-4 accent-[#6BD8EF]"
                      />
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                        Daily Limit / User
                      </span>
                      <input
                        type="number"
                        value={p.dailyLimit}
                        onChange={(e) => updatePlatform(p.id, { dailyLimit: Number(e.target.value) })}
                        className="eg-input h-9 px-2.5 font-mono text-xs tabular-nums"
                      />
                    </label>
                  </div>
                ))}
              </div>

              <div className="eg-surface rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#7D8FF5]/10 text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                      <tr>
                        <th className="px-4 py-3">Media</th>
                        <th className="px-4 py-3">Platform</th>
                        <th className="px-4 py-3">Quality</th>
                        <th className="px-4 py-3 text-right">Size</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#7D8FF5]/12">
                      {history.map((h) => (
                        <tr key={h.id}>
                          <td className="px-4 py-2.5 max-w-[260px] truncate font-medium">{h.title}</td>
                          <td className="px-4 py-2.5 capitalize text-xs">{h.platform}</td>
                          <td className="px-4 py-2.5 font-mono text-xs">{h.quality} · {h.format}</td>
                          <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">{h.fileSize}</td>
                          <td className="px-4 py-2.5 font-mono text-xs tabular-nums text-[#55607A] dark:text-[#B4B8D4]">{h.dateTime}</td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => deleteHistoryItem(h.id)}
                              className="text-[#55607A] hover:text-rose-500 p-1.5"
                              aria-label="Delete download record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {adminSection === 'website' && <AdminWebsitePanel />}
          {adminSection === 'theme' && <AdminThemePanel />}
          {adminSection === 'tools' && <AdminToolsPanel />}
          {adminSection === 'content' && <AdminContentPanel />}
          {adminSection === 'system' && <AdminSystemPanel />}
        </div>
      </div>
    </div>
  );
};
