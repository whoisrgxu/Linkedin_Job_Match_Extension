import type { PaymentGateway } from "../../domain/contracts/PaymentGateway";

interface CreateCheckoutSessionInput {
  email: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}

export class CreateCheckoutSessionUseCase {
  constructor(private readonly paymentGateway: PaymentGateway) {}

  async execute(input: CreateCheckoutSessionInput) {
    return this.paymentGateway.createCheckoutSession({
      customerEmail: input.email,
      priceId: input.priceId,
      successUrl: input.successUrl,
      cancelUrl: input.cancelUrl
    });
  }
}

