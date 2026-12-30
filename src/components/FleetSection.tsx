import React, { useState } from 'react';
import { ArrowRight, Bus, CarFront, Truck } from 'lucide-react';
import { FLEET_OPTIONS, formatInr } from '../lib/constants';
import type { VehicleType } from '../types/booking';

interface FleetSectionProps {
  selectedVehicle: VehicleType;
  onSelectVehicle: (vehicle: VehicleType) => void;
}

const VEHICLE_ICONS = {
  Bus,
  Car: CarFront,
  Van: Truck,
};

export const FleetSection: React.FC<FleetSectionProps> = ({ selectedVehicle, onSelectVehicle }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="fleet" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-amber-brand">
            Choose your ride
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-ink-primary">
            Fleet built for plains and mountain roads
          </h2>
        </div>
        <p className="text-sm text-ink-secondary max-w-md">
          Every booking request is matched with a verified operator vehicle before confirmation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {FLEET_OPTIONS.map((option) => {
          const Icon = VEHICLE_ICONS[option.type];
          const isSelected = selectedVehicle === option.type;
          const imgFailed = failedImages[option.type];

          return (
            <article
              key={option.type}
              className={`flex flex-col bg-white border rounded-xl overflow-hidden transition-colors ${
                isSelected ? 'border-navy-900' : 'border-border-hairline hover:border-navy-700/40'
              }`}
            >
              <div className="aspect-[4/3] w-full bg-navy-50 relative overflow-hidden">
                {!imgFailed ? (
                  <img
                    src={option.image}
                    alt={option.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [option.type]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-navy-50 to-navy-100 text-navy-900">
                    <Icon className="w-9 h-9 mb-2" />
                    <span className="text-sm font-medium">{option.title}</span>
                  </div>
                )}
              </div>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-semibold text-ink-primary">{option.title}</h3>
                  <span className="text-xs font-mono tabular-nums text-ink-muted whitespace-nowrap">
                    from {formatInr(option.baseRateInr)}
                  </span>
                </div>

                <p className="mt-1 text-xs font-medium text-navy-900">
                  {option.capacityLabel}
                </p>

                <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
                  {option.subtitle}
                </p>

                <ul className="mt-4 pt-4 border-t border-border-hairline space-y-1.5 text-xs text-ink-secondary flex-1">
                  {option.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-ink-muted shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectVehicle(option.type)}
                  className={`mt-6 min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-navy-900 text-white hover:bg-navy-800'
                      : 'bg-surface-canvas text-navy-900 border border-border-hairline hover:bg-navy-50'
                  }`}
                >
                  {isSelected ? `${option.type} selected` : `Select ${option.type}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Editorial 3-step explanation */}
      <div className="mt-16 pt-12 border-t border-border-hairline grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <span className="text-xs font-mono text-amber-brand">01.</span>
          <h3 className="mt-2 text-base font-semibold text-ink-primary">One request flow</h3>
          <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
            Compare buses, private cars, and group vans across India and Nepal without switching forms.
          </p>
        </div>
        <div>
          <span className="text-xs font-mono text-amber-brand">02.</span>
          <h3 className="mt-2 text-base font-semibold text-ink-primary">Synced across devices</h3>
          <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
            Every submitted request saves to your TravelDesk account so you can track updates from any phone or desktop.
          </p>
        </div>
        <div>
          <span className="text-xs font-mono text-amber-brand">03.</span>
          <h3 className="mt-2 text-base font-semibold text-ink-primary">Direct operator dispatch</h3>
          <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
            Verified operators confirm final fares, attach pickup notes, and keep border permit reminders with your ticket.
          </p>
        </div>
      </div>
    </section>
  );
};
