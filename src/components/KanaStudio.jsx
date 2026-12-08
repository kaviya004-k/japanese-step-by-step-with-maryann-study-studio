import { useState, useRef, useEffect } from 'react';
import { Volume2, CheckCircle2, Circle, Eraser } from 'lucide-react';
import {
  HIRAGANA_BASIC,
  KATAKANA_BASIC,
  HIRAGANA_DAKUTEN,
  KATAKANA_DAKUTEN,
  HIRAGANA_YOON,
  KATAKANA_YOON,
} from '../data/kanaData';
import { speakJapanese } from '../utils/speech';

function KanaTraceCanvas({ char }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    clearCanvas();
  }, [char]);

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    drawingRef.current = true;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1F1D1A';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const moveDraw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '1.1rem',
        }}
      >
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
          Practice Tracing Grid
        </span>
        <button type="button" className="btn-ghost" onClick={clearCanvas}>
          <Eraser size={14} />
          Clear
        </button>
      </div>
      <div className="canvas-wrap" style={{ height: '200px', marginTop: '0.45rem' }}>
        <div className="canvas-crosshair" />
        <div className="canvas-guide" aria-hidden="true">
          {char}
        </div>
        <canvas
          ref={canvasRef}
          width={290}
          height={200}
          style={{ width: '100%', height: '100%', position: 'relative', zIndex: 2, touchAction: 'none', cursor: 'crosshair' }}
          onMouseDown={startDraw}
          onMouseMove={moveDraw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={moveDraw}
          onTouchEnd={endDraw}
        />
      </div>
    </div>
  );
}

