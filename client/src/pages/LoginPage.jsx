import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, saveAuth } from '../api';
import Logo from '../components/Logo';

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
    <main className="min-h-screen flex items-center justify-center px-6 py-10">
      <div className="card-strong fade-in w-full max-w-md rounded-3xl p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center text-center">
          <Logo size="lg" showSubtitle centered />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-slate-800">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@sweety.app"
              className="input-box w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-slate-800">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input-box w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </label>

          {error && (
            <div key={error} role="alert" className="alert-error flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-red-600">
              <span className="material-symbols-outlined text-base mt-0.5">error_outline</span>
              <p className="text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <div className="pt-3 border-t border-slate-900/10 text-center">
          <p className="text-sm text-slate-600">
            Don&apos;t have an account?
            <Link to="/register" className="font-semibold text-teal-700 hover:underline ml-1">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
