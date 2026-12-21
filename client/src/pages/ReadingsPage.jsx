import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import Navbar from '../components/Navbar';
import ReadingForm from '../components/ReadingForm';
import { formatDisplayDate, getBadgeClass } from '../utils/dateHelpers';

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  async function loadReadings() {
    try {
      setLoading(true);
      const data = await apiRequest('/readings');
      setReadings(data.readings || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReadings();
  }, []);

  function openAddForm() {
    setEditingReading(null);
    setShowForm(true);
  }

  function openEditForm(reading) {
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
    await loadReadings();
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/readings/${id}`, { method: 'DELETE' });
      setRemovingId(id);
      setTimeout(() => {
        setReadings((prev) => prev.filter((item) => item.id !== id));
        setRemovingId(null);
      }, 220);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="fade-in flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-slate-900">My Readings</h1>
            <p className="text-sm text-slate-600">
              Log up to 4 glucose checks per day across each meal window.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddForm}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            <span className="material-symbols-outlined text-base">add</span>
            <span>Add Reading</span>
          </button>
        </div>

        {showForm && (
          <ReadingForm
            key={editingReading ? editingReading.id : 'new'}
            editingReading={editingReading}
            existingReadings={readings}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditingReading(null);
            }}
          />
        )}

        {error && (
          <div key={error} role="alert" className="alert-error flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-red-600">
            <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
            <p className="text-sm">{error}</p>
          </div>
        )}

        <section className="fade-in">
          {loading ? (
            <div className="card rounded-2xl p-6 flex flex-col gap-3">
              <div className="skeleton h-12 rounded-xl" />
              <div className="skeleton h-12 rounded-xl" />
              <div className="skeleton h-12 rounded-xl" />
              <div className="skeleton h-12 rounded-xl" />
            </div>
          ) : readings.length === 0 ? (
            <div className="card rounded-2xl px-8 py-12 flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-full bg-teal-100/70 border border-teal-500/20 flex items-center justify-center text-teal-600">
                <span className="material-symbols-outlined text-3xl">water_drop</span>
              </div>
              <p className="text-sm text-slate-600">
                No readings logged yet. Click &ldquo;Add Reading&rdquo; to record your first glucose check.
              </p>
            </div>
          ) : (
            <div className="card rounded-2xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/45 border-b border-white/80">
                  <tr>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Time Slot</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">Value</th>
                    <th className="px-6 py-3.5 text-xs font-semibold text-slate-600 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/5">
                  {readings.map((reading, index) => (
                    <tr
                      key={reading.id}
                      style={{ animationDelay: `${Math.min(index * 30, 240)}ms` }}
                      className={`hover-row ${removingId === reading.id ? 'row-out' : 'row-in'}`}
                    >
                      <td className="px-6 py-4 text-sm text-slate-900 tabular-nums whitespace-nowrap">
                        {formatDisplayDate(reading.date)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={getBadgeClass(reading.time_slot)}>
                          {reading.time_slot}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-heading text-base font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {reading.value}{' '}
                        <span className="font-body text-xs font-normal text-slate-500">mg/dl</span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditForm(reading)}
                            className="px-3 py-1 rounded-lg text-sm font-semibold text-teal-800 hover:bg-white/70"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(reading.id)}
                            disabled={removingId === reading.id}
                            className="px-3 py-1 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50/80 disabled:opacity-50"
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
