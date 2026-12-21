const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateReadingInput,
  getDuplicateSlotMessage,
} = require('../src/utils/validators');

const TODAY = '2026-12-20';

test('accepts a valid reading', () => {
  const res = validateReadingInput(
    { date: '2026-12-20', time_slot: 'Morning (fasting)', value: 110 },
    TODAY
  );
  assert.equal(res.valid, true);
  assert.equal(res.data.value, 110);
});

test('rejects missing glucose value with exact error message', () => {
  const res = validateReadingInput(
    { date: '2026-12-20', time_slot: 'After lunch', value: '' },
    TODAY
  );
  assert.equal(res.valid, false);
  assert.equal(res.error, 'Please enter a glucose value.');
});

test('rejects glucose value below 40, above 600, or decimal', () => {
  for (const badValue of [39, 601, 120.5, 'abc']) {
    const res = validateReadingInput(
      { date: '2026-12-20', time_slot: 'After dinner', value: badValue },
      TODAY
    );
    assert.equal(res.valid, false);
    assert.equal(res.error, 'Value must be between 40 and 600 mg/dl.');
  }
});

test('rejects future date with exact error message', () => {
  const res = validateReadingInput(
    { date: '2026-12-21', time_slot: 'Morning (fasting)', value: 100 },
    TODAY
  );
  assert.equal(res.valid, false);
  assert.equal(res.error, 'Date cannot be in the future.');
});

test('formats duplicate slot error message accurately', () => {
  assert.equal(
    getDuplicateSlotMessage('After lunch'),
    'You already have an After lunch reading for this date.'
  );
  assert.equal(
    getDuplicateSlotMessage('Morning (fasting)'),
    'You already have a Morning (fasting) reading for this date.'
  );
});
