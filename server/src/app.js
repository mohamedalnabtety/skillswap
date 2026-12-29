import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import { config } from './config.js';
import { checkOrigin, securityHeaders } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import matchRoutes from './routes/matches.js';
import meRoutes from './routes/me.js';
import messageRoutes from './routes/messages.js';
import statsRoutes from './routes/stats.js';
import userRoutes from './routes/users.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(here, '..', '..', 'client', 'dist');

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  if (config.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(securityHeaders);
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(checkOrigin);

  app.use('/api/auth', authRoutes);
  app.use('/api/me', meRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/matches', matchRoutes);
  app.use('/api/messages', messageRoutes);
  app.use('/api/stats', statsRoutes);

  app.use('/api', (req, res) => res.status(404).json({ error: 'No such endpoint' }));

  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'The request body is not valid JSON' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong on the server' });
  });

  return app;
}
