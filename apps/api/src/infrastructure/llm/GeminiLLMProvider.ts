import type { AnalysisResult } from "@career-assistant/shared";
import type { ILLMProvider, LLMAnalysisPrompt } from "../../domain/contracts/ILLMProvider";

// This adapter is the only place that knows how to call Gemini. Swapping to a
// different model provider should leave the use cases and domain untouched.
export class GeminiLLMProvider implements ILLMProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string
  ) {}

  async generateAnalysis(prompt: LLMAnalysisPrompt): Promise<AnalysisResult> {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json"
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: [
                    "You are an ATS-style match analyst.",
                    "Return valid JSON with keys: score, summary, strengths, gaps, suggestions, keywordCoverage.",
                    "Use the deterministic context first, then refine with the job description and scrubbed resume.",
                    // The domain sends grounded match context so the provider can
                    // enrich the result instead of deciding the entire workflow.
                    `Deterministic context: ${JSON.stringify(prompt.context)}`,
                    `Job: ${JSON.stringify(prompt.job)}`,
                    `Scrubbed resume: ${prompt.scrubbedResumeText}`
                  ].join("\n")
                }
              ]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini request failed with ${response.status}.`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Gemini did not return structured analysis content.");
    }

    return JSON.parse(rawText) as AnalysisResult;
  }
}
