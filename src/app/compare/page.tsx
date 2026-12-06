import Link from "next/link";
import {
  ShieldCheck,
  Star,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Scale,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function CompareWorkersPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const params = await searchParams;
  const requestedCodes = Array.from(
    new Set(
      (params.ids || "")
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    )
  ).slice(0, 3);

  const configured = isSupabaseConfigured();
  let workers: Array<
    Worker & { portfolio_count: number; review_count: number }
  > = [];

  if (configured) {
    const supabase = await createClient();
    const query = supabase!
      .from("workers")
      .select("*, worker_skills(*), portfolio_items(id), reviews(id)")
      .order("trust_score", { ascending: false });

    const { data } =
      requestedCodes.length > 0
        ? await query.in("worker_code", requestedCodes)
        : await query.limit(3);

    workers = ((data as Array<Worker & { portfolio_items?: { id: string }[]; reviews?: { id: string }[] }>) ?? []).map((w) => ({
      ...w,
      portfolio_count: w.portfolio_items?.length ?? 0,
      review_count: w.reviews?.length ?? 0,
    }));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/workers"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#123C35] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Worker Directory
          </Link>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-extrabold text-[#123C35] sm:text-3xl">
            <Scale className="h-6 w-6 text-[#F4A340]" />
            Compare Skilled Workers
          </h1>
          <p className="mt-1 text-sm text-[#252B29]/75">
            Side-by-side comparison across skills, experience, portfolio, verification, reviews, and completed jobs.
          </p>
        </div>
      </div>

      {workers.length < 2 ? (
        <div className="rounded-3xl border border-dashed border-[#123C35]/25 bg-white p-10 text-center">
          <p className="text-base font-bold text-[#123C35]">
            {configured
              ? "Select 2 or 3 workers from the directory to compare side-by-side."
              : "Connect Supabase in .env.local to compare workers."}
          </p>
          <Link
            href="/workers"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
          >
            Browse Worker Directory
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#123C35]/12 bg-white shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#123C35]/10 bg-[#123C35] text-white">
                <th className="p-4 text-xs font-bold uppercase tracking-wider text-[#F4A340]">
                  Comparison Criteria
                </th>
                {workers.map((w) => (
                  <th key={w.id} className="p-4">
                    <Link
                      href={`/workers/${w.worker_code}`}
                      className="block hover:underline"
                    >
                      <span className="block text-base font-extrabold">
                        {w.display_name}
                      </span>
                      <span className="font-mono text-xs text-[#F4A340]">
                        {w.worker_code} • {w.occupation}
                      </span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C35]/10">
              <tr>
                <td className="p-4 font-bold text-[#123C35]">Verification</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4">
                    {w.verification_status === "verified" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#21865B]/15 px-2.5 py-1 text-xs font-bold text-[#21865B]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-[#F4A340]/20 px-2.5 py-1 text-xs font-bold text-[#8a540d]">
                        {w.verification_status}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F6F4EE]/50">
                <td className="p-4 font-bold text-[#123C35]">Trust Score</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4 font-extrabold text-[#123C35]">
                    {w.trust_score} / 100
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-[#123C35]">Experience</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4 font-semibold">
                    {w.experience_years} years
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F6F4EE]/50">
                <td className="p-4 font-bold text-[#123C35]">Location</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4">
                    {w.area ? `${w.area}, ` : ""}
                    {w.city} ({w.pincode})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-[#123C35]">Availability</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4">
                    {w.available ? (
                      <span className="inline-flex items-center gap-1 font-bold text-[#21865B]">
                        <CheckCircle2 className="h-4 w-4" /> Available
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#252B29]/60">
                        <XCircle className="h-4 w-4" /> Busy
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F6F4EE]/50">
                <td className="p-4 font-bold text-[#123C35]">Portfolio Items</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4 font-semibold">
                    {w.portfolio_count} work photo(s)
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-[#123C35]">Completed Jobs</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4 font-semibold">
                    {w.completed_jobs}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F6F4EE]/50">
                <td className="p-4 font-bold text-[#123C35]">Reviews & Rating</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4">
                    <span className="inline-flex items-center gap-1 font-bold">
                      <Star className="h-4 w-4 fill-[#F4A340] text-[#F4A340]" />
                      {Number(w.average_rating) > 0
                        ? Number(w.average_rating).toFixed(1)
                        : "New"}
                    </span>{" "}
                    <span className="text-xs text-[#252B29]/65">
                      ({w.review_count} reviews)
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-bold text-[#123C35]">Skills</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {(w.worker_skills ?? []).map((s) => (
                        <span
                          key={s.id}
                          className="rounded-lg bg-[#F6F4EE] px-2 py-0.5 text-xs font-medium"
                        >
                          {s.skill_name}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F6F4EE]/50">
                <td className="p-4 font-bold text-[#123C35]">Profile</td>
                {workers.map((w) => (
                  <td key={w.id} className="p-4">
                    <Link
                      href={`/workers/${w.worker_code}`}
                      className="inline-flex min-h-[40px] items-center rounded-xl bg-[#123C35] px-4 text-xs font-bold text-white"
                    >
                      View Full Profile
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

