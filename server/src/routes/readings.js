const express = require('express');
const pool = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const {
  validateReadingInput,
  getDuplicateSlotMessage,
} = require('../utils/validators');

const router = express.Router();
router.use(authMiddleware);

const SLOT_ORDER_DESC = `
  CASE time_slot
    WHEN 'After dinner' THEN 4
    WHEN 'After lunch' THEN 3
    WHEN 'After breakfast' THEN 2
    WHEN 'Morning (fasting)' THEN 1
    ELSE 0
  END DESC
`;

// GET /api/readings
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id,
              TO_CHAR(reading_date, 'YYYY-MM-DD') AS date,
              time_slot,
              value
       FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, ${SLOT_ORDER_DESC}`,
      [req.user.id]
    );
    return res.json({ readings: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/readings
router.post('/', async (req, res, next) => {
  try {
    const check = validateReadingInput(req.body);
    if (!check.valid) {
      return res.status(400).json({ error: check.error });
    }

    const { date, time_slot, value } = check.data;

    const existing = await pool.query(
      `SELECT id, time_slot
       FROM readings
       WHERE user_id = $1 AND reading_date = $2`,
      [req.user.id, date]
    );

    if (existing.rows.length >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    const hasSlot = existing.rows.some((row) => row.time_slot === time_slot);
    if (hasSlot) {
      return res.status(400).json({ error: getDuplicateSlotMessage(time_slot) });
    }

    const inserted = await pool.query(
      `INSERT INTO readings (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, time_slot, value`,
      [req.user.id, date, time_slot, value]
    );

    return res.status(201).json({ reading: inserted.rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/readings/:id
router.put('/:id', async (req, res, next) => {
  try {
    const readingId = Number(req.params.id);
    if (!Number.isInteger(readingId)) {
      return res.status(400).json({ error: 'Invalid reading ID.' });
    }

    const current = await pool.query(
      'SELECT id FROM readings WHERE id = $1 AND user_id = $2',
      [readingId, req.user.id]
    );
    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    const check = validateReadingInput(req.body);
    if (!check.valid) {
      return res.status(400).json({ error: check.error });
    }

    const { date, time_slot, value } = check.data;

    const others = await pool.query(
      `SELECT id, time_slot
       FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
      [req.user.id, date, readingId]
    );

    if (others.rows.length >= 4) {
      return res.status(400).json({ error: 'You can add only 4 readings per day.' });
    }

    const hasSlot = others.rows.some((row) => row.time_slot === time_slot);
    if (hasSlot) {
      return res.status(400).json({ error: getDuplicateSlotMessage(time_slot) });
    }

    const updated = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING id, TO_CHAR(reading_date, 'YYYY-MM-DD') AS date, time_slot, value`,
      [date, time_slot, value, readingId, req.user.id]
    );

    return res.json({ reading: updated.rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/readings/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const readingId = Number(req.params.id);
    if (!Number.isInteger(readingId)) {
      return res.status(400).json({ error: 'Invalid reading ID.' });
    }

    const deleted = await pool.query(
      'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
      [readingId, req.user.id]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: 'Reading not found.' });
    }

    return res.json({ message: 'Reading deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
