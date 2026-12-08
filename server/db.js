import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(path.resolve(process.cwd(), 'server', 'data'), 'study.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    avatar_url TEXT DEFAULT '',
    auth_provider TEXT NOT NULL DEFAULT 'google',
    created_at TEXT NOT NULL,
    last_login_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_progress (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    mastered_kana TEXT NOT NULL DEFAULT '[]',
    mastered_vocab TEXT NOT NULL DEFAULT '[]',
    mastered_kanji TEXT NOT NULL DEFAULT '[]',
    xp INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 1,
    last_study_date TEXT NOT NULL,
    show_romaji INTEGER NOT NULL DEFAULT 1,
    quiz_history TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL
  );
`);

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultProgress() {
  return {
    masteredKana: [],
    masteredVocab: [],
    masteredKanji: [],
    xp: 0,
    streak: 1,
    lastStudyDate: getTodayDateString(),
    showRomaji: true,
    quizHistory: [],
  };
}

function safeParseArray(jsonStr) {
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function upsertUser({ id, email, name, avatarUrl = '', authProvider = 'google' }) {
  const now = new Date().toISOString();
  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (existing) {
    db.prepare(
      `UPDATE users SET name = ?, avatar_url = ?, auth_provider = ?, last_login_at = ? WHERE id = ?`
    ).run(name, avatarUrl, authProvider, now, existing.id);
    return getUserById(existing.id);
  }

  db.prepare(
    `INSERT INTO users (id, email, name, avatar_url, auth_provider, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, email, name, avatarUrl, authProvider, now, now);

  ensureProgressRow(id);
  return getUserById(id);
}

export function getUserById(id) {
  const row = db
    .prepare('SELECT id, email, name, avatar_url, auth_provider, created_at, last_login_at FROM users WHERE id = ?')
    .get(id);
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.avatar_url || '',
    authProvider: row.auth_provider,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  };
}

function ensureProgressRow(userId) {
  const existing = db.prepare('SELECT user_id FROM user_progress WHERE user_id = ?').get(userId);
  if (existing) return;

  const def = createDefaultProgress();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO user_progress (
      user_id, mastered_kana, mastered_vocab, mastered_kanji,
      xp, streak, last_study_date, show_romaji, quiz_history, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    JSON.stringify(def.masteredKana),
    JSON.stringify(def.masteredVocab),
    JSON.stringify(def.masteredKanji),
    def.xp,
    def.streak,
    def.lastStudyDate,
    def.showRomaji ? 1 : 0,
    JSON.stringify(def.quizHistory),
    now
  );
}

export function getProgress(userId) {
  ensureProgressRow(userId);
  const row = db.prepare('SELECT * FROM user_progress WHERE user_id = ?').get(userId);
  const today = getTodayDateString();
  let streak = Number(row.streak) || 1;

  if (row.last_study_date && row.last_study_date !== today) {
    const prev = new Date(`${row.last_study_date}T00:00:00`);
    const curr = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays > 1) {
      streak = 1;
    }
  }

  return {
    masteredKana: safeParseArray(row.mastered_kana),
    masteredVocab: safeParseArray(row.mastered_vocab),
    masteredKanji: safeParseArray(row.mastered_kanji),
    xp: Number(row.xp) || 0,
    streak,
    lastStudyDate: row.last_study_date || today,
    showRomaji: Boolean(row.show_romaji),
    quizHistory: safeParseArray(row.quiz_history),
  };
}

export function saveProgress(userId, progress) {
  ensureProgressRow(userId);
  const now = new Date().toISOString();
  const sanitized = {
    masteredKana: Array.isArray(progress.masteredKana) ? progress.masteredKana : [],
    masteredVocab: Array.isArray(progress.masteredVocab) ? progress.masteredVocab : [],
    masteredKanji: Array.isArray(progress.masteredKanji) ? progress.masteredKanji : [],
    xp: Math.max(0, Number(progress.xp) || 0),
    streak: Math.max(1, Number(progress.streak) || 1),
    lastStudyDate: typeof progress.lastStudyDate === 'string' && progress.lastStudyDate
      ? progress.lastStudyDate
      : getTodayDateString(),
    showRomaji: progress.showRomaji !== false,
    quizHistory: Array.isArray(progress.quizHistory) ? progress.quizHistory.slice(0, 30) : [],
  };

  db.prepare(
    `UPDATE user_progress
     SET mastered_kana = ?,
         mastered_vocab = ?,
         mastered_kanji = ?,
         xp = ?,
         streak = ?,
         last_study_date = ?,
         show_romaji = ?,
         quiz_history = ?,
         updated_at = ?
     WHERE user_id = ?`
  ).run(
    JSON.stringify(sanitized.masteredKana),
    JSON.stringify(sanitized.masteredVocab),
    JSON.stringify(sanitized.masteredKanji),
    sanitized.xp,
    sanitized.streak,
    sanitized.lastStudyDate,
    sanitized.showRomaji ? 1 : 0,
    JSON.stringify(sanitized.quizHistory),
    now,
    userId
  );

  return sanitized;
}

export function resetProgress(userId) {
  return saveProgress(userId, createDefaultProgress());
}
