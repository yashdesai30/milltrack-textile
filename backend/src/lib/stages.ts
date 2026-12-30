import { Design, DesignColourway, DesignLot, Stage, StageLog } from '@prisma/client';

export const STAGES: Stage[] = [
  'GRAY',
  'WHITE',
  'COATING',
  'PRINTING',
  'FOLDING',
  'DELIVERY',
];

export const STAGE_LABELS: Record<Stage, string> = {
  GRAY: 'Gray',
  WHITE: 'White',
  COATING: 'Coating',
  PRINTING: 'Printing',
  FOLDING: 'Folding',
  DELIVERY: 'Delivery',
};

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

export interface LotSummary {
  id: string;
  lotNumber: string;
  initialTop: number;
  initialDupatta: number;
  receivedDate: Date;
  notes: string | null;
  sortOrder: number;
  currentStage: Stage | 'RECEIVED';
  isFullyDelivered: boolean;
  stages: StageSummary[];
}

export interface ColourwaySummary {
  id: string;
  colNo: string;
  initialTop: number;
  initialDupatta: number;
  sortOrder: number;
  currentStage: Stage | 'RECEIVED';
  isFullyDelivered: boolean;
  stages: StageSummary[];
}

export type StageLogWithRelations = StageLog & {
  lot?: { id: string; lotNumber: string } | null;
  colourway?: { id: string; colNo: string } | null;
};

export type DesignWithLogs = Design & {
  lots?: DesignLot[];
  colourways?: DesignColourway[];
  stageLogs: StageLogWithRelations[];
};

function computeStageMetrics(
  initialTop: number,
  initialDupatta: number,
  logs: StageLog[]
) {
  const totals: Record<Stage, { topMtr: number; dupattaMtr: number; logCount: number }> = {
    GRAY: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    WHITE: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    COATING: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    PRINTING: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    FOLDING: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    DELIVERY: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
  };

  for (const log of logs) {
    totals[log.stage].topMtr += log.topMtr;
    totals[log.stage].dupattaMtr += log.dupattaMtr;
    totals[log.stage].logCount += 1;
  }

  let currentStage: Stage | 'RECEIVED' = 'RECEIVED';

  const stages: StageSummary[] = STAGES.map((stage, idx) => {
    const prevTop = idx === 0 ? initialTop : totals[STAGES[idx - 1]].topMtr;
    const prevDupatta = idx === 0 ? initialDupatta : totals[STAGES[idx - 1]].dupattaMtr;
    const current = totals[stage];

    if (current.topMtr > 0 || current.dupattaMtr > 0) {
      currentStage = stage;
    }

    return {
      stage,
      label: STAGE_LABELS[stage],
      topMtr: round2(current.topMtr),
      dupattaMtr: round2(current.dupattaMtr),
      pendingTopMtr: round2(Math.max(0, prevTop - current.topMtr)),
      pendingDupattaMtr: round2(Math.max(0, prevDupatta - current.dupattaMtr)),
      excessTopMtr: round2(Math.max(0, current.topMtr - prevTop)),
      excessDupattaMtr: round2(Math.max(0, current.dupattaMtr - prevDupatta)),
      logCount: current.logCount,
    };
  });

  const delivery = totals.DELIVERY;
  const isFullyDelivered =
    (initialTop === 0 || delivery.topMtr >= initialTop) &&
    (initialDupatta === 0 || delivery.dupattaMtr >= initialDupatta) &&
    (initialTop > 0 || initialDupatta > 0);

  return { currentStage, isFullyDelivered, stages };
}

export function computeDesignSummary(design: DesignWithLogs) {
  const { currentStage, isFullyDelivered, stages } = computeStageMetrics(
    design.initialTop,
    design.initialDupatta,
    design.stageLogs
  );

  const lots: LotSummary[] = (design.lots ?? []).map((lot) => {
    const lotLogs = design.stageLogs.filter((l) => l.lotId === lot.id);
    const metrics = computeStageMetrics(lot.initialTop, lot.initialDupatta, lotLogs);
    return {
      id: lot.id,
      lotNumber: lot.lotNumber,
      initialTop: round2(lot.initialTop),
      initialDupatta: round2(lot.initialDupatta),
      receivedDate: lot.receivedDate,
      notes: lot.notes,
      sortOrder: lot.sortOrder,
      currentStage: metrics.currentStage,
      isFullyDelivered: metrics.isFullyDelivered,
      stages: metrics.stages,
    };
  });

  const colourways: ColourwaySummary[] = (design.colourways ?? []).map((cw) => {
    const cwLogs = design.stageLogs.filter((l) => l.colourwayId === cw.id);
    const metrics = computeStageMetrics(cw.initialTop, cw.initialDupatta, cwLogs);
    return {
      id: cw.id,
      colNo: cw.colNo,
      initialTop: round2(cw.initialTop),
      initialDupatta: round2(cw.initialDupatta),
      sortOrder: cw.sortOrder,
      currentStage: metrics.currentStage,
      isFullyDelivered: metrics.isFullyDelivered,
      stages: metrics.stages,
    };
  });

  return {
    id: design.id,
    designNumber: design.designNumber,
    partyName: design.partyName,
    fabricQuality: design.fabricQuality,
    initialTop: round2(design.initialTop),
    initialDupatta: round2(design.initialDupatta),
    receivedDate: design.receivedDate,
    notes: design.notes,
    createdAt: design.createdAt,
    updatedAt: design.updatedAt,
    currentStage,
    isFullyDelivered,
    stages,
    lots,
    colourways,
    stageLogs: design.stageLogs,
  };
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
