import { Router } from 'express';
import { db } from '../db/index.js';
import { profileOf } from '../lib/users.js';
import { cleanText, normaliseSkillName } from '../lib/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const LEVELS = ['beginner', 'comfortable', 'advanced'];
const MAX_SKILLS_PER_LIST = 15;

router.use(requireAuth);

router.get('/', (req, res) => {
  res.json({ user: profileOf(req.userId) });
});

router.patch('/', (req, res) => {
  const changes = {};

  if (req.body.name !== undefined) {
    const name = cleanText(req.body.name, 60);
    if (!name) {
      return res.status(400).json({ error: 'Name cannot be empty' });
    }
    changes.name = name;
  }
  if (req.body.bio !== undefined) {
    changes.bio = cleanText(req.body.bio, 400);
  }
  if (req.body.location !== undefined) {
    changes.location = cleanText(req.body.location, 60);
  }

  const fields = Object.keys(changes);
  if (fields.length === 0) {
    return res.status(400).json({ error: 'Nothing to update' });
  }

  const assignments = fields.map((field) => `${field} = @${field}`).join(', ');
  db.prepare(`UPDATE users SET ${assignments} WHERE id = @id`).run({ ...changes, id: req.userId });

  return res.json({ user: profileOf(req.userId) });
});

// Replaces both lists in one go, which is how the profile form sends them.
router.put('/skills', (req, res) => {
  const teach = Array.isArray(req.body.teach) ? req.body.teach : [];
  const learn = Array.isArray(req.body.learn) ? req.body.learn : [];

  if (teach.length > MAX_SKILLS_PER_LIST || learn.length > MAX_SKILLS_PER_LIST) {
    return res.status(400).json({ error: `Keep each list to ${MAX_SKILLS_PER_LIST} skills or fewer` });
  }

  const save = db.transaction(() => {
    db.prepare('DELETE FROM user_skills WHERE user_id = ?').run(req.userId);

    const addSkill = db.prepare('INSERT OR IGNORE INTO skills (name) VALUES (?)');
    const findSkill = db.prepare('SELECT id FROM skills WHERE name = ?');
    const link = db.prepare(
      'INSERT OR IGNORE INTO user_skills (user_id, skill_id, kind, level) VALUES (?, ?, ?, ?)'
    );

    for (const [kind, list] of [['teach', teach], ['learn', learn]]) {
      for (const entry of list) {
        const name = normaliseSkillName(typeof entry === 'string' ? entry : entry.name);
        if (!name) continue;

        const level = LEVELS.includes(entry.level) ? entry.level : 'comfortable';
        addSkill.run(name);
        link.run(req.userId, findSkill.get(name).id, kind, level);
      }
    }
  });

  save();
  return res.json({ user: profileOf(req.userId) });
});

export default router;
