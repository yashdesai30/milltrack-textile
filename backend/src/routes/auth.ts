import { Router, Request, Response } from 'express';
import {
  isAuthEnabled,
  requireAuth,
  signAuthToken,
  verifyAppPassword,
} from '../lib/auth';

export const authRouter = Router();

authRouter.get('/auth/status', (_req: Request, res: Response) => {
  res.json({ authRequired: isAuthEnabled() });
});

authRouter.post('/auth/login', (req: Request, res: Response) => {
  if (!isAuthEnabled()) {
    res.json({ authRequired: false, token: null });
    return;
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password || !verifyAppPassword(password)) {
    res.status(401).json({ error: 'Invalid password' });
    return;
  }

  const token = signAuthToken();
  res.json({ authRequired: true, token });
});

authRouter.get('/auth/me', requireAuth, (_req: Request, res: Response) => {
  res.json({ authenticated: true, authRequired: isAuthEnabled() });
});
