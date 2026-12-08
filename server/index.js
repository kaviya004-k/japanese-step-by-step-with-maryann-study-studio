import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import {
  handleHealth,
  handleAuthConfig,
  handleGoogleAuth,
  handleRegister,
  handleLogin,
  handleDevAuth,
  handleGetMe,
  handleSaveProgress,
  handleResetProgress,
  handleTts,
} from './handlers.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()) : []),
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', handleHealth);
app.get('/api/auth/config', handleAuthConfig);
app.post('/api/auth/google', handleGoogleAuth);
app.post('/api/auth/register', handleRegister);
app.post('/api/auth/login', handleLogin);
app.post('/api/auth/dev', handleDevAuth);
app.get('/api/me', handleGetMe);
app.put('/api/progress', handleSaveProgress);
app.post('/api/progress/reset', handleResetProgress);
app.get('/api/tts', handleTts);

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    }
    return next();
  });
}

app.listen(PORT, () => {
  console.log(`Maryann Study Studio API listening on http://localhost:${PORT}`);
});
