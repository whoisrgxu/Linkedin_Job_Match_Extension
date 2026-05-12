import { useState } from "react";
import browser from "webextension-polyfill";
import type { AnalysisResult, JobPosting } from "@career-assistant/shared";
import { AnalysisResultPresenter } from "./AnalysisResultPresenter";
import { AnalysisApiClient } from "../services/AnalysisApiClient";
import { ResumeParser } from "../services/ResumeParser";

// The popup is the user's control surface. It coordinates three separate concerns:
// 1. parse the uploaded PDF locally,
// 2. ask the content script to scrape the active LinkedIn page,
// 3. send the merged payload to the API and render the returned analysis.
const apiClient = new AnalysisApiClient();
const resumeParser = new ResumeParser();

async function fetchActiveLinkedInJob(): Promise<JobPosting> {
  const [activeTab] = await browser.tabs.query({
    active: true,
    currentWindow: true
  });

  if (!activeTab?.id) {
    throw new Error("No active tab was available for job extraction.");
  }

  // The popup cannot read the LinkedIn DOM directly. It asks the content script,
  // which is the only extension entrypoint running in the page context.
  const job = await browser.tabs.sendMessage(activeTab.id, { type: "scrape-job" });
  return job as JobPosting;
}

async function showActiveTabOverlay(result: AnalysisResult) {
  const [activeTab] = await browser.tabs.query({
    active: true,
    currentWindow: true
  });

  if (activeTab?.id) {
    // The popup keeps a local summary, while the content script renders an
    // overlay on top of the LinkedIn page so the result is visible in context.
    await browser.tabs.sendMessage(activeTab.id, {
      type: "show-analysis",
      result
    });
  }
}

export function PopupApp() {
  const [resumeFileName, setResumeFileName] = useState<string>("");
  const [resumeText, setResumeText] = useState<string>("");
  const [jobTitle, setJobTitle] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  // Status text is deliberately treated as part of the workflow, not just
  // decoration. It tells the user which system boundary the app is crossing.
  const [status, setStatus] = useState<string>("Upload a resume PDF, then analyze the active LinkedIn job.");
  const [isLoading, setIsLoading] = useState(false);

  async function handleResumeUpload(file: File | null) {
    if (!file) {
      return;
    }

    try {
      setStatus("Parsing resume locally...");
      const parsedResume = await resumeParser.parse(file);
      setResumeText(parsedResume.rawText);
      setResumeFileName(parsedResume.fileName);
      setStatus("Resume parsed. Ready to analyze the active job.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Resume parsing failed.";
      setStatus(message);
    }
  }

  async function handleAnalyze() {
    setIsLoading(true);
    setStatus("Scraping the active LinkedIn job...");

    try {
      const job = await fetchActiveLinkedInJob();
      setJobTitle(job.title);
      setStatus("Sending scrubbed data to the analysis API...");
      // The extension sends raw resume text here. The API owns privacy scrubbing,
      // match strategy selection, and the final provider-specific LLM call.
      const response = await apiClient.analyze({
        job,
        resumeText
      });
      setResult(response.result);
      setStatus("Analysis complete.");
      await showActiveTabOverlay(response.result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Analysis failed.";
      setStatus(message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen w-[400px] p-5 text-slateblue">
      <div className="rounded-[32px] bg-white/80 p-5 shadow-panel">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ember">
          LinkedIn Career Assistant
        </p>
        <h1 className="mt-2 font-display text-3xl leading-tight">
          Resume-driven job matching for the page in front of you.
        </h1>
        <p className="mt-3 text-sm text-slateblue/75">{status}</p>

        <label className="mt-6 block rounded-[24px] border border-dashed border-slateblue/20 bg-sand/70 p-4">
          <span className="text-sm font-semibold text-slateblue">Upload resume PDF</span>
          <input
            accept="application/pdf"
            className="mt-3 block w-full text-sm"
            onChange={(event) => void handleResumeUpload(event.target.files?.[0] ?? null)}
            type="file"
          />
          {resumeFileName ? (
            <span className="mt-3 block text-xs uppercase tracking-[0.18em] text-moss">
              Loaded: {resumeFileName}
            </span>
          ) : null}
        </label>

        <button
          className="mt-5 w-full rounded-full bg-slateblue px-4 py-3 font-semibold text-white transition hover:bg-slateblue/90 disabled:cursor-not-allowed disabled:bg-slateblue/40"
          disabled={!resumeText || isLoading}
          onClick={() => void handleAnalyze()}
          type="button"
        >
          {isLoading ? "Analyzing..." : "Analyze Active Job"}
        </button>

        {jobTitle ? (
          <p className="mt-3 text-sm text-slateblue/70">Latest job: {jobTitle}</p>
        ) : null}
      </div>

      {result ? (
        <div className="mt-5">
          <AnalysisResultPresenter result={result} title="Popup Summary" />
        </div>
      ) : null}
    </main>
  );
}
