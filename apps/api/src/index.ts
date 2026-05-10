import { Hono } from "hono";
import { cors } from "hono/cors";
import { serve } from "@hono/node-server";
import { createContainer } from "./container";
import { createAnalysisRouter } from "./infrastructure/http/routes/analysis";
import { createBillingRouter } from "./infrastructure/http/routes/billing";

const container = createContainer();
const app = new Hono();

app.use("/*", cors());
app.get("/", (context) =>
  context.json({
    name: "LinkedIn Career Assistant API",
    status: "ok"
  })
);

app.route(
  "/api",
  createAnalysisRouter({
    analyzeJobMatchUseCase: container.analyzeJobMatchUseCase
  })
);

app.route(
  "/api/billing",
  createBillingRouter({
    createCheckoutSessionUseCase: container.createCheckoutSessionUseCase,
    stripePriceId: container.env.stripePriceId,
    checkoutSuccessUrl: container.env.checkoutSuccessUrl,
    checkoutCancelUrl: container.env.checkoutCancelUrl
  })
);

if (import.meta.url === `file://${process.argv[1]}`) {
  serve({
    fetch: app.fetch,
    port: 8787
  });
}

export default app;
