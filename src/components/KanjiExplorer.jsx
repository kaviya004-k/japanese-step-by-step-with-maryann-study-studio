import { useState, useMemo } from 'react';
import { Volume2, Search, CheckCircle2, Circle } from 'lucide-react';
import { KANJI_DATA } from '../data/kanjiData';
import { speakJapanese } from '../utils/speech';

export default function KanjiExplorer({ progress, onToggleMastered }) {
  const [levelFilter, setLevelFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(KANJI_DATA[0]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KANJI_DATA.filter((item) => {
      if (levelFilter === 'Mastered' && !progress.masteredKanji.includes(item.id)) {
        return false;
      }
      if (levelFilter === 'N5' && item.level !== 'N5') return false;
      if (levelFilter === 'N4' && item.level !== 'N4') return false;
      if (!q) return true;
      return (
        item.kanji.includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.onyomi.toLowerCase().includes(q) ||
        item.kunyomi.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, search, progress.masteredKanji]);

  const masteredCount = KANJI_DATA.filter((k) =>
    progress.masteredKanji.includes(k.id)
  ).length;
  const isSelectedMastered =
    selected && progress.masteredKanji.includes(selected.id);

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            Kanji Explorer <span className="section-jp">漢字の森</span>
          </h1>
          <p className="section-desc">
            Inspect readings, stroke counts, visual stories, and compound words for core Kanji.
          </p>
        </div>
        <span className="badge badge-indigo">
          {masteredCount} / {KANJI_DATA.length} mastered
        </span>
      </div>

      <div className="filter-bar">
        <div className="pill-group">
          {['All', 'N5', 'N4', 'Mastered'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`pill-btn ${levelFilter === lvl ? 'active' : ''}`}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="search-input-wrap">
          <Search size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search kanji, meaning, or reading…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="kanji-detail-layout">
        <div>
          {filtered.length === 0 ? (
            <div className="card" style={{ padding: '2.2rem', textAlign: 'center', color: 'var(--ink-secondary)' }}>
              No Kanji match your current filter.
            </div>
          ) : (
            <div className="kanji-grid">
              {filtered.map((item) => {
                const mastered = progress.masteredKanji.includes(item.id);
                const active = selected?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`card kanji-tile ${active ? 'selected' : ''}`}
                    onClick={() => {
                      setSelected(item);
                      if (item.compounds[0]) {
                        speakJapanese(item.compounds[0].word);
                      }
                    }}
                  >
                    <span
                      className="badge badge-neutral"
                      style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '0.68rem' }}
                    >
                      {item.level}
                    </span>
                    {mastered && (
                      <CheckCircle2
                        size={15}
                        color="var(--matcha)"
                        style={{ position: 'absolute', top: '9px', right: '9px' }}
                      />
                    )}
                    <div className="kanji-glyph" style={{ marginTop: '0.5rem' }}>
                      {item.kanji}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {item.meaning.split(',')[0]}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      {item.strokes} strokes
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {selected && (
          <aside className="card kanji-inspector">
            <div className="inspector-char-box">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <span className="badge badge-indigo">{selected.level}</span>
                  <span className="badge badge-neutral">{selected.strokes} strokes</span>
                </div>
                <div className="inspector-char" style={{ fontSize: '4.5rem' }}>
                  {selected.kanji}
                </div>
              </div>

              <button
                type="button"
                className="btn-secondary"
                style={
                  isSelectedMastered
                    ? {
                        background: 'var(--matcha-soft)',
                        color: 'var(--matcha)',
                        borderColor: 'rgba(63, 110, 82, 0.4)',
                      }
                    : undefined
                }
                onClick={() => onToggleMastered('kanji', selected.id)}
              >
                {isSelectedMastered ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                {isSelectedMastered ? 'Mastered' : 'Mark Mastered'}
              </button>
            </div>

            <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.3rem' }}>{selected.meaning}</h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.65rem',
                marginBottom: '1rem',
              }}
            >
              <div
                style={{
                  padding: '0.65rem 0.8rem',
                  borderRadius: '10px',
                  background: 'var(--washi-muted)',
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                  On’yomi (音読み)
                </div>
                <div style={{ fontWeight: 600, marginTop: '0.15rem', fontSize: '0.92rem' }}>
                  {selected.onyomi}
                </div>
              </div>
              <div
                style={{
                  padding: '0.65rem 0.8rem',
                  borderRadius: '10px',
                  background: 'var(--washi-muted)',
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--ink-muted)', textTransform: 'uppercase' }}>
                  Kun’yomi (訓読み)
                </div>
                <div style={{ fontWeight: 600, marginTop: '0.15rem', fontSize: '0.92rem' }}>
                  {selected.kunyomi}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '1.15rem' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--ink-muted)',
                  marginBottom: '0.25rem',
                }}
              >
                Visual Mnemonic
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                {selected.mnemonic}
              </p>
            </div>

            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--ink-muted)',
                  marginBottom: '0.5rem',
                }}
              >
                Compound Words
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {selected.compounds.map((comp) => (
                  <div
                    key={comp.word}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--washi-bg)',
                    }}
                  >
                    <div>
                      <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 700, marginRight: '0.5rem' }}>
                        {comp.word}
                      </span>
                      <span style={{ fontSize: '0.84rem', color: 'var(--vermilion)' }}>
                        {comp.reading}
                      </span>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                        {comp.meaning}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="audio-btn"
                      title={`Listen to ${comp.word}`}
                      onClick={() => speakJapanese(comp.word)}
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
