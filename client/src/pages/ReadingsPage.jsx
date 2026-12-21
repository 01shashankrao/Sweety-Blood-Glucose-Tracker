import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import Navbar from '../components/Navbar';
import ReadingForm from '../components/ReadingForm';
import { formatDisplayDate } from '../utils/dateHelpers';

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);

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
      setReadings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setPageError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-gutter-lg sm:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-headline-lg text-light-on-surface">My Readings</h1>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add Reading</span>
          </button>
        </div>

        {showForm && (
          <ReadingForm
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
            role="alert"
            className="flex items-center gap-gutter-sm rounded border border-error-border bg-light-surface-card px-3 py-2 text-light-error"
          >
            <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
              error_outline
            </span>
            <p className="font-body text-body-sm text-light-error">{pageError}</p>
          </div>
        )}

        <section aria-label="Recorded readings">
          {loading ? (
            <div className="bg-light-surface-card border border-light-outline rounded-md p-gutter-xl text-center text-light-on-surface-muted font-body text-body-md">
              Loading your readings...
            </div>
          ) : readings.length === 0 ? (
            <article className="bg-light-surface-card border border-light-outline rounded-md px-gutter-xl py-section flex flex-col items-center text-center gap-gutter-md shadow-sm">
              <div className="w-12 h-12 rounded-full bg-teal-tint border border-teal-tint-border flex items-center justify-center text-crisp-teal">
                <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                  water_drop
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-muted max-w-prose">
                No readings logged yet. Click &ldquo;Add Reading&rdquo; to record your first glucose check.
              </p>
            </article>
          ) : (
            <div className="bg-light-surface-card border border-light-outline rounded-md overflow-x-auto shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface border-b border-light-outline">
                  <tr>
                    <th className="px-gutter-lg py-3 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-gutter-lg py-3 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider">
                      Time Slot
                    </th>
                    <th className="px-gutter-lg py-3 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider">
                      Value
                    </th>
                    <th className="px-gutter-lg py-3 font-label text-label-sm text-light-on-surface-muted uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline">
                  {readings.map((reading) => (
                    <tr
                      key={reading.id}
                      className="hover:bg-light-surface transition-colors duration-state-change ease-state-change"
                    >
                      <td className="px-gutter-lg py-4 font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {formatDisplayDate(reading.date)}
                      </td>
                      <td className="px-gutter-lg py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-teal-tint border border-teal-tint-border font-label text-label-sm text-light-on-primary-container whitespace-nowrap">
                          {reading.time_slot}
                        </span>
                      </td>
                      <td className="px-gutter-lg py-4 font-title text-title-md text-light-on-surface tabular-nums whitespace-nowrap">
                        {reading.value} mg/dl
                      </td>
                      <td className="px-gutter-lg py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-gutter-xs">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(reading)}
                            className="px-gutter-sm py-1 rounded font-label text-label-md text-light-on-surface-muted hover:text-light-on-surface hover:bg-light-surface-subtle transition-colors duration-state-change ease-state-change"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(reading.id)}
                            className="px-gutter-sm py-1 rounded font-label text-label-md text-light-error hover:bg-error-surface transition-colors duration-state-change ease-state-change"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
