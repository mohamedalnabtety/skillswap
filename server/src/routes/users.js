import { Router } from 'express';
import { profileOf } from '../lib/users.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/:id', requireAuth, (req, res) => {
  const user = profileOf(Number(req.params.id));
  if (!user) {
    return res.status(404).json({ error: 'Member not found' });
  }
  return res.json({ user });
});

export default router;
