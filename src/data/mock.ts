// Mock data for FYP Phase I. Replaced by the Node/Express API + MongoDB in Phase II.

export type CategoryId = 'electrician' | 'plumber' | 'ac' | 'carpenter' | 'painter';

export type Category = {
  id: CategoryId;
  label: string;
  // Fair price range (Rs) used by the price-suggestion placeholder (FR-19).
  priceRange: [number, number];
};

export const CATEGORIES: Category[] = [
  { id: 'electrician', label: 'Electrician', priceRange: [800, 2500] },
  { id: 'plumber', label: 'Plumber', priceRange: [700, 2200] },
  { id: 'ac', label: 'AC Repair', priceRange: [2500, 4000] },
  { id: 'carpenter', label: 'Carpenter', priceRange: [1000, 3500] },
  { id: 'painter', label: 'Painter', priceRange: [3000, 9000] },
];

export const getCategory = (id: CategoryId) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

export type Worker = {
  id: string;
  name: string;
  initials: string;
  rating: number; // 1–5
  jobs: number;
  trust: number; // 0–100
  distanceKm: number;
};

export const WORKERS: Worker[] = [
  { id: 'W-1088', name: 'Usman Farooq', initials: 'UF', rating: 4.7, jobs: 134, trust: 88, distanceKm: 3.4 },
  { id: 'W-1024', name: 'Hamza Riaz', initials: 'HR', rating: 4.9, jobs: 187, trust: 94, distanceKm: 2.1 },
  { id: 'W-1215', name: 'Bilal Shah', initials: 'BS', rating: 4.6, jobs: 58, trust: 82, distanceKm: 2.6 },
  { id: 'W-1102', name: 'Kamran Nawaz', initials: 'KN', rating: 4.8, jobs: 97, trust: 91, distanceKm: 5.1 },
  { id: 'W-1140', name: 'Shahid Rauf', initials: 'SR', rating: 4.5, jobs: 63, trust: 84, distanceKm: 4.2 },
];

// When each simulated bid arrives (seconds after posting) and its price as a share of the budget.
export const BID_SCRIPT: { workerIndex: number; atSec: number; priceFactor: number; etaMin: number }[] = [
  { workerIndex: 0, atSec: 3, priceFactor: 0.97, etaMin: 35 },
  { workerIndex: 1, atSec: 7, priceFactor: 1.07, etaMin: 20 },
  { workerIndex: 2, atSec: 12, priceFactor: 0.9, etaMin: 30 },
  { workerIndex: 3, atSec: 18, priceFactor: 1.17, etaMin: 45 },
  { workerIndex: 4, atSec: 26, priceFactor: 1.0, etaMin: 40 },
];

export const BIDDING_WINDOW_SEC = 5 * 60; // FR-25
export const DEFAULT_ADDRESS = 'House 12, St 4, DHA Phase 5, Lahore';

// Other open requests near the worker (W-04). The customer's own posted request is added on top.
export type OpenRequest = {
  id: string;
  category: CategoryId;
  description: string;
  area: string;
  distanceKm: number;
  budget: number;
  bids: number;
  secondsLeft: number; // when the worker opens the list
  voice?: boolean;
};

export const OPEN_REQUESTS: OpenRequest[] = [
  { id: 'KR-20441', category: 'electrician', description: 'Main switch keeps tripping when the iron is on.', area: 'Model Town', distanceKm: 2.6, budget: 1500, bids: 1, secondsLeft: 255 },
  { id: 'KR-20437', category: 'ac', description: 'AC gas refill needed, 1.5 ton split unit.', area: 'Gulberg III', distanceKm: 6.2, budget: 4000, bids: 5, secondsLeft: 118, voice: true },
  { id: 'KR-20429', category: 'plumber', description: 'Kitchen sink pipe leaking under the cabinet.', area: 'Johar Town', distanceKm: 8.9, budget: 1200, bids: 2, secondsLeft: 202 },
];
