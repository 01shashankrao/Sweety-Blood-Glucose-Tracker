import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import Navbar from '../components/Navbar';
import {
  getTodayDateString,
  formatDisplayDate,
  formatDateRange,
} from '../utils/dateHelpers';

const TABS = [
  { key: 'daily', label: 'Daily' },
  { key: 'monthToDate', label: 'Month-to-date' },
  { key: 'monthly', label: 'Monthly' },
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

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-headline-lg text-light-on-surface">Reports</h1>
        </div>

        <section aria-label="Report controls" className="flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Select Date</span>
              <input
                type="date"
                max={today}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded border border-light-outline-strong bg-light-surface-card px-3 py-2 font-body text-body-md text-light-on-surface tabular-nums focus:border-crisp-teal focus:ring-2 focus:ring-crisp-teal/20 focus:outline-none transition-colors duration-state-change ease-state-change"
              />
            </label>

            <div
              role="tablist"
              aria-label="Report period"
              className="inline-flex items-center p-1 rounded bg-light-surface-subtle border border-light-outline"
            >
              {TABS.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-gutter-md py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change ease-state-change ${
                      isSelected
                        ? 'bg-light-surface-card text-light-on-surface shadow-sm'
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
            <p className="font-body text-body-md text-light-on-surface-muted">
              {formatDateRange(currentSection.startDate, currentSection.endDate)}
            </p>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-gutter-sm rounded border border-error-border bg-light-surface-card px-3 py-2 text-light-error"
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              error_outline
            </span>
            <p className="font-body text-body-sm text-light-error">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="bg-light-surface-card border border-light-outline rounded-md p-gutter-xl text-center text-light-on-surface-muted font-body text-body-md">
            Loading report...
          </div>
        ) : hasReadings ? (
          <div className="flex flex-col gap-gutter-lg">
            <section
              aria-label="Summary statistics"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
            >
              <article className="h-full bg-light-surface-card border border-light-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
                <p className="font-label text-label-md text-light-on-surface-muted">Highest (mg/dl)</p>
                <p className="font-stat text-stat-value text-light-on-surface tabular-nums">
                  {stats.highest}
                </p>
              </article>

              <article className="h-full bg-light-surface-card border border-light-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
                <p className="font-label text-label-md text-light-on-surface-muted">Lowest (mg/dl)</p>
                <p className="font-stat text-stat-value text-light-on-surface tabular-nums">
                  {stats.lowest}
                </p>
              </article>

              <article className="h-full bg-light-surface-card border border-light-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
                <p className="font-label text-label-md text-light-on-surface-muted">Average (mg/dl)</p>
                <p className="font-stat text-stat-value text-light-on-surface tabular-nums">
                  {stats.average.toFixed(1)}
                </p>
              </article>

              <article className="h-full bg-light-surface-card border border-light-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm shadow-sm">
                <p className="font-label text-label-md text-light-on-surface-muted">Total Readings</p>
                <p className="font-stat text-stat-value text-light-on-surface tabular-nums">
                  {stats.count}
                </p>
              </article>
            </section>

            {activeTab === 'daily' && currentSection.readings?.length > 0 && (
              <section aria-labelledby="daily-list-heading" className="flex flex-col gap-gutter-sm">
                <h2 id="daily-list-heading" className="font-headline text-title-md text-light-on-surface">
                  Readings on {formatDisplayDate(selectedDate)}
                </h2>
                <div className="bg-light-surface-card border border-light-outline rounded-md divide-y divide-light-outline shadow-sm">
                  {currentSection.readings.map((item) => (
                    <div
                      key={item.id}
                      className="px-gutter-lg py-3.5 flex items-center justify-between gap-gutter-md"
                    >
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-teal-tint border border-teal-tint-border font-label text-label-sm text-light-on-primary-container">
                        {item.time_slot}
                      </span>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        {item.value} mg/dl
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <section aria-label="No readings recorded">
            <article className="bg-light-surface-card border border-light-outline rounded-md px-gutter-xl py-section flex flex-col items-center text-center gap-gutter-md shadow-sm">
              <div className="w-12 h-12 rounded-full bg-teal-tint border border-teal-tint-border flex items-center justify-center text-crisp-teal">
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  monitoring
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-muted max-w-prose">
                No readings recorded for this period. Add a reading to see your stats.
              </p>
              <Link
                to="/readings"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal transition-colors duration-state-change ease-state-change"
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
