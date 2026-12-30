import { z } from 'zod';
import { Stage } from '@prisma/client';

export const stageEnum = z.nativeEnum(Stage);

export const lotInputSchema = z
  .object({
    lotNumber: z.string().trim().min(1, 'Lot number is required').max(64),
    initialTop: z.coerce.number().min(0, 'Top meters cannot be negative').default(0),
    initialDupatta: z.coerce.number().min(0, 'Dupatta meters cannot be negative').default(0),
    receivedDate: z.coerce.date().optional(),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine((l) => l.initialTop > 0 || l.initialDupatta > 0, {
    message: 'Each lot needs at least Top or Dupatta meters greater than 0',
    path: ['initialTop'],
  });

export const colourwayInputSchema = z
  .object({
    colNo: z.string().trim().min(1, 'Colour code is required').max(32),
    initialTop: z.coerce.number().min(0, 'Top meters cannot be negative').default(0),
    initialDupatta: z.coerce.number().min(0, 'Dupatta meters cannot be negative').default(0),
  })
  .refine((c) => c.initialTop > 0 || c.initialDupatta > 0, {
    message: 'Each colourway needs at least Top or Dupatta greater than 0',
    path: ['initialTop'],
  });

export const createDesignSchema = z
  .object({
    designNumber: z.string().trim().min(1, 'Design number is required').max(64),
    partyName: z.string().trim().max(120).optional().nullable(),
    fabricQuality: z.string().trim().max(120).optional().nullable(),
    initialTop: z.coerce.number().min(0, 'Top meters cannot be negative').default(0),
    initialDupatta: z.coerce.number().min(0, 'Dupatta meters cannot be negative').default(0),
    receivedDate: z.coerce.date().optional(),
    notes: z.string().trim().max(1000).optional().nullable(),
    lots: z.array(lotInputSchema).max(100).optional(),
    colourways: z.array(colourwayInputSchema).max(100).optional(),
  })
  .refine(
    (data) => {
      if (data.lots && data.lots.length > 0) {
        return data.lots.some((l) => l.initialTop > 0 || l.initialDupatta > 0);
      }
      if (data.colourways && data.colourways.length > 0) {
        return data.colourways.some((c) => c.initialTop > 0 || c.initialDupatta > 0);
      }
      return data.initialTop > 0 || data.initialDupatta > 0;
    },
    {
      message: 'Enter at least Top or Dupatta meters greater than 0',
      path: ['initialTop'],
    }
  );

export const updateDesignSchema = z.object({
  designNumber: z.string().trim().min(1).max(64).optional(),
  partyName: z.string().trim().max(120).optional().nullable(),
  fabricQuality: z.string().trim().max(120).optional().nullable(),
  initialTop: z.coerce.number().min(0).optional(),
  initialDupatta: z.coerce.number().min(0).optional(),
  receivedDate: z.coerce.date().optional(),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const createStageLogSchema = z
  .object({
    stage: stageEnum,
    lotId: z.string().trim().min(1).optional().nullable(),
    colourwayId: z.string().trim().min(1).optional().nullable(),
    topMtr: z.coerce.number().min(0, 'Top meters cannot be negative').default(0),
    dupattaMtr: z.coerce.number().min(0, 'Dupatta meters cannot be negative').default(0),
    note: z.string().trim().max(500).optional().nullable(),
    loggedAt: z.coerce.date().optional(),
  })
  .refine((data) => data.topMtr > 0 || data.dupattaMtr > 0, {
    message: 'Enter at least Top or Dupatta meters greater than 0',
    path: ['topMtr'],
  });

export const updateStageLogSchema = z
  .object({
    stage: stageEnum.optional(),
    topMtr: z.coerce.number().min(0).optional(),
    dupattaMtr: z.coerce.number().min(0).optional(),
    note: z.string().trim().max(500).optional().nullable(),
    loggedAt: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      data.topMtr === undefined ||
      data.dupattaMtr === undefined ||
      data.topMtr > 0 ||
      data.dupattaMtr > 0,
    {
      message: 'Top and Dupatta meters cannot both be 0',
      path: ['topMtr'],
    }
  );
