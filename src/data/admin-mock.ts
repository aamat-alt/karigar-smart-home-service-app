// Mock data for the admin portal (FYP Phase I). Replaced by the admin API in Phase II.
import type { CategoryId } from '@/data/mock';

export type WorkerStatus = 'Active' | 'Pending' | 'Suspended';
export type AdminWorker = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  category: CategoryId;
  area: string;
  rating: number | null;
  jobs: number;
  trust: number | null;
  status: WorkerStatus;
  joined: string;
};

export const ADMIN_WORKERS: AdminWorker[] = [
  { id: 'W-1024', name: 'Imran Ali', initials: 'IA', phone: '+92 300 ••• 4410', category: 'ac', area: 'DHA Phase 5', rating: 4.9, jobs: 212, trust: 96, status: 'Active', joined: 'Mar 2026' },
  { id: 'W-1088', name: 'Usman Farooq', initials: 'UF', phone: '+92 321 ••• 1187', category: 'ac', area: 'Gulberg III', rating: 4.7, jobs: 134, trust: 88, status: 'Active', joined: 'Apr 2026' },
  { id: 'W-1102', name: 'Kamran Nawaz', initials: 'KN', phone: '+92 333 ••• 9021', category: 'electrician', area: 'Model Town', rating: 4.8, jobs: 97, trust: 91, status: 'Active', joined: 'May 2026' },
  { id: 'W-1140', name: 'Shahid Rauf', initials: 'SR', phone: '+92 345 ••• 7713', category: 'carpenter', area: 'Township', rating: 4.5, jobs: 63, trust: 84, status: 'Active', joined: 'May 2026' },
  { id: 'W-1167', name: 'Nadeem Abbas', initials: 'NA', phone: '+92 302 ••• 3345', category: 'plumber', area: 'Johar Town', rating: 4.6, jobs: 78, trust: 86, status: 'Active', joined: 'Jun 2026' },
  { id: 'W-1182', name: 'Tariq Hussain', initials: 'TH', phone: '+92 311 ••• 0098', category: 'painter', area: 'Wapda Town', rating: 3.1, jobs: 41, trust: 42, status: 'Suspended', joined: 'Jun 2026' },
  { id: 'W-1199', name: 'Asif Rehman', initials: 'AR', phone: '+92 322 ••• 6612', category: 'electrician', area: 'Cantt', rating: 4.2, jobs: 29, trust: 73, status: 'Active', joined: 'Aug 2026' },
  { id: 'W-1204', name: 'Hamza Riaz', initials: 'HR', phone: '+92 300 ••• 2290', category: 'ac', area: 'Bahria Town', rating: 4.9, jobs: 187, trust: 94, status: 'Active', joined: 'Aug 2026' },
  { id: 'W-1215', name: 'Bilal Shah', initials: 'BS', phone: '+92 301 ••• 2210', category: 'plumber', area: 'Johar Town', rating: null, jobs: 0, trust: null, status: 'Pending', joined: 'Dec 2026' },
  { id: 'W-1219', name: 'Zain Akhtar', initials: 'ZA', phone: '+92 336 ••• 5510', category: 'electrician', area: 'Model Town', rating: null, jobs: 0, trust: null, status: 'Pending', joined: 'Dec 2026' },
  { id: 'W-1221', name: 'Hassan Noor', initials: 'HN', phone: '+92 315 ••• 7781', category: 'painter', area: 'Gulberg', rating: null, jobs: 0, trust: null, status: 'Pending', joined: 'Dec 2026' },
  { id: 'W-1223', name: 'Faisal Khan', initials: 'FK', phone: '+92 340 ••• 4403', category: 'ac', area: 'DHA Phase 6', rating: null, jobs: 0, trust: null, status: 'Pending', joined: 'Dec 2026' },
];

export type VerificationStatus = 'Pending' | 'Approved' | 'Rejected';
export type Verification = {
  workerId: string;
  cnic: string;
  experienceYears: number;
  waitingHours: number;
  nameMatches: boolean;
  imageClear: boolean;
  duplicateFound: boolean;
  status: VerificationStatus;
  reason?: string;
};

export const VERIFICATIONS: Verification[] = [
  { workerId: 'W-1215', cnic: '35202-•••••••-3', experienceYears: 4, waitingHours: 26, nameMatches: true, imageClear: true, duplicateFound: false, status: 'Pending' },
  { workerId: 'W-1219', cnic: '35201-•••••••-7', experienceYears: 6, waitingHours: 9, nameMatches: true, imageClear: false, duplicateFound: false, status: 'Pending' },
  { workerId: 'W-1221', cnic: '35202-•••••••-1', experienceYears: 3, waitingHours: 2, nameMatches: true, imageClear: true, duplicateFound: true, status: 'Pending' },
  { workerId: 'W-1223', cnic: '35200-•••••••-5', experienceYears: 8, waitingHours: 1, nameMatches: false, imageClear: true, duplicateFound: false, status: 'Pending' },
  { workerId: 'W-1204', cnic: '35202-•••••••-9', experienceYears: 7, waitingHours: 0, nameMatches: true, imageClear: true, duplicateFound: false, status: 'Approved' },
];

export const REJECT_REASONS = ['Blurry or cut-off image', 'Name does not match', 'CNIC already in use', 'Expired CNIC'];

export type AlertType = 'Fake review' | 'Suspicious bidding' | 'Duplicate account';
export type FraudAlert = {
  id: string;
  type: AlertType;
  workerId: string;
  score: number; // model confidence 0–1
  evidence: string;
  time: string;
  status: 'Open' | 'Dismissed' | 'Actioned';
};

