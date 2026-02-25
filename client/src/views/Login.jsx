import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/auth';

export default function Login() {
  const { login, loginWithGoogleCredential, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/';

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
        <h2 style={{ marginTop: 0 }}>Login</h2>
        <p className="muted">Use email/password or Google.</p>

        <form onSubmit={onSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Password</label>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" />
          </div>
          {error ? <div className="error" style={{ marginBottom: 12 }}>{error}</div> : null}
          <button className="btn primary" disabled={loading} type="submit">Login</button>
        </form>

        <div style={{ margin: '14px 0' }} className="muted">or</div>

        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              setError('');
              await loginWithGoogleCredential(credentialResponse.credential);
              navigate(from, { replace: true });
            } catch (err) {
              setError(err.message || 'Google login failed');
            }
          }}
          onError={() => setError('Google login failed')}
        />

        <div style={{ marginTop: 14 }} className="muted">
          No account? <Link to="/signup">Create one</Link>
        </div>
      </div>
    </div>
  );
}

