import React, { useState } from 'react';
import {
  Download,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CreatorTool, FaqItem, RolePermission, ToolCategory } from '../types';
import { TOOL_ICON_MAP, ToolIcon3D } from '../components/BrandAndMedia';

export const AdminWebsitePanel: React.FC = () => {
  const { website, updateWebsite, notify } = useApp();
  const [draft, setDraft] = useState(website);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsite(draft);
    notify('success', 'Website settings saved', 'Changes are live across EasyGet.');
  };

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
            Website Settings
          </h2>
          <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
            Update branding, homepage hero copy, footer, social links, SEO metadata, and maintenance mode.
          </p>
        </div>
        <button type="submit" className="eg-btn-gradient px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5">
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </div>

      <div className="eg-surface rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Website Name</span>
          <input value={draft.siteName} onChange={(e) => setDraft({ ...draft, siteName: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Brand Tagline</span>
          <input value={draft.tagline} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Logo URL</span>
          <input value={draft.logoUrl} onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })} className="eg-input h-11 px-3 font-mono text-xs" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Favicon URL</span>
          <input value={draft.faviconUrl} onChange={(e) => setDraft({ ...draft, faviconUrl: e.target.value })} className="eg-input h-11 px-3 font-mono text-xs" />
        </label>
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Homepage Hero Heading</span>
          <input value={draft.heroHeading} onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Homepage Subtitle</span>
          <textarea rows={2} value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} className="eg-input p-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Footer Text</span>
          <input value={draft.footerText} onChange={(e) => setDraft({ ...draft, footerText: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Contact Email</span>
          <input value={draft.contactEmail} onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Contact Phone</span>
          <input value={draft.contactPhone} onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">SEO Title</span>
          <input value={draft.seoTitle} onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">SEO Description</span>
          <input value={draft.seoDescription} onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })} className="eg-input h-11 px-3 text-sm" />
        </label>
      </div>

      <div className="eg-surface rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white md:col-span-2">
          Social Links & Maintenance Mode
        </h3>
        {(['youtube', 'facebook', 'tiktok', 'instagram', 'twitter'] as const).map((key) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-xs font-semibold capitalize text-[#55607A] dark:text-[#B4B8D4]">{key}</span>
            <input
              value={draft.socialLinks[key]}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  socialLinks: { ...draft.socialLinks, [key]: e.target.value },
                })
              }
              className="eg-input h-10 px-3 font-mono text-xs"
            />
          </label>
        ))}

        <label className="md:col-span-2 p-4 rounded-xl eg-surface-elevated flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-sm font-bold text-[#172033] dark:text-white">Maintenance Mode</p>
            <p className="text-xs text-[#55607A] dark:text-[#B4B8D4]">
              When enabled, public visitors see the Maintenance page while admins retain full access.
            </p>
          </div>
          <input
            type="checkbox"
            checked={draft.maintenanceMode}
            onChange={(e) => setDraft({ ...draft, maintenanceMode: e.target.checked })}
            className="w-5 h-5 accent-[#F3A6F5]"
          />
        </label>
      </div>
    </form>
  );
};

