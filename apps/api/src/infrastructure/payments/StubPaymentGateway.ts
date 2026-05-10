import type {
  CheckoutSession,
  CheckoutSessionRequest,
  PaymentGateway
} from "../../domain/contracts/PaymentGateway";

export class StubPaymentGateway implements PaymentGateway {
  async createCheckoutSession(_input: CheckoutSessionRequest): Promise<CheckoutSession> {
    return {
      checkoutUrl: "https://example.com/billing-not-configured"
    };
  }
}

