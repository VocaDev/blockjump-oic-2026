// Outgoing mail (server only). SMTP_HOST/PORT/USER/PASS/FROM; locally the compose `mailpit` service catches everything
// (http://localhost:8025). With no SMTP_HOST nothing leaves the machine: the app logs that a code was "sent" (never the code).
import nodemailer from "nodemailer";

export type Mail = { to: string; subject: string; text: string };

export async function sendMail(mail: Mail): Promise<void> {
  const host = process.env.SMTP_HOST;
  if (!host) {
    console.log(`[mail] SMTP_HOST is not set: code sent to ${mail.to} (not really sent)`);
    return;
  }
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const transport = nodemailer.createTransport({
    host, port, secure: port === 465,
    ...(user ? { auth: { user, pass: process.env.SMTP_PASS ?? "" } } : {}),
    connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 15_000,
  });
  try {
    await transport.sendMail({ from: process.env.SMTP_FROM || "Ura <no-reply@ura.local>", ...mail });
    console.log(`[mail] code sent to ${mail.to}`);
  } finally {
    transport.close();
  }
}
