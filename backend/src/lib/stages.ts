import { Design, Stage, StageLog } from '@prisma/client';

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

export type DesignWithLogs = Design & { stageLogs: StageLog[] };

export function computeDesignSummary(design: DesignWithLogs) {
  const totals: Record<Stage, { topMtr: number; dupattaMtr: number; logCount: number }> = {
    GRAY: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    WHITE: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    COATING: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    PRINTING: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    FOLDING: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
    DELIVERY: { topMtr: 0, dupattaMtr: 0, logCount: 0 },
  };

  for (const log of design.stageLogs) {
    totals[log.stage].topMtr += log.topMtr;
    totals[log.stage].dupattaMtr += log.dupattaMtr;
    totals[log.stage].logCount += 1;
  }

  let currentStage: Stage | 'RECEIVED' = 'RECEIVED';

  const stages: StageSummary[] = STAGES.map((stage, idx) => {
    const prevTop = idx === 0 ? design.initialTop : totals[STAGES[idx - 1]].topMtr;
    const prevDupatta = idx === 0 ? design.initialDupatta : totals[STAGES[idx - 1]].dupattaMtr;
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
    (design.initialTop === 0 || delivery.topMtr >= design.initialTop) &&
    (design.initialDupatta === 0 || delivery.dupattaMtr >= design.initialDupatta) &&
    (design.initialTop > 0 || design.initialDupatta > 0);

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
    stageLogs: design.stageLogs,
  };
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
