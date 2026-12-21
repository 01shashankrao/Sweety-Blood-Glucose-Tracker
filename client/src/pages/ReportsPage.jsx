import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import Navbar from '../components/Navbar';
import CountUp from '../components/AnimatedNumber';
import {
  getTodayDateString,
  formatDisplayDate,
  formatDateRange,
  getBadgeClass,
} from '../utils/dateHelpers';

const TABS = [
  { key: 'daily', label: 'Daily' },
  { key: 'monthToDate', label: 'Month-to-date' },
  { key: 'monthly', label: 'Monthly' },
];

const CARDS = [
  { key: 'highest', label: 'Highest (mg/dl)', icon: 'trending_up', decimals: 0, color: 'text-rose-600 bg-rose-500/10 border-rose-500/20' },
  { key: 'lowest', label: 'Lowest (mg/dl)', icon: 'trending_down', decimals: 0, color: 'text-sky-700 bg-sky-500/10 border-sky-500/20' },
  { key: 'average', label: 'Average (mg/dl)', icon: 'analytics', decimals: 1, color: 'text-teal-700 bg-teal-500/10 border-teal-500/20' },
  { key: 'count', label: 'Total Readings', icon: 'fact_check', decimals: 0, color: 'text-indigo-700 bg-indigo-500/10 border-indigo-500/20' },
];

export default function ReportsPage() {
  const today = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(today);
  const [activeTab, setActiveTab] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadReport() {
      try {
        setLoading(true);
        const data = await apiRequest(`/reports?date=${selectedDate}`);
        if (!cancelled) {
          setReport(data);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadReport();
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  const current = report ? report[activeTab] : null;
  const stats = current?.stats;
  const hasReadings = stats && stats.count > 0;
  const tabIndex = Math.max(0, TABS.findIndex((t) => t.key === activeTab));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="fade-in">
          <h1 className="font-heading text-2xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-600">
            Track daily, month-to-date, and previous-month glucose trends.
          </p>
        </div>

        <section className="fade-in flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-slate-800">Select Date</span>
              <input
                type="date"
                max={today}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="input-box rounded-xl px-3.5 py-2 text-sm text-slate-900 tabular-nums"
              />
            </label>

            <div role="tablist" className="tab-group grid-cols-3 p-1 rounded-xl">
              <span
                className="tab-slider"
                style={{
                  width: 'calc(33.3333% - 2.6667px)',
                  transform: `translateX(${tabIndex * 100}%)`,
                }}
              />
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative z-10 px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap ${
                    activeTab === tab.key ? 'text-teal-900' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {current && (
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-white/55 border border-white/80 text-xs font-semibold text-slate-600">
              <span className="material-symbols-outlined text-sm text-teal-700">calendar_today</span>
              <span>{formatDateRange(current.startDate, current.endDate)}</span>
            </div>
          )}
        </section>

        {error && (
          <div key={error} role="alert" className="alert-error flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-red-600">
            <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card rounded-2xl p-6 flex flex-col gap-3">
                <div className="skeleton h-4 w-24 rounded" />
                <div className="skeleton h-9 w-20 rounded" />
              </div>
            ))}
          </div>
        ) : hasReadings ? (
          <div key={`${activeTab}-${selectedDate}`} className="fade-in flex flex-col gap-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {CARDS.map((card, i) => (
                <div
                  key={card.key}
                  style={{ animationDelay: `${i * 50}ms` }}
                  className="stat-card fade-in rounded-2xl p-6 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-600">{card.label}</p>
                    <span className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${card.color}`}>
                      <span className="material-symbols-outlined text-base">{card.icon}</span>
                    </span>
                  </div>
                  <p className="font-heading text-3xl font-bold text-slate-900 tabular-nums">
                    <CountUp value={stats[card.key]} decimals={card.decimals} />
                  </p>
                </div>
              ))}
            </div>

            {activeTab === 'daily' && current.readings?.length > 0 && (
              <div className="flex flex-col gap-2">
                <h2 className="font-heading text-base font-semibold text-slate-900">
                  Readings on {formatDisplayDate(selectedDate)}
                </h2>
                <div className="card rounded-2xl divide-y divide-slate-900/5 overflow-hidden">
                  {current.readings.map((item, i) => (
                    <div
                      key={item.id}
                      style={{ animationDelay: `${i * 40}ms` }}
                      className="hover-row row-in px-6 py-4 flex items-center justify-between gap-4"
                    >
                      <span className={getBadgeClass(item.time_slot)}>{item.time_slot}</span>
                      <span className="font-heading text-base font-semibold text-slate-900 tabular-nums">
                        {item.value}{' '}
                        <span className="font-body text-xs font-normal text-slate-500">mg/dl</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="card fade-in rounded-2xl px-8 py-12 flex flex-col items-center text-center gap-4">
            <div className="w-14 h-14 rounded-full bg-teal-100/70 border border-teal-500/20 flex items-center justify-center text-teal-600">
              <span className="material-symbols-outlined text-3xl">monitoring</span>
            </div>
            <p className="text-sm text-slate-600">
              No readings recorded for this period. Add a reading to see your stats.
            </p>
            <Link
              to="/readings"
              className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
            >
              <span className="material-symbols-outlined text-base">add</span>
              <span>Add Reading</span>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
