const bcrypt = require('bcrypt');
const pool = require('./pool');

function formatDate(dt) {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function seed() {
  try {
    const demoEmail = 'demo@sweety.app';
    const demoPassword = 'password123';
    const passwordHash = await bcrypt.hash(demoPassword, 10);

    const userRes = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email`,
      ['Demo Patient', demoEmail, passwordHash]
    );

    const userId = userRes.rows[0].id;

    // Build dynamic dates relative to today so Daily, Month-to-date, and Monthly reports always have data
    const now = new Date();
    const today = formatDate(now);
    const yesterday = formatDate(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 1)));
    const earlyMonth = formatDate(new Date(now.getFullYear(), now.getMonth(), 2));
    const prevMonthMid = formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 15));
    const prevMonthEarly = formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 5));

    const sampleReadings = [
      // Today (Daily + Month-to-date)
      [today, 'Morning (fasting)', 109],
      [today, 'After breakfast', 146],
      [today, 'After lunch', 142],

      // Earlier this month (Month-to-date)
      [yesterday, 'Morning (fasting)', 104],
      [yesterday, 'After dinner', 134],
      [earlyMonth, 'Morning (fasting)', 112],
      [earlyMonth, 'After lunch', 155],

      // Previous month (Monthly report)
      [prevMonthMid, 'Morning (fasting)', 98],
      [prevMonthMid, 'After breakfast', 148],
      [prevMonthMid, 'After lunch', 162],
      [prevMonthMid, 'After dinner', 136],
      [prevMonthEarly, 'Morning (fasting)', 105],
      [prevMonthEarly, 'After dinner', 140],
    ];

    for (const [date, slot, value] of sampleReadings) {
      await pool.query(
        `INSERT INTO readings (user_id, reading_date, time_slot, value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot)
         DO UPDATE SET value = EXCLUDED.value`,
        [userId, date, slot, value]
      );
    }

    console.log('Seed completed successfully!');
    console.log(`Demo Login -> Email: ${demoEmail} | Password: ${demoPassword}`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
