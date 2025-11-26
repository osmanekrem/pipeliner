import { getSubscriptionToken } from "@inngest/realtime";
import { geminiChannel } from "../channels";
import { inngestClientBrowser } from "../client-browser";
export async function fetchGeminiToken() {
  const token = await getSubscriptionToken(inngestClientBrowser, {
    channel: geminiChannel().name,
    topics: ["status"],
  });
  return token;
}
