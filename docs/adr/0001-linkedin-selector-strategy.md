# ADR 0001: LinkedIn Selector Strategy

## Status

Accepted

## Context

LinkedIn job pages are dynamic and frequently change structure. The scraper must be resilient enough for an MVP while remaining easy to update when selectors drift.

## Decision

Use a selector fallback chain inside `JobScraperService` rather than hardcoding a single DOM path. Each field is extracted from an ordered list of selectors, then normalized before being returned to the application layer.

## Consequences

- Small selector changes can usually be fixed in one service without touching presentation code.
- Extraction logic remains testable because the service only requires a `Document`.
- The approach is intentionally conservative for MVP speed and can later evolve into per-layout parser strategies.

