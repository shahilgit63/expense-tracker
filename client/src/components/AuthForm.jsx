import { useState } from 'react';

export default function AuthForm({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function switchMode() {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (isRegister && !form.name.trim()) return setError('Enter your name.');
    if (!form.email.trim()) return setError('Enter your email.');
    if (isRegister && form.password.length < 8) {
      return setError('Password must be at least 8 characters.');
    }
    if (!form.password) return setError('Enter your password.');

    setBusy(true);
    try {
      await onAuth(mode, form);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel auth-panel">
      <h2>{isRegister ? 'Create your account' : 'Log in'}</h2>
      <p className="muted auth-note">
        {isRegister
          ? 'Your expenses stay private to your account.'
          : 'Welcome back. Log in to see your expenses.'}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {isRegister && (
          <label>
            Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              maxLength={50}
            />
          </label>
        )}

        <label>
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <div className="actions">
          <button type="submit" className="primary" disabled={busy}>
            {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
          </button>
        </div>
      </form>

      <p className="auth-switch">
        {isRegister ? 'Already have an account?' : 'New here?'}{' '}
        <button type="button" className="link" onClick={switchMode}>
          {isRegister ? 'Log in' : 'Create an account'}
        </button>
      </p>
    </section>
  );
}