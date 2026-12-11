// Admin portal state (Phase I, in memory).
import React, { createContext, useContext, useMemo, useState } from 'react';

import {
  ADMIN_WORKERS,
  DISPUTES,
  FRAUD_ALERTS,
  SOS_ALERTS,
  VERIFICATIONS,
  type AdminWorker,
  type Dispute,
  type FraudAlert,
  type SosAlert,
  type Verification,
} from '@/data/admin-mock';

type AdminStore = {
  loggedIn: boolean;
  failedLogins: number;
  login: (email: string, password: string) => 'ok' | 'wrong' | 'locked';
  logout: () => void;

  workers: AdminWorker[];
  workerById: (id: string) => AdminWorker | undefined;
  setWorkerStatus: (id: string, status: AdminWorker['status']) => void;

  verifications: Verification[];
  approve: (workerId: string) => void;
  reject: (workerId: string, reason: string) => void;

  fraud: FraudAlert[];
  setFraudStatus: (id: string, status: FraudAlert['status']) => void;
  sos: SosAlert[];
  resolveSos: (id: string) => void;

  disputes: Dispute[];
  updateDispute: (id: string, patch: Partial<Dispute>) => void;
};

const Ctx = createContext<AdminStore | null>(null);
const MAX_LOGIN_ATTEMPTS = 5; // NFR: lock after 5 failed attempts

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [failedLogins, setFailed] = useState(0);
  const [workers, setWorkers] = useState(ADMIN_WORKERS);
  const [verifications, setVerifications] = useState(VERIFICATIONS);
  const [fraud, setFraud] = useState(FRAUD_ALERTS);
  const [sos, setSos] = useState(SOS_ALERTS);
  const [disputes, setDisputes] = useState(DISPUTES);

  const value = useMemo<AdminStore>(() => {
    const setWorkerStatus = (id: string, status: AdminWorker['status']) =>
      setWorkers((ws) => ws.map((w) => (w.id === id ? { ...w, status } : w)));
    return {
      loggedIn,
      failedLogins,
      login: (email, password) => {
        if (failedLogins >= MAX_LOGIN_ATTEMPTS) return 'locked';
        // Demo rule: the admin email and any password of 6+ characters.
        if (email.trim().toLowerCase() === 'admin@karigar.pk' && password.length >= 6) {
          setLoggedIn(true);
          setFailed(0);
          return 'ok';
        }
        setFailed((n) => n + 1);
        return failedLogins + 1 >= MAX_LOGIN_ATTEMPTS ? 'locked' : 'wrong';
      },
      logout: () => setLoggedIn(false),

      workers,
      workerById: (id) => workers.find((w) => w.id === id),
      setWorkerStatus,

      verifications,
      approve: (workerId) => {
        setVerifications((vs) => vs.map((v) => (v.workerId === workerId ? { ...v, status: 'Approved', reason: undefined } : v)));
        setWorkerStatus(workerId, 'Active');
      },
      reject: (workerId, reason) =>
        setVerifications((vs) => vs.map((v) => (v.workerId === workerId ? { ...v, status: 'Rejected', reason } : v))),

      fraud,
      setFraudStatus: (id, status) => setFraud((fs) => fs.map((f) => (f.id === id ? { ...f, status } : f))),
      sos,
      resolveSos: (id) => setSos((ss) => ss.map((s) => (s.id === id ? { ...s, status: 'Resolved' } : s))),

      disputes,
      updateDispute: (id, patch) => setDisputes((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d))),
    };
  }, [loggedIn, failedLogins, workers, verifications, fraud, sos, disputes]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAdmin must be used inside AdminStoreProvider');
  return v;
}
