function pad(n) {
  return String(n).padStart(2, '0');
}

function getDateRanges(selectedDate) {
  const [year, month] = selectedDate.split('-').map(Number);

  const daily = {
    startDate: selectedDate,
    endDate: selectedDate,
  };

  const monthToDate = {
    startDate: `${year}-${pad(month)}-01`,
    endDate: selectedDate,
  };

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const lastDayOfPrevMonth = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();

  const monthly = {
    startDate: `${prevYear}-${pad(prevMonth)}-01`,
    endDate: `${prevYear}-${pad(prevMonth)}-${pad(lastDayOfPrevMonth)}`,
  };

  return { daily, monthToDate, monthly };
}

function calculateStats(readings) {
  if (!readings || readings.length === 0) {
    return {
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    };
  }

  let highest = -Infinity;
  let lowest = Infinity;
  let sum = 0;

  for (const item of readings) {
    const val = Number(item.value);
    if (val > highest) highest = val;
    if (val < lowest) lowest = val;
    sum += val;
  }

  const average = Math.round((sum / readings.length) * 10) / 10;

  return {
    count: readings.length,
    highest,
    lowest,
    average,
  };
}

module.exports = {
  getDateRanges,
  calculateStats,
};
