/**
 * @copyright nhcarrigan
 * @license Naomi's Public License
 * @author Naomi Carrigan
 */

import { pipeError } from "../modules/pipeLog.js";
import { sendMailSafely } from "./sendMailSafely.js";

/**
 * Forwards an error to the error webhook and email.
 * @param error - The error to forward.
 * @param context - The context in which the error occurred, for logging purposes.
 */
export const errorHandler = async(
  error: unknown,
  context: string,
): Promise<void> => {
  if (error instanceof Error) {
    await pipeError({
      appName: "Rosalia Nightsong",
      message: error.message,
      scope:   context,
      stack:   error.stack ?? "No stack trace available",
    });
    await sendMailSafely(
      `[ERROR] ${context}: ${error.message}`,
      JSON.stringify(error, null, 2),
    );
    return;
  }
  await pipeError({
    appName: "Rosalia Nightsong",
    message: JSON.stringify(error),
    scope:   context,
    stack:   "No stack trace available (not an Error instance)",
  });
  await sendMailSafely(`[ERROR] ${context}`, JSON.stringify(error, null, 2));
};
