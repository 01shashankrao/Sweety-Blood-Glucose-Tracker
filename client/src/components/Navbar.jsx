import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../api';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const isReadings = location.pathname === '/readings';
  const isReports = location.pathname === '/reports';

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <header className="bg-light-surface-card border-b border-light-outline sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-gutter-lg sm:px-gutter-xl py-3 flex flex-wrap items-center justify-between gap-gutter-md">
        <Link
          to="/readings"
          className="flex items-center gap-gutter-sm text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal rounded"
        >
          <span className="w-8 h-8 rounded bg-teal-tint border border-teal-tint-border flex items-center justify-center text-crisp-teal">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              water_drop
            </span>
          </span>
          <span className="font-headline text-title-md text-light-on-surface">Sweety</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-gutter-xs">
          <Link
            to="/readings"
            aria-current={isReadings ? 'page' : undefined}
            className={`px-gutter-md py-2 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change ${
              isReadings
                ? 'bg-teal-tint text-light-on-primary-container'
                : 'text-light-on-surface-muted hover:text-light-on-surface hover:bg-light-surface-subtle'
            }`}
          >
            Readings
          </Link>
          <Link
            to="/reports"
            aria-current={isReports ? 'page' : undefined}
            className={`px-gutter-md py-2 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change ${
              isReports
                ? 'bg-teal-tint text-light-on-primary-container'
                : 'text-light-on-surface-muted hover:text-light-on-surface hover:bg-light-surface-subtle'
            }`}
          >
            Reports
          </Link>
        </nav>

        <div className="flex items-center gap-gutter-md">
          {user?.name && (
            <span className="font-label text-label-md text-light-on-surface-muted hidden sm:inline">
              {user.name}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center px-3 py-1.5 rounded bg-light-surface-card text-light-on-surface border border-light-outline-strong font-label text-label-md hover:bg-light-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal transition-colors duration-state-change ease-state-change"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
