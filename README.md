# Sweety — Blood Glucose Tracker

A full-stack blood glucose tracker built with **Node.js, Express, PostgreSQL, and React (Vite)**. Patients can sign up, log in, record up to 4 blood glucose readings per day across 4 time slots, and view Daily, Month-to-date, and Monthly reports.

## Tech Stack
- **Frontend:** React, Vite, React Router, Tailwind CSS
- **Backend:** Node.js, Express, `pg` (PostgreSQL), `bcrypt`, `jsonwebtoken`
- **Database:** PostgreSQL
- **Tests:** Node.js built-in test runner (`node --test`)

## Prerequisites
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)

## 1. Database Setup
Create a PostgreSQL database named `sweety_db` and run the schema file:

```bash
psql -U postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -d sweety_db -f server/src/db/schema.sql
```

## 2. Backend Setup
```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill in your local PostgreSQL credentials and a JWT secret:
```bash
cp .env.example .env
```

Seed the database with a demo user and sample readings (covering today, earlier this month, and the previous month):
```bash
npm run seed
```

**Demo Account Credentials:**
- **Email:** `demo@sweety.app`
- **Password:** `password123`

Start the backend server (runs on `http://localhost:5000`):
```bash
npm run dev
```

## 3. Frontend Setup
Open a second terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

## 4. Running Tests
```bash
cd server
npm test
```

Tests cover:
- Reading validation rules (required value, whole number 40–600 mg/dl, future date rejection, duplicate slot error formatting)
- Report date-range calculations (Daily, Month-to-date, Monthly including January-to-December year rollover)
- Summary statistics (highest, lowest, average rounded to 1 decimal, and empty state)

## Notes

### Assumptions
- **Date & Timezone:** Readings are stored as calendar dates (`DATE` in PostgreSQL) and formatted as `YYYY-MM-DD` strings to avoid UTC/local timezone shifting. "Future date" validation compares against the local server/browser calendar date.
- **Max 4 readings vs. Duplicate slot:** Since there are 4 fixed slots per day, if a user already has 4 readings on a date, adding another returns `"You can add only 4 readings per day."` If fewer than 4 exist and the chosen slot is already taken, it returns `"You already have a/an <slot> reading for this date."`
- **Authentication:** JWT tokens are stored in `localStorage` for simplicity and sent in the `Authorization: Bearer <token>` header.

### What I Would Improve With More Time
- Move JWT storage to `HttpOnly` cookies with refresh tokens for stronger XSS protection.
- Add pagination (`?page=1&limit=20`) and date-range filters to the Readings list.
- Add a monthly glucose trend line chart (Recharts) on the Reports page.
- Add React Testing Library tests for the reading form and end-to-end API tests using a dedicated test database.
