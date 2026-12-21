import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, saveAuth } from '../api';
import Logo from '../components/Logo';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      saveAuth(data.token, data.user);
      navigate('/readings');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-gutter-lg py-section">
      <article className="glass-panel-strong animate-rise w-full max-w-md rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex flex-col items-center text-center">
          <h1 className="sr-only">Sweety — Blood Glucose Tracker</h1>
          <Logo size="lg" showSubtitle centered />
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Name</span>
            <input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="glass-input w-full rounded px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-subtle"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Email</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="glass-input w-full rounded px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-subtle"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Password</span>
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password (min 6 characters)"
              className="glass-input w-full rounded px-3.5 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-subtle"
            />
          </label>

          {error && (
            <div
              key={error}
              role="alert"
              className="glass-alert-error flex items-start gap-gutter-sm rounded px-3.5 py-2.5 text-light-error"
            >
              <span className="material-symbols-outlined text-title-md shrink-0 mt-0.5" aria-hidden="true">
                error_outline
              </span>
              <p className="font-body text-body-sm text-light-error">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="glass-btn-primary w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded font-label text-label-lg disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <footer className="pt-gutter-sm border-t border-slate-900/10 text-center">
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Already have an account?
            <Link to="/login" className="font-label text-label-md text-light-primary hover:underline ml-1">
              Log in
            </Link>
          </p>
        </footer>
      </article>
    </main>
  );
}
