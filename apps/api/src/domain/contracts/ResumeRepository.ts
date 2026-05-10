import type { StoredResume } from "../entities/StoredResume";

export interface ResumeRepository {
  save(resume: StoredResume): Promise<StoredResume>;
  listByUserId(userId: string): Promise<StoredResume[]>;
}

