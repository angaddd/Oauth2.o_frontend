import { useState } from 'react';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('signin');
  const [message, setMessage] = useState('');

  async function submitForm(e) {
    e.preventDefault();
    const endpoint = mode === 'signin' ? 'signin' : 'signup';
    const resp = await fetch(`http://localhost:8000/${endpoint}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ email, password }),
      credentials: 'include',
    });

    if (resp.redirected) {
      window.location.href = resp.url;
      return;
    }

    setMessage('Failed to complete request; check console.');
  }

  return (
    <div style={{ fontFamily: 'Arial', margin: '40px' }}>
      <h1>{mode === 'signin' ? 'Sign in' : 'Sign up'}</h1>
      <form onSubmit={submitForm}>
        <div>
          <label>Email: <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required /></label>
        </div>
        <div style={{ marginTop: '10px' }}>
          <label>Password: <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required /></label>
        </div>
        <button type="submit" style={{ marginTop: '20px' }}>{mode === 'signin' ? 'Sign in' : 'Sign up'}</button>
      </form>
      <p>{mode === 'signin' ? 'New user?' : 'Already have account?'}</p>
      <button onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>{mode === 'signin' ? 'Go to Sign up' : 'Go to Sign in'}</button>
      <div style={{ marginTop: '20px' }}>
        <a href="http://localhost:8000/oauth/login/google-oauth2/?next=/success/">Continue with Google</a>
      </div>
      {message && <div style={{ color: 'red', marginTop: '20px' }}>{message}</div>}
    </div>
  );
}

export default App;
