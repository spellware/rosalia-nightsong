/**
 * @copyright SpellWare
 * @license Naomi's Public License
 * @author Naomi Carrigan
 */

const componentsV2Flag = 32_768;

/**
 * Sends a Components V2 payload to a Discord webhook.
 * @param webhookUrl - The URL of the Discord webhook.
 * @param components - The top-level components to send.
 */
export const postWebhook = async(
  webhookUrl: string,
  components: Array<Record<string, unknown>>,
): Promise<void> => {
  const url = new URL(webhookUrl);
  url.searchParams.set("with_components", "true");
  await fetch(url, {
    body: JSON.stringify({
      // eslint-disable-next-line @typescript-eslint/naming-convention -- Discord API property.
      allowed_mentions: { parse: [] },
      components:       components,
      flags:            componentsV2Flag,
    }),
    headers: {
      // eslint-disable-next-line @typescript-eslint/naming-convention -- Standard header.
      "Content-Type": "application/json",
    },
    method: "POST",
  });
};
