import type { AnalysisResult, JobPosting } from "@career-assistant/shared";

export interface MatchContext {
  baselineScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  jobSignals: string[];
}

export interface LLMAnalysisPrompt {
  job: JobPosting;
  scrubbedResumeText: string;
  context: MatchContext;
}

export interface ILLMProvider {
  generateAnalysis(prompt: LLMAnalysisPrompt): Promise<AnalysisResult>;
}

