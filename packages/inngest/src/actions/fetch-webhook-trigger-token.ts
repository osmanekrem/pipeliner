import { getSubscriptionToken } from "@inngest/realtime";
import { inngestClientBrowser } from "../client-browser";

export async function fetchWebhookTriggerToken() {
  const token = await getSubscriptionToken(inngestClientBrowser, {
    channel: "webhook-trigger-execution",
    topics: ["status"],
  });
  return token;
}

