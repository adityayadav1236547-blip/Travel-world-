import type { BookingDraft } from '../types/booking';

// Patterns mirrored verbatim from firebase-blueprint.json
export const PATTERNS = {
  id: /^[a-zA-Z0-9_-]+$/,
  referenceCode: /^TD-[A-Z0-9]{6}$/,
  phone: /^[0-9+\-\s()]{6,24}$/,
  profilePhone: /^[0-9+\-\s()]{0,24}$/,
  travelDate: /^\d{4}-\d{2}-\d{2}$/,
};

export const LIMITS = {
  customerName: { min: 2, max: 80 },
  email: { min: 3, max: 120 },
  phone: { min: 6, max: 24 },
  city: { min: 2, max: 60 },
  passengers: { min: 1, max: 50 },
  notes: { max: 400 },
  operatorNotes: { max: 400 },
  fare: { min: 0, max: 500000 },
};

export function generateReferenceCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TD-${out}`;
}

export function generateDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'td';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 18);
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

export function validateBookingDraft(draft: BookingDraft): string | null {
  const fromCity = draft.fromCity.trim();
  const toCity = draft.toCity.trim();
  const customerName = draft.customerName.trim();
  const contactPhone = draft.contactPhone.trim();
  const notes = draft.notes.trim();
  const passengers = Math.round(Number(draft.passengers));

  if (fromCity.length < LIMITS.city.min || fromCity.length > LIMITS.city.max) {
    return 'Enter a valid departure city (2 to 60 characters).';
  }
  if (toCity.length < LIMITS.city.min || toCity.length > LIMITS.city.max) {
    return 'Enter a valid destination city (2 to 60 characters).';
  }
  if (fromCity.toLowerCase() === toCity.toLowerCase()) {
    return 'Departure and destination cities must be different.';
  }
  if (!PATTERNS.travelDate.test(draft.travelDate)) {
    return 'Choose a valid travel date.';
  }
  if (!Number.isInteger(passengers) || passengers < LIMITS.passengers.min || passengers > LIMITS.passengers.max) {
    return 'Passengers must be a whole number between 1 and 50.';
  }
  if (customerName.length < LIMITS.customerName.min || customerName.length > LIMITS.customerName.max) {
    return 'Enter the lead traveler name (2 to 80 characters).';
  }
  if (!PATTERNS.phone.test(contactPhone)) {
    return 'Enter a valid contact phone number (6 to 24 digits or +, -, spaces).';
  }
  if (notes.length > LIMITS.notes.max) {
    return 'Trip notes must be 400 characters or fewer.';
  }
  return null;
}

export function sanitizeDraft(draft: BookingDraft): BookingDraft {
  return {
    vehicle: draft.vehicle,
    fromCity: draft.fromCity.trim().slice(0, LIMITS.city.max),
    toCity: draft.toCity.trim().slice(0, LIMITS.city.max),
    travelDate: draft.travelDate.trim().slice(0, 10),
    passengers: Math.max(LIMITS.passengers.min, Math.min(LIMITS.passengers.max, Math.round(Number(draft.passengers) || 1))),
    customerName: draft.customerName.trim().slice(0, LIMITS.customerName.max),
    contactPhone: draft.contactPhone.trim().slice(0, LIMITS.phone.max),
    notes: draft.notes.trim().slice(0, LIMITS.notes.max),
  };
}
