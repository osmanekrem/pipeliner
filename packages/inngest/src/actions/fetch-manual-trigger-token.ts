import { getSubscriptionToken } from "@inngest/realtime";
import { inngestClientBrowser } from "../client-browser";

export async function fetchManualTriggerToken() {
  const token = await getSubscriptionToken(inngestClientBrowser, {
    channel: "manual-trigger-execution",
    topics: ["status"],
  });
  return token;
}

