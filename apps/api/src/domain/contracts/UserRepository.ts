import type { UserProfile } from "../entities/UserProfile";

export interface UserRepository {
  findById(userId: string): Promise<UserProfile | null>;
  save(user: UserProfile): Promise<UserProfile>;
}

