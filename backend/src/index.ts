import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { ZodError } from 'zod';
import { designsRouter } from './routes/designs';
import { dashboardRouter } from './routes/dashboard';
import { authRouter } from './routes/auth';
import { requireAuth } from './lib/auth';
import { prisma } from './lib/prisma';

const app = express();
const port = Number(process.env.PORT) || 4000;

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes('*') ||
        allowedOrigins.includes(origin) ||
        origin === 'https://milltrack-textile.vercel.app' ||
        (origin.startsWith('https://milltrack-textile-') && origin.endsWith('.vercel.app')) ||
        origin.startsWith('http://localhost:') ||
        origin.startsWith('http://127.0.0.1:')
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json());

const healthHandler = async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
};

app.get('/health', healthHandler);
app.get('/healthz', healthHandler);
app.get('/api/health', healthHandler);

app.use('/api', authRouter);
app.use('/api', requireAuth, dashboardRouter);
app.use('/api', requireAuth, designsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: err.errors[0]?.message || 'Validation failed',
      details: err.errors,
    });
    return;
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  console.error(err);
  res.status(500).json({ error: message });
});

app.listen(port, () => {
  console.log(`Textile Mill API listening on port ${port}`);
});
