import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  upsertUser,
  getUserById,
  getProgress,
  saveProgress,
  resetProgress,
} from './db.js';
import {
  createSessionToken,
  verifyGoogleCredential,
  requireAuth,
} from './auth.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'server', 'data');
const TTS_CACHE_DIR = path.join(DATA_DIR, 'tts-cache');
const DIST_DIR = path.resolve(process.cwd(), 'dist');
fs.mkdirSync(TTS_CACHE_DIR, { recursive: true });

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

function isDevAuthAllowed() {
  return process.env.ALLOW_DEV_AUTH !== 'false';
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/auth/config', (_req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || '';
  res.json({
    googleClientId,
    googleConfigured: Boolean(googleClientId),
    devAuthEnabled: isDevAuthAllowed(),
  });
});

app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body || {};
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google credential token.' });
    }

    const googleUser = await verifyGoogleCredential(credential);
    const user = upsertUser(googleUser);
    const progress = getProgress(user.id);
    const token = createSessionToken(user);

    return res.json({ token, user, progress });
  } catch (err) {
    console.error('Google auth error:', err.message);
    return res.status(401).json({
      error: 'Google sign-in verification failed. Check GOOGLE_CLIENT_ID and try again.',
    });
  }
});

app.post('/api/auth/dev', (req, res) => {
  if (!isDevAuthAllowed()) {
    return res.status(403).json({ error: 'Local test login is disabled.' });
  }

  const rawEmail = String(req.body?.email || '').trim().toLowerCase();
  const rawName = String(req.body?.name || '').trim();

  if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const name = rawName || rawEmail.split('@')[0];
  const hashId = crypto.createHash('sha256').update(rawEmail).digest('hex').slice(0, 16);
  const user = upsertUser({
    id: `dev:${hashId}`,
    email: rawEmail,
    name,
    avatarUrl: '',
    authProvider: 'dev',
  });

  const progress = getProgress(user.id);
  const token = createSessionToken(user);

  return res.json({ token, user, progress });
});

app.get('/api/me', requireAuth, (req, res) => {
  const user = getUserById(req.auth.sub);
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }
  const progress = getProgress(user.id);
  return res.json({ user, progress });
});

app.put('/api/progress', requireAuth, (req, res) => {
  const user = getUserById(req.auth.sub);
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const incoming = req.body?.progress;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ error: 'Missing progress payload.' });
  }

  const saved = saveProgress(user.id, incoming);
  return res.json({ progress: saved });
});

app.post('/api/progress/reset', requireAuth, (req, res) => {
  const user = getUserById(req.auth.sub);
  if (!user) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  const reset = resetProgress(user.id);
  return res.json({ progress: reset });
});

app.get('/api/tts', async (req, res) => {
  const text = String(req.query?.text || '').trim();
  if (!text || text.length > 200) {
    return res.status(400).json({ error: 'Invalid text parameter for TTS.' });
  }

  const hash = crypto.createHash('sha256').update(text).digest('hex');
  const cachePath = path.join(TTS_CACHE_DIR, `${hash}.mp3`);

  try {
    if (fs.existsSync(cachePath)) {
      const cached = fs.readFileSync(cachePath);
      res.set('Content-Type', 'audio/mpeg');
      res.set('Cache-Control', 'public, max-age=31536000, immutable');
      return res.send(cached);
    }

    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ja&client=tw-ob&q=${encodeURIComponent(text)}`;
    const upstream = await fetch(ttsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: `TTS upstream returned ${upstream.status}` });
    }

    const audioBuffer = Buffer.from(await upstream.arrayBuffer());
    if (!audioBuffer.length) {
      return res.status(502).json({ error: 'Empty TTS audio received.' });
    }

    fs.writeFileSync(cachePath, audioBuffer);
    res.set('Content-Type', 'audio/mpeg');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(audioBuffer);
  } catch (err) {
    console.error('TTS error:', err.message);
    return res.status(502).json({ error: 'Failed to fetch Japanese TTS audio.' });
  }
});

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
