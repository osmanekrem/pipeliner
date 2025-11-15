import { Inngest } from "inngest";

// Client-side client without middleware (to avoid Node.js dependencies in browser)
export const inngestClientBrowser = new Inngest({
  id: "osman-boru",
});

