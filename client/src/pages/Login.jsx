import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../session.jsx';

export default function Login() {
  const { signIn } = useSession();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update(field) {
    return (event) => setForm({ ...form, [field]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);

    try {
      await signIn(form.email, form.password);
      navigate('/matches');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <h1>Welcome back</h1>
      <p className="muted">Sign in to see who has been looking for your skills.</p>

      <form className="stack" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
        </label>

        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={update('password')}
            required
            autoComplete="current-password"
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="muted small">
        No account yet? <Link to="/register">Make one</Link>. The sample members all use the password{' '}
        <code>password123</code>.
      </p>
    </main>
  );
}
