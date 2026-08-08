import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Role = 'admin' | 'engineer' | 'client';

export interface User {
  email: string;
  name: string;
  role: Role;
  engineerId?: string;
  clientCompany?: string;
}

export interface Lift {
  id: string; // LFT-XXX
  site: string;
  client: string;
  make: string;
  model: string;
  status: 'online' | 'fault' | 'offline';
  emergencyNumber: string;
  lastTest: string;
}

export interface Engineer {
  id: string; // ENG-XXX
  name: string;
  area: string;
  cert: string;
  rating: number;
  totalJobs: number;
  totalEarnings: number;
  status: 'available' | 'on-job' | 'offline';
}

export interface Job {
  id: string; // JOB-XXXX
  liftId?: string;
  site: string;
  client: string;
  type: 'service' | 'fault' | 'repair' | 'reprogram' | 'loler_inspection';
  priority: 'standard' | 'high' | 'urgent';
  status: 'open' | 'dispatched' | 'complete';
  description: string;
  payout: number;
  engineerId?: string;
  completedDate?: string;
  photos?: any[];
}

export interface Lead {
  id: string; // LEAD-XXX
  company: string;
  contact: string;
  phone: string;
  email: string;
  status: 'new' | 'contacted' | 'site_visit' | 'quoted' | 'won' | 'lost';
  estimatedLifts: number;
  estimatedAnnualValue: number;
  notes: string;
}

export interface Part {
  id: string; // PART-XXX
  partNumber: string;
  name: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  reorderThreshold: number;
}

export interface ComplianceRecord {
  liftId: string;
  lastInspection: string | null;
  result: 'pass' | 'fail' | null;
  status: 'compliant' | 'due_soon' | 'overdue' | 'no_record';
  nextDue: string | null;
}

export interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (u: User | null) => void;
  lifts: Lift[];
  setLifts: React.Dispatch<React.SetStateAction<Lift[]>>;
  engineers: Engineer[];
  setEngineers: React.Dispatch<React.SetStateAction<Engineer[]>>;
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  leads: Lead[];
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  parts: Part[];
  setParts: React.Dispatch<React.SetStateAction<Part[]>>;
  compliance: ComplianceRecord[];
  setCompliance: React.Dispatch<React.SetStateAction<ComplianceRecord[]>>;
}

const SEED_USERS: User[] = [
  { email: 'admin@cplifts.co.uk', name: 'Alex Morgan', role: 'admin' },
  { email: 'james@cplifts.co.uk', name: 'James Holloway', role: 'engineer', engineerId: 'ENG-001' },
  { email: 'sarah@broadgate.co.uk', name: 'Sarah Chen', role: 'client', clientCompany: 'Broadgate Estates' }
];

const SEED_LIFTS: Lift[] = [
  { id: 'LFT-001', site: 'Anchor House', client: 'Broadgate Estates', make: 'KONE', model: 'MonoSpace', status: 'online', emergencyNumber: '+44 808 168 0101', lastTest: '2025-11-14' },
  { id: 'LFT-002', site: 'Anchor House', client: 'Broadgate Estates', make: 'KONE', model: 'MonoSpace', status: 'online', emergencyNumber: '+44 808 168 0102', lastTest: '2025-11-14' },
  { id: 'LFT-003', site: 'Meridian Tower', client: 'Meridian PM', make: 'Avire', model: 'Memcom+', status: 'fault', emergencyNumber: '+44 808 168 0103', lastTest: '2025-10-22' },
  { id: 'LFT-004', site: 'Meridian Tower', client: 'Meridian PM', make: 'Schindler', model: '3300', status: 'online', emergencyNumber: '+44 808 168 0104', lastTest: '2025-12-01' },
  { id: 'LFT-005', site: 'Meridian Tower', client: 'Meridian PM', make: 'Otis', model: 'Gen2', status: 'online', emergencyNumber: '+44 808 168 0105', lastTest: '2025-12-01' },
  { id: 'LFT-006', site: 'Westgate Mall', client: 'Westgate Retail', make: 'KONE', model: 'EcoSpace', status: 'online', emergencyNumber: '+44 808 168 0106', lastTest: '2025-09-30' },
  { id: 'LFT-007', site: 'Parkview Flats', client: 'Parkview Housing', make: 'Schindler', model: 'Cube', status: 'offline', emergencyNumber: '+44 808 168 0107', lastTest: '2025-08-15' },
  { id: 'LFT-008', site: 'City Point', client: 'City Point Ltd', make: 'Otis', model: 'Horizon', status: 'online', emergencyNumber: '+44 808 168 0108', lastTest: '2025-11-28' }
];

