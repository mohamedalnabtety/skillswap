import { Router } from 'express';
import { db } from '../db/index.js';

const router = Router();

function topSkills(kind, limit = 10) {
  return db
    .prepare(
      `SELECT s.name, COUNT(*) AS members
         FROM user_skills us
         JOIN skills s ON s.id = us.skill_id
        WHERE us.kind = ?
        GROUP BY s.id
        ORDER BY members DESC, s.name
        LIMIT ?`
    )
    .all(kind, limit);
}

router.get('/', (req, res) => {
  const totals = db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM users) AS members,
              (SELECT COUNT(*) FROM skills) AS skills,
              (SELECT COUNT(*) FROM user_skills) AS listings,
              (SELECT COUNT(*) FROM messages) AS messages`
    )
    .get();

  res.json({
    totals,
    mostWanted: topSkills('learn'),
    mostOffered: topSkills('teach'),
  });
});

export default router;
