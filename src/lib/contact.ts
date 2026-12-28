import {
  FROM_EMAIL,
  RESEND_API_KEY,
  TO_EMAIL,
  TURNSTILE_SECRET_KEY,
  TURNSTILE_SITE_KEY,
} from 'astro:env/server';
import { Resend } from 'resend';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const MIN_FILL_TIME_MS = 3000;

async function passesTurnstile(token: string): Promise<boolean> {
  if (!TURNSTILE_SITE_KEY || !TURNSTILE_SECRET_KEY) {
    console.warn('Contact form: Turnstile keys are not set, check skipped');
    return true;
  }
  if (!token) return false;

  const response = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      body: new URLSearchParams({
        secret: TURNSTILE_SECRET_KEY,
        response: token,
      }),
      signal: AbortSignal.timeout(5000),
    }
  );
  const result = await response.json();
  return result.success === true;
}

/** Returns why a submission looks automated, or null if it looks genuine. */
async function findSpamReason(data: FormData): Promise<string | null> {
  if (data.get('contact_reference') !== '') return 'hidden field';

  const renderedAt = Number(data.get('rendered_at'));
  if (!renderedAt || Date.now() - renderedAt < MIN_FILL_TIME_MS) {
    return 'sent too fast';
  }

  const token = String(data.get('cf-turnstile-response') ?? '');
  return (await passesTurnstile(token)) ? null : 'Turnstile';
}

/** Sends a contact form submission. Returns whether the email was accepted. */
export async function sendContactEmail(data: FormData): Promise<boolean> {
  const name = String(data.get('name') ?? '');
  const email = String(data.get('email') ?? '');
  const message = String(data.get('message') ?? '');

  if (!RESEND_API_KEY || !FROM_EMAIL) {
    console.error('Contact form: RESEND_API_KEY or FROM_EMAIL is not set');
    return false;
  }

  try {
    const spamReason = await findSpamReason(data);
    if (spamReason) {
      console.warn(`Contact form: blocked (${spamReason})`);
      return false;
    }

    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL || FROM_EMAIL,
      subject: 'New contact from AnfryDev',
      html: `<p>Name: ${escapeHtml(name)}</p><p>Email: ${escapeHtml(email)}</p><p>Message: ${escapeHtml(message)}</p>`,
      text: `Name: ${name} Email: ${email} message: ${message}`,
    });
    if (error) console.error('Contact form: Resend error', error);
    return !error;
  } catch (error) {
    console.error('Contact form: sending failed', error);
    return false;
  }
}
