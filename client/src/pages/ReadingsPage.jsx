import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import Navbar from '../components/Navbar';
import ReadingForm from '../components/ReadingForm';
import { formatDisplayDate, getSlotChipClass } from '../utils/dateHelpers';

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingIds, setDeletingIds] = useState(() => new Set());

  async function fetchReadings() {
    try {
      setLoading(true);
      const data = await apiRequest('/readings');
      setReadings(data.readings || []);
      setPageError('');
    } catch (err) {
      setPageError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReadings();
  }, []);

  function handleOpenAdd() {
    setEditingReading(null);
    setShowForm(true);
  }

  function handleOpenEdit(reading) {
    setEditingReading(reading);
    setShowForm(true);
  }

  async function handleSave(payload) {
    if (editingReading) {
      await apiRequest(`/readings/${editingReading.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiRequest('/readings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    setShowForm(false);
    setEditingReading(null);
    await fetchReadings();
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/readings/${id}`, { method: 'DELETE' });
      setDeletingIds((prev) => new Set(prev).add(id));
      setTimeout(() => {
        setReadings((prev) => prev.filter((item) => item.id !== id));
        setDeletingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 220);
    } catch (err) {
      setPageError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="animate-rise flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-0.5">
            <h1 className="font-headline text-headline-lg text-light-on-surface">My Readings</h1>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              Log up to 4 glucose checks per day across each meal window.
            </p>
          </div>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="glass-btn-primary inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add Reading</span>
          </button>
        </div>

        {showForm && (
          <ReadingForm
            key={editingReading ? `edit-${editingReading.id}` : 'add'}
            editingReading={editingReading}
            existingReadings={readings}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingReading(null);
            }}
          />
        )}

        {pageError && (
          <div
            key={pageError}
            role="alert"
            className="glass-alert-error flex items-center gap-gutter-sm rounded px-3.5 py-2.5 text-light-error"
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              error_outline
            </span>
            <p className="font-body text-body-sm text-light-error">{pageError}</p>
          </div>
        )}

        <section aria-label="Recorded readings" className="animate-rise" style={{ animationDelay: '70ms' }}>
          {loading ? (
            <div className="glass-panel rounded-md p-gutter-lg flex flex-col gap-3" aria-busy="true" aria-label="Loading readings">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="glass-skeleton h-12 w-full rounded" />
              ))}
            </div>
          ) : readings.length === 0 ? (
            <article className="glass-panel rounded-md px-gutter-xl py-section flex flex-col items-center text-center gap-gutter-md">
              <div className="w-14 h-14 rounded-full bg-teal-tint border border-teal-tint-border flex items-center justify-center text-crisp-teal shadow-sm">
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  water_drop
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-muted max-w-prose">
                No readings logged yet. Click &ldquo;Add Reading&rdquo; to record your first glucose check.
              </p>
            </article>
          ) : (
            <div className="glass-panel rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/45 border-b border-white/80">
                  <tr>
                    <th className="px-gutter-lg py-3.5 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-gutter-lg py-3.5 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider">
                      Time Slot
                    </th>
                    <th className="px-gutter-lg py-3.5 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-gutter-lg py-3.5 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/5">
                  {readings.map((reading, index) => {
                    const isDeleting = deletingIds.has(reading.id);
                    return (
                      <tr
                        key={reading.id}
                        style={{ animationDelay: `${Math.min(index * 35, 280)}ms` }}
                        className={`glass-row ${isDeleting ? 'animate-row-exit' : 'animate-row-in'}`}
                      >
                        <td className="px-gutter-lg py-4 font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {formatDisplayDate(reading.date)}
                        </td>
                        <td className="px-gutter-lg py-4">
                          <span className={getSlotChipClass(reading.time_slot)}>
                            {reading.time_slot}
                          </span>
                        </td>
                        <td className="px-gutter-lg py-4 font-title text-title-md text-light-on-surface tabular-nums whitespace-nowrap">
                          {reading.value}{' '}
                          <span className="font-body text-body-sm text-light-on-surface-muted font-normal">
                            mg/dl
                          </span>
                        </td>
                        <td className="px-gutter-lg py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-gutter-xs">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(reading)}
                              className="px-3 py-1 rounded-sm font-label text-label-md text-teal-800 hover:bg-white/70 transition-colors duration-state-change ease-state-change"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(reading.id)}
                              disabled={isDeleting}
                              className="px-3 py-1 rounded-sm font-label text-label-md text-light-error hover:bg-rose-50/80 transition-colors duration-state-change ease-state-change disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
