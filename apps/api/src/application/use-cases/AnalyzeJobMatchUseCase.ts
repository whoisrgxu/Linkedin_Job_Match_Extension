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
    const scrubbedResumeText = this.privacyService.scrubResumeText(request.resumeText);
    const result = await this.matchingEngine.analyze(request.job, scrubbedResumeText);

    if (options.userId && options.userEmail) {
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

