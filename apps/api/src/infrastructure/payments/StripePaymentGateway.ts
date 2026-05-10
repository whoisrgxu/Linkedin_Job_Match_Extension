import type {
  CheckoutSession,
  CheckoutSessionRequest,
  PaymentGateway
} from "../../domain/contracts/PaymentGateway";

export class StripePaymentGateway implements PaymentGateway {
  constructor(private readonly secretKey: string) {}

  async createCheckoutSession(input: CheckoutSessionRequest): Promise<CheckoutSession> {
    const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        "content-type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        mode: "subscription",
        "line_items[0][price]": input.priceId,
        "line_items[0][quantity]": "1",
        customer_email: input.customerEmail,
        success_url: input.successUrl,
        cancel_url: input.cancelUrl
      }).toString()
    });

    if (!response.ok) {
      throw new Error(`Stripe checkout session failed with ${response.status}.`);
    }

    const data = (await response.json()) as { url?: string };
    if (!data.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    return {
      checkoutUrl: data.url
    };
  }
}

