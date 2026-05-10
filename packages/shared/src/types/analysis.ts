import type { JobPosting } from "./job";

export interface MatchGap {
  category: string;
  summary: string;
  impact: "high" | "medium" | "low";
}

export interface MatchSuggestion {
  title: string;
  detail: string;
}

export interface AnalysisResult {
  score: number;
  summary: string;
  strengths: string[];
  gaps: MatchGap[];
  suggestions: MatchSuggestion[];
  keywordCoverage: string[];
}

export interface AnalyzeJobMatchRequest {
  job: JobPosting;
  resumeText: string;
}

export interface AnalyzeJobMatchResponse {
  result: AnalysisResult;
  scrubbedResumeText: string;
}

