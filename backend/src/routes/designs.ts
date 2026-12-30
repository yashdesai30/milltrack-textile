import { Router, Request, Response, NextFunction } from 'express';
import { Stage } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { computeDesignSummary, STAGES } from '../lib/stages';
import {
  createDesignSchema,
  createStageLogSchema,
  lotInputSchema,
  updateDesignSchema,
  updateStageLogSchema,
} from '../validation/designSchemas';

export const designsRouter = Router();

const DESIGN_INCLUDE = {
  lots: {
    orderBy: { sortOrder: 'asc' as const },
  },
  colourways: {
    orderBy: { sortOrder: 'asc' as const },
  },
  stageLogs: {
    include: {
      lot: {
        select: { id: true, lotNumber: true },
      },
      colourway: {
        select: { id: true, colNo: true },
      },
    },
    orderBy: { loggedAt: 'desc' as const },
  },
};

designsRouter.get('/designs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const stageFilter = typeof req.query.stage === 'string' ? req.query.stage.trim().toUpperCase() : '';

    const designs = await prisma.design.findMany({
      where: search
        ? {
            OR: [
              { designNumber: { contains: search, mode: 'insensitive' } },
              { partyName: { contains: search, mode: 'insensitive' } },
              { fabricQuality: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: DESIGN_INCLUDE,
      orderBy: [{ receivedDate: 'desc' }, { createdAt: 'desc' }],
    });

    let summarized = designs.map(computeDesignSummary);

    if (stageFilter && stageFilter !== 'ALL') {
      if (stageFilter === 'RECEIVED') {
        summarized = summarized.filter((d) => d.currentStage === 'RECEIVED');
      } else if (STAGES.includes(stageFilter as Stage)) {
        summarized = summarized.filter((d) => d.currentStage === stageFilter);
      }
    }

    res.json({ designs: summarized });
  } catch (err) {
    next(err);
  }
});

designsRouter.post('/designs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createDesignSchema.parse(req.body);
    const hasLots = Boolean(parsed.lots && parsed.lots.length > 0);
    const hasColourways = Boolean(parsed.colourways && parsed.colourways.length > 0);
    const initialTop = hasLots
      ? parsed.lots!.reduce((sum, l) => sum + l.initialTop, 0)
      : hasColourways
        ? parsed.colourways!.reduce((sum, c) => sum + c.initialTop, 0)
        : parsed.initialTop;
    const initialDupatta = hasLots
      ? parsed.lots!.reduce((sum, l) => sum + l.initialDupatta, 0)
      : hasColourways
        ? parsed.colourways!.reduce((sum, c) => sum + c.initialDupatta, 0)
        : parsed.initialDupatta;

    const created = await prisma.design.create({
      data: {
        designNumber: parsed.designNumber,
        partyName: parsed.partyName || null,
        fabricQuality: parsed.fabricQuality || null,
        initialTop,
        initialDupatta,
        receivedDate: parsed.receivedDate ?? new Date(),
        notes: parsed.notes || null,
        ...(hasLots && {
          lots: {
            create: parsed.lots!.map((l, idx) => ({
              lotNumber: l.lotNumber,
              initialTop: l.initialTop,
              initialDupatta: l.initialDupatta,
              receivedDate: l.receivedDate ?? parsed.receivedDate ?? new Date(),
              notes: l.notes || null,
              sortOrder: idx,
            })),
          },
        }),
        ...(hasColourways && {
          colourways: {
            create: parsed.colourways!.map((c, idx) => ({
              colNo: c.colNo,
              initialTop: c.initialTop,
              initialDupatta: c.initialDupatta,
              sortOrder: idx,
            })),
          },
        }),
      },
      include: DESIGN_INCLUDE,
    });

    res.status(201).json({ design: computeDesignSummary(created) });
  } catch (err) {
    next(err);
  }
});

