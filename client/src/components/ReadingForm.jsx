import { useEffect, useState } from 'react';
import {
  TIME_SLOTS,
  getTodayDateString,
  getDuplicateSlotMessage,
} from '../utils/dateHelpers';

export default function ReadingForm({
  editingReading,
  existingReadings,
  onSave,
  onCancel,
}) {
  const today = getTodayDateString();
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.time_slot);
      setValue(String(editingReading.value));
    } else {
      setDate(today);
      setSlot(TIME_SLOTS[0]);
      setValue('');
    }
    setError('');
  }, [editingReading, today]);

  function validateLocally() {
    if (!date) {
      return 'Please select a valid date.';
    }
    if (date > today) {
      return 'Date cannot be in the future.';
    }
    if (String(value).trim() === '') {
      return 'Please enter a glucose value.';
    }
    const num = Number(value);
    if (!Number.isInteger(num) || num < 40 || num > 600) {
      return 'Value must be between 40 and 600 mg/dl.';
    }

    const sameDayOthers = existingReadings.filter(
      (r) => r.date === date && (!editingReading || r.id !== editingReading.id)
    );
    if (sameDayOthers.length >= 4) {
      return 'You can add only 4 readings per day.';
    }
    if (sameDayOthers.some((r) => r.time_slot === slot)) {
      return getDuplicateSlotMessage(slot);
    }

    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const localError = validateLocally();
    if (localError) {
      setError(localError);
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({
        date,
        time_slot: slot,
        value: Number(value),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="form-card-title" className="animate-drawer">
      <article className="glass-panel-strong rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-sm bg-teal-tint border border-teal-tint-border flex items-center justify-center text-teal-800">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {editingReading ? 'edit' : 'add_circle'}
              </span>
            </span>
            <h2 id="form-card-title" className="font-headline text-headline-md text-light-on-surface">
              {editingReading ? 'Edit Reading' : 'Add Reading'}
            </h2>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Date</span>
              <input
                type="date"
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="glass-input w-full rounded px-3.5 py-2.5 font-body text-body-md text-light-on-surface tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Time slot</span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="glass-input w-full rounded px-3.5 py-2.5 font-body text-body-md text-light-on-surface"
              >
                {TIME_SLOTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">Glucose value</span>
              <div className="relative flex items-center">
                <input
                  type="number"
                  min="40"
                  max="600"
                  step="1"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="40–600"
                  className="glass-input w-full rounded pl-3.5 pr-14 py-2.5 font-body text-body-md text-light-on-surface tabular-nums placeholder:text-light-on-surface-subtle"
                />
                <span className="absolute right-3.5 font-label text-label-md text-light-on-surface-muted pointer-events-none">
                  mg/dl
                </span>
              </div>
            </label>
          </div>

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

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onCancel}
              className="glass-btn-secondary inline-flex items-center justify-center px-gutter-md py-2 rounded text-light-on-surface font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="glass-btn-primary inline-flex items-center justify-center px-gutter-lg py-2 rounded font-label text-label-lg disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crisp-teal"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </footer>
        </form>
      </article>
    </section>
  );
}
