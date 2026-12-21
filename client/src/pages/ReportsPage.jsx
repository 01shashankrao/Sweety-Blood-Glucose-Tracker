import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import Navbar from '../components/Navbar';
import AnimatedNumber from '../components/AnimatedNumber';
import {
  getTodayDateString,
  formatDisplayDate,
  formatDateRange,
  getSlotChipClass,
} from '../utils/dateHelpers';

const TABS = [
  { key: 'daily', label: 'Daily' },
  { key: 'monthToDate', label: 'Month-to-date' },
  { key: 'monthly', label: 'Monthly' },
];

const STAT_META = [
  { key: 'highest', label: 'Highest (mg/dl)', icon: 'trending_up', decimals: 0, tint: 'text-rose-600 bg-rose-500/10 border-rose-500/20' },
  { key: 'lowest', label: 'Lowest (mg/dl)', icon: 'trending_down', decimals: 0, tint: 'text-sky-700 bg-sky-500/10 border-sky-500/20' },
  { key: 'average', label: 'Average (mg/dl)', icon: 'analytics', decimals: 1, tint: 'text-teal-700 bg-teal-500/10 border-teal-500/20' },
  { key: 'count', label: 'Total Readings', icon: 'fact_check', decimals: 0, tint: 'text-indigo-700 bg-indigo-500/10 border-indigo-500/20' },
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

  const currentSection = report ? report[activeTab] : null;
  const stats = currentSection?.stats;
  const hasReadings = stats && stats.count > 0;
  const activeTabIndex = Math.max(0, TABS.findIndex((t) => t.key === activeTab));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="animate-rise flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Reports</h1>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Track daily, month-to-date, and previous-month glucose trends.
            </p>
          </div>
        </div>

        <section aria-label="Report controls" className="animate-rise flex flex-col gap-gutter-sm" style={{ animationDelay: '50ms' }}>
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Select Date</span>
              <input
                type="date"
                max={today}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="glass-input rounded px-3.5 py-2 font-body text-body-md text-light-on-surface tabular-nums"
              />
            </label>

            <div
              role="tablist"
              aria-label="Report period"
              className="glass-segmented grid-cols-3 p-1 rounded"
            >
              <span
                aria-hidden="true"
                className="glass-segmented-indicator"
                style={{
                  width: 'calc(33.3333% - 2.6667px)',
                  transform: `translateX(${activeTabIndex * 100}%)`,
                }}
              />
              {TABS.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative z-10 px-gutter-md py-1.5 rounded-sm font-label text-label-md whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? 'text-teal-900'
                        : 'text-light-on-surface-muted hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {currentSection && (
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-white/50 border border-white/80 font-label text-label-sm text-light-on-surface-muted">
              <span className="material-symbols-outlined text-body-md text-teal-700" aria-hidden="true">
                calendar_today
              </span>
              <span>{formatDateRange(currentSection.startDate, currentSection.endDate)}</span>
            </div>
          )}
        </section>

        {error && (
          <div
            key={error}
            role="alert"
            className="glass-alert-error flex items-center gap-gutter-sm rounded px-3.5 py-2.5 text-light-error"
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              error_outline
            </span>
            <p className="font-body text-body-sm text-light-error">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md" aria-busy="true" aria-label="Loading report">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="glass-panel rounded-md p-gutter-lg flex flex-col gap-3">
                <div className="glass-skeleton h-4 w-24 rounded" />
                <div className="glass-skeleton h-9 w-20 rounded" />
              </div>
            ))}
          </div>
        ) : hasReadings ? (
          <div key={`${activeTab}-${selectedDate}`} className="animate-tab-pop flex flex-col gap-gutter-lg">
            <section
              aria-label="Summary statistics"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
            >
              {STAT_META.map((item, idx) => (
                <article
                  key={item.key}
                  style={{ animationDelay: `${idx * 55}ms` }}
                  className="glass-stat-card animate-rise h-full rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-label text-label-md text-light-on-surface-muted">{item.label}</p>
                    <span className={`w-8 h-8 rounded-sm border flex items-center justify-center shrink-0 ${item.tint}`}>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {item.icon}
                      </span>
                    </span>
                  </div>
                  <p className="font-stat text-stat-value text-light-on-surface tabular-nums">
                    <AnimatedNumber value={stats[item.key]} decimals={item.decimals} />
                  </p>
                </article>
              ))}
            </section>

            {activeTab === 'daily' && currentSection.readings?.length > 0 && (
              <section aria-labelledby="daily-list-heading" className="animate-rise flex flex-col gap-gutter-sm" style={{ animationDelay: '180ms' }}>
                <h2 id="daily-list-heading" className="font-headline text-title-md text-light-on-surface">
                  Readings on {formatDisplayDate(selectedDate)}
                </h2>
                <div className="glass-panel rounded-md divide-y divide-slate-900/5 overflow-hidden">
                  {currentSection.readings.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{ animationDelay: `${200 + idx * 45}ms` }}
                      className="glass-row animate-row-in px-gutter-lg py-4 flex items-center justify-between gap-gutter-md"
                    >
                      <span className={getSlotChipClass(item.time_slot)}>
                        {item.time_slot}
                      </span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        {item.value}{' '}
                        <span className="font-body text-body-sm text-light-on-surface-muted font-normal">
                          mg/dl
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <section aria-label="No readings recorded" className="animate-tab-pop">
            <article className="glass-panel rounded-md px-gutter-xl py-section flex flex-col items-center text-center gap-gutter-md">
              <div className="w-14 h-14 rounded-full bg-teal-tint border border-teal-tint-border flex items-center justify-center text-crisp-teal shadow-sm">
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  monitoring
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-muted max-w-prose">
                No readings recorded for this period. Add a reading to see your stats.
              </p>
              <Link
                to="/readings"
                className="glass-btn-primary inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>Add Reading</span>
              </Link>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}
