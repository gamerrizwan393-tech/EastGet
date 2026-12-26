import React, { useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  Camera,
  Edit3,
  Heart,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Palette,
  Settings,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COVER_PRESETS } from '../data/seedData';
import type { AppRoute, ProfileTab } from '../types';
import { PlatformIcon3D, SafeImage, ToolIcon3D } from '../components/BrandAndMedia';
import { PWAInstallButton } from '../components/PWAInstallButton';

export const ProfilePage: React.FC<{ initialTab?: ProfileTab }> = ({ initialTab }) => {
  const {
    currentUser,
    isAdminAuthorized,
    userHistory,
    tools,
    favoriteToolIds,
    toggleFavoriteTool,
    profileTab,
    setProfileTab,
    darkMode,
    setDarkMode,
    updateProfile,
    changePassword,
    deleteCurrentAccount,
    logout,
    navigate,
    askConfirm,
    notify,
  } = useApp();

  const activeTab = initialTab || profileTab;
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  const [editName, setEditName] = useState(currentUser?.fullName || '');
  const [editUsername, setEditUsername] = useState(currentUser?.username || '');
  const [editEmail, setEditEmail] = useState(currentUser?.email || '');
  const [editBio, setEditBio] = useState(currentUser?.bio || '');
  const [showCoverPicker, setShowCoverPicker] = useState(false);

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6BD8EF] to-[#F3A6F5] flex items-center justify-center text-[#080B1A] shadow-xl">
          <LayoutDashboard className="w-8 h-8" />
        </div>
        <h1 className="font-display font-bold text-3xl text-[#172033] dark:text-white">
          Sign In to View Profile
        </h1>
        <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
          Access your cover banner, avatar, download history, favorite tools, and account settings.
        </p>
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('login')} className="eg-btn-gradient px-6 py-2.5 text-sm font-bold">
            Login
          </button>
          <button type="button" onClick={() => navigate('signup')} className="eg-btn-ghost px-6 py-2.5 text-sm font-semibold">
            Signup
          </button>
        </div>
      </div>
    );
  }

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'avatarUrl' | 'coverUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ [field]: reader.result });
        notify(
          'success',
          field === 'avatarUrl' ? 'Profile picture updated' : 'Cover photo updated'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: editName.trim() || currentUser.fullName,
      username: editUsername.trim() || currentUser.username,
      email: editEmail.trim() || currentUser.email,
      bio: editBio.trim(),
    });
    notify('success', 'Profile saved', 'Your account details have been updated.');
    setProfileTab('overview');
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmNewPass) {
      notify('error', 'Passwords do not match');
      return;
    }
    const res = changePassword(curPass, newPass);
    if (!res.ok) {
      notify('error', 'Password update failed', res.error);
      return;
    }
    setCurPass('');
    setNewPass('');
    setConfirmNewPass('');
    notify('success', 'Password changed', 'Your new password is now active.');
  };

  const favTools = tools.filter((t) => favoriteToolIds.includes(t.id));
  const savedItems = userHistory.filter((h) => h.saved);

  const sidebarItems: { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'history', label: 'Download History', icon: History },
    { id: 'favorites', label: 'Favorite Tools', icon: Heart },
    { id: 'saved', label: 'Saved Items', icon: Bookmark },
    { id: 'account', label: 'Edit Profile & Account', icon: Edit3 },
    { id: 'password', label: 'Change Password', icon: KeyRound },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'delete', label: 'Delete Account', icon: Trash2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload(e, 'avatarUrl')}
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload(e, 'coverUrl')}
      />

      {/* Social-style 3D Profile Header */}
      <section className="eg-surface rounded-3xl overflow-hidden">
        <div className="relative h-48 sm:h-60 w-full">
          <SafeImage
            src={currentUser.coverUrl}
            alt="User cover photo"
            className="w-full h-full object-cover"
            fallbackLabel="EasyGet Cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080B1A]/70 via-transparent to-transparent" />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCoverPicker((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-[#080B1A]/75 text-white backdrop-blur-md border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#080B1A]"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Change Cover Photo</span>
            </button>
          </div>
          {showCoverPicker && (
            <div className="absolute top-16 right-4 z-10 eg-surface rounded-2xl p-3 flex flex-col gap-2 w-60 shadow-2xl">
              <button
                type="button"
                onClick={() => {
                  coverInputRef.current?.click();
                  setShowCoverPicker(false);
                }}
                className="eg-btn-gradient py-2 text-xs font-bold"
              >
                Upload Custom Image
              </button>
              <div className="grid grid-cols-3 gap-1.5">
                {COVER_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      updateProfile({ coverUrl: p.url });
                      setShowCoverPicker(false);
                      notify('success', 'Cover updated', p.label);
                    }}
                    className="h-10 rounded-lg overflow-hidden border border-white/20"
                    title={p.label}
                  >
                    <SafeImage src={p.url} alt={p.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 pt-3 flex flex-col md:flex-row md:items-end justify-between gap-5 -mt-12 relative">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="relative shrink-0">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-white dark:border-[#151A35] shadow-xl bg-[#080B1A]">
                <SafeImage
                  src={currentUser.avatarUrl}
                  alt={currentUser.fullName}
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Upload profile picture"
                className="absolute bottom-0 right-0 w-9 h-9 rounded-full eg-btn-gradient flex items-center justify-center shadow-lg"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1 sm:pb-1">
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172033] dark:text-white leading-tight">
                {currentUser.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#55607A] dark:text-[#B4B8D4]">
                <span className="font-mono">@{currentUser.username}</span>
                <span aria-hidden="true">·</span>
                <span>{currentUser.email}</span>
                <span aria-hidden="true">·</span>
                <span>{currentUser.role}</span>
                <span aria-hidden="true">·</span>
                <span>Joined {currentUser.joinDate}</span>
              </div>
              <p className="text-sm text-[#172033]/85 dark:text-white/85 max-w-2xl mt-1">
                {currentUser.bio}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <PWAInstallButton variant="panel" />
            {isAdminAuthorized && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="eg-btn-ghost px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4 text-[#6BD8EF]" />
                <span>Admin Panel</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditName(currentUser.fullName);
                setEditUsername(currentUser.username);
                setEditEmail(currentUser.email);
                setEditBio(currentUser.bio);
                setProfileTab('account');
              }}
              className="eg-btn-gradient px-4 py-2.5 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Downloads', value: currentUser.downloadsCount.toLocaleString() },
          { label: 'Tool Conversions', value: currentUser.conversionsCount.toLocaleString() },
          { label: 'Favorite Tools', value: favTools.length.toString() },
          { label: 'Saved Items', value: savedItems.length.toString() },
        ].map((stat) => (
          <div key={stat.label} className="eg-surface rounded-2xl p-5">
            <p className="text-xs font-medium text-[#55607A] dark:text-[#B4B8D4]">{stat.label}</p>
            <p className="font-display font-bold text-2xl sm:text-3xl tabular-nums text-[#172033] dark:text-white mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 eg-surface rounded-2xl p-3 flex flex-col gap-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const isDelete = item.id === 'delete';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setProfileTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold transition-all ${
                  active
                    ? isDelete
                      ? 'bg-rose-500/18 text-rose-500'
                      : 'eg-btn-gradient'
                    : isDelete
                      ? 'text-rose-500 hover:bg-rose-500/10'
                      : 'text-[#55607A] dark:text-[#B4B8D4] hover:bg-[#7D8FF5]/12 hover:text-[#172033] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
          <div className="h-px bg-[#7D8FF5]/15 my-1" />
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold text-[#55607A] dark:text-[#B4B8D4] hover:bg-[#7D8FF5]/12"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </aside>

        <section className="lg:col-span-9 eg-surface rounded-3xl p-6 sm:p-8 flex flex-col gap-6 min-w-0">
          {activeTab === 'overview' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                  Recent Activity
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('history')}
                  className="text-xs font-semibold text-[#7D8FF5] dark:text-[#6BD8EF] hover:underline"
                >
                  Open Full History
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userHistory.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="eg-surface-elevated rounded-2xl p-3.5 flex items-center gap-3.5"
                  >
                    <div className="w-20 h-14 rounded-xl overflow-hidden shrink-0">
                      <SafeImage src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-sm text-[#172033] dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] font-mono text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
                        {item.platform} · {item.quality} · {item.fileSize}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white mb-3">
                  Favorite Tools
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {favTools.slice(0, 3).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => navigate('tool-detail', t.slug)}
                      className="eg-surface-elevated rounded-2xl p-3.5 flex items-center gap-3 text-left hover:border-[#6BD8EF] transition-colors"
                    >
                      <ToolIcon3D iconName={t.iconName} accentFrom={t.accentFrom} accentTo={t.accentTo} size="sm" />
                      <span className="text-sm font-semibold text-[#172033] dark:text-white truncate">
                        {t.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                  Download History
                </h2>
                <button type="button" onClick={() => navigate('history')} className="eg-btn-ghost px-3.5 py-2 text-xs font-semibold">
                  Open Full View
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {userHistory.map((item) => (
                  <div key={item.id} className="eg-surface-elevated rounded-2xl p-3.5 flex items-center gap-3.5">
                    <PlatformIcon3D platform={item.platform} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#172033] dark:text-white truncate">{item.title}</p>
                      <p className="text-xs font-mono text-[#55607A] dark:text-[#B4B8D4]">{item.quality} · {item.format} · {item.dateTime}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'favorites' && (
            <>
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Favorite Creator Tools
              </h2>
              {favTools.length === 0 ? (
                <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
                  No favorite tools yet. Heart any tool in the Creator Tools Suite to pin it here.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {favTools.map((t) => (
                    <div key={t.id} className="eg-surface-elevated rounded-2xl p-4 flex items-center gap-3.5">
                      <ToolIcon3D iconName={t.iconName} accentFrom={t.accentFrom} accentTo={t.accentTo} />
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold text-sm text-[#172033] dark:text-white truncate">{t.name}</p>
                        <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] truncate">{t.shortDesc}</p>
                      </div>
                      <button type="button" onClick={() => navigate('tool-detail', t.slug)} className="eg-btn-gradient px-3 py-1.5 text-xs font-bold shrink-0">Open</button>
                      <button type="button" onClick={() => toggleFavoriteTool(t.id)} aria-label="Remove favorite" className="text-[#F3A6F5]">
                        <Heart className="w-4 h-4" fill="currentColor" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'saved' && (
            <>
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Saved Items
              </h2>
              {savedItems.length === 0 ? (
                <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
                  Bookmark any download in your History to keep it here.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(`downloader-${item.platform}` as AppRoute)}
                      className="eg-surface-elevated rounded-2xl p-3.5 flex items-center gap-3.5 text-left hover:border-[#6BD8EF]"
                    >
                      <div className="w-20 h-14 rounded-xl overflow-hidden shrink-0">
                        <SafeImage src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-semibold text-sm text-[#172033] dark:text-white truncate">{item.title}</p>
                        <p className="text-xs font-mono text-[#55607A] dark:text-[#B4B8D4]">{item.platform} · {item.fileSize}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'account' && (
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-4 max-w-xl">
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Edit Profile & Account Settings
              </h2>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Full Name</span>
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="eg-input h-11 px-3.5 text-sm" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Username</span>
                <input type="text" value={editUsername} onChange={(e) => setEditUsername(e.target.value)} className="eg-input h-11 px-3.5 text-sm font-mono" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Email</span>
                <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="eg-input h-11 px-3.5 text-sm" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Bio</span>
                <textarea rows={3} value={editBio} onChange={(e) => setEditBio(e.target.value)} className="eg-input p-3.5 text-sm" />
              </label>
              <button type="submit" className="eg-btn-gradient self-start px-6 h-11 text-sm font-bold">
                Save Profile Changes
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-4 max-w-md">
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Change Password
              </h2>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Current Password</span>
                <input type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} className="eg-input h-11 px-3.5 text-sm" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">New Password</span>
                <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="eg-input h-11 px-3.5 text-sm" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Confirm New Password</span>
                <input type="password" value={confirmNewPass} onChange={(e) => setConfirmNewPass(e.target.value)} className="eg-input h-11 px-3.5 text-sm" />
              </label>
              <button type="submit" className="eg-btn-gradient self-start px-6 h-11 text-sm font-bold">
                Update Password
              </button>
            </form>
          )}

          {activeTab === 'notifications' && (
            <div className="flex flex-col gap-4 max-w-xl">
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Notification Preferences
              </h2>
              {(
                [
                  ['downloadComplete', 'Download Completion Alerts', 'Show confirmation notifications when downloads finish.'],
                  ['toolUpdates', 'Creator Tool Updates', 'Get notified about new converters and resolution options.'],
                  ['securityAlerts', 'Security Alerts', 'Alert on password changes or role updates.'],
                  ['productNews', 'Product Announcements', 'Occasional tips and release highlights.'],
                ] as const
              ).map(([key, title, desc]) => (
                <label key={key} className="eg-surface-elevated rounded-2xl p-4 flex items-center justify-between gap-4 cursor-pointer">
                  <div>
                    <p className="text-sm font-semibold text-[#172033] dark:text-white">{title}</p>
                    <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">{desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={currentUser.notifications[key]}
                    onChange={(e) =>
                      updateProfile({
                        notifications: {
                          ...currentUser.notifications,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="w-5 h-5 accent-[#7D8FF5] shrink-0"
                  />
                </label>
              ))}
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="flex flex-col gap-5 max-w-xl">
              <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
                Appearance Settings
              </h2>
              <p className="text-sm text-[#55607A] dark:text-[#B4B8D4]">
                Switch between Deep-Space Dark Mode and Pastel White Mode. Your choice is saved automatically.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDarkMode(true)}
                  className={`p-5 rounded-2xl border text-left transition-all ${
                    darkMode ? 'border-[#6BD8EF] ring-2 ring-[#6BD8EF]/25' : 'border-[#7D8FF5]/25'
                  } bg-[#080B1A] text-white`}
                >
                  <div className="w-full h-16 rounded-xl bg-[#151A35] border border-white/10 mb-3 flex items-center justify-center">
                    <Settings className="w-5 h-5 text-[#6BD8EF]" />
                  </div>
                  <p className="font-display font-bold text-base">Dark Mode</p>
                  <p className="text-xs text-[#B4B8D4]">#080B1A canvas · #151A35 cards</p>
                </button>
                <button
                  type="button"
                  onClick={() => setDarkMode(false)}
                  className={`p-5 rounded-2xl border text-left transition-all ${
                    !darkMode ? 'border-[#7D8FF5] ring-2 ring-[#7D8FF5]/25' : 'border-[#7D8FF5]/25'
                  } bg-[#F8F7FF] text-[#172033]`}
                >
                  <div className="w-full h-16 rounded-xl bg-white border border-[#7D8FF5]/20 mb-3 flex items-center justify-center">
                    <Settings className="w-5 h-5 text-[#B084F5]" />
                  </div>
                  <p className="font-display font-bold text-base">White Mode</p>
                  <p className="text-xs text-[#55607A]">#F8F7FF canvas · #FFFFFF cards</p>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'delete' && (
            <div className="flex flex-col gap-4 max-w-lg">
              <h2 className="font-display font-bold text-2xl text-rose-500">
                Delete Account
              </h2>
              <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
                Permanently remove your EasyGet profile, preferences, and personal download history. This cannot be undone.
              </p>
              <button
                type="button"
                onClick={() =>
                  askConfirm({
                    title: 'Permanently Delete Account?',
                    message: `Are you sure you want to delete ${currentUser.email}? All profile settings and download history for this user will be erased.`,
                    confirmLabel: 'Delete My Account',
                    destructive: true,
                    onConfirm: deleteCurrentAccount,
                  })
                }
                className="self-start px-5 py-2.5 rounded-[14px] bg-rose-500 text-white text-sm font-bold hover:bg-rose-600 transition-colors"
              >
                Delete Account Permanently
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
