// App-wide state for Phase I (in memory). Phase II swaps these actions for API calls.

import React, { createContext, useContext, useMemo, useState } from 'react';

import type { CategoryId } from '@/data/mock';
import type { Bid } from '@/lib/ranking';

export type User = { name: string; phone: string; role: 'customer' | 'worker' };

export type ServiceRequest = {
  id: string;
  category: CategoryId;
  description: string;
  budget: number;
  address: string;
  postedAt: number;
};

export type Job = { request: ServiceRequest; bid: Bid; otp: string };

type Store = {
  role: 'customer' | 'worker';
  setRole: (r: 'customer' | 'worker') => void;
  user: User | null;
  setUser: (u: User | null) => void;
  request: ServiceRequest | null;
  postRequest: (r: Omit<ServiceRequest, 'id' | 'postedAt'>) => void;
  cancelRequest: () => void;
  job: Job | null;
  acceptBid: (bid: Bid) => Job | null;
  clearJob: () => void;
};

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<'customer' | 'worker'>('customer');
  const [user, setUser] = useState<User | null>(null);
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [job, setJob] = useState<Job | null>(null);

  const value = useMemo<Store>(
    () => ({
      role,
      setRole,
      user,
      setUser,
      request,
      postRequest: (r) =>
        setRequest({ ...r, id: 'KR-' + Math.floor(20000 + Math.random() * 9999), postedAt: Date.now() }),
      cancelRequest: () => setRequest(null),
      job,
      acceptBid: (bid) => {
        if (!request) return null;
        // FR-34: a 4-digit OTP is generated for each accepted job.
        const otp = String(Math.floor(1000 + Math.random() * 9000));
        const j = { request, bid, otp };
        setJob(j);
        setRequest(null);
        return j;
      },
      clearJob: () => setJob(null),
    }),
    [role, user, request, job]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAppStore must be used inside AppStoreProvider');
  return v;
}