designsRouter.get('/designs/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const design = await prisma.design.findUnique({
      where: { id },
      include: DESIGN_INCLUDE,
    });

    if (!design) {
      res.status(404).json({ error: 'Design not found' });
      return;
    }

    res.json({ design: computeDesignSummary(design) });
  } catch (err) {
    next(err);
  }
});

designsRouter.patch('/designs/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const parsed = updateDesignSchema.parse(req.body);

    const existing = await prisma.design.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Design not found' });
      return;
    }

    const updated = await prisma.design.update({
      where: { id },
      data: {
        ...(parsed.designNumber !== undefined && { designNumber: parsed.designNumber }),
        ...(parsed.partyName !== undefined && { partyName: parsed.partyName || null }),
        ...(parsed.fabricQuality !== undefined && { fabricQuality: parsed.fabricQuality || null }),
        ...(parsed.initialTop !== undefined && { initialTop: parsed.initialTop }),
        ...(parsed.initialDupatta !== undefined && { initialDupatta: parsed.initialDupatta }),
        ...(parsed.receivedDate !== undefined && { receivedDate: parsed.receivedDate }),
        ...(parsed.notes !== undefined && { notes: parsed.notes || null }),
      },
      include: DESIGN_INCLUDE,
    });

    res.json({ design: computeDesignSummary(updated) });
  } catch (err) {
    next(err);
  }
});

designsRouter.delete('/designs/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.design.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Design not found' });
      return;
    }

    await prisma.design.delete({ where: { id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

designsRouter.post('/designs/:id/lots', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const parsed = lotInputSchema.parse(req.body);

    const design = await prisma.design.findUnique({
      where: { id },
      include: { lots: true },
    });
    if (!design) {
      res.status(404).json({ error: 'Design not found' });
      return;
    }

    const nextSortOrder =
      design.lots.length > 0 ? Math.max(...design.lots.map((l) => l.sortOrder)) + 1 : 0;

    await prisma.$transaction(async (tx) => {
      let sortOrder = nextSortOrder;

      // Backward compatibility: if adding a lot to a legacy design that had no lots yet,
      // preserve its existing meters and stage logs as Lot 1 first.
      if (design.lots.length === 0 && (design.initialTop > 0 || design.initialDupatta > 0)) {
        const legacyLot = await tx.designLot.create({
          data: {
            designId: id,
            lotNumber: 'Lot 1',
            initialTop: design.initialTop,
            initialDupatta: design.initialDupatta,
            receivedDate: design.receivedDate,
            sortOrder: 0,
          },
        });
        await tx.stageLog.updateMany({
          where: { designId: id, lotId: null },
          data: { lotId: legacyLot.id },
        });
        sortOrder = 1;
      }

      await tx.designLot.create({
        data: {
          designId: id,
          lotNumber: parsed.lotNumber,
          initialTop: parsed.initialTop,
          initialDupatta: parsed.initialDupatta,
          receivedDate: parsed.receivedDate ?? new Date(),
          notes: parsed.notes || null,
          sortOrder,
        },
      });

      const allLots = await tx.designLot.findMany({ where: { designId: id } });
      await tx.design.update({
        where: { id },
        data: {
          initialTop: allLots.reduce((sum, l) => sum + l.initialTop, 0),
          initialDupatta: allLots.reduce((sum, l) => sum + l.initialDupatta, 0),
        },
      });
    });

    const refreshed = await prisma.design.findUniqueOrThrow({
      where: { id },
      include: DESIGN_INCLUDE,
    });

    res.status(201).json({ design: computeDesignSummary(refreshed) });
  } catch (err) {
    next(err);
  }
});

designsRouter.delete('/lots/:lotId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lotId = String(req.params.lotId);
    const existing = await prisma.designLot.findUnique({ where: { id: lotId } });
    if (!existing) {
      res.status(404).json({ error: 'Lot not found' });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.designLot.delete({ where: { id: lotId } });
      const remainingLots = await tx.designLot.findMany({
        where: { designId: existing.designId },
      });
      if (remainingLots.length > 0) {
        await tx.design.update({
          where: { id: existing.designId },
          data: {
            initialTop: remainingLots.reduce((sum, l) => sum + l.initialTop, 0),
            initialDupatta: remainingLots.reduce((sum, l) => sum + l.initialDupatta, 0),
          },
        });
      }
    });

    const refreshed = await prisma.design.findUniqueOrThrow({
      where: { id: existing.designId },
      include: DESIGN_INCLUDE,
    });

    res.json({ design: computeDesignSummary(refreshed) });
  } catch (err) {
    next(err);
  }
});

