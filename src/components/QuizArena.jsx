import { useState } from 'react';
import {
  Volume2,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Trophy,
} from 'lucide-react';
import { HIRAGANA_BASIC, KATAKANA_BASIC } from '../data/kanaData';
import { VOCAB_DATA } from '../data/vocabData';
import { KANJI_DATA } from '../data/kanjiData';
import { speakJapanese } from '../utils/speech';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestionPool(topic) {
  const hiraganaPool = HIRAGANA_BASIC.filter(Boolean).map((k) => ({
    id: k.id,
    kind: 'Hiragana',
    prompt: k.char,
    speakText: k.char,
    subPrompt: 'What is the reading (romaji) of this Hiragana?',
    answer: k.romaji.split('/')[0].trim(),
    acceptedAnswers: k.romaji.split('/').map((s) => s.trim().toLowerCase()),
    distractorPool: HIRAGANA_BASIC.filter(Boolean).map((x) => x.romaji.split('/')[0].trim()),
    explanation: `${k.char} is read "${k.romaji}". ${k.mnemonic}`,
  }));

  const katakanaPool = KATAKANA_BASIC.filter(Boolean).map((k) => ({
    id: k.id,
    kind: 'Katakana',
    prompt: k.char,
    speakText: k.char,
    subPrompt: 'What is the reading (romaji) of this Katakana?',
    answer: k.romaji.split('/')[0].trim(),
    acceptedAnswers: k.romaji.split('/').map((s) => s.trim().toLowerCase()),
    distractorPool: KATAKANA_BASIC.filter(Boolean).map((x) => x.romaji.split('/')[0].trim()),
    explanation: `${k.char} is read "${k.romaji}". ${k.mnemonic}`,
  }));

  const vocabPool = VOCAB_DATA.map((v) => ({
    id: v.id,
    kind: 'Vocabulary',
    prompt: v.word,
    speakText: v.word,
    hint: `${v.reading} (${v.romaji})`,
    subPrompt: 'Choose the correct English meaning:',
    answer: v.meaning,
    acceptedAnswers: [
      v.meaning.toLowerCase(),
      ...v.meaning.split('/').map((s) => s.trim().toLowerCase()),
      v.romaji.toLowerCase(),
    ],
    distractorPool: VOCAB_DATA.map((x) => x.meaning),
    explanation: `${v.word} (${v.reading} / ${v.romaji}) means "${v.meaning}".`,
  }));

  const kanjiPool = KANJI_DATA.map((kj) => ({
    id: kj.id,
    kind: 'Kanji',
    prompt: kj.kanji,
    speakText: kj.compounds[0]?.word || '',
    hint: `On: ${kj.onyomi} | Kun: ${kj.kunyomi}`,
    subPrompt: 'What does this Kanji mean?',
    answer: kj.meaning,
    acceptedAnswers: kj.meaning.split(',').map((s) => s.trim().toLowerCase()),
    distractorPool: KANJI_DATA.map((x) => x.meaning),
    explanation: `${kj.kanji} means "${kj.meaning}" (${kj.strokes} strokes). ${kj.mnemonic}`,
  }));

  if (topic === 'hiragana') return hiraganaPool;
  if (topic === 'katakana') return katakanaPool;
  if (topic === 'vocab') return vocabPool;
  if (topic === 'kanji') return kanjiPool;
  return [...hiraganaPool, ...katakanaPool, ...vocabPool, ...kanjiPool];
}

function generateQuiz(topic, count, mode) {
  const pool = shuffle(buildQuestionPool(topic));
  const selected = pool.slice(0, Math.min(count, pool.length));

  return selected.map((item) => {
    const uniqueDistractors = Array.from(
      new Set(item.distractorPool.filter((d) => d !== item.answer))
    );
    const distractors = shuffle(uniqueDistractors).slice(0, 3);
    const options = shuffle([item.answer, ...distractors]);
    return {
      ...item,
      mode,
      options,
    };
  });
}

