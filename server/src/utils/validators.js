const VALID_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function getDuplicateSlotMessage(slot) {
  const article = slot.startsWith('After') ? 'an' : 'a';
  return `You already have ${article} ${slot} reading for this date.`;
}

function validateReadingInput({ date, time_slot, value }, todayStr = getTodayDateString()) {
  if (!date || !isValidDateString(date)) {
    return { valid: false, error: 'Please select a valid date.' };
  }
  if (date > todayStr) {
    return { valid: false, error: 'Date cannot be in the future.' };
  }

  if (!VALID_SLOTS.includes(time_slot)) {
    return { valid: false, error: 'Please select a valid time slot.' };
  }

  if (value === undefined || value === null || String(value).trim() === '') {
    return { valid: false, error: 'Please enter a glucose value.' };
  }

  const num = Number(value);
  if (!Number.isInteger(num) || num < 40 || num > 600) {
    return { valid: false, error: 'Value must be between 40 and 600 mg/dl.' };
  }

  return {
    valid: true,
    data: {
      date,
      time_slot,
      value: num,
    },
  };
}

module.exports = {
  VALID_SLOTS,
  getTodayDateString,
  isValidDateString,
  getDuplicateSlotMessage,
  validateReadingInput,
};
