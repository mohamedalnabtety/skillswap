import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { db, migrate } from './index.js';

const people = [
  {
    name: 'Nour Hassan',
    email: 'nour@example.com',
    location: 'Cairo',
    bio: 'Frontend developer. I can help with layout problems and I am slowly learning photography.',
    teaches: ['JavaScript', 'React', 'CSS'],
    learns: ['Photography', 'Public speaking'],
  },
  {
    name: 'Omar Khaled',
    email: 'omar@example.com',
    location: 'Giza',
    bio: 'Sound engineer by trade, guitar player by night.',
    teaches: ['Music production', 'Guitar'],
    learns: ['JavaScript', 'Video editing'],
  },
  {
    name: 'Salma Adel',
    email: 'salma@example.com',
    location: 'Alexandria',
    bio: 'Translator and language tutor. English and Spanish.',
    teaches: ['English', 'Spanish', 'Translation'],
    learns: ['Public speaking', 'Guitar'],
  },
  {
    name: 'Youssef Tarek',
    email: 'youssef@example.com',
    location: 'Cairo',
    bio: 'Backend developer. Databases, SQL, and the boring parts that keep things running.',
    teaches: ['Node.js', 'SQL', 'Databases'],
    learns: ['Spanish', 'Photography'],
  },
  {
    name: 'Mariam Fouad',
    email: 'mariam@example.com',
    location: 'Mansoura',
    bio: 'Graphic designer. I like teaching the basics of type and colour.',
    teaches: ['Photoshop', 'Typography', 'CSS'],
    learns: ['JavaScript', 'English'],
  },
];

const seed = db.transaction(() => {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existing.count > 0) {
    return false;
  }

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, bio, location) VALUES (?, ?, ?, ?, ?)'
  );
  const insertSkill = db.prepare('INSERT OR IGNORE INTO skills (name) VALUES (?)');
  const findSkill = db.prepare('SELECT id FROM skills WHERE name = ?');
  const insertUserSkill = db.prepare(
    'INSERT OR IGNORE INTO user_skills (user_id, skill_id, kind) VALUES (?, ?, ?)'
  );

  const passwordHash = bcrypt.hashSync('password123', 10);

  for (const person of people) {
    const { lastInsertRowid: userId } = insertUser.run(
      person.name,
      person.email,
      passwordHash,
      person.bio,
      person.location
    );

    for (const [kind, list] of [['teach', person.teaches], ['learn', person.learns]]) {
      for (const name of list) {
        insertSkill.run(name);
        const skill = findSkill.get(name);
        insertUserSkill.run(userId, skill.id, kind);
      }
    }
  }

  return true;
});

export function seedIfEmpty() {
  migrate();
  return seed();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const seeded = seedIfEmpty();
  console.log(
    seeded
      ? 'Seeded the database with sample members.'
      : 'The database already has members, nothing to do.'
  );
}
