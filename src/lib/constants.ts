import type { VehicleType } from '../types/booking';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'adityayadav1236547@gmail.com';

export interface CityInfo {
  name: string;
  country: 'India' | 'Nepal';
  region: string;
}

export const CITIES: CityInfo[] = [
  { name: 'Lucknow', country: 'India', region: 'Uttar Pradesh' },
  { name: 'New Delhi', country: 'India', region: 'Delhi NCR' },
  { name: 'Gorakhpur', country: 'India', region: 'Uttar Pradesh' },
  { name: 'Varanasi', country: 'India', region: 'Uttar Pradesh' },
  { name: 'Ayodhya', country: 'India', region: 'Uttar Pradesh' },
  { name: 'Patna', country: 'India', region: 'Bihar' },
  { name: 'Sunauli', country: 'India', region: 'Border Crossing' },
  { name: 'Raxaul', country: 'India', region: 'Border Crossing' },
  { name: 'Siliguri', country: 'India', region: 'West Bengal' },
  { name: 'Darjeeling', country: 'India', region: 'West Bengal' },
  { name: 'Kathmandu', country: 'Nepal', region: 'Bagmati' },
  { name: 'Pokhara', country: 'Nepal', region: 'Gandaki' },
  { name: 'Lumbini', country: 'Nepal', region: 'Lumbini' },
  { name: 'Chitwan', country: 'Nepal', region: 'Bagmati' },
  { name: 'Bhairahawa', country: 'Nepal', region: 'Lumbini' },
  { name: 'Janakpur', country: 'Nepal', region: 'Madhesh' },
  { name: 'Birgunj', country: 'Nepal', region: 'Madhesh' },
  { name: 'Kakarbhitta', country: 'Nepal', region: 'Border Crossing' },
  { name: 'Butwal', country: 'Nepal', region: 'Lumbini' },
  { name: 'Biratnagar', country: 'Nepal', region: 'Koshi' },
];

export interface RoutePreset {
  from: string;
  to: string;
  vehicle: VehicleType;
  distanceKm: number;
  label: string;
}

export const POPULAR_ROUTES: RoutePreset[] = [
  { from: 'Lucknow', to: 'Kathmandu', vehicle: 'Bus', distanceKm: 560, label: 'Lucknow → Kathmandu' },
  { from: 'New Delhi', to: 'Kathmandu', vehicle: 'Bus', distanceKm: 1120, label: 'New Delhi → Kathmandu' },
  { from: 'Gorakhpur', to: 'Pokhara', vehicle: 'Car', distanceKm: 325, label: 'Gorakhpur → Pokhara' },
  { from: 'Varanasi', to: 'Lumbini', vehicle: 'Van', distanceKm: 345, label: 'Varanasi → Lumbini' },
];

export interface VehicleOption {
  type: VehicleType;
  title: string;
  subtitle: string;
  capacityLabel: string;
  maxPassengers: number;
  image: string;
  imageAlt: string;
  baseRateInr: number;
  perKmInr: number;
  highlights: string[];
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_himalaya_highway_1798649023246.jpg',
  alt: 'A white touring coach travelling along a sunlit Himalayan highway between India and Nepal at golden hour',
};

export const FLEET_OPTIONS: VehicleOption[] = [
  {
    type: 'Bus',
    title: 'Intercity Coach Bus',
    subtitle: 'Daily sleeper and semi-sleeper departures across major plains and mountain highways.',
    capacityLabel: '20 – 50 passengers',
    maxPassengers: 50,
    image: '/src/assets/images/fleet_coach_bus_1798649024742.jpg',
    imageAlt: 'Modern intercity tourist coach bus parked at a scenic sunlit mountain overlook in Nepal',
    baseRateInr: 450,
    perKmInr: 1.95,
    highlights: ['Reclining panoramic seats', 'Border checkpoint coordination', 'Per-seat fare pricing'],
  },
  {
    type: 'Car',
    title: 'Private Touring Car',
    subtitle: 'Air-conditioned SUVs and sedans with dedicated drivers for door-to-door transfers.',
    capacityLabel: '1 – 4 passengers',
    maxPassengers: 4,
    image: '/src/assets/images/fleet_private_car_1798649024175.jpg',
    imageAlt: 'Pearl-white private touring SUV driving on a scenic valley highway toward Himalayan peaks',
    baseRateInr: 1200,
    perKmInr: 15,
    highlights: ['Private door-to-door pickup', 'Flexible rest and meal stops', 'Full vehicle charter quote'],
  },
  {
    type: 'Van',
    title: 'Group Touring Van',
    subtitle: 'Spacious high-roof passenger vans built for families, pilgrimages, and small tours.',
    capacityLabel: '5 – 15 passengers',
    maxPassengers: 15,
    image: '/src/assets/images/fleet_group_van_1798649024173.jpg',
    imageAlt: 'White group passenger touring van parked overlooking traditional brick buildings and snow-capped peaks',
    baseRateInr: 1800,
    perKmInr: 22,
    highlights: ['Overhead luggage carrier', 'Generous aisle legroom', 'Ideal for Nepal hill roads'],
  },
];

