import { MailConfig } from "@/schemas/mail-config.schema";
import { MailPayload } from "@/schemas/mail-payload.schema";
import nodemailer from "nodemailer";

const isLoopbackHost = (host: string) =>
  /^(localhost|127(\.\d{1,3}){3}|::1)$/i.test(host.trim());

export function createTransport(config: MailConfig) {
  // Proton Bridge runs on this machine with a self-signed certificate.
  // Any other server must use TLS with a valid certificate.
  const isLocal = isLoopbackHost(config.host);

  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure && !isLocal,
    auth: {
      user: config.user,
      pass: config.password,
    },
    tls: {
      rejectUnauthorized: !isLocal,
    },
  });
}

export async function sendMail(config: MailConfig, payload: MailPayload) {
  const transporter = createTransport(config);
  return transporter.sendMail({
    from: payload.from,
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
  });
}

export async function verifyConnection(config: MailConfig) {
  try {
    const transporter = createTransport(config);
    const status = await transporter.verify();
    return status;
  } catch (err: any) {
    console.error(err);
    throw new Error(err.message);
  }
}
