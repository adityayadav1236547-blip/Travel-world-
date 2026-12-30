import React, { useState } from 'react';
import { ArrowRight, Mountain } from 'lucide-react';
import { HERO_IMAGE } from '../lib/constants';

export const HeroSection: React.FC = () => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section id="top" className="bg-navy-900 text-white overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-[0.14em] text-amber-light">
              India · Nepal · Every journey
            </p>
            <h1 className="mt-4 text-[clamp(2.5rem,4.8vw,4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-white">
              Your journey,
              <br />
              <em className="font-serif italic font-semibold text-amber-light">made simple.</em>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-navy-100 leading-relaxed max-w-lg">
              Request intercity buses, private cars, and group vans across northern India and Nepal
              with clear fare estimates and direct operator confirmation.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#book"
                className="min-h-[48px] inline-flex items-center gap-3 px-6 py-3 bg-white text-navy-900 hover:bg-navy-50 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-light"
              >
                Plan a trip
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#my-bookings"
                className="min-h-[44px] inline-flex items-center text-sm font-medium text-navy-100 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                View my bookings
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[320px] lg:min-h-[360px] rounded-xl overflow-hidden bg-navy-800 border border-white/10">
            {!imageFailed ? (
              <img
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-navy-800 to-navy-950 p-8 text-center">
                <Mountain className="w-10 h-10 text-amber-light mb-3" />
                <p className="text-sm font-medium text-white">Himalayan Highway Corridors</p>
                <p className="text-xs text-navy-100 mt-1">Lucknow · Sunauli · Kathmandu · Pokhara</p>
              </div>
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/15 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-xs font-medium text-white/95">
              <span>Lucknow — Sunauli — Kathmandu</span>
              <span className="font-mono tabular-nums text-white/85 whitespace-nowrap">560 km corridor</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
