import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ResumeRepository } from "../../domain/contracts/ResumeRepository";
import type { StoredResume } from "../../domain/entities/StoredResume";

export class SupabaseResumeRepository implements ResumeRepository {
  constructor(private readonly client: SupabaseClient) {}

  static create(url: string, serviceRoleKey: string) {
    return new SupabaseResumeRepository(createClient(url, serviceRoleKey));
  }

  async save(resume: StoredResume) {
    const { data, error } = await this.client
      .from("resumes")
      .insert({
        user_id: resume.userId,
        file_name: resume.fileName,
        scrubbed_text: resume.scrubbedText,
        created_at: resume.createdAt
      })
      .select("id, user_id, file_name, scrubbed_text, created_at")
      .single();

    if (error) {
      throw new Error(`Supabase resume save failed: ${error.message}`);
    }

    return {
      id: data.id as string,
      userId: data.user_id as string,
      fileName: data.file_name as string,
      scrubbedText: data.scrubbed_text as string,
      createdAt: data.created_at as string
    };
  }

  async listByUserId(userId: string) {
    const { data, error } = await this.client
      .from("resumes")
      .select("id, user_id, file_name, scrubbed_text, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Supabase resume lookup failed: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
      id: row.id as string,
      userId: row.user_id as string,
      fileName: row.file_name as string,
      scrubbedText: row.scrubbed_text as string,
      createdAt: row.created_at as string
    }));
  }
}

