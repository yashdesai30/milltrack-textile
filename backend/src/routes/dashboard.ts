import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { computeDesignSummary, round2, STAGE_LABELS, STAGES } from '../lib/stages';

export const dashboardRouter = Router();

dashboardRouter.get('/dashboard', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const designs = await prisma.design.findMany({
      include: {
        lots: { orderBy: { sortOrder: 'asc' } },
        colourways: { orderBy: { sortOrder: 'asc' } },
        stageLogs: {
          include: {
            lot: { select: { id: true, lotNumber: true } },
            colourway: { select: { id: true, colNo: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const summaries = designs.map(computeDesignSummary);

    let totalInitialTop = 0;
    let totalInitialDupatta = 0;
    let completedDesigns = 0;

    const stageTotals = STAGES.map((stage) => ({
      stage,
      label: STAGE_LABELS[stage],
      topMtr: 0,
      dupattaMtr: 0,
      activeDesignsCount: 0,
    }));

    for (const d of summaries) {
      totalInitialTop += d.initialTop;
      totalInitialDupatta += d.initialDupatta;
      if (d.isFullyDelivered) {
        completedDesigns += 1;
      }

      d.stages.forEach((s, idx) => {
        stageTotals[idx].topMtr += s.topMtr;
        stageTotals[idx].dupattaMtr += s.dupattaMtr;
      });

      if (d.currentStage !== 'RECEIVED') {
        const activeIdx = STAGES.indexOf(d.currentStage);
        if (activeIdx >= 0) {
          stageTotals[activeIdx].activeDesignsCount += 1;
        }
      }
    }

    const deliveryTotals = stageTotals[stageTotals.length - 1];

    res.json({
      kpis: {
        totalDesigns: summaries.length,
        completedDesigns,
        inProgressDesigns: summaries.length - completedDesigns,
        totalInitialTop: round2(totalInitialTop),
        totalInitialDupatta: round2(totalInitialDupatta),
        totalDeliveredTop: round2(deliveryTotals.topMtr),
        totalDeliveredDupatta: round2(deliveryTotals.dupattaMtr),
      },
      stageTotals: stageTotals.map((st) => ({
        ...st,
        topMtr: round2(st.topMtr),
        dupattaMtr: round2(st.dupattaMtr),
      })),
      recentDesigns: summaries.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});
