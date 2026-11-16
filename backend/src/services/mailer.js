import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let transporterPromise;

export function getMailer() {
  if (!transporterPromise) {
    const configuredParts = [env.smtpHost, env.smtpUser, env.smtpPass].filter(Boolean).length;
    const createTransport = async () => {
      if (configuredParts > 0 && configuredParts < 3) {
        throw new Error('SMTP_HOST, SMTP_USER, and SMTP_PASS must all be configured together');
      }
      if (configuredParts === 3) {
        const transporter = nodemailer.createTransport({
          host: env.smtpHost,
          port: env.smtpPort,
          secure: env.smtpSecure,
          auth: { user: env.smtpUser, pass: env.smtpPass },
        });
        await transporter.verify();
        logger.info('Configured SMTP transport verified');
        return { transporter, ethereal: false };
      }
      const account = await nodemailer.createTestAccount();
      logger.info('Temporary Ethereal test account created');
      return {
        transporter: nodemailer.createTransport({
          host: account.smtp.host,
          port: account.smtp.port,
          secure: account.smtp.secure,
          auth: { user: account.user, pass: account.pass },
        }),
        ethereal: true,
      };
    };
    transporterPromise = createTransport().catch((error) => {
      transporterPromise = undefined;
      throw error;
    });
  }
  return transporterPromise;
}
