import { Router } from 'express';
import { db } from '../db/index.js';
import { rateLimit } from '../lib/rateLimit.js';
import { cleanText } from '../lib/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const MAX_BODY = 1000;

const sendLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: 'You are sending messages faster than people can read them.',
});

router.use(requireAuth);

router.get('/threads', (req, res) => {
  const threads = db
    .prepare(
      `WITH partners AS (
         SELECT CASE WHEN sender_id = @me THEN receiver_id ELSE sender_id END AS partner_id,
                MAX(id) AS last_id
           FROM messages
          WHERE sender_id = @me OR receiver_id = @me
          GROUP BY partner_id
       )
       SELECT u.id AS user_id,
              u.name,
              m.body,
              m.sender_id,
              m.created_at,
              (SELECT COUNT(*) FROM messages x
                WHERE x.sender_id = u.id AND x.receiver_id = @me AND x.read_at IS NULL) AS unread
         FROM partners p
         JOIN messages m ON m.id = p.last_id
         JOIN users u ON u.id = p.partner_id
        ORDER BY m.created_at DESC`
    )
    .all({ me: req.userId });

  res.json({ threads });
});

router.get('/:userId', (req, res) => {
  const partnerId = Number(req.params.userId);
  const partner = db.prepare('SELECT id, name, bio, location FROM users WHERE id = ?').get(partnerId);

  if (!partner) {
    return res.status(404).json({ error: 'Member not found' });
  }

  db.prepare(
    `UPDATE messages SET read_at = datetime('now')
      WHERE sender_id = ? AND receiver_id = ? AND read_at IS NULL`
  ).run(partnerId, req.userId);

  const messages = db
    .prepare(
      `SELECT id, sender_id, receiver_id, body, created_at
         FROM messages
        WHERE (sender_id = @me AND receiver_id = @them)
           OR (sender_id = @them AND receiver_id = @me)
        ORDER BY id`
    )
    .all({ me: req.userId, them: partnerId });

  res.json({ partner, messages });
});

router.post('/', sendLimit, (req, res) => {
  const to = Number(req.body.to);
  const body = cleanText(req.body.body, MAX_BODY);

  if (!Number.isInteger(to) || to <= 0) {
    return res.status(400).json({ error: 'Pick someone to send the message to' });
  }
  if (!body) {
    return res.status(400).json({ error: 'The message is empty' });
  }
  if (to === req.userId) {
    return res.status(400).json({ error: 'You cannot send a message to yourself' });
  }

  const receiver = db.prepare('SELECT id FROM users WHERE id = ?').get(to);
  if (!receiver) {
    return res.status(404).json({ error: 'Member not found' });
  }

  const result = db
    .prepare('INSERT INTO messages (sender_id, receiver_id, body) VALUES (?, ?, ?)')
    .run(req.userId, to, body);

  const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ message });
});

export default router;
