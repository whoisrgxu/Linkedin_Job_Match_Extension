import type { UserRepository } from "../../domain/contracts/UserRepository";
import type { UserProfile } from "../../domain/entities/UserProfile";

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<string, UserProfile>();

  async findById(userId: string) {
    return this.users.get(userId) ?? null;
  }

  async save(user: UserProfile) {
    this.users.set(user.id, user);
    return user;
  }
}

