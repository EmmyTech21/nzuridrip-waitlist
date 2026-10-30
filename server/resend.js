// Tiny Resend client using fetch, so there is no extra package to install.
// Docs: https://resend.com/docs/api-reference/emails/send-email

const API = "https://api.resend.com";

function headers() {
  return {
    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    "Content-Type": "application/json"
  };
}

function message({ to, subject, html, text }) {
  return {
    from: process.env.EMAIL_FROM,
    to: [to],
    subject,
    html,
    text,
    reply_to: process.env.EMAIL_REPLY_TO || undefined
  };
}

export async function sendEmail(mail) {
  const res = await fetch(`${API}/emails`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(message(mail))
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return res.json();
}

// Up to 100 emails per call. Used by scripts/send-launch.mjs.
export async function sendBatch(mails) {
  const res = await fetch(`${API}/emails/batch`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(mails.map(message))
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return res.json();
}
