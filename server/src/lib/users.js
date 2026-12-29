import { db } from '../db/index.js';

const PUBLIC_COLUMNS = 'id, name, bio, location, created_at';

export function skillRows(userId) {
  return db
    .prepare(
      `SELECT s.name, us.kind, us.level
         FROM user_skills us
         JOIN skills s ON s.id = us.skill_id
        WHERE us.user_id = ?
        ORDER BY s.name`
    )
    .all(userId);
}

export function profileOf(userId) {
  const user = db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`).get(userId);
  if (!user) return null;

  const rows = skillRows(userId);
  return {
    ...user,
    teach: rows.filter((row) => row.kind === 'teach').map(({ name, level }) => ({ name, level })),
    learn: rows.filter((row) => row.kind === 'learn').map(({ name, level }) => ({ name, level })),
  };
}

export function allProfilesExcept(userId) {
  const ids = db.prepare('SELECT id FROM users WHERE id <> ?').all(userId);
  return ids.map((row) => profileOf(row.id));
}