designsRouter.post('/designs/:id/stages', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const parsed = createStageLogSchema.parse(req.body);

    const design = await prisma.design.findUnique({ where: { id } });
    if (!design) {
      res.status(404).json({ error: 'Design not found' });
      return;
    }

    if (parsed.lotId) {
      const lot = await prisma.designLot.findFirst({
        where: { id: parsed.lotId, designId: id },
      });
      if (!lot) {
        res.status(400).json({ error: 'Invalid lot for this design' });
        return;
      }
    }

    if (parsed.colourwayId) {
      const cw = await prisma.designColourway.findFirst({
        where: { id: parsed.colourwayId, designId: id },
      });
      if (!cw) {
        res.status(400).json({ error: 'Invalid colourway for this design' });
        return;
      }
    }

    await prisma.stageLog.create({
      data: {
        designId: id,
        lotId: parsed.lotId || null,
        colourwayId: parsed.colourwayId || null,
        stage: parsed.stage,
        topMtr: parsed.topMtr,
        dupattaMtr: parsed.dupattaMtr,
        note: parsed.note || null,
        loggedAt: parsed.loggedAt ?? new Date(),
      },
    });

    const refreshed = await prisma.design.findUniqueOrThrow({
      where: { id },
      include: DESIGN_INCLUDE,
    });

    res.status(201).json({ design: computeDesignSummary(refreshed) });
  } catch (err) {
    next(err);
  }
});

designsRouter.patch('/stage-logs/:logId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const logId = String(req.params.logId);
    const parsed = updateStageLogSchema.parse(req.body);

    const existing = await prisma.stageLog.findUnique({ where: { id: logId } });
    if (!existing) {
      res.status(404).json({ error: 'Stage log not found' });
      return;
    }

    const nextTop = parsed.topMtr ?? existing.topMtr;
    const nextDupatta = parsed.dupattaMtr ?? existing.dupattaMtr;
    if (nextTop <= 0 && nextDupatta <= 0) {
      res.status(400).json({ error: 'Top and Dupatta meters cannot both be 0' });
      return;
    }

    await prisma.stageLog.update({
      where: { id: logId },
      data: {
        ...(parsed.stage !== undefined && { stage: parsed.stage }),
        ...(parsed.topMtr !== undefined && { topMtr: parsed.topMtr }),
        ...(parsed.dupattaMtr !== undefined && { dupattaMtr: parsed.dupattaMtr }),
        ...(parsed.note !== undefined && { note: parsed.note || null }),
        ...(parsed.loggedAt !== undefined && { loggedAt: parsed.loggedAt }),
      },
    });

    const refreshed = await prisma.design.findUniqueOrThrow({
      where: { id: existing.designId },
      include: DESIGN_INCLUDE,
    });

    res.json({ design: computeDesignSummary(refreshed) });
  } catch (err) {
    next(err);
  }
});

designsRouter.delete('/stage-logs/:logId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const logId = String(req.params.logId);
    const existing = await prisma.stageLog.findUnique({ where: { id: logId } });
    if (!existing) {
      res.status(404).json({ error: 'Stage log not found' });
      return;
    }

    await prisma.stageLog.delete({ where: { id: logId } });

    const refreshed = await prisma.design.findUniqueOrThrow({
      where: { id: existing.designId },
      include: DESIGN_INCLUDE,
    });

    res.json({ design: computeDesignSummary(refreshed) });
  } catch (err) {
    next(err);
  }
});
