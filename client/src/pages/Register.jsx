import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSession } from '../session.jsx';

export default function Register() {
  const { signUp } = useSession();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      await signUp(form.name, form.email, form.password);
      navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="narrow">
      <h1>Join SkillSwap</h1>
      <p className="muted">Two minutes now, then fill in your skills and see who fits.</p>

      <form className="stack" onSubmit={handleSubmit}>
        <label>
          Your name
          <input type="text" value={form.name} onChange={update('name')} required maxLength={60} />
        </label>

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
            minLength={8}
            autoComplete="new-password"
          />
          <span className="hint">At least eight characters.</span>
        </label>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={busy}>
          {busy ? 'Creating your account…' : 'Create my account'}
        </button>
      </form>

      <p className="muted small">
        Already here? <Link to="/login">Sign in</Link>.
      </p>
    </main>
  );
}
