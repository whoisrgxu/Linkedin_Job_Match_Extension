import { Hono } from "hono";
import type { AnalyzeJobMatchRequest } from "@career-assistant/shared";
import type { AnalyzeJobMatchUseCase } from "../../../application/use-cases/AnalyzeJobMatchUseCase";

interface AnalysisRouteDependencies {
  analyzeJobMatchUseCase: AnalyzeJobMatchUseCase;
}

function isAnalyzeJobMatchRequest(value: unknown): value is AnalyzeJobMatchRequest {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as AnalyzeJobMatchRequest;
  return Boolean(candidate.job?.title && candidate.job?.description && candidate.resumeText);
}

export function createAnalysisRouter(dependencies: AnalysisRouteDependencies) {
  const router = new Hono();

  router.post("/analyze", async (context) => {
    // Route handlers stay deliberately small: validate the transport payload,
    // call the use case, and translate the result back into HTTP.
    const body = await context.req.json();
    if (!isAnalyzeJobMatchRequest(body)) {
      return context.json({ error: "Invalid analysis payload." }, 400);
    }

    // These headers are optional so the same endpoint can serve both anonymous
    // extension traffic and authenticated clients later.
    const response = await dependencies.analyzeJobMatchUseCase.execute(body, {
      userId: context.req.header("x-user-id") ?? undefined,
      userEmail: context.req.header("x-user-email") ?? undefined,
      resumeFileName: context.req.header("x-resume-file-name") ?? undefined
    });

    return context.json(response);
  });

  return router;
}
