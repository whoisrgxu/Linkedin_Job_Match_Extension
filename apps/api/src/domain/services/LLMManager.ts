import type { JobPosting, AnalysisResult } from "@career-assistant/shared";
import type { ILLMProvider, MatchContext } from "../contracts/ILLMProvider";

export class LLMManager {
  constructor(private readonly provider: ILLMProvider) {}

  async analyze(
    job: JobPosting,
    scrubbedResumeText: string,
    context: MatchContext
  ): Promise<AnalysisResult> {
    // The prompt chain is intentionally split into:
    // 1. deterministic match signals from our own strategy,
    // 2. the scrubbed primary sources,
    // 3. a constrained response shape for consistent UI rendering.
    // This keeps scoring logic grounded and prevents the provider from inventing
    // context that was not present in the job description or resume text.
    return this.provider.generateAnalysis({
      job,
      scrubbedResumeText,
      context
    });
  }
}

