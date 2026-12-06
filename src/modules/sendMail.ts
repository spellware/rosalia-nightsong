/**
 * @copyright nhcarrigan
 * @license Naomi's Public License
 * @author Naomi Carrigan
 */
import {
  createTransport,
  type MailDefaults,
  type SMTPTransportOptions,
} from "nodemailer";

/**
 * Sends an email.
 * @param subject - The subject of the email.
 * @param body - The text content of the email.
 */
export const sendMail = async(subject: string, body: string): Promise<void> => {
  const options: SMTPTransportOptions = {
    auth: {
      pass: process.env.EMAIL_PASSWORD ?? "",
      type: "login",
      user: "noreply@nhcarrigan.com",
    },
    host:   "mail.nhcarrigan.com",
    // UPDATED: Standard port for STARTTLS
    port:   587,
    // UPDATED: false means "Connect then upgrade via STARTTLS"
    secure: false,
  };
  const defaults: MailDefaults = {
    from: "noreply@nhcarrigan.com",
    to:   "logs@nhcarrigan.com",
  };
  const transport = createTransport(options, defaults);

  await transport.sendMail({
    subject: subject,
    text:    body,
  });
};
