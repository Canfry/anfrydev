import { FROM_EMAIL, RESEND_API_KEY, TO_EMAIL } from 'astro:env/server';
import { Resend } from 'resend';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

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
