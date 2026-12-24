import { useState } from 'react';

export default function AuthScreen({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('admin@verdant.co');
  const [password, setPassword] = useState('admin123');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const authenticateWithBackend = async (endpoint, body) => {
    setError('');
    setLoading(true);

    try {
      const backendUrl =
        import.meta.env.VITE_API_URL ||
        'https://verdant-backend-fd2a9.containers.snapdeploy.app';

      const res = await fetch(backendUrl + '/auth/' + endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const payload = await res.json();

      if (!res.ok) {
        setError(
          Array.isArray(payload.message)
            ? payload.message.join(', ')
            : payload.message || 'Authentication failed'
        );
        setLoading(false);
        return;
      }

      const authData = payload.data || payload;

      setLoading(false);

      onLoginSuccess({
        ...authData.user,
        token: authData.accessToken,
      });
    } catch (err) {
      setError('Cannot connect to NestJS /auth server.');
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === 'login') {
      authenticateWithBackend('login', {
        email,
        password,
      });
    } else {
      authenticateWithBackend('register', {
        name,
        email,
        password,
        role,
      });
    }
  };

  const handleDemoAccount = (demoEmail, demoPassword) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);

    authenticateWithBackend('login', {
      email: demoEmail,
      password: demoPassword,
    });
  };

  return (
    <div className="container py-5" style={{ maxWidth: '520px' }}>
      <div className="portal-card p-4 p-md-5">
        <div className="text-center mb-4">
          <span className="badge badge-gold px-3 py-2 rounded-pill mb-2">
            <i className="fa-solid fa-shield-halved me-1"></i> REAL NESTJS AUTH
          </span>

          <h2 className="fw-bold" style={{ color: 'var(--emerald-dark)' }}>
            {mode === 'login'
              ? 'Sign In to Storefront'
              : 'Create Verdant Account'}
          </h2>

          <p className="text-muted small">
            Authenticates against <code>POST /auth/{mode}</code> and issues a signed token.
          </p>
        </div>

        <div
          className="p-3 mb-4 rounded-3 border"
          style={{ backgroundColor: 'var(--bg-warm)' }}
        >
          <div className="small fw-bold text-uppercase text-muted mb-2 text-center">
            <i className="fa-solid fa-bolt text-warning me-1"></i>
            One-Click Demo Accounts (Backend Verified)
          </div>

          <div className="d-grid gap-2 d-sm-flex">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                handleDemoAccount('admin@verdant.co', 'admin123')
              }
              className="btn-gold flex-fill py-2"
            >
              <i className="fa-solid fa-user-shield me-2"></i>
              Demo Admin
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                handleDemoAccount('customer@verdant.co', 'customer123')
              }
              className="btn-sage flex-fill py-2"
            >
              <i className="fa-solid fa-user me-2"></i>
              Demo Customer
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            <i className="fa-solid fa-circle-exclamation me-1"></i>
            {error}
          </div>
        )}

        <div className="btn-group w-100 mb-3">
          <button
            type="button"
            className={`btn ${
              mode === 'login' ? 'btn-dark' : 'btn-outline-secondary'
            }`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={`btn ${
              mode === 'register' ? 'btn-dark' : 'btn-outline-secondary'
            }`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="mb-3">
              <label className="form-label fw-semibold small">
                Full Name *
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="Talha Ahmed"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label fw-semibold small">
              Email Address *
            </label>

            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold small">
              Password *
            </label>

            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={4}
            />
          </div>

          {mode === 'register' && (
            <div className="mb-4">
              <label className="form-label fw-semibold small">
                Account Role
              </label>

              <select
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="customer">
                  Customer (Browse &amp; Order)
                </option>
                <option value="admin">
                  Admin (Full Store + Inventory Control)
                </option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-outline-sage w-100 py-2"
          >
            {loading
              ? 'Verifying with Server...'
              : mode === 'login'
                ? 'Sign In'
                : 'Register & Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
