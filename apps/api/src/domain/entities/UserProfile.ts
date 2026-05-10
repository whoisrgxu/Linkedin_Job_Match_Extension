export interface UserProfile {
  id: string;
  email: string;
  subscriptionStatus: "free" | "trial" | "active" | "past_due";
}

