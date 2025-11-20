import "dotenv/config";
import { trpcServer } from "@hono/trpc-server";
import { createContext } from "@osman-boru/api/context";
import { appRouter } from "@osman-boru/api/routers/index";
import { auth } from "@osman-boru/auth";
import { inngestServe } from "@osman-boru/inngest";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { handleWebhook } from "./webhook-handler";

const app = new Hono();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "",
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.use(
  "/trpc/*",
  trpcServer({
    router: appRouter,
    createContext: (_opts, context) => createContext({ context }),
  })
);

app.on(["GET", "PUT", "POST"], "api/inngest", (c) => inngestServe(c));

// Webhook endpoint for triggering pipelines
// Supports all HTTP methods (GET, POST, PUT, DELETE, PATCH)
app.on(
  ["GET", "POST", "PUT", "DELETE", "PATCH"],
  "/api/webhooks/:path",
  handleWebhook
);

app.get("/", (c) => c.text("OK"));

export default app;
