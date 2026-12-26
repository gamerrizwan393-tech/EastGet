import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer' | 'panel';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // In header, show when browser supports install prompt or on iOS Safari
  if (variant === 'header' && !isInstallable && !isIOS) {
    return null;
  }

  const buttonClass =
    variant === 'drawer'
      ? 'w-full eg-btn-gradient py-2.5 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2'
      : variant === 'panel'
        ? 'eg-btn-gradient px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0'
        : 'hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold eg-btn-ghost whitespace-nowrap shrink-0';

  const label = isInstallable
    ? 'Install App'
    : isIOS
      ? 'Add to Home'
      : 'Add to Home Screen';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        {isIOS ? <Share className="w-3.5 h-3.5 text-[#6BD8EF]" /> : <Download className="w-3.5 h-3.5 text-[#6BD8EF]" />}
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#080B1A]/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="eg-surface w-full max-w-sm rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6BD8EF] to-[#B084F5] text-[#080B1A] flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </span>
                <h3 className="font-display font-bold text-lg text-[#172033] dark:text-white">
                  {isIOS ? 'Add to Home Screen (iOS)' : 'Add EasyGet to Home Screen'}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => setShowGuide(false)}
                className="text-[#55607A] dark:text-[#B4B8D4] hover:text-[#172033] dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-[#55607A] dark:text-[#B4B8D4] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Tap the <strong className="text-[#172033] dark:text-white">Share</strong> button in Safari.
                </li>
                <li>
                  Scroll down and tap <strong className="text-[#172033] dark:text-white">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-[#172033] dark:text-white">Add</strong> to launch EasyGet like a native app.
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-[#55607A] dark:text-[#B4B8D4] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Open this site in <strong className="text-[#172033] dark:text-white">Chrome / Edge</strong> on your phone or PC.
                </li>
                <li>
                  Tap the browser menu (<strong className="text-[#172033] dark:text-white">⋮</strong>) or install icon in the address bar.
                </li>
                <li>
                  Choose <strong className="text-[#172033] dark:text-white">Install app</strong> or <strong className="text-[#172033] dark:text-white">Add to Home screen</strong>.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="eg-btn-gradient w-full py-2.5 text-sm font-semibold"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
