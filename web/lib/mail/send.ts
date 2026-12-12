// Outgoing mail (server only), no mail library: one JSON POST. Locally `MAIL_API_URL` is the compose Mailpit service
// (http://mailpit:8025/api/v1/send; the inbox is http://localhost:8025). Production would point this at any transactional
// email HTTP API (adapt the body in this one function). With no MAIL_API_URL nothing is sent: the app only logs "code sent".
export type Mail = { to: string; subject: string; text: string };

export async function sendMail(mail: Mail): Promise<void> {
  const url = process.env.MAIL_API_URL;
  if (!url) {
    console.log(`[mail] MAIL_API_URL is not set: code sent to ${mail.to} (not really sent)`);
    return;
  }
  const from = process.env.MAIL_FROM || "no-reply@ura.local";
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    // Mailpit's schema: https://mailpit.axllent.org/docs/api-v1/ (POST /api/v1/send)
    body: JSON.stringify({ From: { Email: from, Name: "Ura" }, To: [{ Email: mail.to }], Subject: mail.subject, Text: mail.text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`mail API answered ${res.status}`);
  console.log(`[mail] code sent to ${mail.to}`);
}
