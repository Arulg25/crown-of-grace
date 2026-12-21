// Emails are sent through Resend (https://resend.com). Set RESEND_API_KEY in
// Vercel. Without a verified domain, Resend's test sender can only deliver to
// the email address the Resend account was created with, so create the Resend
// account with the admin email, or verify a domain and set EMAIL_FROM.
export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(message: { to: string; subject: string; html: string; text: string }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || "Crown of Grace <onboarding@resend.dev>",
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
  });
  if (!response.ok) {
    throw new Error(`Resend did not send the email (${response.status}): ${await response.text()}`);
  }
}
