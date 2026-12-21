import { useEffect, useState } from 'react';
import {
  TIME_SLOTS,
  getTodayDateString,
  getDuplicateSlotMessage,
} from '../utils/dateHelpers';

export default function ReadingForm({ editingReading, existingReadings, onSave, onCancel }) {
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

  function checkForm() {
    if (!date) return 'Please select a valid date.';
    if (date > today) return 'Date cannot be in the future.';
    if (String(value).trim() === '') return 'Please enter a glucose value.';

    const num = Number(value);
    if (!Number.isInteger(num) || num < 40 || num > 600) {
      return 'Value must be between 40 and 600 mg/dl.';
    }

    const otherReadings = existingReadings.filter(
      (item) => item.date === date && (!editingReading || item.id !== editingReading.id)
    );
    if (otherReadings.length >= 4) {
      return 'You can add only 4 readings per day.';
    }
    if (otherReadings.some((item) => item.time_slot === slot)) {
      return getDuplicateSlotMessage(slot);
    }

    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const msg = checkForm();
    if (msg) {
      setError(msg);
      return;
    }

    setError('');
    setSaving(true);
    try {
      await onSave({ date, time_slot: slot, value: Number(value) });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="slide-down">
      <div className="card-strong rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-teal-100/70 border border-teal-500/20 flex items-center justify-center text-teal-800">
            <span className="material-symbols-outlined text-lg">
              {editingReading ? 'edit' : 'add_circle'}
            </span>
          </span>
          <h2 className="font-heading text-xl font-semibold text-slate-900">
            {editingReading ? 'Edit Reading' : 'Add Reading'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-slate-800">Date</span>
              <input
                type="date"
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-box w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 tabular-nums"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-slate-800">Time slot</span>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="input-box w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900"
              >
                {TIME_SLOTS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-slate-800">Glucose value</span>
              <div className="relative flex items-center">
                <input
                  type="number"
                  min="40"
                  max="600"
                  step="1"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="40–600"
                  className="input-box w-full rounded-xl pl-3.5 pr-14 py-2.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400"
                />
                <span className="absolute right-3.5 text-xs font-semibold text-slate-500 pointer-events-none">
                  mg/dl
                </span>
              </div>
            </label>
          </div>

          {error && (
            <div key={error} role="alert" className="alert-error flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-red-600">
              <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary px-4 py-2 rounded-xl text-sm font-semibold text-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary px-6 py-2 rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
