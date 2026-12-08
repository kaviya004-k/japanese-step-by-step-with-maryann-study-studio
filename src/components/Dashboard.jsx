import { Volume2, Sparkles, ArrowRight, Flame, Award, RotateCcw } from 'lucide-react';
import { speakJapanese } from '../utils/speech';
import { ALL_KANA_LIST } from '../data/kanaData';
import { VOCAB_DATA } from '../data/vocabData';
import { KANJI_DATA } from '../data/kanjiData';

export default function Dashboard({ user, progress, onNavigate, onResetProgress }) {
  // Deterministic Word of the Day based on day of year
  const now = new Date();
  const dayIndex = Math.floor(
    (now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  const wotd = VOCAB_DATA[dayIndex % VOCAB_DATA.length];

  const kanaMastered = progress.masteredKana.length;
  const kanaTotal = ALL_KANA_LIST.length;

  const vocabMastered = progress.masteredVocab.length;
  const vocabTotal = VOCAB_DATA.length;

  const kanjiMastered = progress.masteredKanji.length;
  const kanjiTotal = KANJI_DATA.length;

  const recentQuizzes = progress.quizHistory;
  const avgQuizScore = recentQuizzes.length
    ? Math.round(
        recentQuizzes.reduce((acc, q) => acc + (q.score / q.total) * 100, 0) /
          recentQuizzes.length
      )
    : null;

  const stats = [
    {
      label: 'Kana Mastery',
      value: `${kanaMastered} / ${kanaTotal}`,
      pct: Math.round((kanaMastered / kanaTotal) * 100),
      color: 'var(--vermilion)',
      tab: 'kana',
    },
    {
      label: 'Vocabulary Deck',
      value: `${vocabMastered} / ${vocabTotal}`,
      pct: Math.round((vocabMastered / vocabTotal) * 100),
      color: 'var(--matcha)',
      tab: 'vocab',
    },
    {
      label: 'Core Kanji',
      value: `${kanjiMastered} / ${kanjiTotal}`,
      pct: Math.round((kanjiMastered / kanjiTotal) * 100),
      color: 'var(--indigo)',
      tab: 'kanji',
    },
    {
      label: 'Quiz Accuracy',
      value: avgQuizScore !== null ? `${avgQuizScore}%` : '—',
      pct: avgQuizScore ?? 0,
      color: 'var(--ochre)',
      tab: 'quiz',
    },
  ];

  const modules = [
    {
      tab: 'kana',
      glyph: 'あ',
      glyphBg: 'var(--vermilion-soft)',
      glyphColor: 'var(--vermilion)',
      title: 'Kana Studio',
      jp: 'ひらがな・カタカナ',
      desc: 'Master all 46 Gojūon, Dakuten, and Yōon characters with audio, mnemonics, and brush tracing.',
    },
    {
      tab: 'vocab',
      glyph: '語',
      glyphBg: 'var(--matcha-soft)',
      glyphColor: 'var(--matcha)',
      title: 'Vocabulary Flashcards',
      jp: '単語カード',
      desc: 'Practice essential JLPT N5 & N4 words with active-recall flashcards and natural example sentences.',
    },
    {
      tab: 'kanji',
      glyph: '漢',
      glyphBg: 'var(--indigo-soft)',
      glyphColor: 'var(--indigo)',
      title: 'Kanji Explorer',
      jp: '漢字の学習',
      desc: 'Learn On’yomi, Kun’yomi, stroke counts, visual stories, and compound words for core Kanji.',
    },
    {
      tab: 'quiz',
      glyph: '試',
      glyphBg: 'var(--ochre-soft)',
      glyphColor: 'var(--ochre)',
      title: 'Quiz Arena',
      jp: '実力テスト',
      desc: 'Test your recall across scripts, vocabulary, and kanji with multiple-choice or typed drills.',
    },
  ];

  return (
    <div>
      <section className="hero-grid">
        <div className="card hero-card">
          <div className="hero-watermark" aria-hidden="true">
            一歩一歩
          </div>
          <div className="hero-eyebrow">一歩一歩 • Japanese Step-by-Step with Maryann Study Studio</div>
          <h1 className="hero-title">
            Welcome back{user?.name ? `, ${user.name}` : ''} — learn Japanese step by step.
          </h1>
          <p className="hero-text">
            Build lasting fluency from Hiragana and Katakana to core Kanji and everyday
            vocabulary. Listen to native pronunciation, trace characters on paper-style
            grids, and reinforce memory with spaced quizzes.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate('quiz')}
            >
              <Sparkles size={16} />
              Start a Quick Quiz
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate('kana')}
            >
              Open Kana Studio
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        <aside className="card wotd-card">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <span className="badge badge-vermilion">Word of the Day • {wotd.level}</span>
              <button
                type="button"
                className="audio-btn"
                title="Listen to pronunciation"
                onClick={() => speakJapanese(wotd.word)}
              >
                <Volume2 size={16} />
              </button>
            </div>
            <div className="wotd-jp">{wotd.word}</div>
            <div className="wotd-reading">
              {wotd.reading}
              {progress.showRomaji ? ` • ${wotd.romaji}` : ''}
            </div>
            <div className="wotd-meaning">{wotd.meaning}</div>
            <p className="wotd-note">
              “{wotd.example.jp}”
              <br />
              <span style={{ color: 'var(--ink-muted)' }}>{wotd.example.en}</span>
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '0.9rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.84rem',
              color: 'var(--ink-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Flame size={15} color="var(--ochre)" />
              {progress.streak} day streak
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Award size={15} color="var(--vermilion)" />
              {progress.xp} XP earned
            </span>
          </div>
        </aside>
      </section>

      <section className="stats-grid" aria-label="Study progress">
        {stats.map((st) => (
          <button
            key={st.label}
            type="button"
            className="card stat-card"
            onClick={() => onNavigate(st.tab)}
            style={{ textAlign: 'left' }}
          >
            <div className="stat-top">
              <span>{st.label}</span>
              <span>{st.pct}%</span>
            </div>
            <div className="stat-value">{st.value}</div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${st.pct}%`, background: st.color }}
              />
            </div>
          </button>
        ))}
      </section>

      <section>
        <div className="section-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
              Study Modules <span className="section-jp">学習メニュー</span>
            </h2>
          </div>
          {progress.xp > 0 && (
            <button
              type="button"
              className="btn-ghost"
              onClick={onResetProgress}
              title="Reset saved local progress"
            >
              <RotateCcw size={14} />
              Reset Progress
            </button>
          )}
        </div>

        <div className="modules-grid">
          {modules.map((mod) => (
            <button
              key={mod.tab}
              type="button"
              className="card module-card"
              onClick={() => onNavigate(mod.tab)}
            >
              <div
                className="module-glyph"
                style={{ background: mod.glyphBg, color: mod.glyphColor }}
              >
                {mod.glyph}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.12rem' }}>{mod.title}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {mod.jp}
                  </span>
                </div>
                <p
                  style={{
                    margin: '0.35rem 0 0',
                    fontSize: '0.88rem',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {mod.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
