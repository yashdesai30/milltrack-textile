export type Stage =
  | 'GRAY'
  | 'WHITE'
  | 'COATING'
  | 'PRINTING'
  | 'FOLDING'
  | 'DELIVERY';

export const STAGES: { key: Stage; label: string; short: string; color: string; bg: string }[] = [
  { key: 'GRAY', label: 'Gray', short: 'Gray', color: 'text-slate-700', bg: 'bg-slate-200' },
  { key: 'WHITE', label: 'White', short: 'White', color: 'text-sky-700', bg: 'bg-sky-100' },
  { key: 'COATING', label: 'Coating', short: 'Coat', color: 'text-amber-700', bg: 'bg-amber-100' },
  { key: 'PRINTING', label: 'Printing', short: 'Print', color: 'text-violet-700', bg: 'bg-violet-100' },
  { key: 'FOLDING', label: 'Folding', short: 'Fold', color: 'text-indigo-700', bg: 'bg-indigo-100' },
  { key: 'DELIVERY', label: 'Delivery', short: 'Deliv', color: 'text-emerald-700', bg: 'bg-emerald-100' },
];

export interface StageSummary {
  stage: Stage;
  label: string;
  topMtr: number;
  dupattaMtr: number;
  pendingTopMtr: number;
  pendingDupattaMtr: number;
  excessTopMtr: number;
  excessDupattaMtr: number;
  logCount: number;
}

export interface DesignLot {
  id: string;
  lotNumber: string;
  initialTop: number;
  initialDupatta: number;
  receivedDate: string;
  notes: string | null;
  sortOrder: number;
  currentStage: Stage | 'RECEIVED';
  isFullyDelivered: boolean;
  stages: StageSummary[];
}

export interface DesignColourway {
  id: string;
  colNo: string;
  initialTop: number;
  initialDupatta: number;
  sortOrder: number;
  currentStage: Stage | 'RECEIVED';
  isFullyDelivered: boolean;
  stages: StageSummary[];
}

export interface StageLog {
  id: string;
  designId: string;
  lotId?: string | null;
  lot?: { id: string; lotNumber: string } | null;
  colourwayId?: string | null;
  colourway?: { id: string; colNo: string } | null;
  stage: Stage;
  topMtr: number;
  dupattaMtr: number;
  note: string | null;
  loggedAt: string;
  createdAt: string;
}

export interface Design {
  id: string;
  designNumber: string;
  partyName: string | null;
  fabricQuality: string | null;
  initialTop: number;
  initialDupatta: number;
  receivedDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  currentStage: Stage | 'RECEIVED';
  isFullyDelivered: boolean;
  stages: StageSummary[];
  lots: DesignLot[];
  colourways: DesignColourway[];
  stageLogs: StageLog[];
}

export interface DashboardData {
  kpis: {
    totalDesigns: number;
    completedDesigns: number;
    inProgressDesigns: number;
    totalInitialTop: number;
    totalInitialDupatta: number;
    totalDeliveredTop: number;
    totalDeliveredDupatta: number;
  };
  stageTotals: {
    stage: Stage;
    label: string;
    topMtr: number;
    dupattaMtr: number;
    activeDesignsCount: number;
  }[];
  recentDesigns: Design[];
}
