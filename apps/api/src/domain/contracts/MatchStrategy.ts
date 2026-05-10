import type { JobPosting } from "@career-assistant/shared";
import type { MatchContext } from "./ILLMProvider";

export interface MatchStrategy {
  createContext(job: JobPosting, scrubbedResumeText: string): MatchContext;
}

