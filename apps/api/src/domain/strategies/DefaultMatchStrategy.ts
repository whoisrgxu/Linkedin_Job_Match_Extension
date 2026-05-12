import type { JobPosting } from "@career-assistant/shared";
import type { MatchStrategy } from "../contracts/MatchStrategy";

const STOP_WORDS = new Set([
  "with",
  "from",
  "that",
  "this",
  "have",
  "your",
  "will",
  "about",
  "into",
  "role",
  "team",
  "years",
  "experience"
]);

function collectKeywords(text: string) {
  const tokens = text.toLowerCase().match(/\b[a-z][a-z0-9+#.-]{2,}\b/g) ?? [];
  return [...new Set(tokens.filter((token) => !STOP_WORDS.has(token)))];
}

// Strategies exist so the project can grow beyond one scoring heuristic without
// rewriting the matching engine. A senior-role strategy could replace this one.
export class DefaultMatchStrategy implements MatchStrategy {
  createContext(job: JobPosting, scrubbedResumeText: string) {
    const jobKeywords = collectKeywords(`${job.title} ${job.description} ${job.skills.join(" ")}`);
    const resumeKeywords = new Set(collectKeywords(scrubbedResumeText));
    const matchedKeywords = jobKeywords.filter((keyword) => resumeKeywords.has(keyword)).slice(0, 12);
    const missingKeywords = jobKeywords.filter((keyword) => !resumeKeywords.has(keyword)).slice(0, 12);
    // This baseline score is intentionally cheap and deterministic. It gives the
    // LLM grounded evidence instead of asking it to invent a score from scratch.
    const baselineScore = Math.round((matchedKeywords.length / Math.max(jobKeywords.length, 1)) * 100);

    return {
      baselineScore,
      matchedKeywords,
      missingKeywords,
      jobSignals: [
        `Title: ${job.title}`,
        `Company: ${job.company}`,
        `Top matched keywords: ${matchedKeywords.join(", ") || "none"}`,
        `Top missing keywords: ${missingKeywords.join(", ") || "none"}`
      ]
    };
  }
}
