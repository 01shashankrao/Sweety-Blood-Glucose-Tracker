import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, saveAuth } from '../api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Invalid email or password. Please try again.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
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
      <article className="w-full max-w-md bg-light-surface-card border border-light-outline rounded-md p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
        <header className="flex flex-col items-center text-center gap-gutter-sm">
          <div className="w-11 h-11 rounded-md bg-teal-tint border border-teal-tint-border flex items-center justify-center text-crisp-teal">
            <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
              water_drop
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Sweety</h1>
            <p className="font-body text-body-md text-light-on-surface-muted">
              Blood Glucose Tracker
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Email</span>
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@sweety.app"
              className="w-full rounded border border-light-outline-strong bg-light-surface-card px-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-subtle focus:border-crisp-teal focus:ring-2 focus:ring-crisp-teal/20 focus:outline-none transition-colors duration-state-change ease-state-change"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded border border-light-outline-strong bg-light-surface-card px-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-subtle focus:border-crisp-teal focus:ring-2 focus:ring-crisp-teal/20 focus:outline-none transition-colors duration-state-change ease-state-change"
            />
          </label>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-gutter-sm rounded border border-error-border bg-light-surface-card px-3 py-2.5 text-light-error"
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
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal transition-colors duration-state-change ease-state-change"
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <footer className="pt-gutter-sm border-t border-light-outline text-center">
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Don&apos;t have an account?
            <Link to="/register" className="font-label text-label-md text-light-primary hover:underline ml-1">
              Sign up
            </Link>
          </p>
        </footer>
      </article>
    </main>
  );
}
