import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  ExternalLink,
  Heart,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppRoute, MediaFormat, PlatformId } from '../types';
import { PlatformIcon3D, SafeImage } from '../components/BrandAndMedia';

export const HistoryPage: React.FC<{ favoritesOnly?: boolean }> = ({ favoritesOnly = false }) => {
  const {
    userHistory,
    toggleFavorite,
    toggleSaved,
    deleteHistoryItem,
    clearUserHistory,
    setPendingDownloaderUrl,
    navigate,
    askConfirm,
    notify,
  } = useApp();

  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<'all' | PlatformId>('all');
  const [formatFilter, setFormatFilter] = useState<'all' | MediaFormat>('all');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return userHistory.filter((item) => {
      if (favoritesOnly && !item.favorite) return false;
      if (platformFilter !== 'all' && item.platform !== platformFilter) return false;
      if (formatFilter !== 'all' && item.format !== formatFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.originalUrl.toLowerCase().includes(q) ||
        item.platform.toLowerCase().includes(q)
      );
    });
  }, [userHistory, favoritesOnly, platformFilter, formatFilter, query]);

  const handleDownloadAgain = (url: string, platform: PlatformId) => {
    setPendingDownloaderUrl(url);
    navigate(`downloader-${platform}` as AppRoute);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#172033] dark:text-white">
            {favoritesOnly ? 'Favorite Downloads' : 'Download History'}
          </h1>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1">
            {favoritesOnly
              ? 'Your starred media saved for quick re-download.'
              : 'Search, filter, favorite, download again, or manage your saved records.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate(favoritesOnly ? 'history' : 'favorites')}
            className="eg-btn-ghost px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {favoritesOnly ? 'All History' : 'Favorites Only'}
          </button>
          {!favoritesOnly && userHistory.length > 0 && (
            <button
              type="button"
              onClick={() =>
                askConfirm({
                  title: 'Clear All Download History?',
                  message:
                    'This removes every download record from your account history. You cannot undo this action.',
                  confirmLabel: 'Clear All',
                  destructive: true,
                  onConfirm: () => {
                    clearUserHistory();
                    notify('warning', 'History cleared', 'All download records have been removed.');
                  },
                })
              }
              className="px-4 py-2 rounded-[14px] text-xs font-semibold bg-rose-500/12 text-rose-500 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="eg-surface rounded-2xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#55607A] dark:text-[#B4B8D4] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, platform, or original URL..."
            className="eg-input w-full h-11 pl-10 pr-4 text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as 'all' | PlatformId)}
            aria-label="Filter by platform"
            className="eg-input h-11 px-3 text-xs font-semibold"
          >
            <option value="all">All Platforms</option>
            <option value="youtube">YouTube</option>
            <option value="facebook">Facebook</option>
            <option value="tiktok">TikTok</option>
            <option value="instagram">Instagram</option>
          </select>
          <select
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as 'all' | MediaFormat)}
            aria-label="Filter by format"
            className="eg-input h-11 px-3 text-xs font-semibold"
          >
            <option value="all">All Formats</option>
            <option value="MP4">MP4 Video</option>
            <option value="MP3">MP3 Audio</option>
          </select>
        </div>
      </div>

      {/* List */}
      {items.length === 0 ? (
        <div className="eg-surface rounded-3xl p-14 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#7D8FF5]/15 text-[#7D8FF5] dark:text-[#6BD8EF] flex items-center justify-center">
            <Download className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl text-[#172033] dark:text-white">
            {favoritesOnly ? 'No favorite downloads yet' : 'No downloads match your filters'}
          </h2>
          <p className="text-sm text-[#55607A] dark:text-[#B4B8D4] max-w-md">
            Start analyzing an authorized link in the Video Downloader to build your history.
          </p>
          <button
            type="button"
            onClick={() => navigate('downloader')}
            className="eg-btn-gradient px-5 py-2.5 text-sm font-bold"
          >
            Go to Downloader
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="eg-surface rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4"
            >
              <div className="relative w-full md:w-44 aspect-video rounded-xl overflow-hidden shrink-0 border border-[#7D8FF5]/20">
                <SafeImage
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  fallbackLabel={item.platform.toUpperCase()}
                />
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#080B1A]/85 text-white font-mono text-[11px] tabular-nums">
                  {item.duration}
                </span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs text-[#55607A] dark:text-[#B4B8D4]">
                  <PlatformIcon3D platform={item.platform} size="sm" />
                  <span className="capitalize font-semibold text-[#172033] dark:text-white">
                    {item.platform}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-medium">{item.quality}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{item.format}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.fileSize}</span>
                </div>

                <h2 className="font-display font-bold text-base sm:text-lg text-[#172033] dark:text-white truncate">
                  {item.title}
                </h2>

                <a
                  href={item.originalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono text-[#7D8FF5] dark:text-[#6BD8EF] hover:underline max-w-full truncate"
                >
                  <span className="truncate">{item.originalUrl}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>

                <p className="text-[11px] font-mono tabular-nums text-[#55607A] dark:text-[#B4B8D4]">
                  Downloaded {item.dateTime}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleDownloadAgain(item.originalUrl, item.platform)}
                  className="eg-btn-gradient px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Again</span>
                </button>
                <button
                  type="button"
                  aria-label="Favorite"
                  onClick={() => toggleFavorite(item.id)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors ${
                    item.favorite
                      ? 'bg-[#F3A6F5]/20 border-[#F3A6F5] text-[#F3A6F5]'
                      : 'eg-surface-elevated text-[#55607A] dark:text-[#B4B8D4] hover:text-[#F3A6F5]'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={item.favorite ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  aria-label="Save item"
                  onClick={() => toggleSaved(item.id)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors ${
                    item.saved
                      ? 'bg-[#6BD8EF]/20 border-[#6BD8EF] text-[#6BD8EF]'
                      : 'eg-surface-elevated text-[#55607A] dark:text-[#B4B8D4] hover:text-[#6BD8EF]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={item.saved ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  aria-label="Delete record"
                  onClick={() =>
                    askConfirm({
                      title: 'Delete History Item?',
                      message: `Remove "${item.title}" from your download history?`,
                      confirmLabel: 'Delete',
                      destructive: true,
                      onConfirm: () => {
                        deleteHistoryItem(item.id);
                        notify('info', 'Entry removed');
                      },
                    })
                  }
                  className="w-9 h-9 rounded-xl eg-surface-elevated text-[#55607A] dark:text-[#B4B8D4] hover:text-rose-500 flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
