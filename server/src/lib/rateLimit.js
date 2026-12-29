const buckets = new Map();
const MAX_TRACKED = 5000;

function sweep(now) {
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
}

export function rateLimit({ windowMs, max, message }) {
  return function limiter(req, res, next) {
    const now = Date.now();
    if (buckets.size > MAX_TRACKED) sweep(now);

    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const entry = buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;

    if (entry.count > max) {
      const seconds = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(seconds));
      return res.status(429).json({
        error: message || 'Too many attempts. Wait a few minutes and try again.',
      });
    }

    return next();
  };
}
