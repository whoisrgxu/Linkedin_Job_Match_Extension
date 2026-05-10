import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { UserRepository } from "../../domain/contracts/UserRepository";
import type { UserProfile } from "../../domain/entities/UserProfile";

export class SupabaseUserRepository implements UserRepository {
  constructor(private readonly client: SupabaseClient) {}

  static create(url: string, serviceRoleKey: string) {
    return new SupabaseUserRepository(createClient(url, serviceRoleKey));
  }

  async findById(userId: string) {
    const { data, error } = await this.client
      .from("users")
      .select("id, email, subscription_status")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase user lookup failed: ${error.message}`);
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id as string,
      email: data.email as string,
      subscriptionStatus: data.subscription_status as UserProfile["subscriptionStatus"]
    };
  }

  async save(user: UserProfile) {
    const { data, error } = await this.client
      .from("users")
      .upsert({
        id: user.id,
        email: user.email,
        subscription_status: user.subscriptionStatus
      })
      .select("id, email, subscription_status")
      .single();

    if (error) {
      throw new Error(`Supabase user save failed: ${error.message}`);
    }

    return {
      id: data.id as string,
      email: data.email as string,
      subscriptionStatus: data.subscription_status as UserProfile["subscriptionStatus"]
    };
  }
}

