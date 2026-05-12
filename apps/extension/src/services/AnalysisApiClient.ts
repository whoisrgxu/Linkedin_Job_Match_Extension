import type {
  AnalyzeJobMatchRequest,
  AnalyzeJobMatchResponse
} from "@career-assistant/shared";

// The extension talks to the API through one small client so transport concerns
// stay out of the React components.
function getApiBaseUrl() {
  return import.meta.env.WXT_PUBLIC_API_BASE_URL ?? "http://localhost:8787";
}

export class AnalysisApiClient {
  async analyze(payload: AnalyzeJobMatchRequest): Promise<AnalyzeJobMatchResponse> {
    // The shared package keeps this request contract identical on both sides of
    // the boundary, which reduces drift between the extension and API.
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
