import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LandingContent } from "@/components/landing/LandingContent";
import type { Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const configured = isSupabaseConfigured();
  let featuredWorkers: Worker[] = [];
  let workerCount = 0;
  let verifiedCount = 0;
  let jobCount = 0;

  if (configured) {
    const supabase = await createClient();
    if (supabase) {
      const [{ data: workers }, { count: wCount }, { count: vCount }, { count: jCount }] =
        await Promise.all([
          supabase
            .from("workers")
            .select("*, worker_skills(*)")
            .order("verification_status", { ascending: false })
            .order("trust_score", { ascending: false })
            .limit(6),
          supabase.from("workers").select("*", { count: "exact", head: true }),
          supabase
            .from("workers")
            .select("*", { count: "exact", head: true })
            .eq("verification_status", "verified"),
          supabase.from("jobs").select("*", { count: "exact", head: true }),
        ]);

      featuredWorkers = (workers as Worker[]) ?? [];
      workerCount = wCount ?? 0;
      verifiedCount = vCount ?? 0;
      jobCount = jCount ?? 0;
    }
  }

  return (
    <LandingContent
      featuredWorkers={featuredWorkers}
      stats={{
        workerCount,
        verifiedCount,
        jobCount,
        isConfigured: configured,
      }}
    />
  );
}

