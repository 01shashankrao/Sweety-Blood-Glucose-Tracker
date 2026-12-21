const express = require('express');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { getTodayDateString, isValidDateString } = require('../utils/validators');
const { getDateRanges, calculateStats } = require('../utils/reportHelpers');

const router = express.Router();
router.use(authMiddleware);

const SLOT_ORDER_ASC = `
  CASE time_slot
    WHEN 'Morning (fasting)' THEN 1
    WHEN 'After breakfast' THEN 2
    WHEN 'After lunch' THEN 3
    WHEN 'After dinner' THEN 4
    ELSE 5
  END ASC
`;

// GET /api/reports?date=YYYY-MM-DD
router.get('/', async (req, res, next) => {
  try {
    const selectedDate = req.query.date || getTodayDateString();
    if (!isValidDateString(selectedDate)) {
      return res.status(400).json({ error: 'Please provide a valid date (YYYY-MM-DD).' });
    }

    const { daily, monthToDate, monthly } = getDateRanges(selectedDate);

    const [dailyRes, mtdRes, monthlyRes] = await Promise.all([
      pool.query(
        `SELECT id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, time_slot, value
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY ${SLOT_ORDER_ASC}`,
        [req.user.id, daily.startDate]
      ),
      pool.query(
        `SELECT value
         FROM readings
         WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
        [req.user.id, monthToDate.startDate, monthToDate.endDate]
      ),
      pool.query(
        `SELECT value
         FROM readings
         WHERE user_id = $1 AND reading_date >= $2 AND reading_date <= $3`,
        [req.user.id, monthly.startDate, monthly.endDate]
      ),
    ]);

    return res.json({
      selectedDate,
      daily: {
        ...daily,
        stats: calculateStats(dailyRes.rows),
        readings: dailyRes.rows,
      },
      monthToDate: {
        ...monthToDate,
        stats: calculateStats(mtdRes.rows),
      },
      monthly: {
        ...monthly,
        stats: calculateStats(monthlyRes.rows),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
