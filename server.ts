import 'dotenv/config';
import express from 'express';
import path from 'path';
import {
  executeDiscoverMoreCompanies,
  executeGenerateIcp,
  getProviderKeyStatus,
} from './src/server/generateIcp.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/config-status', (_req, res) => {
  res.json(getProviderKeyStatus());
});

app.post('/api/generate-icp', async (req, res) => {
  const outcome = await executeGenerateIcp(req.body);
  res.status(outcome.status).json(outcome.body);
});

app.post('/api/scrape-companies', async (req, res) => {
  const outcome = await executeDiscoverMoreCompanies(req.body);
  res.status(outcome.status).json(outcome.body);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
