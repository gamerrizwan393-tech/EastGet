import React, { useState } from 'react';
import {
  ArrowLeftRight,
  Crop,
  FileImage,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Minimize2,
  Music,
  RefreshCw,
  Wand2,
  Sparkles,
  ExternalLink,
  Megaphone,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AdPlacement, PlatformId } from '../types';

export const EasyGetLogo: React.FC<{
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  onClick?: () => void;
}> = ({ size = 'md', showText = true, onClick }) => {
  const { website } = useApp();
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm' ? 'w-9 h-9 rounded-xl' : size === 'lg' ? 'w-14 h-14 rounded-2xl' : 'w-10 h-10 rounded-xl';

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 text-left shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6BD8EF] rounded-xl"
    >
      <span
        className={`${dims} relative overflow-hidden shrink-0 shadow-[0_10px_24px_-8px_rgba(125,143,245,0.65)] ring-1 ring-white/25 bg-[#080B1A] flex items-center justify-center`}
      >
        {!failed ? (
          <img
            src={website.logoUrl}
            alt={`${website.siteName} logo`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-display font-bold text-sm eg-text-gradient">EG</span>
        )}
      </span>
      {showText && (
        <span className="font-display font-bold tracking-tight text-lg leading-none text-[#172033] dark:text-white">
          {website.siteName}
        </span>
      )}
    </button>
  );
};

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 text-center p-4 bg-gradient-to-br from-[#6BD8EF]/25 via-[#7D8FF5]/25 to-[#F3A6F5]/30 dark:from-[#1D2345] dark:via-[#261E52] dark:to-[#18294A] ${className}`}
      >
        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
          <ImageIcon className="w-5 h-5 text-[#7D8FF5] dark:text-[#6BD8EF]" />
        </div>
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#172033]/80 dark:text-white/80 max-w-[160px] truncate">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const PlatformIcon3D: React.FC<{
  platform: PlatformId;
  size?: 'sm' | 'md' | 'lg';
}> = ({ platform, size = 'md' }) => {
  const dims =
    size === 'sm'
      ? 'w-8 h-8 rounded-lg'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl'
        : 'w-11 h-11 rounded-xl';
  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  if (platform === 'youtube') {
    return (
      <span
        className={`${dims} relative shrink-0 inline-flex items-center justify-center bg-gradient-to-br from-[#FF5E7E] via-[#FF3355] to-[#D91B42] shadow-[0_10px_22px_-8px_rgba(255,51,85,0.65),inset_0_1px_1px_rgba(255,255,255,0.55)]`}
      >
        <svg viewBox="0 0 24 24" className={`${iconSize} text-white`} fill="currentColor" aria-hidden="true">
          <path d="M9.5 7.5v9l7-4.5-7-4.5z" />
        </svg>
      </span>
    );
  }

  if (platform === 'facebook') {
    return (
      <span
        className={`${dims} relative shrink-0 inline-flex items-center justify-center bg-gradient-to-br from-[#6BD8EF] via-[#5C88FA] to-[#3B5CE6] shadow-[0_10px_22px_-8px_rgba(92,136,250,0.65),inset_0_1px_1px_rgba(255,255,255,0.55)]`}
      >
        <svg viewBox="0 0 24 24" className={`${iconSize} text-white`} fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-8h2.6l.4-3h-3V8.2c0-.9.3-1.5 1.5-1.5h1.6V4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V10H7.5v3h2.7v8h3.3z" />
        </svg>
      </span>
    );
  }

  if (platform === 'tiktok') {
    return (
      <span
        className={`${dims} relative shrink-0 inline-flex items-center justify-center bg-gradient-to-br from-[#6BD8EF] via-[#3A3578] to-[#F3A6F5] shadow-[0_10px_22px_-8px_rgba(107,216,239,0.55),inset_0_1px_1px_rgba(255,255,255,0.5)]`}
      >
        <svg viewBox="0 0 24 24" className={`${iconSize} text-white`} fill="currentColor" aria-hidden="true">
          <path d="M14.5 3h2.6c.2 1.8 1.2 3.4 2.9 4v2.6c-1.1 0-2.1-.3-3-.9v6.1c0 3-2.4 5.2-5.4 5.2S6.2 17.8 6.2 14.8c0-2.8 2.2-5.1 5-5.2v2.7c-1.3.1-2.3 1.2-2.3 2.5 0 1.4 1.2 2.6 2.7 2.6s2.9-1.1 2.9-2.8V3z" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`${dims} relative shrink-0 inline-flex items-center justify-center bg-gradient-to-br from-[#F6BFF2] via-[#E57BE8] to-[#B084F5] shadow-[0_10px_22px_-8px_rgba(243,166,245,0.65),inset_0_1px_1px_rgba(255,255,255,0.6)]`}
    >
      <svg viewBox="0 0 24 24" className={`${iconSize} text-white`} fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="4.5" />
        <circle cx="12" cy="12" r="3.6" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
};

export const TOOL_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Music,
  ArrowLeftRight,
  Minimize2,
  Maximize2,
  Film,
  Layers,
  RefreshCw,
  Crop,
  Wand2,
  Image: ImageIcon,
  FileText,
  FileImage,
  Sparkles,
  Wrench,
};

