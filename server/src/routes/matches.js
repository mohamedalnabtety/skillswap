import { Router } from 'express';
import { rankMatches } from '../lib/matching.js';
import { allProfilesExcept, profileOf } from '../lib/users.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, (req, res) => {
  const me = profileOf(req.userId);
  const ranked = rankMatches(me, allProfilesExcept(req.userId)).slice(0, 20);

  res.json({
    matches: ranked.map((entry) => ({
      id: entry.user.id,
      name: entry.user.name,
      bio: entry.user.bio,
      location: entry.user.location,
      teach: entry.user.teach,
      learn: entry.user.learn,
      score: entry.score,
      mutual: entry.mutual,
      theyWantFromMe: entry.theyWantFromMe,
      iWantFromThem: entry.iWantFromThem,
      sharedGoals: entry.sharedGoals,
    })),
  });
});

export default router;
