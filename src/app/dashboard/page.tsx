import Link from "next/link";
import {
  ShieldCheck,
  QrCode,
  Camera,
  Briefcase,
  Bell,
  UserCheck,
  Plus,
  HardHat,
  ArrowRight,
} from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { AvailabilityToggle } from "@/components/dashboard/AvailabilityToggle";
import { TrustBreakdownCard } from "@/components/workers/TrustBreakdownCard";
import { SAFETY_AND_WAGE_TIPS } from "@/lib/constants";
import type { Application, Job, Notification } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user, profile, worker, configured } = await requireAuthenticatedUser(
    "/dashboard"
  );

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Connect Supabase to Access Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/75">
            Add your Supabase credentials in <code className="font-mono">.env.local</code>.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createClient();

  const [{ data: notifications }, { data: myJobs }] = await Promise.all([
    supabase!
      .from("notifications")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase!
      .from("jobs")
      .select("*")
      .eq("customer_id", user!.id)
      .order("created_at", { ascending: false }),
  ]);

  let workerApps: Array<Application & { job?: Job }> = [];
  let portfolioCount = 0;
  let reviewCount = 0;

  if (worker) {
    const [{ data: apps }, { count: pCount }, { count: rCount }] =
      await Promise.all([
        supabase!
          .from("applications")
          .select("*, job:jobs(*)")
          .eq("worker_id", worker.id)
          .order("applied_at", { ascending: false }),
        supabase!
          .from("portfolio_items")
          .select("*", { count: "exact", head: true })
          .eq("worker_id", worker.id),
        supabase!
          .from("reviews")
          .select("*", { count: "exact", head: true })
          .eq("worker_id", worker.id),
      ]);
    workerApps = (apps as Array<Application & { job?: Job }>) ?? [];
    portfolioCount = pCount ?? 0;
    reviewCount = rCount ?? 0;
  }

  const typedNotifications = (notifications as Notification[]) ?? [];
  const typedJobs = (myJobs as Job[]) ?? [];

  // Profile completion calculation
  let completionScore = 25;
  if (profile?.phone) completionScore += 15;
  if (worker) completionScore += 30;
  if (worker?.worker_skills && worker.worker_skills.length > 0) completionScore += 15;
  if (portfolioCount > 0) completionScore += 15;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#123C35] p-6 text-white shadow-md">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4A340]">
            {profile?.role || "member"} Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Namaste, {profile?.full_name || user?.email || "User"}
          </h1>
          {worker && (
            <p className="mt-1 text-sm text-white/80">
              Worker ID:{" "}
              <span className="font-mono font-bold text-[#F4A340]">
                {worker.worker_code}
              </span>{" "}
              • {worker.occupation} • {worker.city}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {worker && (
            <AvailabilityToggle
              workerId={worker.id}
              initialAvailable={worker.available}
            />
          )}
          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4A340] px-4 text-sm font-bold text-[#252B29]"
            >
              <ShieldCheck className="h-4 w-4" />
              Open Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* QUICK NAV CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/profile"
          className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
        >
          <UserCheck className="h-6 w-6 text-[#123C35]" />
          <p className="mt-3 text-sm font-bold text-[#252B29]">
            Edit Profile & Skills
          </p>
          <p className="mt-1 text-xs text-[#252B29]/65">
            Completion: {Math.min(completionScore, 100)}%
          </p>
        </Link>

        {worker ? (
          <>
            <Link
              href="/dashboard/portfolio"
              className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
            >
              <Camera className="h-6 w-6 text-[#F4A340]" />
              <p className="mt-3 text-sm font-bold text-[#252B29]">
                Work Portfolio ({portfolioCount})
              </p>
              <p className="mt-1 text-xs text-[#252B29]/65">
                Upload compressed work & before/after photos
              </p>
            </Link>

            <Link
              href={`/id-card/${worker.worker_code}`}
              className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
            >
              <QrCode className="h-6 w-6 text-[#21865B]" />
              <p className="mt-3 text-sm font-bold text-[#252B29]">
                QR Identity Card
              </p>
              <p className="mt-1 text-xs text-[#252B29]/65">
                Download PNG or print {worker.worker_code}
              </p>
            </Link>

            <Link
              href="/dashboard/applications"
              className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
            >
              <Briefcase className="h-6 w-6 text-[#123C35]" />
              <p className="mt-3 text-sm font-bold text-[#252B29]">
                My Applications ({workerApps.length})
              </p>
              <p className="mt-1 text-xs text-[#252B29]/65">
                Track shortlisted, hired & completed jobs
              </p>
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/jobs/new"
              className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
            >
              <Plus className="h-6 w-6 text-[#F4A340]" />
              <p className="mt-3 text-sm font-bold text-[#252B29]">
                Post a New Job
              </p>
              <p className="mt-1 text-xs text-[#252B29]/65">
                Find matched workers in your city
              </p>
            </Link>

            <Link
              href="/dashboard/hiring"
              className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
            >
              <Briefcase className="h-6 w-6 text-[#21865B]" />
              <p className="mt-3 text-sm font-bold text-[#252B29]">
                Hiring Pipeline ({typedJobs.length})
              </p>
              <p className="mt-1 text-xs text-[#252B29]/65">
                Shortlist, hire, complete & review workers
              </p>
            </Link>

            <Link
              href="/onboarding"
              className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition hover:border-[#123C35]"
            >
              <HardHat className="h-6 w-6 text-[#123C35]" />
              <p className="mt-3 text-sm font-bold text-[#252B29]">
                Also a Skilled Worker?
              </p>
              <p className="mt-1 text-xs text-[#252B29]/65">
                Create your Worker ID via voice onboarding
              </p>
            </Link>
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-6 lg:col-span-7">
          {worker && (
            <TrustBreakdownCard
              verificationStatus={worker.verification_status}
              portfolioCount={portfolioCount}
              completedJobs={worker.completed_jobs}
              averageRating={Number(worker.average_rating || 0)}
              reviewCount={reviewCount}
              storedScore={worker.trust_score}
            />
          )}

          {/* Customer Posted Jobs OR Worker Applications */}
          {worker ? (
            <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#123C35]">
                  Recent Job Applications
                </h2>
                <Link
                  href="/dashboard/applications"
                  className="text-xs font-bold text-[#123C35] hover:underline"
                >
                  View All
                </Link>
              </div>
              {workerApps.length === 0 ? (
                <div className="mt-4 rounded-2xl bg-[#F6F4EE] p-5 text-sm text-[#252B29]/75">
                  You haven&apos;t applied to any jobs yet.{" "}
                  <Link href="/jobs" className="font-bold text-[#123C35] underline">
                    Browse open jobs
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {workerApps.slice(0, 4).map((app) => (
                    <Link
                      key={app.id}
                      href={`/jobs/${app.job_id}`}
                      className="flex items-center justify-between rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/60 p-3.5 hover:bg-[#F6F4EE]"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#252B29]">
                          {app.job?.title || "Job"}
                        </p>
                        <p className="text-xs text-[#252B29]/65">
                          {app.job?.location}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-[#123C35]">
                        {app.status}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#123C35]">
                  Your Posted Jobs ({typedJobs.length})
                </h2>
                <Link
                  href="/dashboard/hiring"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#123C35] hover:underline"
                >
                  Manage Hiring <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {typedJobs.length === 0 ? (
                <div className="mt-4 rounded-2xl bg-[#F6F4EE] p-5 text-sm text-[#252B29]/75">
                  No jobs posted yet.{" "}
                  <Link href="/jobs/new" className="font-bold text-[#123C35] underline">
                    Post your first job
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {typedJobs.slice(0, 5).map((job) => (
                    <Link
                      key={job.id}
                      href={`/jobs/${job.id}`}
                      className="flex items-center justify-between rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/60 p-3.5 hover:bg-[#F6F4EE]"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#252B29]">
                          {job.title}
                        </p>
                        <p className="text-xs text-[#252B29]/65">
                          {job.trade} • {job.location}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-[#123C35]">
                        {job.status.replace("_", " ")}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: NOTIFICATIONS + FAIR WAGE & SAFETY */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#123C35]">
              <Bell className="h-5 w-5 text-[#F4A340]" />
              <h2 className="text-lg font-extrabold">Notifications</h2>
            </div>
            {typedNotifications.length === 0 ? (
              <p className="mt-3 text-sm text-[#252B29]/65">
                No notifications yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {typedNotifications.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/70 p-3 text-xs"
                  >
                    <p className="font-medium text-[#252B29]">{n.message}</p>
                    <p className="mt-1 text-[11px] text-[#252B29]/55">
                      {new Date(n.created_at).toLocaleString("en-IN")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#123C35]">
              Fair Wage & Worker Safety Guide
            </h2>
            <div className="mt-4 space-y-3">
              {SAFETY_AND_WAGE_TIPS.map((tip) => (
                <div key={tip.title} className="rounded-2xl bg-[#F6F4EE] p-3.5">
                  <p className="text-xs font-extrabold text-[#123C35]">
                    {tip.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#252B29]/75">
                    {tip.body}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

