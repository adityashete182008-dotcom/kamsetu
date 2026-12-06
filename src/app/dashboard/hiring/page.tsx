import Link from "next/link";
import { Plus, ArrowRight, Users } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import type { Application, Job, Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardHiringPage() {
  const { user, configured } = await requireAuthenticatedUser(
    "/dashboard/hiring"
  );

  if (!configured || !user) {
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

  const supabase = await createClient();
  const { data: jobs } = await supabase!
    .from("jobs")
    .select("*, applications(*, worker:workers(*))")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });

  const typedJobs =
    (jobs as Array<
      Job & { applications: Array<Application & { worker?: Worker }> }
    >) ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123C35]">
            Customer Hiring Dashboard
          </h1>
          <p className="text-sm text-[#252B29]/75">
            Review applicants, shortlist workers, confirm completion, and leave verified reviews.
          </p>
        </div>
        <Link
          href="/jobs/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4A340] px-5 text-sm font-bold text-[#252B29]"
        >
          <Plus className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      {typedJobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#123C35]/25 bg-white p-12 text-center">
          <p className="text-base font-bold text-[#123C35]">
            You haven&apos;t posted any jobs yet
          </p>
          <Link
            href="/jobs/new"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
          >
            Create Your First Job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {typedJobs.map((job) => {
            const apps = job.applications ?? [];
            const shortlisted = apps.filter((a) => a.status === "shortlisted").length;
            const hired = apps.filter((a) => a.status === "hired").length;
            const completed = apps.filter((a) => a.status === "completed").length;

            return (
              <div
                key={job.id}
                className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-[#F6F4EE] px-2.5 py-0.5 text-xs font-bold text-[#123C35]">
                      {job.trade}
                    </span>
                    <h2 className="mt-2 text-lg font-extrabold text-[#252B29]">
                      {job.title}
                    </h2>
                    <p className="text-xs text-[#252B29]/70">
                      {job.location} • ₹{job.budget_min.toLocaleString("en-IN")}–₹
                      {job.budget_max.toLocaleString("en-IN")} • {job.duration}
                    </p>
                  </div>

                  <span className="rounded-full bg-[#123C35]/10 px-3 py-1 text-xs font-extrabold uppercase text-[#123C35]">
                    {job.status.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#123C35]/10 pt-4 text-xs font-semibold">
                  <div className="flex flex-wrap gap-4 text-[#252B29]/80">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-4 w-4 text-[#123C35]" />
                      {apps.length} Applicants
                    </span>
                    <span>Shortlisted: {shortlisted}</span>
                    <span>Hired: {hired}</span>
                    <span className="text-[#21865B]">Completed: {completed}</span>
                  </div>

                  <Link
                    href={`/jobs/${job.id}`}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#123C35] px-4 text-xs font-bold text-white"
                  >
                    Manage Applicants & Reviews
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

