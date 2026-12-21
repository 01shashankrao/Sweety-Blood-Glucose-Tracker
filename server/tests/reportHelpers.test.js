const test = require('node:test');
const assert = require('node:assert/strict');
const { getDateRanges, calculateStats } = require('../src/utils/reportHelpers');

test('computes Daily, Month-to-date, and Monthly ranges matching email example', () => {
  const ranges = getDateRanges('2026-10-15');
  assert.deepEqual(ranges.daily, { startDate: '2026-10-15', endDate: '2026-10-15' });
  assert.deepEqual(ranges.monthToDate, { startDate: '2026-10-01', endDate: '2026-10-15' });
  assert.deepEqual(ranges.monthly, { startDate: '2026-09-01', endDate: '2026-09-30' });
});

test('handles January -> previous year December boundary cleanly', () => {
  const ranges = getDateRanges('2026-01-10');
  assert.deepEqual(ranges.monthly, { startDate: '2025-12-01', endDate: '2025-12-31' });
});

test('calculates highest, lowest, average rounded to 1 decimal, and count', () => {
  const stats = calculateStats([{ value: 100 }, { value: 145 }, { value: 152 }]);
  assert.deepEqual(stats, {
    count: 3,
    highest: 152,
    lowest: 100,
    average: 132.3,
  });
});

test('returns empty stats when there are no readings', () => {
  const stats = calculateStats([]);
  assert.deepEqual(stats, {
    count: 0,
    highest: null,
    lowest: null,
    average: null,
  });
});
