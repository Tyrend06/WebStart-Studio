
import { pool } from './connection';

export async function initializeDatabase(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      company TEXT NOT NULL,
      business_type TEXT NOT NULL,
      has_website TEXT NOT NULL CHECK (has_website IN ('ja', 'nee')),
      goal TEXT NOT NULL DEFAULT '',
      appointment_date DATE NOT NULL,
      appointment_time TIME NOT NULL,
      meet_link TEXT,
      event_id TEXT,
      CONSTRAINT unique_appointment_slot
        UNIQUE (appointment_date, appointment_time)
    );
  `);

  console.log('[database] PostgreSQL is connected and ready.');
}
