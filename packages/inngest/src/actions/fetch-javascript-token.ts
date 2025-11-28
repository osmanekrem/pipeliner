import { getSubscriptionToken } from "@inngest/realtime";
import { javascriptChannel } from "../channels";
import { inngestClientBrowser } from "../client-browser";
export async function fetchJavascriptToken() {
  const token = await getSubscriptionToken(inngestClientBrowser, {
    channel: javascriptChannel().name,
    topics: ["status"],
  });
  return token;
}
