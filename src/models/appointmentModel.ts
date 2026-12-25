
import { pool } from '../database/connection';

/** Een geboekte afspraak (kennismakingsgesprek). */
export interface Appointment {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  businessType: string;
  hasWebsite: 'ja' | 'nee';
  goal: string;
  date: string;
  time: string;
  meetLink: string | null;
  eventId: string | null;
}

/** Haal alle geboekte tijden van een datum op. */
export async function takenTimes(date: string): Promise<string[]> {
  const result = await pool.query(
    `SELECT to_char(appointment_time, 'HH24:MI') AS time
     FROM appointments
     WHERE appointment_date = $1`,
    [date]
  );

  return result.rows.map((row: { time: string }) => row.time);
}

/** Sla een nieuwe afspraak op. Geeft false terug als het tijdstip al bezet is. */
export async function add(appointment: Appointment): Promise<boolean> {
  try {
    await pool.query(
      `INSERT INTO appointments (
        id, created_at, name, email, phone, company,
        business_type, has_website, goal, appointment_date,
        appointment_time, meet_link, event_id
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
      )`,
      [
        appointment.id,
        appointment.createdAt,
        appointment.name,
        appointment.email,
        appointment.phone,
        appointment.company,
        appointment.businessType,
        appointment.hasWebsite,
        appointment.goal,
        appointment.date,
        appointment.time,
        appointment.meetLink,
        appointment.eventId,
      ]
    );

    return true;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    ) {
      return false;
    }

    throw error;
  }
}

/** Werk de Meet-gegevens van een afspraak bij. */
export async function update(
  id: string,
  patch: Partial<Appointment>
): Promise<void> {
  await pool.query(
    `UPDATE appointments
     SET meet_link = COALESCE($2, meet_link),
         event_id = COALESCE($3, event_id)
     WHERE id = $1`,
    [id, patch.meetLink ?? null, patch.eventId ?? null]
  );
}
