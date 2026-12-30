import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWABanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const showInstallPrompt = !isInstalled && !dismissed && (isInstallable || isIOS);

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-16 md:bottom-5 left-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 bg-navy-950 text-white text-xs font-medium rounded-lg shadow-lg"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-light shrink-0" />
          <span>Offline mode — viewing cached app. Reconnect to submit bookings.</span>
        </div>
      )}

      {showInstallPrompt && (
        <div className="fixed bottom-16 md:bottom-5 right-4 left-4 md:left-auto z-40 max-w-sm bg-white border border-border-hairline rounded-xl p-4 shadow-lg shadow-navy-950/10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0 font-bold text-base">
            T
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink-primary leading-tight">
              Install TravelDesk
            </p>
            <p className="text-xs text-ink-muted mt-0.5 truncate">
              Quick home screen access on Android & iOS
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              if (isInstallable) {
                await install();
              } else {
                setShowIOSGuide(true);
              }
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Install
          </button>
          <button
            type="button"
            aria-label="Dismiss install prompt"
            onClick={() => setDismissed(true)}
            className="w-8 h-8 inline-flex items-center justify-center text-ink-muted hover:text-ink-primary rounded-md cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-banner-title"
        >
          <div className="w-full max-w-sm bg-white border border-border-hairline rounded-xl p-6 shadow-xl">
            <h3 id="ios-install-banner-title" className="text-lg font-semibold text-ink-primary">
              Add TravelDesk to Home Screen
            </h3>
            <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
              1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
              <br />
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
