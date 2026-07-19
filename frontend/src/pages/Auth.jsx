import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Icon } from '../components/icons';

export default function Auth() {
  const [tab, setTab] = useState('login');
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  async function handleLogin(email, password) {
    setBusy(true);
    try {
      const user = await login(email, password);
      toast(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate('/dashboard');
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) {
      toast('Fill in all fields.');
      return;
    }
    setBusy(true);
    try {
      const user = await register(regName, regEmail, regPassword);
      toast(`Account created. Welcome, ${user.name.split(' ')[0]}.`);
      navigate('/dashboard');
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page" style={{ maxWidth: 420, paddingTop: 60 }}>
      <div style={{ textAlign: 'center', marginBottom: 26 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            border: '1.5px solid var(--brass)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
            position: 'relative',
            color: 'var(--brass-light)',
          }}
        >
          <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', border: '1px solid rgba(215,189,135,0.35)' }} />
          <span style={{ width: 22, height: 22 }}>
            <Icon.Lens />
          </span>
        </div>
        <h1 style={{ fontSize: 26, color: 'var(--glass)', margin: '0 0 6px' }}>RiskGlass</h1>
        <p style={{ color: 'var(--muted-light)', fontSize: 13.5, lineHeight: 1.5 }}>
          Weather, health, political and hazard risk, brought into one clear view before you travel.
        </p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: 6, marginBottom: 18, background: 'var(--glass-dim)', padding: 4, borderRadius: 5 }}>
          <button
            className="btn-sm"
            style={{
              flex: 1,
              borderRadius: 6,
              border: 'none',
              fontWeight: 600,
              background: tab === 'login' ? '#FBFAF6' : 'transparent',
              color: tab === 'login' ? 'var(--text)' : 'var(--muted)',
              cursor: 'pointer',
              padding: 8,
            }}
            onClick={() => setTab('login')}
          >
            Sign in
          </button>
          <button
            className="btn-sm"
            style={{
              flex: 1,
              borderRadius: 6,
              border: 'none',
              fontWeight: 600,
              background: tab === 'register' ? '#FBFAF6' : 'transparent',
              color: tab === 'register' ? 'var(--text)' : 'var(--muted)',
              cursor: 'pointer',
              padding: 8,
            }}
            onClick={() => setTab('register')}
          >
            Register
          </button>
        </div>

        {tab === 'login' ? (
          <>
            <div className="field">
              <label>Email</label>
              <input type="email" placeholder="you@example.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={busy}
              onClick={() => handleLogin(loginEmail, loginPassword)}
            >
              Sign in
            </button>
            <div className="divider-light" />
            <p style={{ fontSize: 11.5, color: 'var(--muted)', textAlign: 'center', marginBottom: 8 }}>
              Quick demo access — no signup needed
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled={busy} onClick={() => handleLogin('demo@riskglass.app', 'demo123')}>
                Traveler demo
              </button>
              <button className="btn btn-outline btn-sm" style={{ flex: 1 }} disabled={busy} onClick={() => handleLogin('admin@riskglass.app', 'admin123')}>
                Admin demo
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleRegister}>
            <div className="field">
              <label>Full name</label>
              <input placeholder="Jordan Reyes" value={regName} onChange={(e) => setRegName(e.target.value)} />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" placeholder="you@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
            </div>
            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} type="submit" disabled={busy}>
              Create account
            </button>
          </form>
        )}
      </div>
      <p style={{ fontSize: 11, color: 'var(--muted-light)', textAlign: 'center', marginTop: 16, lineHeight: 1.6 }}>
        Demo credentials seed automatically via the backend seed script. Passwords are hashed server-side with bcrypt.
      </p>
    </div>
  );
}
