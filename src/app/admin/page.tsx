import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type { Review, Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { profile, configured } = await requireAuthenticatedUser("/admin");

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Supabase Configuration Required
          </h1>
        </div>
      </div>
    );
  }

  if (profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-[#C74646]/25 bg-white p-8 shadow-sm">
          <ShieldAlert className="mx-auto h-12 w-12 text-[#C74646]" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#252B29]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/75">
            Only verified KAAM-SETU administrators can approve worker identities or moderate reviews.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
          >
            Go to Your Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: workers }, { data: reviews }, { count: jobCount }] =
    await Promise.all([
      supabase!
        .from("workers")
        .select("*")
        .order("verification_status", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase!
        .from("reviews")
        .select("*, worker:workers(display_name, worker_code)")
        .order("created_at", { ascending: false })
        .limit(30),
      supabase!.from("jobs").select("*", { count: "exact", head: true }),
    ]);

  const typedWorkers = (workers as Worker[]) ?? [];
  const typedReviews =
    (reviews as Array<
      Review & { worker?: { display_name: string; worker_code: string } }
    >) ?? [];

  const tradeCounts = new Map<string, number>();
  for (const w of typedWorkers) {
    tradeCounts.set(w.occupation, (tradeCounts.get(w.occupation) || 0) + 1);
  }
  const tradeChartData = Array.from(tradeCounts.entries()).map(
    ([trade, count]) => ({ trade, count })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
          KAAM-SETU Admin Verification & Analytics
        </h1>
        <p className="mt-1 text-sm text-[#252B29]/75">
          Approve or reject worker verifications, moderate reviews, and monitor platform growth.
        </p>
      </div>

      <AdminDashboardClient
        initialWorkers={typedWorkers}
        initialReviews={typedReviews}
        stats={{
          totalWorkers: typedWorkers.length,
          verifiedWorkers: typedWorkers.filter(
            (w) => w.verification_status === "verified"
          ).length,
          pendingWorkers: typedWorkers.filter(
            (w) => w.verification_status === "pending"
          ).length,
          totalJobs: jobCount ?? 0,
        }}
        tradeChartData={tradeChartData}
      />
    </div>
  );
}