export const ToolIcon3D: React.FC<{
  iconName: string;
  accentFrom: string;
  accentTo: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ iconName, accentFrom, accentTo, size = 'md' }) => {
  const Icon = TOOL_ICON_MAP[iconName] || Wrench;
  const dims =
    size === 'sm'
      ? 'w-9 h-9 rounded-xl'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl'
        : 'w-11 h-11 rounded-xl';
  const iconCls = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5';

  return (
    <span
      className={`${dims} shrink-0 inline-flex items-center justify-center text-[#080B1A] shadow-[0_10px_22px_-8px_rgba(125,143,245,0.55),inset_0_1px_1px_rgba(255,255,255,0.65)]`}
      style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
    >
      <Icon className={iconCls} />
    </span>
  );
};

export const AdSlot: React.FC<{
  placement: AdPlacement;
  className?: string;
}> = ({ placement, className = '' }) => {
  const { ads, navigate } = useApp();
  const slot = ads.find((a) => a.placement === placement && a.enabled);
  if (!slot) return null;

  const deviceCls =
    slot.device === 'desktop'
      ? 'hidden lg:flex'
      : slot.device === 'mobile'
        ? 'flex lg:hidden'
        : 'flex';

  const handleCta = () => {
    if (slot.ctaUrl.startsWith('#')) {
      const target = slot.ctaUrl.replace(/^#\/?/, '') || 'tools';
      navigate(target as 'tools');
    } else if (slot.ctaUrl) {
      navigate('tools');
    }
  };

  if (placement === 'top-banner') {
    return (
      <div className={`${deviceCls} flex-col items-center gap-1.5 w-full ${className}`}>
        <div className="flex items-center gap-2 text-[11px] font-medium text-[#55607A] dark:text-[#B4B8D4]">
          <span>Advertisement</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{slot.sizeLabel}</span>
        </div>
        <div className="w-full max-w-[720px] min-h-[150px] lg:min-h-[210px] rounded-2xl border border-dashed border-[#7D8FF5]/40 bg-gradient-to-br from-[#6BD8EF]/10 via-[#B084F5]/10 to-[#F3A6F5]/12 px-6 py-8 flex flex-col items-center justify-center text-center gap-3">
          {slot.customCode ? (
            <div className="w-full text-xs font-mono text-[#55607A] dark:text-[#B4B8D4] bg-black/5 dark:bg-white/5 rounded-xl p-4 break-all">
              {slot.customCode}
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6BD8EF] to-[#B084F5] flex items-center justify-center text-[#080B1A] shadow-md">
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="max-w-lg">
                <p className="font-display font-semibold text-base sm:text-lg text-[#172033] dark:text-white">
                  {slot.headline}
                </p>
                <p className="text-xs sm:text-sm text-[#55607A] dark:text-[#B4B8D4] mt-1">
                  {slot.description}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCta}
                className="eg-btn-ghost px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>{slot.ctaLabel}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (placement === 'desktop-sidebar') {
    return (
      <div
        className={`${deviceCls} flex-col gap-3 rounded-2xl border border-dashed border-[#7D8FF5]/40 bg-gradient-to-b from-[#6BD8EF]/10 via-[#B084F5]/10 to-[#F3A6F5]/15 p-6 text-center min-h-[340px] justify-center items-center ${className}`}
      >
        <div className="text-[11px] font-medium text-[#55607A] dark:text-[#B4B8D4]">
          Advertisement · {slot.sizeLabel}
        </div>
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F3A6F5] to-[#7D8FF5] flex items-center justify-center text-[#080B1A] shadow-lg">
          <Megaphone className="w-6 h-6" />
        </div>
        <p className="font-display font-semibold text-base text-[#172033] dark:text-white">
          {slot.headline}
        </p>
        <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] leading-relaxed">
          {slot.description}
        </p>
        {slot.customCode ? (
          <div className="w-full text-[11px] font-mono bg-black/5 dark:bg-white/5 rounded-lg p-2.5 break-all">
            {slot.customCode}
          </div>
        ) : (
          <button
            type="button"
            onClick={handleCta}
            className="eg-btn-ghost px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 mt-1"
          >
            <span>{slot.ctaLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${deviceCls} flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-dashed border-[#7D8FF5]/40 bg-gradient-to-r from-[#6BD8EF]/10 via-[#B084F5]/10 to-[#F3A6F5]/12 p-5 ${className}`}
    >
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-xl shrink-0 bg-gradient-to-br from-[#6BD8EF] to-[#F3A6F5] flex items-center justify-center text-[#080B1A] shadow-sm">
          <Megaphone className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-[#55607A] dark:text-[#B4B8D4]">
            Advertisement · {slot.sizeLabel}
          </div>
          <p className="font-display font-semibold text-sm sm:text-base text-[#172033] dark:text-white truncate">
            {slot.headline}
          </p>
          <p className="text-xs text-[#55607A] dark:text-[#B4B8D4] line-clamp-2 mt-0.5">
            {slot.description}
          </p>
        </div>
      </div>
      {slot.customCode ? (
        <div className="text-[11px] font-mono bg-black/5 dark:bg-white/5 rounded-lg px-3 py-2 max-w-[260px] truncate">
          {slot.customCode}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleCta}
          className="eg-btn-ghost px-4 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <span>{slot.ctaLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
