// Simple in-memory fixed-window limiter. Good enough for one server instance;
// for multiple instances swap in a shared store (e.g. Upstash Redis) — that is
// a paid service and needs approval first.
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const h = hits.get(key);
  if (!h || h.reset <= now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (h.count >= limit) return false;
  h.count++;
  return true;
}
