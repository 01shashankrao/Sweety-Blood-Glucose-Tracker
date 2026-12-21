import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../api';
import Logo from './Logo';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getStoredUser();

  const isReadings = location.pathname === '/readings';
  const isReports = location.pathname === '/reports';
  const activeTab = isReports ? 1 : 0;

  function handleLogout() {
    clearAuth();
    navigate('/login');
  }

  return (
    <header className="navbar sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <Link to="/readings" className="logo-link flex items-center rounded-lg">
          <Logo size="md" />
        </Link>

        <nav className="tab-group grid-cols-2 p-1 rounded-xl">
          <span
            className="tab-slider"
            style={{
              width: 'calc(50% - 4px)',
              transform: `translateX(${activeTab * 100}%)`,
            }}
          />
          <Link
            to="/readings"
            className={`relative z-10 px-4 py-1.5 rounded-lg text-sm font-semibold text-center ${
              isReadings ? 'text-teal-900' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Readings
          </Link>
          <Link
            to="/reports"
            className={`relative z-10 px-4 py-1.5 rounded-lg text-sm font-semibold text-center ${
              isReports ? 'text-teal-900' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Reports
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user?.name && (
            <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 border border-white/80 text-xs font-semibold text-slate-600">
              <span className="w-2 h-2 rounded-full bg-teal-500" />
              {user.name}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary px-3.5 py-1.5 rounded-lg text-sm font-semibold text-slate-800"
          >
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
