import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function signSession(userId) {
  return jwt.sign({ sub: String(userId) }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: `${config.sessionDays}d`,
  });
}

export function setSessionCookie(res, token) {
  res.cookie(config.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    maxAge: config.sessionDays * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.cookieName, { httpOnly: true, sameSite: 'lax', secure: config.isProduction });
}

export function requireAuth(req, res, next) {
  const token = req.cookies[config.cookieName];
  if (!token) {
    return res.status(401).json({ error: 'You need to sign in first' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.userId = Number(payload.sub);
    return next();
  } catch {
    return res.status(401).json({ error: 'Your session has expired, please sign in again' });
  }
}