const ROUTE_DISTANCES: Record<string, number> = {
  'lucknow|kathmandu': 560,
  'new delhi|kathmandu': 1120,
  'delhi|kathmandu': 1120,
  'gorakhpur|kathmandu': 365,
  'gorakhpur|pokhara': 325,
  'gorakhpur|lumbini': 125,
  'varanasi|kathmandu': 495,
  'varanasi|lumbini': 345,
  'varanasi|pokhara': 455,
  'patna|kathmandu': 320,
  'patna|janakpur': 160,
  'ayodhya|kathmandu': 450,
  'lucknow|pokhara': 520,
  'lucknow|lumbini': 315,
  'siliguri|kathmandu': 485,
  'siliguri|darjeeling': 65,
  'kathmandu|pokhara': 205,
  'kathmandu|chitwan': 165,
  'kathmandu|lumbini': 295,
  'lucknow|varanasi': 315,
  'new delhi|lucknow': 555,
  'delhi|lucknow': 555,
  'lucknow|gorakhpur': 275,
};

function findCityCountry(rawCity: string): 'India' | 'Nepal' | null {
  const normalized = rawCity.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'delhi' || normalized === 'ncr') return 'India';
  const match = CITIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      normalized.includes(c.name.toLowerCase()) ||
      c.name.toLowerCase().includes(normalized),
  );
  return match ? match.country : null;
}

export function isCrossBorderRoute(fromCity: string, toCity: string): boolean {
  const fromCountry = findCityCountry(fromCity);
  const toCountry = findCityCountry(toCity);
  if (!fromCountry || !toCountry) return false;
  return fromCountry !== toCountry;
}

export function estimateFareInr(
  vehicle: VehicleType,
  fromCity: string,
  toCity: string,
  passengers: number,
): number {
  const a = fromCity.trim().toLowerCase();
  const b = toCity.trim().toLowerCase();
  const keyForward = `${a}|${b}`;
  const keyReverse = `${b}|${a}`;

  let distanceKm = ROUTE_DISTANCES[keyForward] ?? ROUTE_DISTANCES[keyReverse] ?? 0;
  if (distanceKm === 0 && a.length >= 2 && b.length >= 2 && a !== b) {
    distanceKm = isCrossBorderRoute(fromCity, toCity) ? 460 : 280;
  }
  if (distanceKm === 0) return 0;

  const safePassengers = Math.max(1, Math.min(50, Math.round(passengers || 1)));
  const crossBorderFee = isCrossBorderRoute(fromCity, toCity) ? 450 : 0;

  let total = 0;
  if (vehicle === 'Bus') {
    const perSeat = Math.max(450, Math.round(distanceKm * 1.95 + 280 + crossBorderFee * 0.4));
    total = perSeat * safePassengers;
  } else if (vehicle === 'Car') {
    const carsNeeded = Math.ceil(safePassengers / 4);
    const perCar = Math.max(1800, Math.round(1200 + distanceKm * 15 + crossBorderFee));
    total = perCar * carsNeeded;
  } else {
    const vansNeeded = Math.ceil(safePassengers / 15);
    const perVan = Math.max(2600, Math.round(1800 + distanceKm * 22 + crossBorderFee));
    total = perVan * vansNeeded;
  }

  return Math.max(0, Math.min(500000, Math.round(total / 50) * 50));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
