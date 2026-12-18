import "server-only";

import { createSupabaseAdmin } from "@/lib/supabase/admin";

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Where enquiries go: QUOTE_TO_EMAIL if set, otherwise every Been Compliance admin login. */
export async function enquiryRecipients(): Promise<string[]> {
  const configured = (process.env.QUOTE_TO_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  if (configured.length) return configured;

  const admin = createSupabaseAdmin();
  const { data: profiles, error } = await admin.from("profiles").select("id").eq("is_been_admin", true);
  if (error) throw new Error(error.message);
  const ids = new Set((profiles ?? []).map((p) => p.id));
  const emails: string[] = [];
  for (const id of ids) {
    const { data } = await admin.auth.admin.getUserById(id);
    if (data.user?.email) emails.push(data.user.email);
  }
  return emails;
}