export const AdminThemePanel: React.FC = () => {
  const { theme, updateTheme, resetTheme, darkMode, setDarkMode, notify } = useApp();

  const colorFields: { key: keyof typeof theme; label: string }[] = [
    { key: 'pastelPink', label: 'Pastel Pink' },
    { key: 'neonPink', label: 'Neon Pink' },
    { key: 'purple', label: 'Purple' },
    { key: 'periwinkle', label: 'Periwinkle Blue' },
    { key: 'cyan', label: 'Cyan' },
    { key: 'darkBg', label: 'Dark Background' },
    { key: 'darkCard', label: 'Dark Card' },
    { key: 'lightBg', label: 'Light Background' },
    { key: 'lightCard', label: 'Light Card' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
            Theme Management
          </h2>
          <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
            Live edit website colors, gradients, backgrounds, fonts, button styles, and dark/white mode settings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetTheme();
            notify('info', 'Theme reset', 'Restored the default EasyGet pastel-neon palette.');
          }}
          className="eg-btn-ghost px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Default Theme</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 eg-surface rounded-2xl p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {colorFields.map((f) => (
              <label key={f.key} className="eg-surface-elevated rounded-xl p-3 flex items-center gap-3 cursor-pointer">
                <input
                  type="color"
                  value={String(theme[f.key])}
                  onChange={(e) => updateTheme({ [f.key]: e.target.value })}
                  className="w-9 h-9 rounded-lg border-0 bg-transparent cursor-pointer shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#172033] dark:text-white truncate">{f.label}</p>
                  <p className="text-[11px] font-mono text-[#55607A] dark:text-[#B4B8D4]">
                    {String(theme[f.key])}
                  </p>
                </div>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#7D8FF5]/15">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Font Family</span>
              <select
                value={theme.fontFamily}
                onChange={(e) => updateTheme({ fontFamily: e.target.value as typeof theme.fontFamily })}
                className="eg-input h-10 px-3 text-xs"
              >
                <option value="Outfit">Outfit (Default Display)</option>
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="Manrope">Manrope</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Button Style</span>
              <select
                value={theme.buttonStyle}
                onChange={(e) => updateTheme({ buttonStyle: e.target.value as typeof theme.buttonStyle })}
                className="eg-input h-10 px-3 text-xs"
              >
                <option value="gradient">Pastel Neon Gradient</option>
                <option value="neon-outline">Cyan-Pink Dual Glow</option>
                <option value="solid">Solid Periwinkle</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
                Button Radius ({theme.buttonRadius}px)
              </span>
              <input
                type="range"
                min={6}
                max={28}
                value={theme.buttonRadius}
                onChange={(e) => updateTheme({ buttonRadius: Number(e.target.value) })}
                className="mt-2 accent-[#B084F5]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDarkMode(true)}
              className={`px-4 py-2 text-xs font-semibold ${darkMode ? 'eg-btn-gradient' : 'eg-btn-ghost'}`}
            >
              Preview Dark Mode
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(false)}
              className={`px-4 py-2 text-xs font-semibold ${!darkMode ? 'eg-btn-gradient' : 'eg-btn-ghost'}`}
            >
              Preview White Mode
            </button>
          </div>
        </div>

        {/* Live Theme Preview Card */}
        <div className="xl:col-span-5 eg-surface rounded-2xl p-6 flex flex-col gap-4">
          <p className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
            Live Theme Preview
          </p>
          <div
            className="h-24 rounded-2xl p-4 flex items-end"
            style={{
              background: `linear-gradient(135deg, ${theme.cyan}, ${theme.periwinkle}, ${theme.purple}, ${theme.neonPink})`,
            }}
          >
            <span className="font-display font-bold text-xl text-[#080B1A]">
              EasyGet Pastel Neon
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-display font-bold text-lg text-[#172033] dark:text-white">
              Typography & Button Sample
            </p>
            <p className="text-xs text-[#55607A] dark:text-[#B4B8D4]">
              Active font: {theme.fontFamily} · Active radius: {theme.buttonRadius}px · Mode: {darkMode ? 'Dark' : 'White'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" className="eg-btn-gradient px-5 py-2.5 text-xs font-bold">
              Primary Button
            </button>
            <button type="button" className="eg-btn-ghost px-4 py-2.5 text-xs font-semibold">
              Secondary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminToolsPanel: React.FC = () => {
  const { tools, addTool, updateTool, deleteTool, reorderTool, askConfirm, notify } = useApp();
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState<ToolCategory>('image');
  const [newIcon, setNewIcon] = useState('Sparkles');
  const [newDesc, setNewDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addTool({
      name: newName.trim(),
      slug: newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: newCat,
      shortDesc: newDesc.trim() || 'Custom EasyGet studio utility.',
      description: newDesc.trim() || 'Custom EasyGet creator tool configured by Super Admin.',
      iconName: newIcon,
      accentFrom: '#6BD8EF',
      accentTo: '#F3A6F5',
      enabled: true,
      acceptedTypes: newCat === 'video' ? 'video/*' : newCat === 'document' ? 'application/pdf' : 'image/*',
      acceptedLabel: newCat === 'video' ? 'MP4, MOV' : newCat === 'document' ? 'PDF' : 'PNG, JPG, WebP',
      outputLabel: 'Processed Output',
    });
    setNewName('');
    setNewDesc('');
    notify('success', 'Tool added', `${newName.trim()} is now listed in Creator Tools.`);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
          Tool Management ({tools.length})
        </h2>
        <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
          Add, edit, toggle visibility, change icons, reorder, or remove creator tools.
        </p>
      </div>

      <form onSubmit={handleAdd} className="eg-surface rounded-2xl p-5 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Tool Name</span>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Subtitle Generator" className="eg-input h-10 px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Category</span>
          <select value={newCat} onChange={(e) => setNewCat(e.target.value as ToolCategory)} className="eg-input h-10 px-3 text-xs">
            <option value="video">Video</option>
            <option value="image">Image</option>
            <option value="document">Document</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Icon</span>
          <select value={newIcon} onChange={(e) => setNewIcon(e.target.value)} className="eg-input h-10 px-3 text-xs">
            {Object.keys(TOOL_ICON_MAP).map((icon) => (
              <option key={icon} value={icon}>{icon}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="eg-btn-gradient h-10 text-xs font-bold inline-flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" />
          <span>Add Tool</span>
        </button>
        <input
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Short description for tool card..."
          className="eg-input h-10 px-3 text-xs md:col-span-5"
        />
      </form>

      <div className="eg-surface rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="bg-[#7D8FF5]/10 text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Tool</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Icon</th>
                <th className="px-4 py-3 text-right">Uses</th>
                <th className="px-4 py-3">Enabled</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#7D8FF5]/12">
              {tools.map((t: CreatorTool, idx) => (
                <tr key={t.id} className="hover:bg-[#7D8FF5]/6">
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <button type="button" disabled={idx === 0} onClick={() => reorderTool(t.id, 'up')} className="p-1 rounded hover:bg-[#7D8FF5]/15 disabled:opacity-30" aria-label="Move up">
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" disabled={idx === tools.length - 1} onClick={() => reorderTool(t.id, 'down')} className="p-1 rounded hover:bg-[#7D8FF5]/15 disabled:opacity-30" aria-label="Move down">
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <ToolIcon3D iconName={t.iconName} accentFrom={t.accentFrom} accentTo={t.accentTo} size="sm" />
                      <div>
                        <p className="font-semibold text-[#172033] dark:text-white">{t.name}</p>
                        <p className="text-[11px] text-[#55607A] dark:text-[#B4B8D4]">{t.shortDesc}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 capitalize text-xs text-[#55607A] dark:text-[#B4B8D4]">{t.category}</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={t.iconName}
                      onChange={(e) => updateTool(t.id, { iconName: e.target.value })}
                      className="eg-input h-8 px-2 text-xs"
                    >
                      {Object.keys(TOOL_ICON_MAP).map((icon) => (
                        <option key={icon} value={icon}>{icon}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">
                    {t.usesCount.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5">
                    <input
                      type="checkbox"
                      checked={t.enabled}
                      onChange={(e) => updateTool(t.id, { enabled: e.target.checked })}
                      className="w-4 h-4 accent-[#6BD8EF]"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        askConfirm({
                          title: 'Delete Tool?',
                          message: `Remove "${t.name}" from EasyGet Creator Tools?`,
                          confirmLabel: 'Delete',
                          destructive: true,
                          onConfirm: () => {
                            deleteTool(t.id);
                            notify('info', 'Tool deleted', t.name);
                          },
                        })
                      }
                      className="p-2 rounded-lg text-[#55607A] hover:text-rose-500"
                      aria-label="Delete tool"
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
  );
};

export const AdminContentPanel: React.FC = () => {
  const { content, updateContent, notify } = useApp();
  const [newQ, setNewQ] = useState('');
  const [newA, setNewA] = useState('');
  const [newAnn, setNewAnn] = useState('');

  const addFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.trim() || !newA.trim()) return;
    const item: FaqItem = {
      id: `faq_${Date.now()}`,
      category: 'General',
      question: newQ.trim(),
      answer: newA.trim(),
    };
    updateContent({ faqs: [...content.faqs, item] });
    setNewQ('');
    setNewA('');
    notify('success', 'FAQ added');
  };

  const addAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnn.trim()) return;
    updateContent({
      announcements: [
        { id: `ann_${Date.now()}`, text: newAnn.trim(), enabled: true, type: 'info' },
        ...content.announcements,
      ],
    });
    setNewAnn('');
    notify('success', 'Announcement published');
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
          Content Management
        </h2>
        <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
          Manage FAQ entries, site announcements, Privacy Policy, and Terms of Service.
        </p>
      </div>

      {/* Announcements */}
      <div className="eg-surface rounded-2xl p-6 flex flex-col gap-4">
        <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
          Announcements & Top Banners
        </h3>
        <form onSubmit={addAnnouncement} className="flex flex-col sm:flex-row gap-2.5">
          <input
            value={newAnn}
            onChange={(e) => setNewAnn(e.target.value)}
            placeholder="Write a site-wide announcement..."
            className="eg-input flex-1 h-10 px-3 text-sm"
          />
          <button type="submit" className="eg-btn-gradient px-4 h-10 text-xs font-bold whitespace-nowrap shrink-0">
            Add Banner
          </button>
        </form>
        <div className="flex flex-col gap-2">
          {content.announcements.map((a) => (
            <div key={a.id} className="eg-surface-elevated rounded-xl p-3 flex items-center justify-between gap-3">
              <span className="text-xs text-[#172033] dark:text-white flex-1">{a.text}</span>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="checkbox"
                  checked={a.enabled}
                  onChange={(e) =>
                    updateContent({
                      announcements: content.announcements.map((item) =>
                        item.id === a.id ? { ...item, enabled: e.target.checked } : item
                      ),
                    })
                  }
                  className="w-4 h-4 accent-[#6BD8EF]"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContent({
                      announcements: content.announcements.filter((item) => item.id !== a.id),
                    })
                  }
                  className="text-[#55607A] hover:text-rose-500"
                  aria-label="Delete announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ Manager */}
      <div className="eg-surface rounded-2xl p-6 flex flex-col gap-4">
        <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
          FAQ Items ({content.faqs.length})
        </h3>
        <form onSubmit={addFaq} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={newQ} onChange={(e) => setNewQ(e.target.value)} placeholder="Question..." className="eg-input h-10 px-3 text-sm" />
          <div className="flex gap-2">
            <input value={newA} onChange={(e) => setNewA(e.target.value)} placeholder="Answer..." className="eg-input flex-1 h-10 px-3 text-sm" />
            <button type="submit" className="eg-btn-gradient px-4 h-10 text-xs font-bold shrink-0">Add</button>
          </div>
        </form>
        <div className="flex flex-col gap-2">
          {content.faqs.map((f) => (
            <div key={f.id} className="eg-surface-elevated rounded-xl p-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#172033] dark:text-white">{f.question}</p>
                <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => updateContent({ faqs: content.faqs.filter((x) => x.id !== f.id) })}
                className="text-[#55607A] hover:text-rose-500 shrink-0"
                aria-label="Delete FAQ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Policy quick editors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="eg-surface rounded-2xl p-6 flex flex-col gap-3">
          <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
            Privacy Policy
          </h3>
          {content.privacyPolicy.slice(0, 2).map((sec) => (
            <div key={sec.id} className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">{sec.title}</span>
              <textarea
                rows={2}
                value={sec.body}
                onChange={(e) =>
                  updateContent({
                    privacyPolicy: content.privacyPolicy.map((s) =>
                      s.id === sec.id ? { ...s, body: e.target.value } : s
                    ),
                  })
                }
                className="eg-input p-2.5 text-xs"
              />
            </div>
          ))}
        </div>
        <div className="eg-surface rounded-2xl p-6 flex flex-col gap-3">
          <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
            Terms of Service
          </h3>
          {content.termsOfService.slice(0, 2).map((sec) => (
            <div key={sec.id} className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">{sec.title}</span>
              <textarea
                rows={2}
                value={sec.body}
                onChange={(e) =>
                  updateContent({
                    termsOfService: content.termsOfService.map((s) =>
                      s.id === sec.id ? { ...s, body: e.target.value } : s
                    ),
                  })
                }
                className="eg-input p-2.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminSystemPanel: React.FC = () => {
  const { system, website, updateWebsite, updateSystem, exportBackupJson, importBackupJson, notify } = useApp();
  const [endpoint, setEndpoint] = useState(website.extractorApiUrl || (system.apiEndpoint === 'https://api.easyget.app/v2/media' ? '' : system.apiEndpoint));
  const [rateLimit, setRateLimit] = useState(system.apiRateLimitPerMin);
  const [maxUpload, setMaxUpload] = useState(system.maxUploadMb);
  const [apifyTesting, setApifyTesting] = useState(false);
  const [apifyResult, setApifyResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleTestApify = async () => {
    setApifyTesting(true);
    setApifyResult(null);
    try {
      const resp = await fetch('/api/apify/capabilities', {
        method: 'POST',
        headers: { Accept: 'application/json' },
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        runId?: string;
        error?: string;
        output?: { ops?: string[]; vcpus?: number };
      };
      if (!resp.ok || !data.ok) {
        const msg = data.error || `Capabilities check failed (HTTP ${resp.status}).`;
        setApifyResult({ ok: false, message: msg });
        notify('warning', 'Apify check failed', msg);
      } else {
        const opsList = Array.isArray(data.output?.ops) ? data.output.ops.join(', ') : 'full, audio, resolve, window';
        const msg = `Connected to andrew_babo/video-downloader (run ${data.runId || 'ok'}). Ops: ${opsList}.`;
        setApifyResult({ ok: true, message: msg });
        notify('success', 'Apify Actor ready', msg);
      }
    } catch {
      const msg = 'Server route /api/apify/capabilities is unavailable on static hosting (GitHub Pages).';
      setApifyResult({ ok: false, message: msg });
      notify('warning', 'Server route unavailable', msg);
    } finally {
      setApifyTesting(false);
    }
  };

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EasyGet_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('success', 'Backup exported', 'Saved EasyGet state snapshot as JSON.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importBackupJson(String(reader.result || ''));
      if (res.ok) notify('success', 'Backup restored', 'All settings and records were updated.');
      else notify('error', 'Restore failed', res.error);
    };
    reader.readAsText(file);
  };

  const togglePerm = (role: RolePermission['role'], field: keyof Omit<RolePermission, 'role'>) => {
    updateSystem({
      rolePermissions: system.rolePermissions.map((rp) =>
        rp.role === role ? { ...rp, [field]: !rp[field] } : rp
      ),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#172033] dark:text-white">
            System Management
          </h2>
          <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] mt-0.5">
            API settings, service status, error logs, backup/restore, activity logs, and role permissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleExport} className="eg-btn-ghost px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            <span>Backup JSON</span>
          </button>
          <label className="eg-btn-gradient px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore</span>
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* API Config + Service Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 eg-surface rounded-2xl p-6 flex flex-col gap-4">
          <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
            API & Limit Settings
          </h3>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">
              Video Extractor API URL (Cobalt / yt-dlp backend)
            </span>
            <input
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder="https://your-cobalt-or-ytdlp-server.example.com"
              className="eg-input h-10 px-3 font-mono text-xs"
            />
            <span className="text-[11px] text-[#55607A] dark:text-[#B4B8D4]">
              Required for real YouTube, Facebook, TikTok & Instagram downloads on GitHub Pages. Leave blank for direct .mp4/.mp3 URLs only.
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Rate Limit / min</span>
              <input type="number" value={rateLimit} onChange={(e) => setRateLimit(Number(e.target.value))} className="eg-input h-10 px-3 font-mono text-xs tabular-nums" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-[#55607A] dark:text-[#B4B8D4]">Max Upload (MB)</span>
              <input type="number" value={maxUpload} onChange={(e) => setMaxUpload(Number(e.target.value))} className="eg-input h-10 px-3 font-mono text-xs tabular-nums" />
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              const cleaned = endpoint.trim();
              updateWebsite({ extractorApiUrl: cleaned });
              updateSystem({
                apiEndpoint: cleaned,
                apiRateLimitPerMin: rateLimit,
                maxUploadMb: maxUpload,
              });
              notify('success', 'Extractor API saved', cleaned ? 'Live extraction enabled for all visitors.' : 'Cleared backend API URL.');
            }}
            className="eg-btn-gradient self-start px-5 py-2 text-xs font-bold"
          >
            Save API Settings
          </button>
        </div>

        <div className="lg:col-span-6 eg-surface rounded-2xl p-6 flex flex-col gap-3">
          <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
            Service Status
          </h3>
          <div className="divide-y divide-[#7D8FF5]/15">
            {system.services.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#172033] dark:text-white">{s.name}</span>
                <span className="font-mono text-[#55607A] dark:text-[#B4B8D4] tabular-nums">
                  {s.status} · {s.uptime}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-4 border-t border-[#7D8FF5]/15 flex flex-col gap-2">
            <p className="text-xs font-semibold text-[#172033] dark:text-white">
              Apify Actor · andrew_babo/video-downloader
            </p>
            <p className="text-[11px] text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
              Add <span className="font-mono">APIFY_API_TOKEN</span> in AI Studio Settings → Secrets (kept strictly on the server), then run the free capabilities check below.
            </p>
            <button
              type="button"
              disabled={apifyTesting}
              onClick={handleTestApify}
              className="eg-btn-gradient self-start px-4 py-2 text-xs font-bold disabled:opacity-60"
            >
              {apifyTesting ? 'Checking Actor...' : 'Test Capabilities'}
            </button>
            {apifyResult && (
              <p
                className={`text-[11px] rounded-xl px-3 py-2 ${
                  apifyResult.ok
                    ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300'
                    : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                }`}
              >
                {apifyResult.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Role Permissions Matrix */}
      <div className="eg-surface rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#7D8FF5]/15">
          <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
            Role Permissions Matrix
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#7D8FF5]/10 text-[#55607A] dark:text-[#B4B8D4]">
              <tr>
                <th className="px-4 py-3">Role</th>
                <th className="px-3 py-3 text-center">Users</th>
                <th className="px-3 py-3 text-center">Ads</th>
                <th className="px-3 py-3 text-center">Settings</th>
                <th className="px-3 py-3 text-center">Theme</th>
                <th className="px-3 py-3 text-center">Tools</th>
                <th className="px-3 py-3 text-center">Downloads</th>
                <th className="px-3 py-3 text-center">Content</th>
                <th className="px-3 py-3 text-center">System</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#7D8FF5]/12">
              {system.rolePermissions.map((rp) => (
                <tr key={rp.role}>
                  <td className="px-4 py-2.5 font-semibold text-[#172033] dark:text-white whitespace-nowrap">{rp.role}</td>
                  {(['manageUsers', 'manageAds', 'manageSettings', 'manageTheme', 'manageTools', 'manageDownloads', 'manageContent', 'manageSystem'] as const).map((field) => (
                    <td key={field} className="px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={rp[field]}
                        disabled={rp.role === 'Super Admin'}
                        onChange={() => togglePerm(rp.role, field)}
                        className="w-4 h-4 accent-[#6BD8EF]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="eg-surface rounded-2xl p-5 flex flex-col gap-3">
          <h3 className="font-display font-bold text-base text-[#172033] dark:text-white">
            Error & Event Logs
          </h3>
          {system.errorLogs.map((log) => (
            <div key={log.id} className="eg-surface-elevated rounded-xl p-3 text-xs">
              <div className="flex justify-between font-mono text-[11px] text-[#55607A] dark:text-[#B4B8D4]">
                <span>{log.source} · {log.level.toUpperCase()}</span>
                <span className="tabular-nums">{log.timestamp}</span>
              </div>
              <p className="text-[#172033] dark:text-white mt-1">{log.message}</p>
            </div>
          ))}
        </div>

        <div className="eg-surface rounded-2xl p-5 flex flex-col gap-3">
          <h3 className="font-display font-bold text-base text-[#172033] dark:text-white">
            Admin Activity Logs
          </h3>
          {system.activityLogs.slice(0, 6).map((act) => (
            <div key={act.id} className="eg-surface-elevated rounded-xl p-3 text-xs flex justify-between gap-2">
              <div>
                <p className="font-semibold text-[#172033] dark:text-white">
                  {act.actor} — {act.action}
                </p>
                <p className="text-[11px] text-[#55607A] dark:text-[#B4B8D4]">{act.target} · {act.role}</p>
              </div>
              <span className="font-mono text-[11px] text-[#55607A] dark:text-[#B4B8D4] shrink-0 tabular-nums">
                {act.timestamp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
