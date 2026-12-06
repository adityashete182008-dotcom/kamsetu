import Link from "next/link";
import { MapPin, IndianRupee, Clock, Plus, Briefcase } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { TRADES } from "@/lib/constants";
import type { Job } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function JobsListPage({
  searchParams,
}: {
  searchParams: Promise<{ trade?: string; location?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  let jobs: Job[] = [];

  if (configured) {
    const supabase = await createClient();
    let query = supabase!
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (params.trade) {
      query = query.eq("trade", params.trade);
    }
    if (params.location) {
      query = query.ilike("location", `%${params.location}%`);
    }

    const { data } = await query;
    jobs = (data as Job[]) ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
            Local Skilled Jobs
          </h1>
          <p className="mt-1 text-sm text-[#252B29]/75">
            Transparent job scopes with clear budgets and verified completion tracking.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F4A340] px-5 text-sm font-bold text-[#252B29] shadow-sm hover:bg-[#e5942e]"
        >
          <Plus className="h-4 w-4" />
          Post a New Job
        </Link>
      </div>

      {/* Filter Bar */}
      <form
        method="GET"
        className="mb-6 grid gap-3 rounded-2xl border border-[#123C35]/10 bg-white p-4 shadow-sm sm:grid-cols-12"
      >
        <select
          name="trade"
          defaultValue={params.trade || ""}
          className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE] px-3 text-sm sm:col-span-5"
        >
          <option value="">All Trades</option>
          {TRADES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.id}
            </option>
          ))}
        </select>
        <input
          type="text"
          name="location"
          defaultValue={params.location || ""}
          placeholder="City or area (e.g. Pune, Solapur)"
          className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE] px-3 text-sm sm:col-span-5"
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white sm:col-span-2"
        >
          Filter
        </button>
      </form>

      {jobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#123C35]/25 bg-white p-12 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-[#123C35]/40" />
          <h2 className="mt-3 text-lg font-bold text-[#123C35]">
            {configured ? "No jobs match your filter" : "Connect Supabase to view live jobs"}
          </h2>
          <p className="mt-1 text-sm text-[#252B29]/70">
            Customers can post new jobs anytime, or clear filters to view all opportunities.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <article
              key={job.id}
              className="flex flex-col justify-between rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F4EE] px-3 py-1 text-xs font-bold text-[#123C35]">
                    <TradeIcon trade={job.trade} className="h-3.5 w-3.5 text-[#F4A340]" />
                    {job.trade}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      job.status === "open"
                        ? "bg-[#21865B]/15 text-[#21865B]"
                        : job.status === "in_progress"
                          ? "bg-[#F4A340]/20 text-[#8a540d]"
                          : "bg-[#123C35]/10 text-[#123C35]"
                    }`}
                  >
                    {job.status.replace("_", " ")}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-bold text-[#252B29]">
                  {job.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs text-[#252B29]/75">
                  {job.description}
                </p>

                <div className="mt-4 space-y-1.5 text-xs font-medium text-[#252B29]/75">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#123C35]" />
                    {job.location} {job.pincode ? `(${job.pincode})` : ""}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5 text-[#123C35]" />
                    ₹{job.budget_min.toLocaleString("en-IN")} – ₹
                    {job.budget_max.toLocaleString("en-IN")}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#123C35]" />
                    Duration: {job.duration}
                  </p>
                </div>
              </div>

              <Link
                href={`/jobs/${job.id}`}
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white hover:bg-[#0e2f29]"
              >
                View Details & Apply
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

