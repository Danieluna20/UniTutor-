import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

type Mail = { to: string; subject: string; html: string; text: string };

const DEMO_DOMAINS = [".test", ".example", ".invalid", ".localhost"];

let transport: Transporter | null | undefined;

function getTransport() {
  if (transport !== undefined) return transport;
  const host = process.env.SMTP_HOST;
  transport = host
    ? nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
      })
    : null;
  return transport;
}

/**
 * Envía un correo por SMTP. Sin SMTP configurado (desarrollo) solo lo
 * muestra en la consola. Nunca envía a dominios de prueba (unitutor.test).
 * Devuelve true si se envió (o se registró en consola) sin errores.
 */
export async function sendMail(mail: Mail) {
  const domain = mail.to.split("@")[1] ?? "";
  if (DEMO_DOMAINS.some((suffix) => domain.endsWith(suffix))) {
    console.info(`[correo omitido: dominio de prueba] ${mail.to} · ${mail.subject}`);
    return true;
  }
  const smtp = getTransport();
  if (!smtp) {
    console.info(`[correo sin SMTP] Para: ${mail.to}\nAsunto: ${mail.subject}\n${mail.text}\n`);
    return true;
  }
  try {
    await smtp.sendMail({ from: process.env.EMAIL_FROM ?? "UniTutor <no-reply@unitutor.app>", ...mail });
    return true;
  } catch (error) {
    console.error(`No se pudo enviar el correo a ${mail.to}:`, error);
    return false;
  }
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

/** Plantilla HTML simple con los colores de UniTutor. */
export function mailLayout({ title, lines, cta }: { title: string; lines: string[]; cta?: { label: string; href: string } }) {
  const body = lines.map((line) => `<p style="margin:0 0 12px;font-size:14px;line-height:1.5;">${escape(line)}</p>`).join("");
  const button = cta
    ? `<p style="margin:20px 0 0;"><a href="${escape(cta.href)}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 24px;border-radius:12px;">${escape(cta.label)}</a></p>`
    : "";
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#f9fafb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px;"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
<tr><td style="background:#4f46e5;padding:18px 24px;color:#ffffff;font-size:20px;font-weight:bold;">UniTutor</td></tr>
<tr><td style="padding:24px;"><h1 style="margin:0 0 12px;font-size:19px;">${escape(title)}</h1>${body}${button}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [title, "", ...lines, cta ? `\n${cta.label}: ${cta.href}` : ""].join("\n");
  return { html, text };
}
