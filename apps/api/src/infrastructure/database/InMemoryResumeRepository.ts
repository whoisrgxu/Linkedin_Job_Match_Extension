import type { ResumeRepository } from "../../domain/contracts/ResumeRepository";
import type { StoredResume } from "../../domain/entities/StoredResume";

export class InMemoryResumeRepository implements ResumeRepository {
  private readonly resumes = new Map<string, StoredResume[]>();

  async save(resume: StoredResume) {
    const existing = this.resumes.get(resume.userId) ?? [];
    const nextResume = {
      ...resume,
      id: resume.id ?? crypto.randomUUID()
    };
    this.resumes.set(resume.userId, [...existing, nextResume]);
    return nextResume;
  }

  async listByUserId(userId: string) {
    return this.resumes.get(userId) ?? [];
  }
}