const SEED_ENGINEERS: Engineer[] = [
  { id: 'ENG-001', name: 'James Holloway', area: 'London EC', cert: 'NVQ3', rating: 4.9, totalJobs: 142, totalEarnings: 18420, status: 'available' },
  { id: 'ENG-002', name: 'Priya Sharma', area: 'London SE', cert: 'NVQ3', rating: 4.7, totalJobs: 98, totalEarnings: 12740, status: 'on-job' },
  { id: 'ENG-003', name: 'Dean Fletcher', area: 'London N', cert: 'NVQ4', rating: 4.8, totalJobs: 167, totalEarnings: 21710, status: 'available' },
  { id: 'ENG-004', name: 'Amara Osei', area: 'London W', cert: 'NVQ3', rating: 5.0, totalJobs: 73, totalEarnings: 9490, status: 'available' },
  { id: 'ENG-005', name: 'Tom Brennan', area: 'London NW', cert: 'NVQ2', rating: 4.5, totalJobs: 41, totalEarnings: 5330, status: 'offline' }
];

const SEED_JOBS: Job[] = [
  { id: 'JOB-0041', liftId: 'LFT-003', site: 'Meridian Tower', client: 'Meridian PM', type: 'fault', priority: 'high', status: 'open', description: 'Lift doors failing to close on floors 4 and 7. Safety relay fault code E-024.', payout: 155 },
  { id: 'JOB-0040', liftId: 'LFT-007', site: 'Parkview Flats', client: 'Parkview Housing', type: 'repair', priority: 'high', status: 'open', description: 'Lift has been offline for 72hrs. Drive unit failure suspected. Urgent — residents with mobility needs affected.', payout: 160 },
  { id: 'JOB-0039', liftId: 'LFT-001', site: 'Anchor House', client: 'Broadgate Estates', type: 'service', priority: 'standard', status: 'complete', engineerId: 'ENG-001', description: '6-month planned maintenance service. All checks passed.', payout: 130, completedDate: '2025-11-14', photos: [] },
  { id: 'JOB-0038', liftId: 'LFT-005', site: 'Meridian Tower', client: 'Meridian PM', type: 'repair', priority: 'standard', status: 'complete', engineerId: 'ENG-002', description: 'Door operator belt replacement. Belt worn beyond tolerance.', payout: 145, completedDate: '2025-11-20', photos: [] },
  { id: 'JOB-0037', liftId: 'LFT-002', site: 'Anchor House', client: 'Broadgate Estates', type: 'service', priority: 'standard', status: 'dispatched', engineerId: 'ENG-001', description: 'Annual service inspection due. Check all safety systems.', payout: 130 },
  { id: 'JOB-0036', liftId: 'LFT-008', site: 'City Point', client: 'City Point Ltd', type: 'service', priority: 'standard', status: 'open', description: 'Routine 12-month service inspection.', payout: 130 }
];

