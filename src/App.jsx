import { useEffect, useMemo, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getCookie(name) {
  const cookie = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.split('=')[1]) : '';
}

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('signin');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  useEffect(() => {
    const boot = async () => {
      await fetch(`${API_URL}/api/csrf/`, {
        credentials: 'include',
      });

      const csrf = getCookie('csrftoken');
      if (!csrf) {
        console.error('❌ CSRF cookie NOT set');
      } else {
        console.log('✅ CSRF cookie:', csrf);
      }

      const resp = await fetch(`${API_URL}/api/success/`, {
        credentials: 'include',
      });
      if (resp.ok) {
        const data = await resp.json();
        setUser(data.user);
      }
    };

    boot();

    if (params.get('logged_out')) {
      setMessage('You have been signed out.');
    }
    if (params.get('unauthorized')) {
      setError('Please sign in to continue.');
    }
    if (params.get('success')) {
      setMessage('Welcome back! You are signed in.');
    }
  }, [params]);

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/login/google-oauth2/`;
  };

  async function submitForm(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const endpoint = mode === 'signin' ? 'signin' : 'signup';
      const resp = await fetch(`${API_URL}/api/${endpoint}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-CSRFToken': getCookie('csrftoken'),
        },
        body: new URLSearchParams({ email, password }),
        credentials: 'include',
      });

      const data = await resp.json();
      if (!resp.ok) {
        setError(data.message || 'Something went wrong.');
        return;
      }

      setMessage(data.message || 'Signed in.');
      const userResp = await fetch(`${API_URL}/api/success/`, { credentials: 'include' });
      if (userResp.ok) {
        const userData = await userResp.json();
        setUser(userData.user);
      }
    } catch (err) {
      setError('Failed to reach the server. Is Django running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="card">
        <section className="hero">
          <div className="eyebrow">Classic Access</div>
          <h1>Welcome to the OAuth Lounge</h1>
          <p>
            A calm, classic sign-in experience designed for modern auth flows. Use your email
            credentials or continue with Google to finish instantly.
          </p>
          <ul>
            <li><span /> Secure cookie-based sessions</li>
            <li><span /> Google OAuth support ready</li>
            <li><span /> Built with Django + React</li>
          </ul>
        </section>

        <section className="form-panel">
          <h2>{mode === 'signin' ? 'Sign in' : 'Create account'}</h2>
          <p className="subtle">
            {mode === 'signin'
              ? 'Step back into your workspace with confidence.'
              : 'Join the workspace in less than a minute.'}
          </p>

          <form className="form-grid" onSubmit={submitForm}>
            <div>
              <label>
                Email address
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </label>
            </div>
            <div>
              <label>
                Password
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="••••••••"
                  required
                />
              </label>
            </div>
            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <div className="divider">or</div>
          <button className="secondary-btn" type="button" onClick={handleGoogleLogin}>
            Continue with Google
          </button>

          <div className="switch-row">
            {mode === 'signin' ? 'New here?' : 'Already have an account?'}
            <button onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} type="button">
              {mode === 'signin' ? 'Create one' : 'Sign in'}
            </button>
          </div>

          {message && <div className="notice">{message}</div>}
          {error && <div className="error">{error}</div>}

          {user && (
            <div className="user-card">
              <strong>Signed in as {user.username || 'User'}</strong>
              <span>{user.email}</span>
              <button className="secondary-btn" type="button" onClick={() => { window.location.href = `${API_URL}/api/logout/`; }}>
                Sign out
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
