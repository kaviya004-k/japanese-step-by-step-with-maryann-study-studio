import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Volume2,
  Search,
  Layers,
  List,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  RotateCw,
} from 'lucide-react';
import { VOCAB_CATEGORIES, VOCAB_DATA } from '../data/vocabData';
import { speakJapanese } from '../utils/speech';

export default function VocabDeck({ progress, onToggleMastered }) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('flashcard'); // 'flashcard' | 'list'
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VOCAB_DATA.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.reading.toLowerCase().includes(q) ||
        item.romaji.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const safeIndex = filtered.length > 0 ? cardIndex % filtered.length : 0;
  const currentCard = filtered[safeIndex] || null;

  const goPrev = useCallback(() => {
    if (!filtered.length) return;
    setFlipped(false);
    setCardIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
  }, [filtered.length]);

  const goNext = useCallback(() => {
    if (!filtered.length) return;
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % filtered.length);
  }, [filtered.length]);

  useEffect(() => {
    setCardIndex(0);
    setFlipped(false);
  }, [category, search]);

  useEffect(() => {
    if (mode !== 'flashcard') return;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        goNext();
      } else if (e.code === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, goNext, goPrev]);

  const masteredTotal = VOCAB_DATA.filter((v) =>
    progress.masteredVocab.includes(v.id)
  ).length;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            Vocabulary Deck <span className="section-jp">単語カード</span>
          </h1>
          <p className="section-desc">
            Essential JLPT N5 &amp; N4 vocabulary with flashcard recall and spoken examples.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="badge badge-matcha">
            {masteredTotal} / {VOCAB_DATA.length} mastered
          </span>
          <div className="pill-group">
            <button
              type="button"
              className={`pill-btn ${mode === 'flashcard' ? 'active' : ''}`}
              onClick={() => setMode('flashcard')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Layers size={14} /> Flashcards
              </span>
            </button>
            <button
              type="button"
              className={`pill-btn ${mode === 'list' ? 'active' : ''}`}
              onClick={() => setMode('list')}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <List size={14} /> Browse All
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="pill-group">
          {VOCAB_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`pill-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="search-input-wrap">
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search Japanese, romaji, or English…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--ink-secondary)' }}>
          No vocabulary matched “{search}”. Try clearing your filter.
        </div>
      ) : mode === 'flashcard' && currentCard ? (
        <div className="flashcard-stage">
          <div
            className="card flashcard"
            onClick={() => setFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setFlipped((f) => !f);
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span className="badge badge-neutral">{currentCard.category}</span>
                <span className="badge badge-vermilion">{currentCard.level}</span>
                <span className="badge badge-neutral">{currentCard.pos}</span>
              </div>
              <button
                type="button"
                className="audio-btn"
                title="Listen"
                onClick={(e) => {
                  e.stopPropagation();
                  speakJapanese(currentCard.word);
                }}
              >
                <Volume2 size={16} />
              </button>
            </div>

            <div className="flashcard-body">
              <div className="flashcard-jp">{currentCard.word}</div>

              {!flipped ? (
                <div
                  style={{
                    marginTop: '1.25rem',
                    fontSize: '0.88rem',
                    color: 'var(--ink-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <RotateCw size={14} /> Click card or press Space to reveal meaning
                </div>
              ) : (
                <div>
                  <div className="flashcard-reading">
                    {currentCard.reading}
                    {progress.showRomaji ? ` • ${currentCard.romaji}` : ''}
                  </div>
                  <div className="flashcard-meaning">{currentCard.meaning}</div>
                  <div
                    className="flashcard-example"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontWeight: 500,
                        color: 'var(--ink)',
                      }}
                    >
                      <span>{currentCard.example.jp}</span>
                      <button
                        type="button"
                        className="audio-btn"
                        style={{ width: '28px', height: '28px' }}
                        title="Play sentence"
                        onClick={() => speakJapanese(currentCard.example.jp)}
                      >
                        <Volume2 size={13} />
                      </button>
                    </div>
                    {progress.showRomaji && (
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                        {currentCard.example.romaji}
                      </div>
                    )}
                    <div style={{ marginTop: '0.25rem' }}>{currentCard.example.en}</div>
                  </div>
                </div>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderTop: '1px solid var(--border-subtle)',
                paddingTop: '0.9rem',
                fontSize: '0.84rem',
                color: 'var(--ink-muted)',
              }}
            >
              <span>
                Card {safeIndex + 1} of {filtered.length}
              </span>
              <span>
                {progress.masteredVocab.includes(currentCard.id)
                  ? '✓ Mastered'
                  : 'In review'}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginTop: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <button type="button" className="btn-secondary" onClick={goPrev}>
              <ChevronLeft size={16} /> Previous
            </button>

            <button
              type="button"
              className={
                progress.masteredVocab.includes(currentCard.id)
                  ? 'btn-secondary'
                  : 'btn-primary'
              }
              style={
                progress.masteredVocab.includes(currentCard.id)
                  ? {
                      background: 'var(--matcha-soft)',
                      color: 'var(--matcha)',
                      borderColor: 'rgba(63, 110, 82, 0.35)',
                    }
                  : undefined
              }
              onClick={() => onToggleMastered('vocab', currentCard.id)}
            >
              {progress.masteredVocab.includes(currentCard.id) ? (
                <>
                  <CheckCircle2 size={16} /> Mastered
                </>
              ) : (
                <>
                  <Circle size={16} /> Mark as Mastered
                </>
              )}
            </button>

            <button type="button" className="btn-secondary" onClick={goNext}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="vocab-grid">
          {filtered.map((item) => {
            const mastered = progress.masteredVocab.includes(item.id);
            return (
              <div key={item.id} className="card vocab-card">
                <div className="vocab-card-head">
                  <div>
                    <div className="vocab-word">{item.word}</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--vermilion)', fontWeight: 500 }}>
                      {item.reading}
                      {progress.showRomaji ? ` • ${item.romaji}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="audio-btn"
                      title="Listen"
                      onClick={() => speakJapanese(item.word)}
                    >
                      <Volume2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="audio-btn"
                      style={
                        mastered
                          ? {
                              background: 'var(--matcha-soft)',
                              color: 'var(--matcha)',
                              borderColor: 'rgba(63, 110, 82, 0.35)',
                            }
                          : undefined
                      }
                      title={mastered ? 'Mastered' : 'Mark as Mastered'}
                      onClick={() => onToggleMastered('vocab', item.id)}
                    >
                      {mastered ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                    </button>
                  </div>
                </div>

                <div style={{ fontWeight: 600, fontSize: '1.02rem' }}>{item.meaning}</div>

                <div
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--ink-secondary)',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>{item.example.jp}</div>
                  <div style={{ color: 'var(--ink-muted)' }}>{item.example.en}</div>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', marginTop: 'auto' }}>
                  <span className="badge badge-neutral">{item.level}</span>
                  <span className="badge badge-neutral">{item.pos}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
