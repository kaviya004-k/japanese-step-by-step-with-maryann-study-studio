import { useState, useEffect, useRef } from 'react';
import {
  Compass,
  BookOpen,
  Languages,
  Sparkles,
  Grid3X3,
  Flame,
  Eye,
  EyeOff,
  LogOut,
  Check,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import KanaStudio from './components/KanaStudio';
import VocabDeck from './components/VocabDeck';
import KanjiExplorer from './components/KanjiExplorer';
import QuizArena from './components/QuizArena';
import LoginPage from './components/LoginPage';
import { defaultProgress, touchStudyActivity } from './utils/storage';
import {
  getAuthConfig,
  getStoredToken,
  fetchMe,
  saveUserProgress,
  resetUserProgress,
  logoutSession,
} from './utils/api';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'kana', label: 'Kana', icon: Grid3X3 },
  { id: 'vocab', label: 'Vocabulary', icon: BookOpen },
  { id: 'kanji', label: 'Kanji', icon: Languages },
  { id: 'quiz', label: 'Quiz', icon: Sparkles },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [authConfig, setAuthConfig] = useState(null);
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState(defaultProgress);
  const [booting, setBooting] = useState(true);
  const [syncState, setSyncState] = useState('saved'); // 'saved' | 'saving' | 'error'
  const skipNextSyncRef = useRef(true);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const cfg = await getAuthConfig().catch(() => ({
          googleClientId: '',
          googleConfigured: false,
          devAuthEnabled: false,
        }));
        if (!active) return;
        setAuthConfig(cfg);

        if (getStoredToken()) {
          const data = await fetchMe();
          if (!active) return;
          skipNextSyncRef.current = true;
          setUser(data.user);
          setProgress(data.progress);
        }
      } catch {
        logoutSession();
      } finally {
        if (active) setBooting(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    let cancelled = false;
    setSyncState('saving');
    const timer = setTimeout(async () => {
      try {
        await saveUserProgress(progress);
        if (!cancelled) setSyncState('saved');
      } catch {
        if (!cancelled) setSyncState('error');
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [progress, user]);

  const handleAuthenticated = (session) => {
    skipNextSyncRef.current = true;
    setUser(session.user);
    setProgress(session.progress);
    setActiveTab('overview');
    setSyncState('saved');
  };

  const handleLogout = () => {
    logoutSession();
    setUser(null);
    setProgress(defaultProgress);
    setActiveTab('overview');
  };

  const handleToggleMastered = (type, id) => {
    setProgress((prev) => {
      const key =
        type === 'kana'
          ? 'masteredKana'
          : type === 'vocab'
          ? 'masteredVocab'
          : 'masteredKanji';
      const list = prev[key];
      const exists = list.includes(id);
      const nextList = exists ? list.filter((x) => x !== id) : [...list, id];
      const updated = touchStudyActivity(prev, exists ? 0 : 5);
      return {
        ...updated,
        [key]: nextList,
      };
    });
  };

  const handleRecordQuiz = (entry) => {
    setProgress((prev) => {
      const updated = touchStudyActivity(prev, entry.xpEarned);
      return {
        ...updated,
        quizHistory: [entry, ...prev.quizHistory].slice(0, 20),
      };
    });
  };

  const handleToggleRomaji = () => {
    setProgress((prev) => ({ ...prev, showRomaji: !prev.showRomaji }));
  };

  const handleResetProgress = async () => {
    try {
      setSyncState('saving');
      const data = await resetUserProgress();
      skipNextSyncRef.current = true;
      setProgress(data.progress);
      setSyncState('saved');
    } catch {
      setSyncState('error');
    }
  };

  if (booting) {
    return (
      <div className="login-shell">
        <div className="card" style={{ padding: '2rem 2.5rem', textAlign: 'center' }}>
          <div className="hanko-stamp" style={{ margin: '0 auto 0.85rem' }}>
            一歩
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', fontWeight: 700 }}>
            Japanese Step-by-Step with Maryann Study Studio
          </div>
          <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
            Loading your study space…
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        authConfig={authConfig}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveTab('overview')}
          >
            <div className="hanko-stamp" aria-hidden="true">
              一歩
            </div>
            <div>
              <div className="brand-title">Japanese Step-by-Step</div>
              <div className="brand-sub">with Maryann Study Studio</div>
            </div>
          </button>

          <nav className="nav-tabs" aria-label="Study sections">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="topbar-controls">
            <button
              type="button"
              className={`romaji-toggle ${progress.showRomaji ? 'on' : ''}`}
              onClick={handleToggleRomaji}
              title="Toggle Romaji helper hints"
            >
              {progress.showRomaji ? <Eye size={14} /> : <EyeOff size={14} />}
              <span>Romaji {progress.showRomaji ? 'On' : 'Off'}</span>
            </button>

            <div className="streak-pill" title="Earned XP">
              <Flame size={14} />
              <span>{progress.xp} XP</span>
            </div>

            <div className="user-chip" title={`${user.email} (${syncState})`}>
              <span className="user-avatar">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} />
                ) : (
                  user.name.slice(0, 1).toUpperCase()
                )}
              </span>
              <span>{user.name}</span>
              <Check
                size={13}
                color={
                  syncState === 'error'
                    ? 'var(--vermilion)'
                    : syncState === 'saving'
                    ? 'var(--ochre)'
                    : 'var(--matcha)'
                }
              />
            </div>

            <button
              type="button"
              className="btn-ghost"
              onClick={handleLogout}
              title="Sign out"
              style={{ padding: '0.4rem 0.6rem' }}
            >
              <LogOut size={15} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {activeTab === 'overview' && (
          <Dashboard
            user={user}
            progress={progress}
            onNavigate={setActiveTab}
            onResetProgress={handleResetProgress}
          />
        )}
        {activeTab === 'kana' && (
          <KanaStudio
            progress={progress}
            onToggleMastered={handleToggleMastered}
          />
        )}
        {activeTab === 'vocab' && (
          <VocabDeck
            progress={progress}
            onToggleMastered={handleToggleMastered}
          />
        )}
        {activeTab === 'kanji' && (
          <KanjiExplorer
            progress={progress}
            onToggleMastered={handleToggleMastered}
          />
        )}
        {activeTab === 'quiz' && (
          <QuizArena
            progress={progress}
            onRecordQuiz={handleRecordQuiz}
          />
        )}
      </main>

      <footer className="footer">
        Japanese Step-by-Step with Maryann Study Studio • Signed in as {user.email} •{' '}
        {typeof window !== 'undefined' && window.location.protocol === 'file:'
          ? 'Progress saved locally in browser'
          : 'Progress saved to database'}
      </footer>
    </div>
  );
}
