import React from 'react';
import { Download } from 'lucide-react';
import { EASYGET_ASSETS } from '../data/seedData';
import { PlatformIcon3D, SafeImage } from './BrandAndMedia';

export const HeroIllustration3D: React.FC = () => {
  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[300px] flex items-center justify-center">
      {/* Ambient neon gradient halo */}
      <div
        aria-hidden="true"
        className="absolute inset-6 rounded-full blur-3xl opacity-45 dark:opacity-55 bg-gradient-to-tr from-[#6BD8EF] via-[#B084F5] to-[#F3A6F5]"
      />

      {/* Main 3D glassmorphic frame */}
      <div className="relative w-full max-w-[400px] rounded-3xl overflow-hidden eg-surface p-2 eg-float-slow shadow-[0_30px_60px_-24px_rgba(125,143,245,0.55)]">
        <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
          <SafeImage
            src={EASYGET_ASSETS.heroIllustration}
            alt="EasyGet 3D floating video download illustration"
            className="w-full h-full object-cover"
            fallbackLabel="EasyGet 3D Engine"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080B1A]/70 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm leading-tight truncate">
                8K HDR Media Ready
              </p>
              <p className="text-[11px] text-white/80 font-mono tabular-nums">
                MP4 · MP3 · 320kbps
              </p>
            </div>
            <span className="w-9 h-9 rounded-xl shrink-0 bg-gradient-to-br from-[#6BD8EF] to-[#F3A6F5] flex items-center justify-center text-[#080B1A] shadow-lg">
              <Download className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>

      {/* Floating 3D platform chips */}
      <div className="hidden sm:flex eg-float absolute -top-2 left-2 md:left-4 items-center gap-2 rounded-2xl eg-surface px-2.5 py-2 shadow-xl">
        <PlatformIcon3D platform="youtube" size="sm" />
        <span className="text-xs font-semibold text-[#172033] dark:text-white pr-1">8K</span>
      </div>

      <div
        className="hidden sm:flex eg-float absolute top-8 -right-1 md:right-2 items-center gap-2 rounded-2xl eg-surface px-2.5 py-2 shadow-xl"
        style={{ animationDelay: '1.1s' }}
      >
        <PlatformIcon3D platform="tiktok" size="sm" />
        <span className="text-xs font-semibold text-[#172033] dark:text-white pr-1">HD</span>
      </div>

      <div
        className="hidden sm:flex eg-float absolute -bottom-2 left-6 items-center gap-2 rounded-2xl eg-surface px-2.5 py-2 shadow-xl"
        style={{ animationDelay: '2.1s' }}
      >
        <PlatformIcon3D platform="instagram" size="sm" />
        <span className="text-xs font-semibold text-[#172033] dark:text-white pr-1">Reels</span>
      </div>

      <div
        className="hidden sm:flex eg-float absolute -bottom-1 right-6 items-center gap-2 rounded-2xl eg-surface px-2.5 py-2 shadow-xl"
        style={{ animationDelay: '0.6s' }}
      >
        <PlatformIcon3D platform="facebook" size="sm" />
        <span className="text-xs font-semibold text-[#172033] dark:text-white pr-1">Watch</span>
      </div>
    </div>
  );
};
