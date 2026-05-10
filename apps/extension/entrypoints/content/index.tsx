import React from "react";
import ReactDOM from "react-dom/client";
import browser from "webextension-polyfill";
import { defineContentScript } from "wxt/sandbox";
import "../../src/styles.css";
import { AnalysisResultPresenter } from "../../src/components/AnalysisResultPresenter";
import { JobScraperService } from "../../src/services/JobScraperService";
import type { AnalysisResult } from "@career-assistant/shared";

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
    document.body.append(root);
  }

  return root;
}

function renderOverlay(result: AnalysisResult) {
  const container = ensureOverlayRoot();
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
        return Promise.resolve(scraper.scrape(document));
      }

      if (contentMessage.type === "show-analysis" && contentMessage.result) {
        renderOverlay(contentMessage.result);
      }

      return undefined;
    });
  }
});
