import { useEffect, useRef, useState } from 'react';
import { LogIn, ShieldCheck, BookOpen, Sparkles, AlertCircle } from 'lucide-react';
import { loginWithGoogle, loginWithDev } from '../utils/api';

export default function LoginPage({ authConfig, onAuthenticated }) {
  const googleBtnRef = useRef(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const clientId =
    authConfig?.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!clientId || !googleBtnRef.current) return undefined;

    let cancelled = false;
    const tryRenderGoogleButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleBtnRef.current) {
        return false;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response?.credential) return;
          setError('');
          setLoading(true);
          try {
            const session = await loginWithGoogle(response.credential);
            onAuthenticated(session);
          } catch (err) {
            setError(err.message || 'Google sign-in failed.');
          } finally {
            setLoading(false);
          }
        },
      });

      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
        shape: 'pill',
      });
      return true;
    };

    if (!tryRenderGoogleButton()) {
      const timer = setInterval(() => {
        if (tryRenderGoogleButton()) {
          clearInterval(timer);
        }
      }, 250);
      return () => {
        cancelled = true;
        clearInterval(timer);
      };
    }

    return () => {
      cancelled = true;
    };
  }, [clientId, onAuthenticated]);

  const handleDevSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session = await loginWithDev({ email, name });
      onAuthenticated(session);
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-grid">
        <section className="card login-hero">
          <div className="hero-watermark" aria-hidden="true">
            一歩一歩
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.25rem' }}>
            <div className="hanko-stamp" aria-hidden="true">
              一歩
            </div>
            <div>
              <div className="brand-title">Japanese Step-by-Step</div>
              <div className="brand-sub">with Maryann Study Studio</div>
            </div>
          </div>

          <h1 className="hero-title" style={{ fontSize: '2.15rem' }}>
            Japanese Step-by-Step with Maryann Study Studio
          </h1>
          <p className="hero-text" style={{ marginBottom: '1.5rem' }}>
            Sign in to save your Kana mastery, Vocabulary flashcards, Kanji notes,
            XP, and quiz results permanently to your account. Pick up right where you
            left off on every visit.
          </p>

          <div className="login-highlights">
            <div className="login-highlight-item">
              <BookOpen size={17} color="var(--vermilion)" />
              <span>208 Kana characters with brush tracing &amp; audio</span>
            </div>
            <div className="login-highlight-item">
              <Sparkles size={17} color="var(--matcha)" />
              <span>JLPT N5 &amp; N4 Vocabulary flashcards &amp; 30 Core Kanji</span>
            </div>
            <div className="login-highlight-item">
              <ShieldCheck size={17} color="var(--indigo)" />
              <span>Progress saved securely per account in the backend database</span>
            </div>
          </div>
        </section>

        <section className="card login-card">
          <div style={{ marginBottom: '1.25rem' }}>
            <span className="badge badge-vermilion">Welcome • ようこそ</span>
            <h2 style={{ margin: '0.6rem 0 0.25rem', fontSize: '1.55rem' }}>
              Sign in to continue
            </h2>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              Use your Google account to sync and keep all study progress.
            </p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {clientId ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.65rem' }}>
              <div ref={googleBtnRef} style={{ minHeight: '44px' }} />
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                Verified by Google Identity Services
              </span>
            </div>
          ) : (
            <div className="google-pending-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontWeight: 600 }}>
                <GoogleMark />
                <span>Google Sign-In Ready for Client ID</span>
              </div>
              <p style={{ margin: '0.45rem 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                Add your <code>GOOGLE_CLIENT_ID</code> to <code>.env</code> (see{' '}
                <code>GOOGLE_OAUTH_SETUP.md</code>) to activate the live Google account
                button here.
              </p>
            </div>
          )}

          {authConfig?.devAuthEnabled === true && (
            <>
              <div className="divider-label">
                <span>{clientId ? 'Or use local test login' : 'Local test login (saves to SQLite)'}</span>
              </div>

              <form onSubmit={handleDevSubmit} className="login-form">
                <label className="field-label">
                  <span>Full Name</span>
                  <input
                    type="text"
                    className="field-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maryann"
                    required
                  />
                </label>

                <label className="field-label">
                  <span>Email Address</span>
                  <input
                    type="email"
                    className="field-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    required
                  />
                </label>

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                  style={{ width: '100%', marginTop: '0.35rem' }}
                >
                  <LogIn size={16} />
                  {loading ? 'Signing in…' : 'Sign in & Save Progress'}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}
