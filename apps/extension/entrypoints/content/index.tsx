import React from "react";
import ReactDOM from "react-dom/client";
import browser from "webextension-polyfill";
import { defineContentScript } from "wxt/sandbox";
import "../../src/styles.css";
import { AnalysisResultPresenter } from "../../src/components/AnalysisResultPresenter";
import { JobScraperService } from "../../src/services/JobScraperService";
import type { AnalysisResult } from "@career-assistant/shared";

// This entrypoint lives inside the LinkedIn page. It handles two jobs only:
// extract job data from the DOM and render the analysis overlay on demand.
const overlayId = "career-assistant-overlay-root";
const scraper = new JobScraperService();
let overlayRoot: ReactDOM.Root | null = null;

interface ContentMessage {
  type?: string;
  result?: AnalysisResult;
}

function ensureOverlayRoot() {
  let root = document.getElementById(overlayId);
  if (!root) {
    root = document.createElement("div");
    root.id = overlayId;
    // The overlay root is appended lazily so the page stays untouched until the
    // user explicitly runs an analysis from the popup.
    document.body.append(root);
  }

  return root;
}

function renderOverlay(result: AnalysisResult) {
  const container = ensureOverlayRoot();
  // Reuse the same React root across repeated analyses so the overlay updates in
  // place instead of stacking multiple panels on the page.
  overlayRoot ??= ReactDOM.createRoot(container);
  overlayRoot.render(
    <AnalysisResultPresenter
      result={result}
      title="Live Match Snapshot"
      onClose={() => {
        overlayRoot?.unmount();
        overlayRoot = null;
        container.remove();
      }}
    />
  );
}

export default defineContentScript({
  matches: ["*://www.linkedin.com/jobs/view/*"],
  main() {
    browser.runtime.onMessage.addListener((message: unknown) => {
      const contentMessage = message as ContentMessage;

      if (contentMessage.type === "scrape-job") {
        // The popup calls this path to collect the active LinkedIn posting.
        return Promise.resolve(scraper.scrape(document));
      }

      if (contentMessage.type === "show-analysis" && contentMessage.result) {
        // The popup calls this path after the API responds with an analysis.
        renderOverlay(contentMessage.result);
      }

      return undefined;
    });
  }
});
