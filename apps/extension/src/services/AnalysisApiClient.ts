import type {
  AnalyzeJobMatchRequest,
  AnalyzeJobMatchResponse
} from "@career-assistant/shared";

function getApiBaseUrl() {
  return import.meta.env.WXT_PUBLIC_API_BASE_URL ?? "http://localhost:8787";
}

export class AnalysisApiClient {
  async analyze(payload: AnalyzeJobMatchRequest): Promise<AnalyzeJobMatchResponse> {
    const response = await fetch(`${getApiBaseUrl()}/api/analyze`, {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Analysis API returned ${response.status}.`);
    }

    return (await response.json()) as AnalyzeJobMatchResponse;
  }
}
