const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

const POLICY = [
  "default-src 'self'",
  "img-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'self'",
  "font-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export function securityHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': POLICY,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });

  if (req.secure) {
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
}

export function checkOrigin(req, res, next) {
  if (!WRITE_METHODS.has(req.method)) return next();

  const origin = req.get('origin');
  if (!origin) return next();

  let host;
  try {
    host = new URL(origin).host;
  } catch {
    return res.status(403).json({ error: 'That request did not come from this site' });
  }

  if (host !== req.get('host')) {
    return res.status(403).json({ error: 'That request did not come from this site' });
  }

  return next();
}
