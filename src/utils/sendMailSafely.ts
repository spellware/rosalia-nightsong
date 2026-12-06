/**
 * @copyright SpellWare
 * @license Naomi's Public License
 * @author Naomi Carrigan
 */

import { pipeError } from "../modules/pipeLog.js";
import { sendMail } from "../modules/sendMail.js";

/**
 * Sends an email without ever throwing. A failed delivery is reported
 * to the error webhook instead, since the email is the thing that broke.
 * @param subject - The subject of the email.
 * @param body - The text content of the email.
 */
export const sendMailSafely = async(
  subject: string,
  body: string,
): Promise<void> => {
  try {
    await sendMail(subject, body);
  } catch (error) {
    const isError = error instanceof Error;
    await pipeError({
      appName: "Rosalia Nightsong",
      message: isError
        ? error.message
        : JSON.stringify(error),
      scope: `Email delivery failed: ${subject}`,
      stack: isError
        ? error.stack ?? "No stack trace available"
        : "No stack trace available (not an Error instance)",
    }).catch(() => {
      return undefined;
    });
  }
};
