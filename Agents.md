# Project Blueprint: AI-Powered LinkedIn Career Assistant (MVP)

## 1. Project Overview
An AI-driven browser extension designed to provide instant, deep-dive job matching analysis on LinkedIn. It analyzes the user's uploaded resume against the active Job Description (JD) using LLMs to provide a match score, gaps analysis, and optimization suggestions.

## 2. Strategic Tech Stack
| Component | Selection | Purpose |
| :--- | :--- | :--- |
| **Extension Framework** | **WXT (Web Extension Toolbox)** | Modern Vite-based build system for Chrome/Edge extensions. |
| **Frontend UI** | **React + Tailwind CSS** | Fast UI development for the extension popup and overlay. |
| **Backend API** | **Hono.js** | Ultra-lightweight framework for Edge functions. |
| **Runtime** | **Vercel Edge Functions** | Low-latency execution at the network edge. |
| **Database/Auth** | **Supabase (PostgreSQL)** | Secure storage for resumes, user metadata, and subscription status. |
| **AI Model** | **Gemini 1.5 Flash** | Cost-effective LLM with high speed and context caching support. |

## 3. Engineering Excellence & Software Design Patterns

### SOLID Principles & Clean Code
- **Single Responsibility Principle (SRP)**: Every class and function must have one reason to change. 
    - *Example*: Separate the `LinkedInScraper` service from the `AnalysisResultPresenter`.
    - *Example*: The LLM client should only handle API communication, not the business logic of "matching."
- **Open/Closed Principle (OCP)**: The system should be open for extension but closed for modification. 
    - *Example*: Use a `MatchStrategy` interface. Adding a "Senior Role Strategy" should not require modifying the base "Matching Engine."
- **Liskov Substitution Principle (LSP)**: Subtypes must be substitutable for their base types.
- **Interface Segregation Principle (ISP)**: Clients should not be forced to depend on methods they do not use.
- **Dependency Inversion Principle (DIP)**: High-level modules should not depend on low-level modules. Both should depend on abstractions.
    - *Example*: Do not instantiate `GeminiClient` directly inside your business logic. Inject an `ILLMProvider` interface.

### Modular Architecture (Provider Independence)
To ensure the system is "Future-Proof," the code must be decoupled from specific third-party providers:
- **LLM Abstraction**: Implement an `LLMService` wrapper. Switching from Gemini to GPT-4o or Claude should only require updating a single concrete implementation of the `ILLMProvider` interface.
- **Database Abstraction (Repository Pattern)**: Use a `UserRepository` and `ResumeRepository`. If the project moves from Supabase to AWS DynamoDB, only the repository implementation changes; the business logic remains untouched.

### Documentation Requirements
- **ADRs (Architecture Decision Records)**: Document why specific selectors or parsing libraries were chosen.
- **Self-Documenting Code**: Use descriptive naming conventions over comments where possible.
- **In-line Documentation**: Document complex logic chains, specifically the "PII Scrubbing" regex and the LLM "Prompt Chain" rationale.

## 4. Core Work Items (Development Phases)

### Phase 1: Extension Scaffolding (Frontend & Extraction)
- Initialize **WXT** with TypeScript.
- Implement `JobScraperService` focusing on DOM extraction.
- Implement `ResumeParser` using client-side `pdf.js`.

### Phase 2: Decoupled Backend API
- Set up **Hono.js** with dependency injection for the LLM Provider.
- Implement `PrivacyService` for PII scrubbing.
- Implement `LLMManager` using an interface-based design to support multiple providers.

### Phase 3: Persistence & Commercialization
- Implement the **Repository Pattern** for Supabase integration.
- Set up Stripe via a dedicated `PaymentGateway` abstraction.

## 5. Key Constraints & Metrics
- **Target Latency**: < 2 seconds.
- **Decoupling**: 0% hardcoded dependencies on specific LLM models within business logic.
- **Scalability**: Stateless Edge functions to handle traffic spikes.