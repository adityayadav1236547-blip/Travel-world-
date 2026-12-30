import React, { useState } from 'react';
import { Check, Copy, Download, Share, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const MobileAppSection: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [platform, setPlatform] = useState<'android' | 'ios'>(isIOS ? 'ios' : 'android');
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section id="get-app" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      <div className="bg-navy-900 text-white rounded-xl p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold tracking-[0.12em] text-amber-light">
              Android &amp; iOS app
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-white">
              Install TravelDesk on your phone
            </h2>
            <p className="text-sm sm:text-base text-navy-100 leading-relaxed max-w-lg">
              Add TravelDesk to your home screen to request rides faster, check booking updates
              in full-screen app mode, and open your app shell even with weak highway signal.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              {!isInstalled && isInstallable ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 bg-amber-brand hover:bg-amber-hover text-white rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Install app now
                </button>
              ) : isInstalled ? (
                <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-light">
                  <Check className="w-4 h-4" />
                  Already installed on this device
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setPlatform(platform === 'android' ? 'ios' : 'android')}
                  className="min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 bg-white text-navy-900 hover:bg-navy-50 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  {platform === 'android' ? 'View iOS steps' : 'View Android steps'}
                </button>
              )}

              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 bg-navy-800 hover:bg-navy-700 text-white border border-white/15 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-amber-light" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Link copied' : 'Copy app link'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-navy-950/60 border border-white/12 rounded-xl p-5 sm:p-6">
              <div
                role="tablist"
                aria-label="Mobile install platform"
                className="inline-flex items-center gap-1 p-1 bg-navy-950/80 rounded-lg mb-5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={platform === 'android'}
                  onClick={() => setPlatform('android')}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    platform === 'android'
                      ? 'bg-white text-navy-900'
                      : 'text-navy-100 hover:text-white'
                  }`}
                >
                  Android (Chrome)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={platform === 'ios'}
                  onClick={() => setPlatform('ios')}
                  className={`min-h-[38px] px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    platform === 'ios'
                      ? 'bg-white text-navy-900'
                      : 'text-navy-100 hover:text-white'
                  }`}
                >
                  iPhone / iPad (Safari)
                </button>
              </div>

              {platform === 'android' ? (
                <ol className="space-y-3 text-sm text-navy-100">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs text-amber-light pt-0.5 shrink-0">01.</span>
                    <span>Open your published TravelDesk link in <strong>Google Chrome</strong> on Android.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs text-amber-light pt-0.5 shrink-0">02.</span>
                    <span>Tap the <strong>three-dot menu (⋮)</strong> in the top-right corner of Chrome.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs text-amber-light pt-0.5 shrink-0">03.</span>
                    <span>Select <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm.</span>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-3 text-sm text-navy-100">
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs text-amber-light pt-0.5 shrink-0">01.</span>
                    <span>Open your published TravelDesk link in <strong>Safari</strong> on iPhone or iPad.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs text-amber-light pt-0.5 shrink-0">02.</span>
                    <span className="inline-flex flex-wrap items-center gap-1">
                      Tap the <Share className="w-3.5 h-3.5 text-amber-light inline" /> <strong>Share</strong> button at the bottom of Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="font-mono text-xs text-amber-light pt-0.5 shrink-0">03.</span>
                    <span>Scroll down, tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</span>
                  </li>
                </ol>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
