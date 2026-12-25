
import ejs from 'ejs';
import path from 'node:path';
import { config } from '../config';
import type { Appointment } from '../models/appointmentModel';

async function render(
  template: string,
  data: Record<string, unknown>
): Promise<string> {
  return ejs.renderFile(
    path.join(config.viewsDir, 'emails', `${template}.ejs`),
    data
  );
}

interface MailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export function isMailConfigured(): boolean {
  return Boolean(config.brevo.apiKey && config.brevo.from);
}

/** Send email using the Brevo HTTPS API. */
async function send(options: MailOptions): Promise<boolean> {
  if (!isMailConfigured()) {
    console.warn('[mail] Brevo is not configured. Email not sent.');
    return false;
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': config.brevo.apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: config.brevo.fromName,
          email: config.brevo.from,
        },
        to: [{ email: options.to }],
        subject: options.subject,
        htmlContent: options.html,
        textContent: options.text,
        ...(options.replyTo
          ? { replyTo: { email: options.replyTo } }
          : {}),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`[mail] Brevo API error (${response.status}):`, error);
      return false;
    }

    console.log(`[mail] Email sent to ${options.to}`);
    return true;
  } catch (error) {
    console.error('[mail] Brevo email sending failed:', error);
    return false;
  }
}

export function formatDateNl(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);

  return new Intl.DateTimeFormat('nl-NL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d, 12)));
}

export async function sendContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<boolean> {
  const html = await render('contact', input);

  return send({
    to: config.site.ownerEmail,
    replyTo: input.email,
    subject: `Nieuw bericht via de website van ${input.name}`,
    html,
    text: `Van: ${input.name} <${input.email}>\n\n${input.message}`,
  });
}

export async function sendAppointmentMails(
  appointment: Appointment
): Promise<boolean> {
  const data = {
    a: appointment,
    dateNl: formatDateNl(appointment.date),
    site: config.site,
  };

  const [customerHtml, ownerHtml] = await Promise.all([
    render('appointment-customer', data),
    render('appointment-owner', data),
  ]);

  const when = `${data.dateNl} om ${appointment.time}`;
  const meet = appointment.meetLink
    ? `\nGoogle Meet: ${appointment.meetLink}`
    : '';

  const customerSent = await send({
    to: appointment.email,
    replyTo: config.site.ownerEmail,
    subject: `Bevestiging: kennismaking met ${config.site.name} op ${data.dateNl} om ${appointment.time}`,
    html: customerHtml,
    text: `Hoi ${appointment.name},\n\nJe afspraak staat gepland op ${when}.${meet}\n\nTot dan!\n${config.site.name}`,
  });

  await send({
    to: config.site.ownerEmail,
    replyTo: appointment.email,
    subject: `Nieuwe afspraak: ${appointment.name} (${appointment.company}) op ${data.dateNl} om ${appointment.time}`,
    html: ownerHtml,
    text: `Nieuwe afspraak van ${appointment.name} <${appointment.email}>, tel. ${appointment.phone}, op ${when}.${meet}`,
  });

  return customerSent;
}
