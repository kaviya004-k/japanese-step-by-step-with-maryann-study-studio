const STORAGE_KEY = 'kotonoha_japanese_studio_v1';

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const defaultProgress = {
  masteredKana: [],
  masteredVocab: [],
  masteredKanji: [],
  xp: 0,
  streak: 1,
  lastStudyDate: getTodayDateString(),
  showRomaji: true,
  quizHistory: [],
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultProgress };
    const parsed = JSON.parse(raw);
    const today = getTodayDateString();
    let streak = typeof parsed.streak === 'number' ? parsed.streak : 1;

    if (parsed.lastStudyDate && parsed.lastStudyDate !== today) {
      const prev = new Date(`${parsed.lastStudyDate}T00:00:00`);
      const curr = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      if (diffDays > 1) {
        streak = 1;
      }
    }

    return {
      ...defaultProgress,
      ...parsed,
      streak,
      masteredKana: Array.isArray(parsed.masteredKana) ? parsed.masteredKana : [],
      masteredVocab: Array.isArray(parsed.masteredVocab) ? parsed.masteredVocab : [],
      masteredKanji: Array.isArray(parsed.masteredKanji) ? parsed.masteredKanji : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
    };
  } catch {
    return { ...defaultProgress };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function touchStudyActivity(progress, xpGain = 0) {
  const today = getTodayDateString();
  let streak = progress.streak || 1;
  if (progress.lastStudyDate && progress.lastStudyDate !== today) {
    const prev = new Date(`${progress.lastStudyDate}T00:00:00`);
    const curr = new Date(`${today}T00:00:00`);
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays > 1) {
      streak = 1;
    }
  }
  return {
    ...progress,
    xp: (progress.xp || 0) + xpGain,
    streak,
    lastStudyDate: today,
  };
}
