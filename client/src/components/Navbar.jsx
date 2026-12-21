import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../api';
import Logo from './Logo';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const isReadings = location.pathname === '/readings';
  const isReports = location.pathname === '/reports';
  const activeIndex = isReports ? 1 : 0;

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <header className="glass-nav sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-gutter-lg sm:px-gutter-xl py-3 flex flex-wrap items-center justify-between gap-gutter-md">
        <Link
          to="/readings"
          className="logo-link flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
        >
          <Logo size="md" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="glass-segmented grid-cols-2 p-1 rounded-sm"
        >
          <span
            aria-hidden="true"
            className="glass-segmented-indicator"
            style={{
              width: 'calc(50% - 4px)',
              transform: `translateX(${activeIndex * 100}%)`,
            }}
          />
          <Link
            to="/readings"
            aria-current={isReadings ? 'page' : undefined}
            className={`relative z-10 px-gutter-md py-1.5 rounded-sm font-label text-label-md text-center transition-colors duration-state-change ease-state-change ${
              isReadings
                ? 'text-teal-900'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Readings
          </Link>
          <Link
            to="/reports"
            aria-current={isReports ? 'page' : undefined}
            className={`relative z-10 px-gutter-md py-1.5 rounded-sm font-label text-label-md text-center transition-colors duration-state-change ease-state-change ${
              isReports
                ? 'text-teal-900'
                : 'text-light-on-surface-muted hover:text-light-on-surface'
            }`}
          >
            Reports
          </Link>
        </nav>

        <div className="flex items-center gap-gutter-sm">
          {user?.name && (
            <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/55 border border-white/80 font-label text-label-sm text-light-on-surface-muted">
              <span className="w-2 h-2 rounded-full bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.7)]" aria-hidden="true" />
              {user.name}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="glass-btn-secondary inline-flex items-center justify-center px-3.5 py-1.5 rounded-sm text-light-on-surface font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
