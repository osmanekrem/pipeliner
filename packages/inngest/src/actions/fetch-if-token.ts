import { getSubscriptionToken } from "@inngest/realtime";
import { ifChannel } from "../channels";
import { inngestClientBrowser } from "../client-browser";

export async function fetchIfToken() {
  const token = await getSubscriptionToken(inngestClientBrowser, {
    channel: ifChannel().name,
    topics: ["status"],
  });
  return token;
}
