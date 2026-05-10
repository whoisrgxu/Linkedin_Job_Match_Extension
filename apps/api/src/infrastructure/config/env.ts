export interface AppEnv {
  geminiApiKey?: string;
  geminiModel: string;
  supabaseUrl?: string;
  supabaseServiceRoleKey?: string;
  stripeSecretKey?: string;
  stripePriceId?: string;
  checkoutSuccessUrl: string;
  checkoutCancelUrl: string;
}

export function loadEnv(environment: Record<string, string | undefined> = process.env): AppEnv {
  return {
    geminiApiKey: environment.GEMINI_API_KEY,
    geminiModel: environment.GEMINI_MODEL ?? "gemini-1.5-flash",
    supabaseUrl: environment.SUPABASE_URL,
    supabaseServiceRoleKey: environment.SUPABASE_SERVICE_ROLE_KEY,
    stripeSecretKey: environment.STRIPE_SECRET_KEY,
    stripePriceId: environment.STRIPE_PRICE_ID,
    checkoutSuccessUrl:
      environment.CHECKOUT_SUCCESS_URL ?? "http://localhost:3000/success",
    checkoutCancelUrl:
      environment.CHECKOUT_CANCEL_URL ?? "http://localhost:3000/cancel"
  };
}

