import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { WorkerDirectoryClient } from "@/components/workers/WorkerDirectoryClient";
import type { Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function WorkersDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ occupation?: string; location?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  let workers: Worker[] = [];

  if (configured) {
    const supabase = await createClient();
    const { data } = await supabase!
      .from("workers")
      .select("*, worker_skills(*)")
      .order("trust_score", { ascending: false })
      .order("created_at", { ascending: false });

    workers = (data as Worker[]) ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
          Find Skilled Workers
        </h1>
        <p className="mt-1 text-sm text-[#252B29]/75">
          Search verified tradespeople by profession, skill, city, pincode, experience, and Trust Score.
        </p>
      </div>

      {!configured && (
        <div className="mb-6 rounded-2xl border border-[#F4A340]/40 bg-[#F4A340]/10 p-4 text-sm text-[#252B29]">
          Supabase is not configured in <code className="font-mono">.env.local</code> yet. Connect your database and run <code className="font-mono">npm run seed</code> to populate the directory.
        </div>
      )}

      <WorkerDirectoryClient
        initialWorkers={workers}
        initialOccupation={params.occupation || ""}
        initialLocation={params.location || ""}
      />
    </div>
  );
}

