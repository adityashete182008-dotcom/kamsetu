import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Worker } from "@/types/database";

export async function getCurrentUserContext(): Promise<{
  user: { id: string; email?: string } | null;
  profile: Profile | null;
  worker: Worker | null;
  configured: boolean;
}> {
  const supabase = await createClient();
  if (!supabase) {
    return { user: null, profile: null, worker: null, configured: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, worker: null, configured: true };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const { data: worker } = await supabase
    .from("workers")
    .select("*, worker_skills(*)")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email },
    profile: (profile as Profile) ?? null,
    worker: (worker as Worker) ?? null,
    configured: true,
  };
}

export async function requireAuthenticatedUser(redirectTo = "/dashboard") {
  const ctx = await getCurrentUserContext();
  if (!ctx.configured) {
    return ctx;
  }
  if (!ctx.user) {
    redirect(`/login?redirect=${encodeURIComponent(redirectTo)}`);
  }
  return ctx;
}

