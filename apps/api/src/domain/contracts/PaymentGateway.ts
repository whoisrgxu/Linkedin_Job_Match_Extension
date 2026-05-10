export interface CheckoutSessionRequest {
  customerEmail: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSession {
  checkoutUrl: string;
}

export interface PaymentGateway {
  createCheckoutSession(input: CheckoutSessionRequest): Promise<CheckoutSession>;
}

