
import 'dotenv/config';
import path from 'node:path';

/**
 * Alle instellingen van de website op één plek.
 * Waarden komen uit het .env-bestand of Render Environment Variables.
 */
const ROOT = process.cwd();

const env = (key: string, fallback = ''): string =>
  process.env[key] ?? fallback;

const ownerEmail = env('OWNER_EMAIL', 'marentleynunez@gmail.com');

export const config = {
  root: ROOT,
  viewsDir: path.join(ROOT, 'src', 'views'),
  publicDir: path.join(ROOT, 'public'),
  dataDir: path.join(ROOT, 'data'),
  port: Number(env('PORT', '3000')),
  isProd: env('NODE_ENV') === 'production',

  site: {
    name: 'Webdrive Studio',
    tagline: 'Professionele websites voor dienstverlenende bedrijven',
    baseUrl: env('BASE_URL', 'http://localhost:3000'),
    ownerEmail,
  },

  nav: [
    { label: 'Home', href: '/' },
    { label: 'Portfolio', href: '/portfolio' },
    { label: 'Afspraak', href: '/afspraak' },
    { label: 'Contact', href: '/contact' },
  ],

  social: {
    instagram: env('SOCIAL_INSTAGRAM', 'https://www.instagram.com/'),
    facebook: env('SOCIAL_FACEBOOK', 'https://www.facebook.com/'),
    linkedin: env('SOCIAL_LINKEDIN', 'https://www.linkedin.com/'),
    tiktok: env('SOCIAL_TIKTOK', 'https://www.tiktok.com/'),
  },

  // Brevo transactional email configuration
  brevo: {
    apiKey: env('BREVO_API_KEY'),
    from: env('EMAIL_FROM', 'info@webdrivestudio.com'),
    fromName: env('EMAIL_FROM_NAME', 'Webdrive Studio'),
  },

  // Legacy SMTP configuration (no longer used by the Brevo email service)
  smtp: {
    host: env('SMTP_HOST', 'smtp.gmail.com'),
    port: Number(env('SMTP_PORT', '465')),
    user: env('SMTP_USER'),
    pass: env('SMTP_PASS'),
    from: env('MAIL_FROM') || `Webdrive Studio <${env('SMTP_USER') || ownerEmail}>`,
  },

  google: {
    clientId: env('GOOGLE_CLIENT_ID'),
    clientSecret: env('GOOGLE_CLIENT_SECRET'),
    refreshToken: env('GOOGLE_REFRESH_TOKEN'),
    calendarId: env('GOOGLE_CALENDAR_ID', 'primary'),
  },

  booking: {
    timezone: 'Europe/Amsterdam',
    startHour: 9,
    endHour: 17,
    slotMinutes: 30,
    maxDaysAhead: 60,
    workDays: [1, 2, 3, 4, 5],
  },

  businessTypes: [
    'Auto Rijschool',
    'Motor Rijschool',
    'Anders',
  ] as string[],
};
