import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'Requester (Ayesha)', email: 'requester1@fixflow.com', pass: 'Request123' },
  { label: 'Dispatcher (Tariq)', email: 'dispatcher@fixflow.com', pass: 'Dispatch123' },
  { label: 'Tech: Usman (Electrical)', email: 'usman.tariq@fixflow.com', pass: 'Tech123456' },
  { label: 'Tech: Bilal (Plumbing)', email: 'bilal.ahmed@fixflow.com', pass: 'Tech123456' },
  { label: 'Tech: Hamza (IT Support)', email: 'hamza.khalid@fixflow.com', pass: 'Tech123456' },
  { label: 'Tech: Zainab (Furniture)', email: 'zainab.raza@fixflow.com', pass: 'Tech123456' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('dispatcher@fixflow.com');
  const [password, setPassword] = useState('Dispatch123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-brand-banner">
          <span className="brand-mark">FF</span>
          <div>
            <h1>FixFlow</h1>
            <p>Campus Facility & Maintenance Operations</p>
          </div>
        </div>

        <form className="card auth-card" onSubmit={handleSubmit}>
          <div className="card-header-accent">
            <h2>Welcome Back</h2>
            <p className="muted">Choose a demo role or technician below to auto-fill</p>
          </div>

          <div className="demo-box">
            <span className="demo-label">One-Click Demo Accounts:</span>
            <div className="demo-buttons-grid">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  className={`demo-pill ${email === acc.email ? 'active' : ''}`}
                  onClick={() => fillDemo(acc)}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="alert error">{error}</div>}

          <div className="field-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="name@fixflow.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to FixFlow'}
          </button>

          <p className="auth-footer">
            New requester? <Link to="/register">Create a requester account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="auth-brand-banner">
          <span className="brand-mark">FF</span>
          <div>
            <h1>FixFlow</h1>
            <p>Create Your Requester Account</p>
          </div>
        </div>

        <form className="card auth-card" onSubmit={handleSubmit}>
          <div className="card-header-accent">
            <h2>Register Requester</h2>
            <p className="muted">Submit and track maintenance requests</p>
          </div>

          {error && <div className="alert error">{error}</div>}

          <div className="field-group">
            <label>Full Name</label>
            <input
              placeholder="Sanaullah Khan"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              minLength={3}
              required
            />
          </div>

          <div className="field-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="sanaullah@fixflow.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="field-group">
            <label>Password (min 8 characters)</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={8}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <p className="auth-footer">
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
