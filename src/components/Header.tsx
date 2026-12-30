import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Download, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface HeaderProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenProfile: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  authReady,
  isAdmin,
  signingIn,
  onSignIn,
  onSignOut,
  onOpenProfile,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';

  return (
    <>
      <header className="sticky top-0 z-40 h-14 lg:h-[72px] bg-white/95 backdrop-blur-md border-b border-border-hairline">
        <div className="max-w-[1200px] h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            className="text-xl font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900 rounded-sm"
          >
            TravelDesk
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary"
          >
            <a
              href="#book"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Book a ride
            </a>
            <a
              href="#fleet"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Fleet
            </a>
            <a
              href="#my-bookings"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              My trips
            </a>
            <a
              href="#operator"
              className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
            >
              Operator
            </a>
          </nav>

          {/* Zone 3: Single primary account action */}
          <div className="flex items-center shrink-0" ref={menuRef}>
            {!authReady ? (
              <div className="h-9 w-20 bg-navy-50 rounded-lg animate-pulse" aria-hidden="true" />
            ) : !user ? (
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="min-h-[40px] px-4 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
              >
                {signingIn ? 'Signing in...' : 'Sign in'}
              </button>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-navy-900 bg-navy-50 hover:bg-navy-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
                >
                  <span className="max-w-[120px] truncate">{firstName}</span>
                  <ChevronDown className="w-4 h-4 text-ink-secondary shrink-0" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 bg-white border border-border-hairline rounded-xl shadow-lg shadow-navy-950/10 py-2 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-border-hairline">
                      <p className="text-sm font-semibold text-ink-primary truncate">
                        {user.displayName || 'Traveler'}
                      </p>
                      <p className="text-xs text-ink-muted truncate mt-0.5">{user.email}</p>
                      {isAdmin && (
                        <p className="text-xs font-medium text-navy-900 mt-1.5 inline-flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-brand shrink-0" />
                          Verified operator
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-primary hover:bg-navy-50 transition-colors cursor-pointer"
                    >
                      <UserIcon className="w-4 h-4 text-ink-secondary shrink-0" />
                      Contact profile
                    </button>

                    {!isInstalled && (isInstallable || isIOS) && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={async () => {
                          setMenuOpen(false);
                          if (isInstallable) {
                            await install();
                          } else {
                            setShowIOSGuide(true);
                          }
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-primary hover:bg-navy-50 transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-ink-secondary shrink-0" />
                        Install app
                      </button>
                    )}

                    <div className="my-1 border-t border-border-hairline" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title-header"
        >
          <div className="w-full max-w-sm bg-white border border-border-hairline rounded-xl p-6 shadow-xl">
            <h3 id="ios-install-title-header" className="text-lg font-semibold text-ink-primary">
              Install TravelDesk on iPhone or iPad
            </h3>
            <p className="mt-2.5 text-sm text-ink-secondary leading-relaxed">
              1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.
              <br />
              2. Scroll down and select <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