const SEED_LEADS: Lead[] = [
  { id: 'LEAD-001', company: 'Granary Wharf Estates', contact: 'Mark Ellison', phone: '07700 900123', email: 'm.ellison@granarywharf.co.uk', status: 'site_visit', estimatedLifts: 4, estimatedAnnualValue: 5760, notes: 'Modern development, 4 KONE units. Mark keen — competitor contract up Feb.' },
  { id: 'LEAD-002', company: 'Riverside Housing Trust', contact: 'Janet Okafor', phone: '07700 900456', email: 'j.okafor@riversideht.org.uk', status: 'contacted', estimatedLifts: 12, estimatedAnnualValue: 17280, notes: 'Large social housing portfolio. Budget constrained but volume significant.' },
  { id: 'LEAD-003', company: 'Oakfield Business Park', contact: 'Phil Stratton', phone: '07700 900789', email: 'pstratton@oakfield-bp.com', status: 'quoted', estimatedLifts: 2, estimatedAnnualValue: 2880, notes: 'Quoted £2,880/yr. Awaiting sign-off from their FM team.' }
];

const SEED_PARTS: Part[] = [
  { id: 'PART-001', partNumber: 'KN-DO-4471', name: 'Door Operator Belt', category: 'KONE', costPrice: 64, sellPrice: 145, stock: 3, reorderThreshold: 4 },
  { id: 'PART-002', partNumber: 'OT-CB-1182', name: 'Control Board PCB', category: 'Otis', costPrice: 310, sellPrice: 620, stock: 1, reorderThreshold: 2 },
  { id: 'PART-003', partNumber: 'SC-RP-2290', name: 'Suspension Rope Set', category: 'Schindler', costPrice: 420, sellPrice: 895, stock: 120, reorderThreshold: 10 },
  { id: 'PART-004', partNumber: 'AV-AD-0093', name: 'Memcom+ Autodialer', category: 'Avire', costPrice: 185, sellPrice: 390, stock: 6, reorderThreshold: 3 },
  { id: 'PART-005', partNumber: 'GN-SG-5510', name: 'Safety Gear Assembly', category: 'Universal', costPrice: 280, sellPrice: 595, stock: 2, reorderThreshold: 2 },
  { id: 'PART-006', partNumber: 'GN-LC-0044', name: 'Door Interlock GN', category: 'Universal', costPrice: 38, sellPrice: 82, stock: 14, reorderThreshold: 5 }
];

const SEED_COMPLIANCE: ComplianceRecord[] = [
  { liftId: 'LFT-001', lastInspection: '2026-01-15', result: 'pass', status: 'compliant', nextDue: '2026-07-15' },
  { liftId: 'LFT-002', lastInspection: '2026-01-15', result: 'pass', status: 'compliant', nextDue: '2026-07-15' },
  { liftId: 'LFT-003', lastInspection: '2025-12-10', result: 'fail', status: 'overdue', nextDue: '2026-06-10' },
  { liftId: 'LFT-004', lastInspection: '2025-11-05', result: 'fail', status: 'overdue', nextDue: '2026-05-05' },
  { liftId: 'LFT-005', lastInspection: '2026-02-01', result: 'pass', status: 'compliant', nextDue: '2026-08-01' },
  { liftId: 'LFT-006', lastInspection: '2025-12-20', result: 'pass', status: 'due_soon', nextDue: '2026-06-20' },
  { liftId: 'LFT-007', lastInspection: null, result: null, status: 'no_record', nextDue: null },
  { liftId: 'LFT-008', lastInspection: '2026-01-28', result: 'pass', status: 'compliant', nextDue: '2026-07-28' }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lifts, setLifts] = useState<Lift[]>(SEED_LIFTS);
  const [engineers, setEngineers] = useState<Engineer[]>(SEED_ENGINEERS);
  const [jobs, setJobs] = useState<Job[]>(SEED_JOBS);
  const [leads, setLeads] = useState<Lead[]>(SEED_LEADS);
  const [parts, setParts] = useState<Part[]>(SEED_PARTS);
  const [compliance, setCompliance] = useState<ComplianceRecord[]>(SEED_COMPLIANCE);

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser,
      lifts, setLifts,
      engineers, setEngineers,
      jobs, setJobs,
      leads, setLeads,
      parts, setParts,
      compliance, setCompliance
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}

export const USERS = SEED_USERS;
