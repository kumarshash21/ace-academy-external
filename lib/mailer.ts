import nodemailer from "nodemailer";

/** Gmail SMTP sender. Server-side only. Needs SMTP_USER + app password in env. */
export async function sendMail(to: string, subject: string, html: string, text: string) {
  const user = process.env.SMTP_USER;
  const pass = (process.env.SMTP_APP_PASSWORD ?? process.env.apppassword ?? "").replace(/\s+/g, "");
  if (!user || !pass) throw new Error("SMTP not configured (SMTP_USER / app password).");
  const transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
  await transport.sendMail({ from: `"Ace Academy" <${user}>`, to, subject, html, text });
}
