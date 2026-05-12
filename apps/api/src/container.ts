import { AnalyzeJobMatchUseCase } from "./application/use-cases/AnalyzeJobMatchUseCase";
import { CreateCheckoutSessionUseCase } from "./application/use-cases/CreateCheckoutSessionUseCase";
import type { ILLMProvider } from "./domain/contracts/ILLMProvider";
import type { PaymentGateway } from "./domain/contracts/PaymentGateway";
import type { ResumeRepository } from "./domain/contracts/ResumeRepository";
import type { UserRepository } from "./domain/contracts/UserRepository";
import { LLMManager } from "./domain/services/LLMManager";
import { MatchingEngine } from "./domain/services/MatchingEngine";
import { PrivacyService } from "./domain/services/PrivacyService";
import { DefaultMatchStrategy } from "./domain/strategies/DefaultMatchStrategy";
import { loadEnv } from "./infrastructure/config/env";
import { InMemoryResumeRepository } from "./infrastructure/database/InMemoryResumeRepository";
import { InMemoryUserRepository } from "./infrastructure/database/InMemoryUserRepository";
import { SupabaseResumeRepository } from "./infrastructure/database/SupabaseResumeRepository";
import { SupabaseUserRepository } from "./infrastructure/database/SupabaseUserRepository";
import { FallbackLLMProvider } from "./infrastructure/llm/FallbackLLMProvider";
import { GeminiLLMProvider } from "./infrastructure/llm/GeminiLLMProvider";
import { StripePaymentGateway } from "./infrastructure/payments/StripePaymentGateway";
import { StubPaymentGateway } from "./infrastructure/payments/StubPaymentGateway";

export function createContainer() {
  const env = loadEnv();

  // Every vendor-specific dependency is chosen here and then passed inward
  // through interfaces. The rest of the codebase only sees abstractions.
  const llmProvider: ILLMProvider = env.geminiApiKey
    ? new GeminiLLMProvider(env.geminiApiKey, env.geminiModel)
    : new FallbackLLMProvider();

  const userRepository: UserRepository =
    env.supabaseUrl && env.supabaseServiceRoleKey
      ? SupabaseUserRepository.create(env.supabaseUrl, env.supabaseServiceRoleKey)
      : new InMemoryUserRepository();

  const resumeRepository: ResumeRepository =
    env.supabaseUrl && env.supabaseServiceRoleKey
      ? SupabaseResumeRepository.create(env.supabaseUrl, env.supabaseServiceRoleKey)
      : new InMemoryResumeRepository();

  const paymentGateway: PaymentGateway = env.stripeSecretKey
    ? new StripePaymentGateway(env.stripeSecretKey)
    : new StubPaymentGateway();

  const privacyService = new PrivacyService();
  const llmManager = new LLMManager(llmProvider);
  const matchingEngine = new MatchingEngine(new DefaultMatchStrategy(), llmManager);

  // Use cases form the application boundary for HTTP routes and future jobs,
  // queues, or background workflows.
  return {
    env,
    analyzeJobMatchUseCase: new AnalyzeJobMatchUseCase(
      privacyService,
      matchingEngine,
      userRepository,
      resumeRepository
    ),
    createCheckoutSessionUseCase: new CreateCheckoutSessionUseCase(paymentGateway)
  };
}
