import { Router } from 'express';
import { db } from '../db/index.js';
import { rateLimit } from '../lib/rateLimit.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { checkEmail, checkPassword, cleanText, requireFields } from '../lib/validate.js';
import { profileOf } from '../lib/users.js';
import { clearSessionCookie, requireAuth, setSessionCookie, signSession } from '../middleware/auth.js';

const router = Router();

const signUpLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'Too many accounts created from this address. Try again later.',
});

const signInLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many sign in attempts. Wait a few minutes and try again.',
});

router.post('/register', signUpLimit, (req, res) => {
  const problem = requireFields(req.body, ['name', 'email', 'password']);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const name = cleanText(req.body.name, 60);
  const email = cleanText(req.body.email, 120).toLowerCase();

  const emailProblem = checkEmail(email);
  if (emailProblem) {
    return res.status(400).json({ error: emailProblem });
  }

  const passwordProblem = checkPassword(req.body.password);
  if (passwordProblem) {
    return res.status(400).json({ error: passwordProblem });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with that email already exists' });
  }

  const result = db
    .prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
    .run(name, email, hashPassword(req.body.password));

  setSessionCookie(res, signSession(result.lastInsertRowid));
  return res.status(201).json({ user: profileOf(result.lastInsertRowid) });
});

router.post('/login', signInLimit, (req, res) => {
  const problem = requireFields(req.body, ['email', 'password']);
  if (problem) {
    return res.status(400).json({ error: problem });
  }

  const email = cleanText(req.body.email, 120).toLowerCase();
  const row = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email);

  if (!row || !verifyPassword(req.body.password, row.password_hash)) {
    return res.status(401).json({ error: 'Email or password is wrong' });
  }

  setSessionCookie(res, signSession(row.id));
  return res.json({ user: profileOf(row.id) });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  const user = profileOf(req.userId);
  if (!user) {
    return res.status(404).json({ error: 'Account not found' });
  }
  return res.json({ user });
});

export default router;