export default function KanaStudio({ progress, onToggleMastered }) {
  const [script, setScript] = useState('hiragana');
  const [group, setGroup] = useState('basic');
  const [selected, setSelected] = useState(HIRAGANA_BASIC[0]);

  const getDataset = () => {
    if (script === 'hiragana') {
      if (group === 'basic') return HIRAGANA_BASIC;
      if (group === 'dakuten') return HIRAGANA_DAKUTEN;
      return HIRAGANA_YOON;
    }
    if (group === 'basic') return KATAKANA_BASIC;
    if (group === 'dakuten') return KATAKANA_DAKUTEN;
    return KATAKANA_YOON;
  };

  const dataset = getDataset();

  const handleScriptChange = (nextScript) => {
    setScript(nextScript);
    const first =
      nextScript === 'hiragana'
        ? group === 'basic'
          ? HIRAGANA_BASIC[0]
          : group === 'dakuten'
          ? HIRAGANA_DAKUTEN[0]
          : HIRAGANA_YOON[0]
        : group === 'basic'
        ? KATAKANA_BASIC[0]
        : group === 'dakuten'
        ? KATAKANA_DAKUTEN[0]
        : KATAKANA_YOON[0];
    setSelected(first);
  };

  const handleGroupChange = (nextGroup) => {
    setGroup(nextGroup);
    const first =
      script === 'hiragana'
        ? nextGroup === 'basic'
          ? HIRAGANA_BASIC[0]
          : nextGroup === 'dakuten'
          ? HIRAGANA_DAKUTEN[0]
          : HIRAGANA_YOON[0]
        : nextGroup === 'basic'
        ? KATAKANA_BASIC[0]
        : nextGroup === 'dakuten'
        ? KATAKANA_DAKUTEN[0]
        : KATAKANA_YOON[0];
    setSelected(first);
  };

  const handleSelectCell = (item) => {
    setSelected(item);
    speakJapanese(item.char);
  };

  const isMastered = selected && progress.masteredKana.includes(selected.id);
  const validItems = dataset.filter(Boolean);
  const masteredCount = validItems.filter((item) =>
    progress.masteredKana.includes(item.id)
  ).length;

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">
            Kana Studio <span className="section-jp">仮名スタジオ</span>
          </h1>
          <p className="section-desc">
            Click any character to hear its sound, view its memory story, and trace it by hand.
          </p>
        </div>
        <span className="badge badge-matcha">
          {masteredCount} / {validItems.length} mastered in view
        </span>
      </div>

      <div className="kana-toolbar">
        <div className="pill-group" role="tablist" aria-label="Script">
          <button
            type="button"
            className={`pill-btn ${script === 'hiragana' ? 'active' : ''}`}
            onClick={() => handleScriptChange('hiragana')}
          >
            あ Hiragana (ひらがな)
          </button>
          <button
            type="button"
            className={`pill-btn ${script === 'katakana' ? 'active' : ''}`}
            onClick={() => handleScriptChange('katakana')}
          >
            ア Katakana (カタカナ)
          </button>
        </div>

        <div className="pill-group" role="tablist" aria-label="Character group">
          <button
            type="button"
            className={`pill-btn ${group === 'basic' ? 'active' : ''}`}
            onClick={() => handleGroupChange('basic')}
          >
            Basic (46)
          </button>
          <button
            type="button"
            className={`pill-btn ${group === 'dakuten' ? 'active' : ''}`}
            onClick={() => handleGroupChange('dakuten')}
          >
            Dakuten (25)
          </button>
          <button
            type="button"
            className={`pill-btn ${group === 'yoon' ? 'active' : ''}`}
            onClick={() => handleGroupChange('yoon')}
          >
            Yōon Combos (33)
          </button>
        </div>
      </div>

      <div className="kana-layout">
        <div className={group === 'yoon' ? 'kana-grid-3' : 'kana-grid-5'}>
          {dataset.map((item, idx) => {
            if (!item) {
              return <div key={`empty-${idx}`} className="kana-empty" aria-hidden="true" />;
            }
            const mastered = progress.masteredKana.includes(item.id);
            const active = selected?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`kana-cell ${active ? 'selected' : ''} ${
                  mastered ? 'mastered' : ''
                }`}
                onClick={() => handleSelectCell(item)}
              >
                <span className="kana-char">{item.char}</span>
                {progress.showRomaji && (
                  <span className="kana-romaji">{item.romaji}</span>
                )}
              </button>
            );
          })}
        </div>

        {selected && (
          <aside className="card kana-inspector">
            <div className="inspector-char-box">
              <div>
                <div className="inspector-char">{selected.char}</div>
                <div
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--vermilion)',
                    marginTop: '0.25rem',
                  }}
                >
                  /{selected.romaji}/
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                <button
                  type="button"
                  className="audio-btn"
                  title="Listen"
                  onClick={() => speakJapanese(selected.char)}
                >
                  <Volume2 size={17} />
                </button>
                <button
                  type="button"
                  className={`btn-secondary`}
                  style={{
                    padding: '0.42rem 0.75rem',
                    fontSize: '0.8rem',
                    borderColor: isMastered ? 'rgba(63, 110, 82, 0.4)' : undefined,
                    background: isMastered ? 'var(--matcha-soft)' : undefined,
                    color: isMastered ? 'var(--matcha)' : undefined,
                  }}
                  onClick={() => onToggleMastered('kana', selected.id)}
                >
                  {isMastered ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                  {isMastered ? 'Mastered' : 'Mark Mastered'}
                </button>
              </div>
            </div>

            {selected.mnemonic && (
              <div style={{ marginBottom: '0.9rem' }}>
                <div
                  style={{
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--ink-muted)',
                    marginBottom: '0.25rem',
                  }}
                >
                  Memory Hint
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                  {selected.mnemonic}
                </p>
              </div>
            )}

            {selected.example && (
              <div
                style={{
                  padding: '0.8rem 0.95rem',
                  borderRadius: '10px',
                  background: 'var(--washi-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                }}
              >
                <div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 700 }}>
                    {selected.example.word}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
                    {progress.showRomaji ? `${selected.example.romaji} — ` : ''}
                    {selected.example.meaning}
                  </div>
                </div>
                <button
                  type="button"
                  className="audio-btn"
                  title="Listen to example word"
                  onClick={() => speakJapanese(selected.example.word)}
                >
                  <Volume2 size={15} />
                </button>
              </div>
            )}

            <KanaTraceCanvas char={selected.char} />
          </aside>
        )}
      </div>
    </div>
  );
}
