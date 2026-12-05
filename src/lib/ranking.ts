// Bid ranking (FR-26). Phase I uses a transparent weighted score as a stand-in for
// the scikit-learn ranking model that the ML service will provide in Phase II.

import type { Worker } from '@/data/mock';

export type Bid = {
  id: string;
  worker: Worker;
  price: number;
  etaMin: number;
  receivedAt: number; // ms timestamp
};

export type RankedBid = Bid & { score: number };

const WEIGHTS = { price: 0.35, rating: 0.3, distance: 0.15, trust: 0.2 };

export function rankBids(bids: Bid[], budget: number): RankedBid[] {
  if (bids.length === 0) return [];
  const prices = bids.map((b) => b.price);
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const maxD = Math.max(...bids.map((b) => b.worker.distanceKm), 1);

  return bids
    .map((b) => {
      const priceScore = maxP === minP ? 1 : 1 - (b.price - minP) / (maxP - minP);
      const overBudgetPenalty = b.price > budget * 1.2 ? 0.1 : 0;
      const ratingScore = (b.worker.rating - 1) / 4;
      const distanceScore = 1 - b.worker.distanceKm / maxD;
      const trustScore = b.worker.trust / 100;
      const raw =
        WEIGHTS.price * priceScore +
        WEIGHTS.rating * ratingScore +
        WEIGHTS.distance * distanceScore +
        WEIGHTS.trust * trustScore -
        overBudgetPenalty;
      return { ...b, score: Math.max(0, Math.min(100, Math.round(raw * 100))) };
    })
    .sort((a, b) => b.score - a.score);
}

export const formatRs = (n: number) => 'Rs ' + Math.round(n).toLocaleString('en-US');

export const formatTimer = (sec: number) => {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
