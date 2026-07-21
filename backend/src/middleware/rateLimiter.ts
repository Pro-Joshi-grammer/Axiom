/**
 * Simple in‑memory rate limiter middleware.
 *
 * The client must send a session identifier via the `X-Session-Id` header.
 * Each session is allowed a maximum of 10 requests across the protected
 * endpoints. The counter is stored in a `Map` that lives for the lifetime of
 * the server process. When a session exhausts its quota a `429 Too Many
 * Requests` response is returned.
 *
 * This implementation is deliberately lightweight – it does not persist data
 * nor does it implement a reset window. For a production system you would add
 * a reset timestamp (e.g. one hour) and clean‑up old entries.
 */
import { Request, Response, NextFunction } from 'express';

// Maximum number of allowed calls per session.
const MAX_CALLS = 10;

// In‑memory store mapping a session id to remaining calls.
const sessionMap = new Map<string, number>();

export function rateLimiter(req: Request, res: Response, next: NextFunction) {
  const sessionId = (req.header('X-Session-Id') || '').trim();
  if (!sessionId) {
    // If there is no session id we treat it as a fresh anonymous session.
    // This mirrors the behaviour of many public APIs – the client can keep a
    // temporary id in sessionStorage.
    return next();
  }

  const remaining = sessionMap.get(sessionId) ?? MAX_CALLS;
  if (remaining <= 0) {
    res.setHeader('Retry-After', '60'); // suggest retry after a minute
    return res.status(429).json({ error: 'Rate limit exceeded' });
  }

  sessionMap.set(sessionId, remaining - 1);
  // Expose remaining quota for the frontend via a response header.
  res.setHeader('X-RateLimit-Remaining', (remaining - 1).toString());
  return next();
}

