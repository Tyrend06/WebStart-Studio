
import { config } from './config';
import { createApp } from './app';
import { isCalendarConfigured } from './services/calendarService';
import { isMailConfigured } from './services/mailService';

const app = createApp();

const PORT = process.env.PORT || config.port;

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Webdrive Studio draait op poort ${PORT}`);

  if (!isMailConfigured()) {
    console.warn('Let op: e-mail is nog niet ingesteld (SMTP_USER / SMTP_PASS).');
  }

  if (!isCalendarConfigured()) {
    console.warn('Let op: Google Meet is nog niet gekoppeld (GOOGLE_*).');
  }
});
