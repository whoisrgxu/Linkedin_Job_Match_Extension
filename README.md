# LinkedIn Career Assistant

Monorepo for a WXT browser extension and a Hono edge API that analyze LinkedIn job descriptions against an uploaded resume.

## Apps

- `apps/extension`: Chrome/Edge extension built with WXT, React, and Tailwind CSS.
- `apps/api`: Hono edge API with dependency inversion around LLM, persistence, and payments.
- `packages/shared`: Shared TypeScript contracts used by both apps.

## Design Commitments

- Business logic depends on interfaces, not vendor SDKs.
- LinkedIn scraping, resume parsing, analysis presentation, privacy scrubbing, and model calls are isolated into focused modules.
- Data access and payments are behind repository and gateway abstractions.