export const FRAUD_ALERTS: FraudAlert[] = [
  { id: 'FA-311', type: 'Fake review', workerId: 'W-1182', score: 0.91, evidence: '6 five-star reviews in 40 min from new accounts on one device', time: '18m ago', status: 'Open' },
  { id: 'FA-309', type: 'Duplicate account', workerId: 'W-1221', score: 0.84, evidence: 'Same CNIC number as an older profile', time: '1h ago', status: 'Open' },
  { id: 'FA-305', type: 'Suspicious bidding', workerId: 'W-1199', score: 0.78, evidence: 'Bids Rs 100 on jobs, then asks for more at the door', time: '3h ago', status: 'Open' },
  { id: 'FA-298', type: 'Fake review', workerId: 'W-1140', score: 0.62, evidence: 'Reviewer and worker share a phone number', time: 'Yesterday', status: 'Open' },
];

export type SosAlert = {
  id: string;
  jobId: string;
  customer: string;
  area: string;
  workerId: string;
  time: string;
  contactNotified: string;
  status: 'Active' | 'Resolved';
};

export const SOS_ALERTS: SosAlert[] = [
  { id: 'SOS-41', jobId: 'KR-20431', customer: 'Ayesha K.', area: 'Gulberg III', workerId: 'W-1088', time: '2 min ago', contactNotified: 'Ammi (+92 321 ••• 4567) by app + SMS', status: 'Active' },
];

export type DisputeStatus = 'Open' | 'Under review' | 'Resolved';
export type Dispute = {
  id: string;
  jobId: string;
  reason: string;
  category: CategoryId;
  customer: string;
  workerId: string;
  amount: number;
  completed: string;
  daysLeft: number;
  complaint: string;
  chat: { from: 'Customer' | 'Worker'; text: string }[];
  status: DisputeStatus;
  note?: string;
};

export const DISPUTES: Dispute[] = [
  {
    id: 'D-118', jobId: 'KR-20418', reason: 'Poor quality of work', category: 'ac', customer: 'Ayesha K.', workerId: 'W-1024', amount: 3050,
    completed: '2 Dec', daysLeft: 6, status: 'Open',
    complaint: 'AC stopped cooling again the next day. Worker is not answering calls.',
    chat: [
      { from: 'Customer', text: 'AC is not cooling again since this morning.' },
      { from: 'Worker', text: 'I will check tomorrow, gas was filled properly.' },
    ],
  },
  {
    id: 'D-116', jobId: 'KR-20377', reason: 'Charged more than agreed', category: 'electrician', customer: 'Hamza R.', workerId: 'W-1199', amount: 1800,
    completed: '29 Nov', daysLeft: 3, status: 'Open',
    complaint: 'Bid was Rs 1,200 but he asked for Rs 1,800 cash at the end.',
    chat: [{ from: 'Worker', text: 'Extra wire was needed, I told you at the door.' }],
  },
  {
    id: 'D-112', jobId: 'KR-20301', reason: 'Work not completed', category: 'plumber', customer: 'Sana M.', workerId: 'W-1167', amount: 1500,
    completed: '24 Nov', daysLeft: 0, status: 'Resolved', note: 'Worker returned and fixed the leak. No refund needed.',
    complaint: 'Leak is still there under the sink.',
    chat: [],
  },
];

// Reports (A-07) — last 8 weeks
export const WEEKS = ['6 Oct', '13 Oct', '20 Oct', '27 Oct', '3 Nov', '10 Nov', '17 Nov', '24 Nov'];
export const REPORT_SERIES: Record<'Jobs' | 'Revenue' | 'Ratings', { values: number[]; format: (n: number) => string; total: string; label: string }> = {
  Jobs: { values: [212, 236, 251, 268, 290, 305, 331, 352], format: (n) => String(n), total: '2,245 jobs', label: 'Completed jobs per week' },
  Revenue: { values: [298, 331, 352, 377, 406, 428, 463, 492], format: (n) => `Rs ${n}k`, total: 'Rs 3.15M', label: 'Booking value per week (Rs thousand)' },
  Ratings: { values: [4.4, 4.4, 4.5, 4.5, 4.5, 4.6, 4.6, 4.6], format: (n) => n.toFixed(1), total: '4.6 average', label: 'Average job rating per week' },
};

export const JOBS_BY_CATEGORY: { category: CategoryId; jobs: number }[] = [
  { category: 'ac', jobs: 742 },
  { category: 'electrician', jobs: 586 },
  { category: 'plumber', jobs: 431 },
  { category: 'carpenter', jobs: 268 },
  { category: 'painter', jobs: 218 },
];

export const TOP_AREAS: { area: string; jobs: number }[] = [
  { area: 'DHA Phase 5', jobs: 412 },
  { area: 'Gulberg', jobs: 318 },
  { area: 'Model Town', jobs: 247 },
  { area: 'Johar Town', jobs: 203 },
  { area: 'Bahria Town', jobs: 161 },
];

// Heatmap (A-02): requests in the last 7 days per area, placed on a stylised map (x, y in %)
export const HEAT_SPOTS: { area: string; requests: number; x: number; y: number }[] = [
  { area: 'DHA Phase 5', requests: 42, x: 46, y: 34 },
  { area: 'Gulberg', requests: 31, x: 66, y: 58 },
  { area: 'Model Town', requests: 22, x: 76, y: 20 },
  { area: 'Johar Town', requests: 18, x: 26, y: 62 },
  { area: 'Bahria Town', requests: 12, x: 14, y: 30 },
  { area: 'Township', requests: 9, x: 52, y: 80 },
  { area: 'Cantt', requests: 7, x: 88, y: 46 },
];
