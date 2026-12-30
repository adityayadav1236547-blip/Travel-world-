import React, { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import {
  CITIES,
  estimateFareInr,
  formatDisplayDate,
  formatInr,
  getTodayIso,
  isCrossBorderRoute,
} from '../lib/constants';
import { LIMITS, PATTERNS } from '../lib/validation';
import type { BookingRecord, UserProfile, VehicleType } from '../types/booking';

interface EditBookingModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
  onSave: (
    bookingId: string,
    payload: {
      vehicle: VehicleType;
      fromCity: string;
      toCity: string;
      travelDate: string;
      passengers: number;
      crossBorder: boolean;
      estimatedFareInr: number;
      contactPhone: string;
      notes: string;
    },
  ) => Promise<void>;
}

export const EditBookingModal: React.FC<EditBookingModalProps> = ({
  booking,
  onClose,
  onSave,
}) => {
  const [vehicle, setVehicle] = useState<VehicleType>('Bus');
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [contactPhone, setContactPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (booking) {
      setVehicle(booking.vehicle);
      setFromCity(booking.fromCity);
      setToCity(booking.toCity);
      setTravelDate(booking.travelDate);
      setPassengers(booking.passengers);
      setContactPhone(booking.contactPhone);
      setNotes(booking.notes);
      setError(null);
    }
  }, [booking]);

  if (!booking) return null;

  const estimatedFare = estimateFareInr(vehicle, fromCity, toCity, passengers);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFrom = fromCity.trim().slice(0, LIMITS.city.max);
    const cleanTo = toCity.trim().slice(0, LIMITS.city.max);
    const cleanPhone = contactPhone.trim().slice(0, LIMITS.phone.max);
    const cleanNotes = notes.trim().slice(0, LIMITS.notes.max);
    const safePax = Math.max(1, Math.min(50, Math.round(Number(passengers) || 1)));

    if (cleanFrom.length < 2 || cleanTo.length < 2 || cleanFrom.toLowerCase() === cleanTo.toLowerCase()) {
      setError('Enter two distinct cities (2 to 60 characters each).');
      return;
    }
    if (!PATTERNS.travelDate.test(travelDate)) {
      setError('Select a valid departure date.');
      return;
    }
    if (!PATTERNS.phone.test(cleanPhone)) {
      setError('Enter a valid contact phone number.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(booking.id, {
        vehicle,
        fromCity: cleanFrom,
        toCity: cleanTo,
        travelDate,
        passengers: safePax,
        crossBorder: isCrossBorderRoute(cleanFrom, cleanTo),
        estimatedFareInr: Math.round(estimatedFare),
        contactPhone: cleanPhone,
        notes: cleanNotes,
      });
      onClose();
    } catch {
      setError('Unable to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-booking-title"
    >
      <div className="w-full max-w-lg bg-white border border-border-hairline rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-hairline">
          <div>
            <h3 id="edit-booking-title" className="text-lg font-semibold text-ink-primary">
              Edit pending request
            </h3>
            <p className="text-xs font-mono text-ink-muted mt-0.5">{booking.referenceCode}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-canvas cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(['Bus', 'Car', 'Van'] as VehicleType[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVehicle(v)}
                className={`min-h-[42px] rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                  vehicle === v
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-ink-secondary border-border-hairline hover:bg-navy-50'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1">From city</label>
              <input
                list="traveldesk-edit-cities"
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                maxLength={LIMITS.city.max}
                className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1">To city</label>
              <input
                list="traveldesk-edit-cities"
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
                maxLength={LIMITS.city.max}
                className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm"
                required
              />
            </div>
            <datalist id="traveldesk-edit-cities">
              {CITIES.map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>

            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1">Travel date</label>
              <input
                type="date"
                min={getTodayIso()}
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm tabular-nums"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1">Passengers</label>
              <input
                type="number"
                min={1}
                max={50}
                value={passengers}
                onChange={(e) => setPassengers(Math.max(1, Math.min(50, Math.round(Number(e.target.value) || 1))))}
                className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm font-mono tabular-nums"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">Contact phone</label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              maxLength={LIMITS.phone.max}
              className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm tabular-nums"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">
              Notes <span className="font-normal text-ink-muted">({notes.length}/{LIMITS.notes.max})</span>
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={LIMITS.notes.max}
              className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm"
            />
          </div>

          {estimatedFare > 0 && (
            <p className="text-xs text-ink-secondary">
              Updated fare estimate:{' '}
              <span className="font-mono font-semibold text-navy-900 tabular-nums">
                {formatInr(estimatedFare)}
              </span>
            </p>
          )}

          {error && <p className="text-xs text-red-700">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TicketModalProps {
  booking: BookingRecord | null;
  onClose: () => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-border-hairline rounded-xl shadow-xl overflow-hidden">
        <div className="bg-navy-900 text-white px-6 py-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-amber-light">
              TravelDesk itinerary
            </p>
            <h3 id="ticket-modal-title" className="text-xl font-semibold mt-1">
              {booking.fromCity} → {booking.toCity}
            </h3>
            <p className="text-xs font-mono text-navy-100 mt-1 tabular-nums">
              {booking.referenceCode} · {booking.status}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close summary"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-navy-100 hover:text-white hover:bg-white/10 cursor-pointer print:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-border-hairline">
            <div>
              <p className="text-xs text-ink-muted">Travel date</p>
              <p className="font-semibold text-ink-primary mt-0.5 tabular-nums">
                {formatDisplayDate(booking.travelDate)}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Vehicle & passengers</p>
              <p className="font-semibold text-ink-primary mt-0.5 tabular-nums">
                {booking.vehicle} · {booking.passengers} pax
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Lead traveler</p>
              <p className="font-medium text-ink-primary mt-0.5">{booking.customerName}</p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Contact phone</p>
              <p className="font-medium text-ink-primary mt-0.5 tabular-nums">{booking.contactPhone}</p>
            </div>
          </div>

          <div className="flex items-baseline justify-between pb-4 border-b border-border-hairline">
            <span className="text-xs text-ink-muted">
              {booking.status === 'Confirmed' ? 'Quoted fare (INR)' : 'Estimated fare (INR)'}
            </span>
            <span className="text-xl font-semibold font-mono tabular-nums text-navy-900">
              {formatInr(booking.estimatedFareInr)}
            </span>
          </div>

          {booking.crossBorder && (
            <p className="text-xs text-ink-secondary leading-relaxed">
              Cross-border notice: carry a valid government ID or passport and verify border vehicle permits before departure.
            </p>
          )}

          {booking.notes && (
            <div>
              <p className="text-xs text-ink-muted">Your notes</p>
              <p className="text-xs text-ink-primary mt-0.5">{booking.notes}</p>
            </div>
          )}

          {booking.operatorNotes && (
            <div>
              <p className="text-xs text-ink-muted">Operator dispatch note</p>
              <p className="text-xs font-medium text-navy-900 mt-0.5">{booking.operatorNotes}</p>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-navy-900 bg-surface-canvas border border-border-hairline hover:bg-navy-50 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print summary
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ProfileModalProps {
  open: boolean;
  profile: UserProfile | null;
  fallbackName: string;
  email: string;
  onClose: () => void;
  onSave: (displayName: string, phone: string) => Promise<void>;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  profile,
  fallbackName,
  email,
  onClose,
  onSave,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDisplayName(profile?.displayName || fallbackName);
      setPhone(profile?.phone || '');
      setError(null);
    }
  }, [open, profile, fallbackName]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim().slice(0, LIMITS.customerName.max);
    const cleanPhone = phone.trim().slice(0, LIMITS.phone.max);
    if (cleanName.length < 1) {
      setError('Display name is required.');
      return;
    }
    if (!PATTERNS.profilePhone.test(cleanPhone)) {
      setError('Use only digits, spaces, +, -, or parentheses for your phone number.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(cleanName, cleanPhone);
      onClose();
    } catch {
      setError('Unable to update profile right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-border-hairline rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-hairline">
          <h3 id="profile-modal-title" className="text-lg font-semibold text-ink-primary">
            Contact profile
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-canvas cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">Account email</label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full min-h-[42px] px-3 py-2 bg-surface-canvas border border-border-hairline rounded-lg text-sm text-ink-muted"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">Full name</label>
            <input
              type="text"
              required
              maxLength={LIMITS.customerName.max}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1">
              Default phone / WhatsApp
            </label>
            <input
              type="tel"
              placeholder="+91 98765 43210"
              maxLength={LIMITS.phone.max}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 border border-border-hairline rounded-lg text-sm tabular-nums"
            />
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 text-sm font-medium text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 disabled:opacity-60 rounded-lg cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
