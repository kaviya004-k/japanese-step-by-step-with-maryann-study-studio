import { useEffect, useRef, useState } from 'react';
import {
  LogIn,
  UserPlus,
  ShieldCheck,
  BookOpen,
  Sparkles,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { loginWithGoogle, loginWithEmail, registerWithEmail } from '../utils/api';

export default function LoginPage({ authConfig, onAuthenticated }) {
  const googleBtnRef = useRef(null);
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const session =
        mode === 'register'
          ? await registerWithEmail({ name, email, password })
          : await loginWithEmail({ email, password });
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
            Sign in with your Gmail or email account to save your Kana mastery,
            Vocabulary flashcards, Kanji notes, XP, and quiz results permanently.
            Pick up right where you left off on every visit.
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
              <span>Real user accounts with saved study progress</span>
            </div>
          </div>
        </section>

        <section className="card login-card">
          <div style={{ marginBottom: '1.1rem' }}>
            <span className="badge badge-vermilion">Welcome • ようこそ</span>
            <h2 style={{ margin: '0.6rem 0 0.25rem', fontSize: '1.55rem' }}>
              {mode === 'login' ? 'Sign in to continue' : 'Create your account'}
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              {mode === 'login'
                ? 'Log in with your Gmail / email and password to load your saved progress.'
                : 'Sign up with your Gmail / email and a password so your study progress is saved.'}
            </p>
          </div>

          <div className="pill-group" style={{ width: '100%', marginBottom: '1rem' }}>
            <button
              type="button"
              className={`pill-btn ${mode === 'login' ? 'active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`pill-btn ${mode === 'register' ? 'active' : ''}`}
              style={{ flex: 1 }}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {clientId && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
                <div ref={googleBtnRef} style={{ minHeight: '44px' }} />
              </div>
              <div className="divider-label">
                <span>or with email &amp; password</span>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {mode === 'register' && (
              <label className="field-label">
                <span>Your Name</span>
                <input
                  type="text"
                  className="field-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maryann"
                  required
                />
              </label>
            )}

            <label className="field-label">
              <span>Gmail / Email Address</span>
              <input
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="field-label">
              <span>Password</span>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="field-input"
                  style={{ paddingRight: '2.5rem' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 6 characters' : 'Enter your password'}
                  minLength={6}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '0.6rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-muted)',
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0.2rem',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', marginTop: '0.4rem' }}
            >
              {mode === 'register' ? <UserPlus size={16} /> : <LogIn size={16} />}
              {loading
                ? 'Please wait…'
                : mode === 'register'
                ? 'Create Account & Start Studying'
                : 'Sign In'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
