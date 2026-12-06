/**
 * @copyright SpellWare
 * @license Naomi's Public License
 * @author Naomi Carrigan
 */

import { postWebhook } from "./postWebhook.js";

const errorAccentColour = 15_277_667;
const debugAccentColour = 9_807_270;
const infoAccentColour = 3_447_003;
const warnAccentColour = 16_705_372;
const fallbackAccentColour = 10_181_046;

const maxAppNameLength = 100;
const maxLogMessageLength = 3000;
const maxScopeLength = 200;
const maxErrorMessageLength = 1000;
const maxStackLength = 1800;

/**
 * Options for the pipeError function.
 */
interface PipeErrorOptions {

  /**
   * The name of the application.
   */
  appName: string;

  /**
   * The message to log.
   */
  message: string;

  /**
   * The context in which the error occurred.
   */
  scope: string;

  /**
   * The error stack trace.
   */
  stack: string;
}

/**
 * Options for creating the Discord error payload.
 */
interface DiscordErrorPayloadOptions {

  /**
   * The name of the application.
   */
  appName: string;

  /**
   * The error message.
   */
  message: string;

  /**
   * The context in which the error occurred.
   */
  scope: string;

  /**
   * The error stack trace.
   */
  stack: string;
}

/**
 * Shortens text so the whole message stays inside Discord's
 * 4,000 character limit for Components V2 text.
 * @param text - The text to shorten.
 * @param maxLength - The maximum number of characters to keep.
 * @returns The original text, or a truncated copy ending in an ellipsis.
 */
const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 1)}…`;
};

/**
 * Picks the accent colour for a log level.
 * @param level - The level of the log.
 * @returns The accent colour as a decimal integer.
 */
const getAccentColour = (level: string): number => {
  switch (level.toLowerCase()) {
    case "error": {
      return errorAccentColour;
    }
    case "warn":
    case "warning": {
      return warnAccentColour;
    }
    case "info": {
      return infoAccentColour;
    }
    case "debug": {
      return debugAccentColour;
    }
    default: {
      return fallbackAccentColour;
    }
  }
};

/**
 * Creates a Section with the error header image.
 * @param appName - The name of the application.
 * @returns The Section component.
 */
const createMediaContainer = (appName: string): Record<string, unknown> => {
  return {
    accessory: {
      description: null,
      media:       {
        url: "https://cdn.spellware.dev/error.jpeg",
      },
      spoiler: false,
      type:    11,
    },
    components: [
      {
        content: `# Error in ${truncate(appName, maxAppNameLength)}`,
        type:    10,
      },
    ],
    type: 9,
  };
};

/**
 * Creates a Discord Components V2 payload with a container layout
 * for log notifications.
 * @param appName - The name of the application.
 * @param message - The message to log.
 * @param level - The level of the log, used for the accent colour.
 * @returns The top-level components for the webhook.
 */
const createDiscordLogComponents = (
  appName: string,
  message: string,
  level: string,
): Array<Record<string, unknown>> => {
  return [
    {
      // eslint-disable-next-line @typescript-eslint/naming-convention -- Discord API property.
      accent_color: getAccentColour(level),
      components:   [
        {
          content: `### ${truncate(appName, maxAppNameLength)}\n-# ${level.toUpperCase()}`,
          type:    10,
        },
        {
          divider: true,
          spacing: 1,
          type:    14,
        },
        {
          content: truncate(message, maxLogMessageLength),
          type:    10,
        },
      ],
      spoiler: false,
      type:    17,
    },
  ];
};

/**
 * Creates a Discord Components V2 payload with a container layout
 * for error notifications.
 * @param options - The error details for the payload.
 * @returns The top-level components for the webhook.
 */
const createDiscordErrorComponents = (
  options: DiscordErrorPayloadOptions,
): Array<Record<string, unknown>> => {
  const { appName, message, scope, stack } = options;
  return [
    {
      // eslint-disable-next-line @typescript-eslint/naming-convention -- Discord API property.
      accent_color: errorAccentColour,
      components:   [
        createMediaContainer(appName),
        {
          divider: true,
          spacing: 1,
          type:    14,
        },
        {
          content: `## Scope\n\n${truncate(scope, maxScopeLength)}`,
          type:    10,
        },
        {
          divider: true,
          spacing: 1,
          type:    14,
        },
        {
          content: `## Error Details\n\n### Message\n\n\`\`\`\n${truncate(message, maxErrorMessageLength)}\n\`\`\`\n\n### Stack\n\n\`\`\`\n${truncate(stack, maxStackLength)}\n\`\`\``,
          type:    10,
        },
      ],
      spoiler: false,
      type:    17,
    },
  ];
};

/**
 * Pipes a log message to Discord. Logs with the "error" level go to
 * the error webhook, and everything else goes to the log webhook.
 * @param appName - The name of the application.
 * @param message - The message to log.
 * @param level - The level of the log, used for routing and colour.
 */
const pipeLog = async(
  appName: string,
  message: string,
  level: string,
): Promise<void> => {
  const webhookUrl = level.toLowerCase() === "error"
    ? process.env.ERROR_WEBHOOK_URL
    : process.env.LOG_WEBHOOK_URL;
  if (webhookUrl === undefined) {
    return;
  }
  await postWebhook(
    webhookUrl,
    createDiscordLogComponents(appName, message, level),
  );
};

/**
 * Pipes an error to the error webhook in Discord.
 * @param options - The error details including app name, message, scope, and stack trace.
 */
const pipeError = async(options: PipeErrorOptions): Promise<void> => {
  const { appName, message, scope, stack } = options;
  const webhookUrl = process.env.ERROR_WEBHOOK_URL;
  if (webhookUrl === undefined) {
    return;
  }
  await postWebhook(
    webhookUrl,
    createDiscordErrorComponents({ appName, message, scope, stack }),
  );
};

export { pipeError, pipeLog };
