import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function isAuthEnabled(): boolean {
  return Boolean(process.env.APP_PASSWORD && process.env.APP_PASSWORD.length > 0);
}

function getSigningSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.APP_PASSWORD ||
    'rivaa-dev-fallback-secret'
  );
}

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAppPassword(candidate: string): boolean {
  const expected = process.env.APP_PASSWORD || '';
  if (!expected) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

export function signAuthToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'rivaa-mill',
      exp: Date.now() + TOKEN_TTL_MS,
    }),
    'utf8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyAuthToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  if (!crypto.timingSafeEqual(sha256(sig), sha256(expectedSig))) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      exp?: number;
    };
    return typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!isAuthEnabled()) {
    next();
    return;
  }

  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token || !verifyAuthToken(token)) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  next();
}
