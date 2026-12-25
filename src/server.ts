
import { config } from './config';
import { createApp } from './app';
import { initializeDatabase } from './database/init';
import { isCalendarConfigured } from './services/calendarService';
import { isMailConfigured } from './services/mailService';

async function startServer(): Promise<void> {
  try {
    // Connect to PostgreSQL and create the appointments table.
    await initializeDatabase();

    const app = createApp();
    const PORT = Number(process.env.PORT || config.port);

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Webdrive Studio draait op poort ${PORT}`);

      if (!isMailConfigured()) {
        console.warn('Let op: e-mail is nog niet ingesteld (SMTP_USER / SMTP_PASS).');
      }

      if (!isCalendarConfigured()) {
        console.warn('Let op: Google Meet is nog niet gekoppeld (GOOGLE_*).');
      }
    });
  } catch (error) {
    console.error('[server] Opstarten mislukt:', error);
    process.exit(1);
  }
}

void startServer();
