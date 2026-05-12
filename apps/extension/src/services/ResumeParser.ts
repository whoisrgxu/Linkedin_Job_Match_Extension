import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";
import type { ResumeDocument } from "@career-assistant/shared";

// Parsing happens in the extension so the user does not need to upload the
// original PDF before they decide to run analysis.
GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export class ResumeParser {
  async parse(file: File): Promise<ResumeDocument> {
    const buffer = await file.arrayBuffer();
    const pdf = await getDocument({ data: buffer }).promise;
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");

      // The API expects plain text, so the parser intentionally discards layout
      // and preserves only the reading order needed for semantic analysis.
      pages.push(pageText.trim());
    }

    return {
      fileName: file.name,
      rawText: pages.join("\n").replace(/\s+/g, " ").trim()
    };
  }
}
