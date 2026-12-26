import React, { useState } from 'react';
import {
  ArrowRight,
  ClipboardPaste,
  Download,
  Link2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { detectPlatformFromUrl } from '../data/seedData';
import type { AppRoute, PlatformId } from '../types';
import { AdSlot, PlatformIcon3D, ToolIcon3D } from '../components/BrandAndMedia';
import { HeroIllustration3D } from '../components/HeroIllustration3D';

export const HomePage: React.FC = () => {
  const {
    website,
    platforms,
    tools,
    history,
    navigate,
    setPendingDownloaderUrl,
    notify,
  } = useApp();
  const [urlInput, setUrlInput] = useState('');

  const featuredTools = tools.filter((t) => t.enabled).slice(0, 6);

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrlInput(text);
        notify('info', 'Link pasted', 'Ready to analyze your authorized video URL.');
        return;
      }
    } catch {
      // Clipboard blocked in sandbox iframe; insert helpful sample link
    }
    const sample = platforms[0]?.sampleUrls[0] || 'https://www.youtube.com/watch?v=neo-tokyo-8k-hdr';
    setUrlInput(sample);
    notify('info', 'Sample link inserted', 'Paste any supported URL or analyze this authorized sample.');
  };

  const handleDownloadSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      notify('warning', 'Enter a video URL', 'Paste a YouTube, Facebook, TikTok, or Instagram link first.');
      return;
    }
    const detected = detectPlatformFromUrl(trimmed);
    setPendingDownloaderUrl(trimmed);
    if (detected) {
      navigate(`downloader-${detected}` as AppRoute);
    } else {
      navigate('downloader');
    }
  };

  const goPlatform = (id: PlatformId) => {
    navigate(`downloader-${id}` as AppRoute);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-10">
      {/* Top 720x300 Advertisement Space */}
      <AdSlot placement="top-banner" />
      <AdSlot placement="mobile-banner" />

      {/* Main 12-col content + Desktop Sidebar Advertisement */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Primary Content Column */}
        <div className="lg:col-span-9 flex flex-col gap-12 min-w-0">
          {/* Hero Section */}
          <section className="eg-surface rounded-3xl p-6 sm:p-10 relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 flex flex-col gap-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#7D8FF5] dark:text-[#6BD8EF]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{website.tagline}</span>
                </div>

                <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] tracking-tight eg-heading-3d text-balance">
                  {website.siteName}
                </h1>

                <p className="font-display font-semibold text-xl sm:text-2xl text-[#172033] dark:text-white leading-snug text-balance">
                  {website.heroHeading}
                </p>

                <p className="text-sm sm:text-base text-[#55607A] dark:text-[#B4B8D4] leading-relaxed max-w-xl">
                  {website.heroSubtitle}
                </p>

                {/* Platform quick icons */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {platforms
                    .filter((p) => p.enabled)
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => goPlatform(p.id)}
                        className="inline-flex items-center gap-2 pr-3 pl-1.5 py-1.5 rounded-2xl eg-surface-elevated hover:border-[#6BD8EF] transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                      >
                        <PlatformIcon3D platform={p.id} size="sm" />
                        <span className="text-xs font-semibold text-[#172033] dark:text-white">
                          {p.name}
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="md:col-span-5">
                <HeroIllustration3D />
              </div>
            </div>

            {/* Large URL Input Box */}
            <form
              onSubmit={handleDownloadSubmit}
              className="mt-8 p-2.5 rounded-2xl eg-surface-elevated flex flex-col md:flex-row items-stretch md:items-center gap-2.5"
            >
              <div className="relative flex-1 flex items-center">
                <Link2 className="w-4 h-4 text-[#7D8FF5] dark:text-[#6BD8EF] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste YouTube, Facebook, TikTok, or Instagram URL..."
                  aria-label="Video URL"
                  className="w-full h-12 pl-10 pr-4 rounded-xl bg-white dark:bg-[#0D1228] border border-[#7D8FF5]/25 font-mono text-xs sm:text-sm text-[#172033] dark:text-white placeholder:text-[#55607A]/70 dark:placeholder:text-[#B4B8D4]/60 focus:outline-none focus:border-[#6BD8EF] focus:ring-2 focus:ring-[#6BD8EF]/25"
                />
              </div>
              <div className="grid grid-cols-3 md:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handlePaste}
                  className="eg-btn-ghost h-12 px-3.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <ClipboardPaste className="w-4 h-4" />
                  <span>Paste</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUrlInput('')}
                  className="eg-btn-ghost h-12 px-3.5 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <X className="w-4 h-4" />
                  <span>Clear</span>
                </button>
                <button
                  type="submit"
                  className="eg-btn-gradient h-12 px-5 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              </div>
            </form>

            {/* Quick sample link line */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#55607A] dark:text-[#B4B8D4]">
              <span>Try sample:</span>
              {platforms
                .filter((p) => p.enabled)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setUrlInput(p.sampleUrls[0])}
                    className="underline decoration-[#7D8FF5]/40 hover:text-[#6BD8EF] font-medium"
                  >
                    {p.name}
                  </button>
                ))}
            </div>
          </section>

          {/* Four Platform Cards */}
          <section className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#172033] dark:text-white">
                  Choose a Platform
                </h2>
                <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1">
                  Dedicated downloaders displaying only available qualities and authorized formats.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('downloader')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7D8FF5] dark:text-[#6BD8EF] hover:opacity-80 whitespace-nowrap shrink-0"
              >
                <span>Open Downloader</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => goPlatform(p.id)}
                  className="eg-card-3d text-left rounded-2xl p-5 flex flex-col gap-4 h-full"
                >
                  <div className="flex items-center justify-between gap-2">
                    <PlatformIcon3D platform={p.id} size="lg" />
                    <span className="text-xs font-mono font-medium text-[#55607A] dark:text-[#B4B8D4]">
                      {p.enabled ? `Up to ${p.maxQuality}` : 'Disabled'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 flex-1">
                    <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
                      {p.name}
                    </h3>
                    <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
                      {p.tagline} · {p.formats.join(' / ')}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#7D8FF5]/15 flex items-center justify-between text-xs font-semibold text-[#7D8FF5] dark:text-[#6BD8EF]">
                    <span>Open {p.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Homepage Middle Banner Advertisement */}
          <AdSlot placement="home-middle" />

          {/* Featured Creator Tools */}
          <section className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#172033] dark:text-white">
                  Creator Tools Studio
                </h2>
                <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1">
                  Convert, compress, resize, remove backgrounds, and craft thumbnails from one place.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('tools')}
                className="eg-btn-ghost px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <span>View All {tools.filter((t) => t.enabled).length} Tools</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredTools.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => navigate('tool-detail', tool.slug)}
                  className="eg-card-3d text-left rounded-2xl p-5 flex flex-col gap-3.5 h-full"
                >
                  <ToolIcon3D
                    iconName={tool.iconName}
                    accentFrom={tool.accentFrom}
                    accentTo={tool.accentTo}
                  />
                  <div className="flex flex-col gap-1 flex-1">
                    <h3 className="font-display font-bold text-base text-[#172033] dark:text-white">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
                      {tool.shortDesc}
                    </p>
                  </div>
                  <div className="text-[11px] font-medium text-[#55607A] dark:text-[#B4B8D4] pt-2 border-t border-[#7D8FF5]/15 flex items-center justify-between">
                    <span className="capitalize">{tool.category}</span>
                    <span className="text-[#7D8FF5] dark:text-[#6BD8EF] font-semibold">Launch</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Desktop Sidebar */}
        <aside className="lg:col-span-3 flex flex-col gap-6 lg:sticky lg:top-24">
          <AdSlot placement="desktop-sidebar" />

          <div className="eg-surface rounded-2xl p-5 flex flex-col gap-4">
            <h3 className="font-display font-bold text-base text-[#172033] dark:text-white">
              Quick Summary
            </h3>
            <div className="flex flex-col divide-y divide-[#7D8FF5]/15 text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#55607A] dark:text-[#B4B8D4]">Platforms</span>
                <span className="font-mono font-semibold tabular-nums text-[#172033] dark:text-white">
                  {platforms.filter((p) => p.enabled).length} / 4
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#55607A] dark:text-[#B4B8D4]">Creator Tools</span>
                <span className="font-mono font-semibold tabular-nums text-[#172033] dark:text-white">
                  {tools.filter((t) => t.enabled).length}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#55607A] dark:text-[#B4B8D4]">Saved History</span>
                <span className="font-mono font-semibold tabular-nums text-[#172033] dark:text-white">
                  {history.length}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#55607A] dark:text-[#B4B8D4]">Max Quality</span>
                <span className="font-mono font-semibold text-[#6BD8EF]">8K HDR</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('history')}
              className="eg-btn-ghost w-full py-2.5 text-xs font-semibold"
            >
              Open Download History
            </button>
          </div>
        </aside>
      </div>

      {/* Homepage Bottom Banner Advertisement */}
      <AdSlot placement="home-bottom" />
    </div>
  );
};
