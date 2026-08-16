import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './db/db.js';
import { PORT } from './config/env.js';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import requestRoutes from './routes/requests.js';
import volunteerRoutes from './routes/volunteers.js';
import adminRoutes from './routes/admin.js';
import resourceRoutes from './routes/resources.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  await initDb();

  const app = express();

  app.use(logger);
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/requests', requestRoutes);
  app.use('/api/volunteers', volunteerRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/resources', resourceRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: `Not found: ${req.method} ${req.path}` });
  });

  const distPath = path.resolve(__dirname, '../../dist');
  app.use(express.static(distPath));
  app.use((req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

main().catch(console.error);
