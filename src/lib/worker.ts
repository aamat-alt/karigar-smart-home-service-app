// Nearby requests as the worker sees them (W-04): the customer's live request (if one was
// posted in this app) plus mock requests from other customers.
import { BIDDING_WINDOW_SEC, BID_SCRIPT, OPEN_REQUESTS, type CategoryId } from '@/data/mock';
import { useAppStore } from '@/store/app-store';

export type NearbyRequest = {
  id: string;
  category: CategoryId;
  description: string;
  area: string;
  distanceKm: number;
  budget: number;
  bids: number;
  deadline: number; // ms timestamp when bidding closes
  voice?: boolean;
  isLive: boolean; // true = posted from the customer side of this app
  myBid?: { price: number; etaMin: number };
};

const LIST_OPENED_AT = Date.now();

export function useNearbyRequests(nowMs: number): NearbyRequest[] {
  const { request, me } = useAppStore();
  const list: NearbyRequest[] = OPEN_REQUESTS.map((r) => ({
    ...r,
    deadline: LIST_OPENED_AT + r.secondsLeft * 1000,
    isLive: false,
  }));
  if (request) {
    const elapsed = (nowMs - request.postedAt) / 1000;
    const mine = request.liveBids.find((b) => b.worker.id === me.id);
    list.unshift({
      id: request.id,
      category: request.category,
      description: request.description,
      area: request.area,
      distanceKm: request.distanceKm,
      budget: request.budget,
      bids: BID_SCRIPT.filter((b) => b.atSec <= elapsed).length + request.liveBids.length,
      deadline: request.postedAt + BIDDING_WINDOW_SEC * 1000,
      isLive: true,
      myBid: mine ? { price: mine.price, etaMin: mine.etaMin } : undefined,
    });
  }
  return list;
}
