import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  upsertUser,
  getUserById,
  getUserAuthByEmail,
  createEmailUser,
  touchUserLogin,
  getProgress,
  saveProgress,
  resetProgress,
  getDatabaseDriverName,
} from './db.js';
import {
  createSessionToken,
  verifyGoogleCredential,
  verifySessionToken,
  hashPassword,
  verifyPassword,
} from './auth.js';

function isDevAuthAllowed() {
  return process.env.ALLOW_DEV_AUTH === 'true';
}

function getAuthenticatedPayload(req) {
  const authHeader = req.headers?.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  return verifySessionToken(token);
}

async function getJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function handleHealth(_req, res) {
  return res.status(200).json({
    ok: true,
    database: getDatabaseDriverName(),
  });
}

export function handleAuthConfig(_req, res) {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || '';
  return res.status(200).json({
    googleClientId,
    googleConfigured: Boolean(googleClientId),
    devAuthEnabled: isDevAuthAllowed(),
  });
}

export async function handleGoogleAuth(req, res) {
  if (req.method && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = await getJsonBody(req);
    const { credential } = body;
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google credential token.' });
    }

    const googleUser = await verifyGoogleCredential(credential);
    const user = await upsertUser(googleUser);
    const progress = await getProgress(user.id);
    const token = createSessionToken(user);

    return res.status(200).json({ token, user, progress });
  } catch (err) {
    console.error('Google auth error:', err.message);
    return res.status(401).json({
      error: 'Google sign-in verification failed. Check GOOGLE_CLIENT_ID and try again.',
    });
  }
}

export async function handleRegister(req, res) {
  if (req.method && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = await getJsonBody(req);
    const email = String(body?.email || '').trim().toLowerCase();
    const name = String(body?.name || '').trim();
    const password = String(body?.password || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail or email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing = await getUserAuthByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const user = await createEmailUser({
      id: `email:${crypto.randomUUID()}`,
      email,
      name: name || email.split('@')[0],
      passwordHash: hashPassword(password),
    });
    const progress = await getProgress(user.id);
    const token = createSessionToken(user);

    return res.status(201).json({ token, user, progress });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Server error while creating account.',
    });
  }
}

export async function handleLogin(req, res) {
  if (req.method && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const body = await getJsonBody(req);
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const found = await getUserAuthByEmail(email);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    await touchUserLogin(found.id);
    const user = await getUserById(found.id);
    const progress = await getProgress(user.id);
    const token = createSessionToken(user);

    return res.status(200).json({ token, user, progress });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Server error while signing in.',
    });
  }
}

export async function handleDevAuth(req, res) {
  if (req.method && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  if (!isDevAuthAllowed()) {
    return res.status(403).json({ error: 'Local test login is disabled.' });
  }

  const body = await getJsonBody(req);
  const rawEmail = String(body?.email || '').trim().toLowerCase();
  const rawName = String(body?.name || '').trim();

  if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const name = rawName || rawEmail.split('@')[0];
  const hashId = crypto.createHash('sha256').update(rawEmail).digest('hex').slice(0, 16);
  const user = await upsertUser({
    id: `dev:${hashId}`,
    email: rawEmail,
    name,
    avatarUrl: '',
    authProvider: 'dev',
  });

  const progress = await getProgress(user.id);
  const token = createSessionToken(user);

  return res.status(200).json({ token, user, progress });
}

export async function handleGetMe(req, res) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const auth = getAuthenticatedPayload(req);
  if (!auth) {
    return res.status(401).json({ error: 'Authentication required. Please sign in again.' });
  }

  try {
    const user = await getUserById(auth.sub);
    if (!user) {
      return res.status(404).json({ error: 'Account not found.' });
    }
    const progress = await getProgress(user.id);
    return res.status(200).json({ user, progress });
  } catch (err) {
    console.error('GetMe error:', err);
    return res.status(err.statusCode || 500).json({ error: err.message || 'Server error.' });
  }
}

export async function handleSaveProgress(req, res) {
  if (req.method && req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const auth = getAuthenticatedPayload(req);
  if (!auth) {
    return res.status(401).json({ error: 'Authentication required. Please sign in again.' });
  }

  try {
    const user = await getUserById(auth.sub);
    if (!user) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const body = await getJsonBody(req);
    const incoming = body?.progress;
    if (!incoming || typeof incoming !== 'object') {
      return res.status(400).json({ error: 'Missing progress payload.' });
    }

    const saved = await saveProgress(user.id, incoming);
    return res.status(200).json({ progress: saved });
  } catch (err) {
    console.error('SaveProgress error:', err);
    return res.status(err.statusCode || 500).json({ error: err.message || 'Server error.' });
  }
}

export async function handleResetProgress(req, res) {
  if (req.method && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const auth = getAuthenticatedPayload(req);
  if (!auth) {
    return res.status(401).json({ error: 'Authentication required. Please sign in again.' });
  }

  try {
    const user = await getUserById(auth.sub);
    if (!user) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const reset = await resetProgress(user.id);
    return res.status(200).json({ progress: reset });
  } catch (err) {
    console.error('ResetProgress error:', err);
    return res.status(err.statusCode || 500).json({ error: err.message || 'Server error.' });
  }
}

export async function handleTts(req, res) {
  const text = String(req.query?.text || '').trim();
  if (!text || text.length > 200) {
    return res.status(400).json({ error: 'Invalid text parameter for TTS.' });
  }

  const hash = crypto.createHash('sha256').update(text).digest('hex');
  const cacheDir = process.env.VERCEL
    ? path.join('/tmp', 'tts-cache')
    : path.join(path.resolve(process.cwd(), 'server', 'data'), 'tts-cache');
  const cachePath = path.join(cacheDir, `${hash}.mp3`);

  try {
    fs.mkdirSync(cacheDir, { recursive: true });
    if (fs.existsSync(cachePath)) {
      const cached = fs.readFileSync(cachePath);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
      return res.status(200).send(cached);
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

    try {
      fs.writeFileSync(cachePath, audioBuffer);
    } catch {
      // Ignore read-only disk errors in serverless environments
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
    return res.status(200).send(audioBuffer);
  } catch (err) {
    console.error('TTS error:', err.message);
    return res.status(502).json({ error: 'Failed to fetch Japanese TTS audio.' });
  }
}
