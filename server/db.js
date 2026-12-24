import fs from 'node:fs';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

let sqliteDbPromise = null;
let pgClient = null;
let pgSchemaPromise = null;

function getPostgresUrl() {
  const raw =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DATABASE_URL_UNPOOLED ||
    '';
  return String(raw)
    .trim()
    .replace(/^psql\s+/i, '')
    .replace(/^['"]|['"]$/g, '')
    .trim();
}

function getPgClient() {
  if (!pgClient) {
    pgClient = neon(getPostgresUrl());
  }
  return pgClient;
}

async function ensurePgSchema() {
  if (!pgSchemaPromise) {
    const sql = getPgClient();
    pgSchemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          avatar_url TEXT DEFAULT '',
          auth_provider TEXT NOT NULL DEFAULT 'google',
          password_hash TEXT DEFAULT '',
          created_at TEXT NOT NULL,
          last_login_at TEXT NOT NULL
        )
      `;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT ''`;
      await sql`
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
        )
      `;
    })().catch((err) => {
      pgSchemaPromise = null;
      throw err;
    });
  }
  return pgSchemaPromise;
}

async function getSqliteDb() {
  if (process.env.VERCEL) {
    const err = new Error(
      'Database is not configured on Vercel yet. Add DATABASE_URL (from Neon) in Vercel → Settings → Environment Variables, then click Redeploy.'
    );
    err.statusCode = 503;
    throw err;
  }
  if (!sqliteDbPromise) {
    sqliteDbPromise = (async () => {
      const { DatabaseSync } = await import('node:sqlite');
      const dbPath = process.env.DB_PATH
        ? path.resolve(process.env.DB_PATH)
        : path.join(path.resolve(process.cwd(), 'server', 'data'), 'study.db');
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
      const db = new DatabaseSync(dbPath);
      db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          avatar_url TEXT DEFAULT '',
          auth_provider TEXT NOT NULL DEFAULT 'google',
          password_hash TEXT DEFAULT '',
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
      const cols = db.prepare('PRAGMA table_info(users)').all();
      if (!cols.some((c) => c.name === 'password_hash')) {
        db.exec("ALTER TABLE users ADD COLUMN password_hash TEXT DEFAULT ''");
      }
      return db;
    })();
  }
  return sqliteDbPromise;
}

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
  if (Array.isArray(jsonStr)) return jsonStr;
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatUserRow(row) {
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

function formatProgressRow(row) {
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

function sanitizeProgressInput(progress) {
  return {
    masteredKana: Array.isArray(progress.masteredKana) ? progress.masteredKana : [],
    masteredVocab: Array.isArray(progress.masteredVocab) ? progress.masteredVocab : [],
    masteredKanji: Array.isArray(progress.masteredKanji) ? progress.masteredKanji : [],
    xp: Math.max(0, Number(progress.xp) || 0),
    streak: Math.max(1, Number(progress.streak) || 1),
    lastStudyDate:
      typeof progress.lastStudyDate === 'string' && progress.lastStudyDate
        ? progress.lastStudyDate
        : getTodayDateString(),
    showRomaji: progress.showRomaji !== false,
    quizHistory: Array.isArray(progress.quizHistory) ? progress.quizHistory.slice(0, 30) : [],
  };
}

export async function getUserAuthByEmail(email) {
  if (getPostgresUrl()) {
    await ensurePgSchema();
    const sql = getPgClient();
    const rows = await sql`
      SELECT id, email, name, avatar_url, auth_provider, password_hash, created_at, last_login_at
      FROM users WHERE email = ${email}
    `;
    if (!rows[0]) return null;
    return {
      ...formatUserRow(rows[0]),
      passwordHash: rows[0].password_hash || '',
    };
  }

  const db = await getSqliteDb();
  const row = db
    .prepare(
      'SELECT id, email, name, avatar_url, auth_provider, password_hash, created_at, last_login_at FROM users WHERE email = ?'
    )
    .get(email);
  if (!row) return null;
  return {
    ...formatUserRow(row),
    passwordHash: row.password_hash || '',
  };
}

export async function createEmailUser({ id, email, name, passwordHash }) {
  const now = new Date().toISOString();

  if (getPostgresUrl()) {
    await ensurePgSchema();
    const sql = getPgClient();
    await sql`
      INSERT INTO users (id, email, name, avatar_url, auth_provider, password_hash, created_at, last_login_at)
      VALUES (${id}, ${email}, ${name}, '', 'email', ${passwordHash}, ${now}, ${now})
    `;
    await ensureProgressRow(id);
    return getUserById(id);
  }

  const db = await getSqliteDb();
  db.prepare(
    `INSERT INTO users (id, email, name, avatar_url, auth_provider, password_hash, created_at, last_login_at)
     VALUES (?, ?, ?, '', 'email', ?, ?, ?)`
  ).run(id, email, name, passwordHash, now, now);

  await ensureProgressRow(id);
  return getUserById(id);
}

export async function touchUserLogin(id) {
  const now = new Date().toISOString();
  if (getPostgresUrl()) {
    await ensurePgSchema();
    const sql = getPgClient();
    await sql`UPDATE users SET last_login_at = ${now} WHERE id = ${id}`;
    return;
  }
  const db = await getSqliteDb();
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, id);
}

export async function getUserById(id) {
  if (getPostgresUrl()) {
    await ensurePgSchema();
    const sql = getPgClient();
    const rows = await sql`
      SELECT id, email, name, avatar_url, auth_provider, created_at, last_login_at
      FROM users WHERE id = ${id}
    `;
    return formatUserRow(rows[0]);
  }

  const db = await getSqliteDb();
  const row = db
    .prepare(
      'SELECT id, email, name, avatar_url, auth_provider, created_at, last_login_at FROM users WHERE id = ?'
    )
    .get(id);
  return formatUserRow(row);
}

async function ensureProgressRow(userId) {
  const def = createDefaultProgress();
  const now = new Date().toISOString();

  if (getPostgresUrl()) {
    await ensurePgSchema();
    const sql = getPgClient();
    const rows = await sql`SELECT user_id FROM user_progress WHERE user_id = ${userId}`;
    if (rows.length) return;
    await sql`
      INSERT INTO user_progress (
        user_id, mastered_kana, mastered_vocab, mastered_kanji,
        xp, streak, last_study_date, show_romaji, quiz_history, updated_at
      ) VALUES (
        ${userId},
        ${JSON.stringify(def.masteredKana)},
        ${JSON.stringify(def.masteredVocab)},
        ${JSON.stringify(def.masteredKanji)},
        ${def.xp},
        ${def.streak},
        ${def.lastStudyDate},
        ${def.showRomaji ? 1 : 0},
        ${JSON.stringify(def.quizHistory)},
        ${now}
      )
      ON CONFLICT (user_id) DO NOTHING
    `;
    return;
  }

  const db = await getSqliteDb();
  const existing = db.prepare('SELECT user_id FROM user_progress WHERE user_id = ?').get(userId);
  if (existing) return;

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

export async function upsertUser({ id, email, name, avatarUrl = '', authProvider = 'google' }) {
  const now = new Date().toISOString();

  if (getPostgresUrl()) {
    await ensurePgSchema();
    const sql = getPgClient();
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length) {
      const existingId = existing[0].id;
      await sql`
        UPDATE users
        SET name = ${name}, avatar_url = ${avatarUrl}, auth_provider = ${authProvider}, last_login_at = ${now}
        WHERE id = ${existingId}
      `;
      return getUserById(existingId);
    }

    await sql`
      INSERT INTO users (id, email, name, avatar_url, auth_provider, created_at, last_login_at)
      VALUES (${id}, ${email}, ${name}, ${avatarUrl}, ${authProvider}, ${now}, ${now})
    `;
    await ensureProgressRow(id);
    return getUserById(id);
  }

  const db = await getSqliteDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    db.prepare(
      'UPDATE users SET name = ?, avatar_url = ?, auth_provider = ?, last_login_at = ? WHERE id = ?'
    ).run(name, avatarUrl, authProvider, now, existing.id);
    return getUserById(existing.id);
  }

  db.prepare(
    `INSERT INTO users (id, email, name, avatar_url, auth_provider, created_at, last_login_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, email, name, avatarUrl, authProvider, now, now);

  await ensureProgressRow(id);
  return getUserById(id);
}

export async function getProgress(userId) {
  await ensureProgressRow(userId);

  if (getPostgresUrl()) {
    const sql = getPgClient();
    const rows = await sql`SELECT * FROM user_progress WHERE user_id = ${userId}`;
    return formatProgressRow(rows[0]);
  }

  const db = await getSqliteDb();
  const row = db.prepare('SELECT * FROM user_progress WHERE user_id = ?').get(userId);
  return formatProgressRow(row);
}

export async function saveProgress(userId, progress) {
  await ensureProgressRow(userId);
  const now = new Date().toISOString();
  const sanitized = sanitizeProgressInput(progress);

  if (getPostgresUrl()) {
    const sql = getPgClient();
    await sql`
      UPDATE user_progress
      SET mastered_kana = ${JSON.stringify(sanitized.masteredKana)},
          mastered_vocab = ${JSON.stringify(sanitized.masteredVocab)},
          mastered_kanji = ${JSON.stringify(sanitized.masteredKanji)},
          xp = ${sanitized.xp},
          streak = ${sanitized.streak},
          last_study_date = ${sanitized.lastStudyDate},
          show_romaji = ${sanitized.showRomaji ? 1 : 0},
          quiz_history = ${JSON.stringify(sanitized.quizHistory)},
          updated_at = ${now}
      WHERE user_id = ${userId}
    `;
    return sanitized;
  }

  const db = await getSqliteDb();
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

export async function resetProgress(userId) {
  return saveProgress(userId, createDefaultProgress());
}

export function getDatabaseDriverName() {
  return getPostgresUrl() ? 'neon-postgres' : 'local-sqlite';
}
