// App-wide state for Phase I (in memory). Phase II swaps these actions for API calls.
// Customer and worker share one store so both sides of a job can be demoed on one device.

import React, { createContext, useContext, useMemo, useState } from 'react';

import type { CategoryId, Worker } from '@/data/mock';
import type { Bid } from '@/lib/ranking';

export type Role = 'customer' | 'worker';
export type User = { name: string; phone: string; role: Role };

export type ServiceRequest = {
  id: string;
  category: CategoryId;
  description: string;
  budget: number;
  address: string;
  area: string;
  distanceKm: number;
  postedAt: number;
  // Bids placed from the worker side of the app on this request
  liveBids: Bid[];
};

export type Job = { request: ServiceRequest; bid: Bid; otp: string };

export type WorkerJobStatus = 'accepted' | 'in_progress' | 'completed';
export type WorkerJob = {
  request: Omit<ServiceRequest, 'liveBids'>;
  price: number;
  etaMin: number;
  otp: string;
  status: WorkerJobStatus;
  otpAttempts: number;
  startedAt?: number;
};

type Store = {
  role: Role;
  setRole: (r: Role) => void;
  user: User | null;
  setUser: (u: User | null) => void;
  me: Worker; // the signed-in worker's public profile

  // customer side
  request: ServiceRequest | null;
  postRequest: (r: Pick<ServiceRequest, 'category' | 'description' | 'budget' | 'address'>) => void;
  cancelRequest: () => void;
  job: Job | null;
  acceptBid: (bid: Bid) => Job | null;
  clearJob: () => void;

  // worker side
  online: boolean;
  setOnline: (v: boolean) => void;
  placeBid: (requestId: string, price: number, etaMin: number) => void;
  workerJob: WorkerJob | null;
  startWorkerJob: (j: Omit<WorkerJob, 'status' | 'otpAttempts'>) => void;
  submitOtp: (code: string) => 'ok' | 'wrong' | 'locked';
  completeWorkerJob: () => void;
  closeWorkerJob: () => void;
  earningsToday: number;
  jobsToday: number;
};

const Ctx = createContext<Store | null>(null);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || 'ME';

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>('customer');
  const [user, setUser] = useState<User | null>(null);
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [online, setOnline] = useState(true);
  const [workerJob, setWorkerJob] = useState<WorkerJob | null>(null);
  const [earningsToday, setEarnings] = useState(3350);
  const [jobsToday, setJobs] = useState(1);

  const me: Worker = useMemo(() => {
    const name = user?.role === 'worker' && user.name ? user.name : 'Imran Ali';
    return { id: 'W-ME', name, initials: initials(name), rating: 4.9, jobs: 212, trust: 96, distanceKm: 1.8 };
  }, [user]);

  const value = useMemo<Store>(
    () => ({
      role,
      setRole,
      user,
      setUser,
      me,

      request,
      postRequest: (r) =>
        setRequest({
          ...r,
          id: 'KR-' + Math.floor(20000 + Math.random() * 9999),
          area: 'DHA Phase 5',
          distanceKm: 1.8,
          postedAt: Date.now(),
          liveBids: [],
        }),
      cancelRequest: () => setRequest(null),
      job,
      acceptBid: (bid) => {
        if (!request) return null;
        // FR-34: a 4-digit OTP is generated for each accepted job.
        const otp = String(Math.floor(1000 + Math.random() * 9000));
        const j = { request, bid, otp };
        setJob(j);
        setRequest(null);
        // If the customer accepted the bid placed from the worker side, hand the job to the worker.
        if (bid.worker.id === me.id) {
          const { liveBids: _ignored, ...req } = request;
          setWorkerJob({ request: req, price: bid.price, etaMin: bid.etaMin, otp, status: 'accepted', otpAttempts: 0 });
        }
        return j;
      },
      clearJob: () => setJob(null),

      online,
      setOnline,
      placeBid: (requestId, price, etaMin) =>
        setRequest((r) =>
          r && r.id === requestId
            ? {
                ...r,
                liveBids: [
                  ...r.liveBids.filter((b) => b.worker.id !== me.id), // FR: a worker can edit their bid
                  { id: requestId + '-me', worker: me, price, etaMin, receivedAt: Date.now() },
                ],
              }
            : r
        ),
      workerJob,
      startWorkerJob: (j) => setWorkerJob({ ...j, status: 'accepted', otpAttempts: 0 }),
      submitOtp: (code) => {
        if (!workerJob) return 'wrong';
        if (workerJob.otpAttempts >= 3) return 'locked'; // NFR-15
        if (code === workerJob.otp) {
          setWorkerJob({ ...workerJob, status: 'in_progress', startedAt: Date.now() });
          return 'ok';
        }
        const attempts = workerJob.otpAttempts + 1;
        setWorkerJob({ ...workerJob, otpAttempts: attempts });
        return attempts >= 3 ? 'locked' : 'wrong';
      },
      completeWorkerJob: () => {
        if (!workerJob) return;
        setWorkerJob({ ...workerJob, status: 'completed' });
        setEarnings((e) => e + workerJob.price);
        setJobs((n) => n + 1);
      },
      closeWorkerJob: () => setWorkerJob(null),
      earningsToday,
      jobsToday,
    }),
    [role, user, me, request, job, online, workerJob, earningsToday, jobsToday]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore must be used inside AppStoreProvider');
  return v;
}
