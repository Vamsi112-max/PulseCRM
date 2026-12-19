export type Stage = "lead" | "qualified" | "proposal" | "won" | "lost";

export type Company = {
  id: string; name: string; industry?: string; website?: string; created_at: string;
};
export type Contact = {
  id: string; company_id: string; first_name: string; last_name: string; email: string; phone?: string;
};
export type Deal = {
  id: string; company_id: string; contact_id: string; title: string; value: number;
  stage: Stage; expected_close_date?: string; company_name?: string; first_name?: string; last_name?: string;
};
export type Activity = {
  id: string; deal_id: string; type: "call" | "email" | "meeting" | "note";
  description: string; created_at: string;
};
export type RequestRecord = {
  id: string; timestamp: string; method: string; path: string; query: Record<string, unknown>;
  body: unknown; statusCode: number; durationMs: number; responseBody: unknown;
  sql: Array<{ text: string; params: unknown[]; durationMs: number }>;
  pipeline: string[];
};
