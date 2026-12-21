const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const TIME_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatDateRange(startDate, endDate) {
  if (!startDate || !endDate) return '';
  if (startDate === endDate) return formatDisplayDate(startDate);
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  if (sy === ey) {
    return `${sd} ${MONTHS[sm - 1]} – ${ed} ${MONTHS[em - 1]} ${ey}`;
  }
  return `${sd} ${MONTHS[sm - 1]} ${sy} – ${ed} ${MONTHS[em - 1]} ${ey}`;
}

export function getDuplicateSlotMessage(slot) {
  const article = slot.startsWith('After') ? 'an' : 'a';
  return `You already have ${article} ${slot} reading for this date.`;
}

export function getSlotChipClass(slot) {
  switch (slot) {
    case 'Morning (fasting)':
      return 'slot-chip slot-morning';
    case 'After breakfast':
      return 'slot-chip slot-breakfast';
    case 'After lunch':
      return 'slot-chip slot-lunch';
    case 'After dinner':
      return 'slot-chip slot-dinner';
    default:
      return 'slot-chip slot-lunch';
  }
}
