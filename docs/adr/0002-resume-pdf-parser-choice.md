# ADR 0002: Client-Side PDF Parsing with pdf.js

## Status

Accepted

## Context

The extension needs to read resume PDFs without uploading raw files before the user chooses to analyze them.

## Decision

Use `pdf.js` in the extension via `pdfjs-dist`. Parsing happens client-side in `ResumeParser`, which converts PDF page text into a normalized plain-text resume string.

## Consequences

- The extension keeps resume parsing local to the user device.
- The backend receives extracted text rather than the source PDF during the MVP flow.
- Future support for DOCX can be added by implementing another parser behind the same interface.