export default function QuizArena({ progress, onRecordQuiz }) {
  const [topic, setTopic] = useState('mixed');
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState('choice'); // 'choice' | 'type'

  const [questions, setQuestions] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [typedInput, setTypedInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState([]);

  const startQuiz = () => {
    const q = generateQuiz(topic, count, mode);
    setQuestions(q);
    setCurrentIdx(0);
    setSelectedAnswer('');
    setTypedInput('');
    setSubmitted(false);
    setResults([]);
  };

  const currentQ = questions ? questions[currentIdx] : null;
  const isFinished = questions && currentIdx >= questions.length;

  const submitAnswer = (chosen) => {
    if (submitted || !currentQ) return;
    const normalized = chosen.trim().toLowerCase();
    const isCorrect =
      mode === 'choice'
        ? chosen === currentQ.answer
        : currentQ.acceptedAnswers.some(
            (ans) => ans === normalized || (normalized.length >= 2 && ans.includes(normalized) && currentQ.kind !== 'Hiragana' && currentQ.kind !== 'Katakana')
          );

    setSelectedAnswer(chosen);
    setSubmitted(true);
    setResults((prev) => [
      ...prev,
      {
        question: currentQ,
        userAnswer: chosen,
        isCorrect,
      },
    ]);

    if (currentQ.speakText) {
      speakJapanese(currentQ.speakText);
    }
  };

  const handleNext = () => {
    const nextIdx = currentIdx + 1;
    if (nextIdx >= questions.length) {
      const correctCount = results.filter((r) => r.isCorrect).length;
      const xpEarned = correctCount * 10 + (correctCount / questions.length >= 0.8 ? 15 : 0);
      onRecordQuiz({
        topic,
        score: correctCount,
        total: questions.length,
        xpEarned,
        date: new Date().toLocaleDateString(),
      });
    }
    setCurrentIdx(nextIdx);
    setSelectedAnswer('');
    setTypedInput('');
    setSubmitted(false);
  };

  if (!questions) {
    return (
      <div className="quiz-container">
        <div className="section-header">
          <div>
            <h1 className="section-title">
              Quiz Arena <span className="section-jp">実力テスト</span>
            </h1>
            <p className="section-desc">
              Configure a quick active-recall session to test your memory and earn XP.
            </p>
          </div>
        </div>

        <div className="card" style={{ padding: '1.8rem' }}>
          <div style={{ marginBottom: '1.35rem' }}>
            <div style={{ fontWeight: 600, marginBottom: '0.55rem' }}>1. Choose Topic</div>
            <div className="pill-group">
              {[
                { id: 'mixed', label: 'All Mixed' },
                { id: 'hiragana', label: 'Hiragana' },
                { id: 'katakana', label: 'Katakana' },
                { id: 'vocab', label: 'Vocabulary' },
                { id: 'kanji', label: 'Kanji' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`pill-btn ${topic === t.id ? 'active' : ''}`}
                  onClick={() => setTopic(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1.35rem' }}>
            <div style={{ fontWeight: 600, marginBottom: '0.55rem' }}>2. Number of Questions</div>
            <div className="pill-group">
              {[5, 10, 15].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`pill-btn ${count === n ? 'active' : ''}`}
                  onClick={() => setCount(n)}
                >
                  {n} Questions
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1.6rem' }}>
            <div style={{ fontWeight: 600, marginBottom: '0.55rem' }}>3. Answer Format</div>
            <div className="pill-group">
              <button
                type="button"
                className={`pill-btn ${mode === 'choice' ? 'active' : ''}`}
                onClick={() => setMode('choice')}
              >
                Multiple Choice
              </button>
              <button
                type="button"
                className={`pill-btn ${mode === 'type' ? 'active' : ''}`}
                onClick={() => setMode('type')}
              >
                Typed Recall
              </button>
            </div>
          </div>

          <button type="button" className="btn-primary" onClick={startQuiz}>
            <Sparkles size={16} /> Begin Quiz Session
          </button>
        </div>

        {progress.quizHistory.length > 0 && (
          <div className="card" style={{ padding: '1.4rem', marginTop: '1.25rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.08rem' }}>Recent Sessions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {progress.quizHistory.slice(0, 5).map((h, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    background: 'var(--washi-bg)',
                    fontSize: '0.88rem',
                  }}
                >
                  <span style={{ textTransform: 'capitalize', fontWeight: 500 }}>
                    {h.topic} • {h.date}
                  </span>
                  <span className="badge badge-matcha">
                    {h.score} / {h.total} ({Math.round((h.score / h.total) * 100)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (isFinished) {
    const score = results.filter((r) => r.isCorrect).length;
    const pct = Math.round((score / questions.length) * 100);
    const xpEarned = score * 10 + (pct >= 80 ? 15 : 0);
    const missed = results.filter((r) => !r.isCorrect);

    return (
      <div className="quiz-container">
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '999px',
              background: 'var(--vermilion-soft)',
              color: 'var(--vermilion)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 0.9rem',
            }}
          >
            <Trophy size={26} />
          </div>
          <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.9rem' }}>
            {pct >= 80 ? '素晴らしい！ Great work!' : 'お疲れ様でした！ Good effort!'}
          </h1>
          <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
            You answered <strong>{score}</strong> out of <strong>{questions.length}</strong>{' '}
            correctly ({pct}%). Earned <strong>+{xpEarned} XP</strong>.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '0.75rem',
              marginTop: '1.5rem',
              flexWrap: 'wrap',
            }}
          >
            <button type="button" className="btn-primary" onClick={startQuiz}>
              <RotateCcw size={15} /> Retry Same Setup
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setQuestions(null)}
            >
              Change Settings
            </button>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="card" style={{ padding: '1.5rem', marginTop: '1.25rem' }}>
            <h3 style={{ margin: '0 0 0.9rem', fontSize: '1.1rem' }}>
              Review Missed Items ({missed.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {missed.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '0.8rem 1rem',
                    borderRadius: '10px',
                    background: 'var(--washi-bg)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 700 }}>
                        {m.question.prompt}
                      </span>
                      <span className="badge badge-vermilion">
                        Your answer: {m.userAnswer || '—'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: '0.25rem' }}>
                      {m.question.explanation}
                    </div>
                  </div>
                  {m.question.speakText && (
                    <button
                      type="button"
                      className="audio-btn"
                      onClick={() => speakJapanese(m.question.speakText)}
                    >
                      <Volume2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const lastResult = submitted ? results[results.length - 1] : null;
  const pctDone = Math.round(((currentIdx + (submitted ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="quiz-container">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.6rem',
          fontSize: '0.88rem',
          color: 'var(--ink-secondary)',
        }}
      >
        <span>
          Question {currentIdx + 1} of {questions.length}
        </span>
        <button type="button" className="btn-ghost" onClick={() => setQuestions(null)}>
          Exit Quiz
        </button>
      </div>

      <div className="progress-track" style={{ marginBottom: '1.25rem' }}>
        <div
          className="progress-fill"
          style={{ width: `${pctDone}%`, background: 'var(--vermilion)' }}
        />
      </div>

      <div className="card" style={{ padding: '2rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span className="badge badge-neutral">{currentQ.kind}</span>
          {currentQ.speakText && (
            <button
              type="button"
              className="audio-btn"
              title="Listen"
              onClick={() => speakJapanese(currentQ.speakText)}
            >
              <Volume2 size={16} />
            </button>
          )}
        </div>

        <div style={{ textAlign: 'center', padding: '1.35rem 0 0.75rem' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '3.6rem', fontWeight: 700, lineHeight: 1.15 }}>
            {currentQ.prompt}
          </div>
          {currentQ.hint && progress.showRomaji && (
            <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginTop: '0.4rem' }}>
              {currentQ.hint}
            </div>
          )}
          <div style={{ color: 'var(--ink-secondary)', marginTop: '0.75rem', fontSize: '0.95rem' }}>
            {currentQ.subPrompt}
          </div>
        </div>

        {mode === 'choice' ? (
          <div className="quiz-options">
            {currentQ.options.map((opt) => {
              let cls = 'quiz-option';
              if (submitted) {
                if (opt === currentQ.answer) cls += ' correct';
                else if (opt === selectedAnswer) cls += ' wrong';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={submitted}
                  className={cls}
                  onClick={() => submitAnswer(opt)}
                >
                  <span>{opt}</span>
                  {submitted && opt === currentQ.answer && <CheckCircle2 size={18} />}
                  {submitted && opt === selectedAnswer && opt !== currentQ.answer && (
                    <XCircle size={18} />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (typedInput.trim()) submitAnswer(typedInput);
            }}
            style={{
              display: 'flex',
              gap: '0.65rem',
              marginTop: '1.35rem',
              maxWidth: '420px',
              marginInline: 'auto',
            }}
          >
            <input
              type="text"
              className="search-input"
              style={{ paddingLeft: '0.9rem' }}
              placeholder={
                currentQ.kind === 'Kanji'
                  ? 'Type English meaning…'
                  : currentQ.kind === 'Vocabulary'
                  ? 'Type English meaning or romaji…'
                  : 'Type romaji (e.g. ka, shi, tsu)…'
              }
              value={typedInput}
              disabled={submitted}
              autoFocus
              onChange={(e) => setTypedInput(e.target.value)}
            />
            {!submitted && (
              <button type="submit" className="btn-primary">
                Check
              </button>
            )}
          </form>
        )}

        {submitted && lastResult && (
          <div
            style={{
              marginTop: '1.35rem',
              padding: '1rem 1.15rem',
              borderRadius: '12px',
              background: lastResult.isCorrect ? 'var(--matcha-soft)' : 'var(--vermilion-soft)',
              border: `1px solid ${
                lastResult.isCorrect ? 'rgba(63, 110, 82, 0.35)' : 'rgba(200, 62, 43, 0.35)'
              }`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div
                style={{
                  fontWeight: 700,
                  color: lastResult.isCorrect ? 'var(--matcha)' : 'var(--vermilion)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                {lastResult.isCorrect ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                {lastResult.isCorrect
                  ? 'Correct! (+10 XP)'
                  : `Not quite — Answer: ${currentQ.answer}`}
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: '0.25rem' }}>
                {currentQ.explanation}
              </div>
            </div>

            <button type="button" className="btn-primary" onClick={handleNext}>
              {currentIdx + 1 >= questions.length ? 'Finish Quiz' : 'Next'}
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
