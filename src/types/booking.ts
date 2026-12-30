import type { Timestamp } from 'firebase/firestore';

export type VehicleType = 'Bus' | 'Car' | 'Van';
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  role: 'customer';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface BookingRecord {
  id: string;
  referenceCode: string;
  ownerId: string;
  customerName: string;
  customerEmail: string;
  contactPhone: string;
  vehicle: VehicleType;
  fromCity: string;
  toCity: string;
  travelDate: string;
  passengers: number;
  crossBorder: boolean;
  estimatedFareInr: number;
  notes: string;
  operatorNotes: string;
  status: BookingStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface BookingDraft {
  vehicle: VehicleType;
  fromCity: string;
  toCity: string;
  travelDate: string;
  passengers: number;
  customerName: string;
  contactPhone: string;
  notes: string;
}
