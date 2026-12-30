import React from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bus,
  CarFront,
  Info,
  Loader2,
  Truck,
} from 'lucide-react';
import {
  CITIES,
  estimateFareInr,
  formatInr,
  getTodayIso,
  isCrossBorderRoute,
  POPULAR_ROUTES,
} from '../lib/constants';
import { LIMITS } from '../lib/validation';
import type { BookingDraft, VehicleType } from '../types/booking';

interface BookingFormProps {
  draft: BookingDraft;
  onChange: (next: BookingDraft) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
  isSignedIn: boolean;
  isOnline: boolean;
}

const VEHICLE_TABS: { type: VehicleType; label: string; cap: string; icon: typeof Bus }[] = [
  { type: 'Bus', label: 'Bus', cap: 'Up to 50 seats', icon: Bus },
  { type: 'Car', label: 'Car', cap: '1–4 seats', icon: CarFront },
  { type: 'Van', label: 'Van', cap: '5–15 seats', icon: Truck },
];

export const BookingForm: React.FC<BookingFormProps> = ({
  draft,
  onChange,
  onSubmit,
  submitting,
  error,
  isSignedIn,
  isOnline,
}) => {
  const crossBorder = isCrossBorderRoute(draft.fromCity, draft.toCity);
  const estimatedFare = estimateFareInr(draft.vehicle, draft.fromCity, draft.toCity, draft.passengers);
  const todayIso = getTodayIso();

  const update = <K extends keyof BookingDraft>(field: K, value: BookingDraft[K]) => {
    onChange({ ...draft, [field]: value });
  };

  const handleSwapCities = () => {
    onChange({ ...draft, fromCity: draft.toCity, toCity: draft.fromCity });
  };

  return (
    <section id="book" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-10">
      <div className="bg-white border border-border-hairline rounded-xl p-6 sm:p-8 shadow-[0_14px_36px_rgba(9,29,46,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border-hairline">
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-amber-brand">
              Start exploring
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-ink-primary">
              Where to next?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
            <span>Popular routes:</span>
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.label}
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    fromCity: route.from,
                    toCity: route.to,
                    vehicle: route.vehicle,
                  })
                }
                className="font-medium text-navy-900 hover:text-amber-brand transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 hover:underline"
              >
                {route.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-6" noValidate>
          {/* Vehicle selector segmented tabs */}
          <div
            role="group"
            aria-label="Vehicle type"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-surface-canvas border border-border-hairline rounded-lg mb-6"
          >
            {VEHICLE_TABS.map(({ type, label, cap, icon: Icon }) => {
              const active = draft.vehicle === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update('vehicle', type)}
                  className={`min-h-[44px] inline-flex items-center gap-2.5 px-4 py-2 rounded-md text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900 ${
                    active
                      ? 'bg-navy-900 text-white font-semibold'
                      : 'text-ink-secondary hover:text-navy-900 hover:bg-white font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                  <span
                    className={`hidden sm:inline text-xs font-normal ${
                      active ? 'text-navy-100' : 'text-ink-muted'
                    }`}
                  >
                    {cap}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Primary route row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3">
              <label htmlFor="fromCity" className="block text-xs font-semibold text-ink-secondary mb-1.5">
                From city
              </label>
              <input
                id="fromCity"
                list="traveldesk-cities"
                type="text"
                required
                minLength={LIMITS.city.min}
                maxLength={LIMITS.city.max}
                placeholder="e.g. Lucknow"
                value={draft.fromCity}
                onChange={(e) => update('fromCity', e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>

            <div className="hidden lg:flex lg:col-span-1 items-end justify-center pb-1">
              <button
                type="button"
                onClick={handleSwapCities}
                aria-label="Swap departure and destination cities"
                className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-border-hairline text-ink-secondary hover:text-navy-900 hover:bg-navy-50 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="toCity" className="block text-xs font-semibold text-ink-secondary">
                  To city
                </label>
                <button
                  type="button"
                  onClick={handleSwapCities}
                  className="lg:hidden text-xs font-medium text-navy-900 hover:text-amber-brand inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  Swap
                </button>
              </div>
              <input
                id="toCity"
                list="traveldesk-cities"
                type="text"
                required
                minLength={LIMITS.city.min}
                maxLength={LIMITS.city.max}
                placeholder="e.g. Kathmandu"
                value={draft.toCity}
                onChange={(e) => update('toCity', e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="travelDate" className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Travel date
              </label>
              <input
                id="travelDate"
                type="date"
                required
                min={todayIso}
                value={draft.travelDate}
                onChange={(e) => update('travelDate', e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="passengers" className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Passengers
              </label>
              <input
                id="passengers"
                type="number"
                required
                min={LIMITS.passengers.min}
                max={LIMITS.passengers.max}
                step={1}
                value={draft.passengers}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(50, Math.round(Number(e.target.value) || 1)));
                  update('passengers', val);
                }}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary font-mono tabular-nums focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>
          </div>

          <datalist id="traveldesk-cities">
            {CITIES.map((city) => (
              <option key={city.name} value={city.name}>
                {city.country} — {city.region}
              </option>
            ))}
          </datalist>

          {/* Traveler contact & optional notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 mt-4">
            <div className="lg:col-span-4">
              <label htmlFor="customerName" className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Lead traveler name
              </label>
              <input
                id="customerName"
                type="text"
                required
                minLength={LIMITS.customerName.min}
                maxLength={LIMITS.customerName.max}
                placeholder="Full name"
                value={draft.customerName}
                onChange={(e) => update('customerName', e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="contactPhone" className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Phone / WhatsApp
              </label>
              <input
                id="contactPhone"
                type="tel"
                required
                minLength={LIMITS.phone.min}
                maxLength={LIMITS.phone.max}
                placeholder="+91 98765 43210"
                value={draft.contactPhone}
                onChange={(e) => update('contactPhone', e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary tabular-nums placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-5">
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="notes" className="block text-xs font-semibold text-ink-secondary">
                  Pickup point or notes <span className="font-normal text-ink-muted">(optional)</span>
                </label>
                <span className="text-[11px] font-mono tabular-nums text-ink-muted">
                  {draft.notes.length}/{LIMITS.notes.max}
                </span>
              </div>
              <input
                id="notes"
                type="text"
                maxLength={LIMITS.notes.max}
                placeholder="e.g. Charbagh pickup, extra luggage, return date"
                value={draft.notes}
                onChange={(e) => update('notes', e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2.5 bg-white border border-border-hairline rounded-lg text-sm text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-navy-900 focus-visible:border-transparent"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {/* Footer: fare estimate, cross-border note, primary submit */}
          <div className="mt-6 pt-6 border-t border-border-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5">
              {estimatedFare > 0 && (
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-xs font-medium text-ink-muted">Estimated fare:</span>
                  <span className="text-xl font-semibold font-mono tabular-nums text-navy-900">
                    {formatInr(estimatedFare)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    · {draft.vehicle === 'Bus' ? 'Total for seats' : 'Full vehicle charter'} · confirmed by operator
                  </span>
                </div>
              )}
              <p className="text-xs text-ink-secondary leading-relaxed flex items-start gap-1.5 max-w-2xl">
                <Info className="w-3.5 h-3.5 mt-0.5 text-ink-muted shrink-0" />
                <span>
                  {crossBorder
                    ? 'Cross-border India–Nepal route detected. Carry a valid passport or government ID and check border vehicle permits before departure.'
                    : 'Enter cities across India or Nepal to submit a booking request directly to the operator queue.'}
                </span>
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !isOnline}
              className="min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-amber-brand hover:bg-amber-hover disabled:opacity-60 text-white rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-brand"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending request...
                </>
              ) : !isOnline ? (
                'Reconnect to submit'
              ) : isSignedIn ? (
                <>
                  Request booking
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Continue to request
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
