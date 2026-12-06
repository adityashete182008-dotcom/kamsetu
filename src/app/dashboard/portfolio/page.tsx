import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { PortfolioManager } from "@/components/portfolio/PortfolioManager";
import type { PortfolioItem } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPortfolioPage() {
  const { user, worker, configured } = await requireAuthenticatedUser(
    "/dashboard/portfolio"
  );

  if (!configured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Supabase Configuration Required
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/70">
            Configure .env.local to manage your work portfolio.
          </p>
        </div>
      </div>
    );
  }

  if (!worker || !user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Complete Worker Onboarding First
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/70">
            You need a Worker ID before uploading work portfolio photos.
          </p>
          <Link
            href="/onboarding"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#F4A340] px-5 text-sm font-bold text-[#252B29]"
          >
            Create Worker ID
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: items } = await supabase!
    .from("portfolio_items")
    .select("*")
    .eq("worker_id", worker.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123C35]">
            Work Portfolio Manager
          </h1>
          <p className="text-sm text-[#252B29]/75">
            Worker ID: <span className="font-mono font-bold">{worker.worker_code}</span>
          </p>
        </div>
        <Link
          href={`/workers/${worker.worker_code}`}
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#123C35]/20 bg-white px-4 text-sm font-bold text-[#123C35]"
        >
          View Public Profile
        </Link>
      </div>

      <PortfolioManager
        userId={user.id}
        workerId={worker.id}
        workerOccupation={worker.occupation}
        initialItems={(items as PortfolioItem[]) ?? []}
      />
    </div>
  );
}

