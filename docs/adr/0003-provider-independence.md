# ADR 0003: Provider Independence via Interfaces

## Status

Accepted

## Context

The product depends on external systems for LLM inference, persistence, and payments. Vendor lock-in would make iteration expensive.

## Decision

Define interfaces for LLM providers, repositories, and payment gateways in the domain layer. All concrete Gemini, Supabase, and Stripe code lives under infrastructure adapters.

## Consequences

- Business logic can evolve without hard dependencies on specific SDKs.
- Replacing a provider becomes an adapter change rather than a domain rewrite.
- Dependency injection is required at app startup, which slightly increases bootstrapping complexity.

