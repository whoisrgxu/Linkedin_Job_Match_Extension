import { Hono } from "hono";
import type { CreateCheckoutSessionUseCase } from "../../../application/use-cases/CreateCheckoutSessionUseCase";

interface BillingRouteDependencies {
  createCheckoutSessionUseCase: CreateCheckoutSessionUseCase;
  stripePriceId?: string;
  checkoutSuccessUrl: string;
  checkoutCancelUrl: string;
}

export function createBillingRouter(dependencies: BillingRouteDependencies) {
  const router = new Hono();

  router.post("/checkout", async (context) => {
    const body = (await context.req.json()) as { email?: string };
    if (!body.email) {
      return context.json({ error: "Email is required." }, 400);
    }

    if (!dependencies.stripePriceId) {
      return context.json({ error: "Stripe price configuration is missing." }, 500);
    }

    const session = await dependencies.createCheckoutSessionUseCase.execute({
      email: body.email,
      priceId: dependencies.stripePriceId,
      successUrl: dependencies.checkoutSuccessUrl,
      cancelUrl: dependencies.checkoutCancelUrl
    });

    return context.json(session);
  });

  return router;
}

