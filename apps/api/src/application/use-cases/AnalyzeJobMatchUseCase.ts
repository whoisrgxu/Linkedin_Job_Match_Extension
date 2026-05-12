import type { AnalyzeJobMatchRequest, AnalyzeJobMatchResponse } from "@career-assistant/shared";
import type { ResumeRepository } from "../../domain/contracts/ResumeRepository";
import type { UserRepository } from "../../domain/contracts/UserRepository";
import { MatchingEngine } from "../../domain/services/MatchingEngine";
import { PrivacyService } from "../../domain/services/PrivacyService";

interface AnalyzeJobMatchOptions {
  userId?: string;
  userEmail?: string;
  resumeFileName?: string;
}

// The use case coordinates the end-to-end analysis workflow. It is the bridge
// between transport input, domain services, and persistence side effects.
export class AnalyzeJobMatchUseCase {
  constructor(
    private readonly privacyService: PrivacyService,
    private readonly matchingEngine: MatchingEngine,
    private readonly userRepository: UserRepository,
    private readonly resumeRepository: ResumeRepository
  ) {}

  async execute(
    request: AnalyzeJobMatchRequest,
    options: AnalyzeJobMatchOptions = {}
  ): Promise<AnalyzeJobMatchResponse> {
    // Privacy is enforced before any provider or repository sees the resume.
    const scrubbedResumeText = this.privacyService.scrubResumeText(request.resumeText);
    const result = await this.matchingEngine.analyze(request.job, scrubbedResumeText);

    if (options.userId && options.userEmail) {
      // Persistence is optional for MVP requests. Anonymous analyses can still
      // run without a backing user record or resume history.
      await this.userRepository.save({
        id: options.userId,
        email: options.userEmail,
        subscriptionStatus: "free"
      });

      await this.resumeRepository.save({
        userId: options.userId,
        fileName: options.resumeFileName ?? "uploaded-resume.pdf",
        scrubbedText: scrubbedResumeText,
        createdAt: new Date().toISOString()
      });
    }

    return {
      result,
      scrubbedResumeText
    };
  }
}
