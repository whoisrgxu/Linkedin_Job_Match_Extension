import type { AnalysisResult } from "@career-assistant/shared";
import type { ILLMProvider, LLMAnalysisPrompt } from "../../domain/contracts/ILLMProvider";

export class FallbackLLMProvider implements ILLMProvider {
  async generateAnalysis(prompt: LLMAnalysisPrompt): Promise<AnalysisResult> {
    const score = Math.max(35, Math.min(96, prompt.context.baselineScore));

    return {
      score,
      summary:
        "Fallback analysis is active because Gemini is not configured. The score is based on keyword overlap only.",
      strengths: prompt.context.matchedKeywords.slice(0, 4).map((keyword) => `Resume references ${keyword}.`),
      gaps: prompt.context.missingKeywords.slice(0, 4).map((keyword) => ({
        category: "Keyword gap",
        summary: `The resume does not clearly reference ${keyword}.`,
        impact: "medium" as const
      })),
      suggestions: prompt.context.missingKeywords.slice(0, 4).map((keyword) => ({
        title: `Address ${keyword}`,
        detail: `Add concrete evidence of ${keyword} if the experience is genuine and measurable.`
      })),
      keywordCoverage: prompt.context.matchedKeywords
    };
  }
}

