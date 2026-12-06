import Link from "next/link";
import { Briefcase, Bell, ArrowRight } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import type { Application, Job, Notification } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardApplicationsPage() {
  const { user, worker, configured } = await requireAuthenticatedUser(
    "/dashboard/applications"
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
  const [{ data: apps }, { data: notifications }] = await Promise.all([
    worker
      ? supabase!
          .from("applications")
          .select("*, job:jobs(*)")
          .eq("worker_id", worker.id)
          .order("applied_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    supabase!
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const typedApps = (apps as Array<Application & { job?: Job }>) ?? [];
  const typedNotifs = (notifications as Notification[]) ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123C35]">
            Applications & Notifications
          </h1>
          <p className="text-sm text-[#252B29]/75">
            Track job applications from submission to completion.
          </p>
        </div>
        <Link
          href="/jobs"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white"
        >
          Browse More Jobs
        </Link>
      </div>

      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#123C35]">
          <Briefcase className="h-5 w-5 text-[#F4A340]" />
          My Job Applications ({typedApps.length})
        </h2>

        {!worker ? (
          <p className="mt-3 text-sm text-[#252B29]/70">
            Complete{" "}
            <Link href="/onboarding" className="font-bold text-[#123C35] underline">
              worker onboarding
            </Link>{" "}
            to apply for jobs.
          </p>
        ) : typedApps.length === 0 ? (
          <p className="mt-3 text-sm text-[#252B29]/70">
            No applications submitted yet.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {typedApps.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/60 p-4"
              >
                <div>
                  <Link
                    href={`/jobs/${app.job_id}`}
                    className="text-base font-bold text-[#123C35] hover:underline"
                  >
                    {app.job?.title || "Job Listing"}
                  </Link>
                  <p className="text-xs text-[#252B29]/70">
                    {app.job?.trade} • {app.job?.location} • Applied{" "}
                    {new Date(app.applied_at).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase text-[#123C35]">
                    {app.status}
                  </span>
                  <Link
                    href={`/jobs/${app.job_id}`}
                    className="inline-flex min-h-[38px] items-center gap-1 text-xs font-bold text-[#123C35]"
                  >
                    Open <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#123C35]">
          <Bell className="h-5 w-5 text-[#F4A340]" />
          Recent Notifications ({typedNotifs.length})
        </h2>
        {typedNotifs.length === 0 ? (
          <p className="mt-3 text-sm text-[#252B29]/65">No notifications yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {typedNotifs.map((n) => (
              <li
                key={n.id}
                className="rounded-xl bg-[#F6F4EE]/70 p-3 text-sm text-[#252B29]"
              >
                {n.message}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

