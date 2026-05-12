import type { AnalysisResult, JobPosting } from "@career-assistant/shared";
import type { MatchStrategy } from "../contracts/MatchStrategy";
import { LLMManager } from "./LLMManager";

// The matching engine keeps the sequence explicit:
// strategy builds deterministic evidence first, then the LLM elaborates on it.
export class MatchingEngine {
  constructor(
    private readonly strategy: MatchStrategy,
    private readonly llmManager: LLMManager
  ) {}

  async analyze(job: JobPosting, scrubbedResumeText: string): Promise<AnalysisResult> {
    const context = this.strategy.createContext(job, scrubbedResumeText);
    return this.llmManager.analyze(job, scrubbedResumeText, context);
  }
}
