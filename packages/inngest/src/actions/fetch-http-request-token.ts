import { getSubscriptionToken } from "@inngest/realtime";
import { inngestClientBrowser } from "../client-browser";
export async function fetchHttpRequestToken() {
  const token = await getSubscriptionToken(inngestClientBrowser, {
    channel: "http-request-execution",
    topics: ["status"],
  });
  return token;
}

