// Builds the list of bids on a customer's request: simulated nearby workers
// (BID_SCRIPT) plus any bid placed from the worker side of the app.
import { BID_SCRIPT, WORKERS } from '@/data/mock';
import type { Bid } from '@/lib/ranking';
import type { ServiceRequest } from '@/store/app-store';

export function getRequestBids(request: ServiceRequest, nowMs: number): Bid[] {
  const elapsed = (nowMs - request.postedAt) / 1000;
  const simulated: Bid[] = BID_SCRIPT.filter((b) => b.atSec <= elapsed).map((b) => ({
    id: request.id + '-' + b.workerIndex,
    worker: WORKERS[b.workerIndex],
    price: Math.round((request.budget * b.priceFactor) / 50) * 50,
    etaMin: b.etaMin,
    receivedAt: request.postedAt + b.atSec * 1000,
  }));
  return [...simulated, ...request.liveBids].sort((a, b) => b.receivedAt - a.receivedAt); // newest first
}
