import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin, IndianRupee, Clock, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUserContext } from "@/lib/auth/server";
import { scoreWorkerForJob } from "@/lib/matching";
import { JobDetailClient } from "@/components/jobs/JobDetailClient";
import type { Application, Job, Review, Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Supabase Not Connected
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/75">
            Configure .env.local to view live job details.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: job } = await supabase!
    .from("jobs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!job) {
    notFound();
  }

  const typedJob = job as Job;
  const { user, worker } = await getCurrentUserContext();

  let applications: Array<Application & { worker?: Worker }> = [];
  let existingReview: Review | null = null;

  if (user) {
    const [{ data: apps }, { data: rev }] = await Promise.all([
      supabase!
        .from("applications")
        .select("*, worker:workers(*)")
        .eq("job_id", typedJob.id)
        .order("applied_at", { ascending: false }),
      supabase!
        .from("reviews")
        .select("*")
        .eq("job_id", typedJob.id)
        .eq("customer_id", user.id)
        .maybeSingle(),
    ]);
    applications = (apps as Array<Application & { worker?: Worker }>) ?? [];
    existingReview = (rev as Review) ?? null;
  }

  const { data: candidateWorkers } = await supabase!
    .from("workers")
    .select("*, worker_skills(*)")
    .limit(30);

  const recommendedMatches = ((candidateWorkers as Worker[]) ?? [])
    .map((w) =>
      scoreWorkerForJob(w, {
        trade: typedJob.trade,
        requiredSkills: typedJob.required_skills || [],
        location: typedJob.location,
        pincode: typedJob.pincode,
      })
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#123C35] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Jobs
      </Link>

      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#F6F4EE] px-3 py-1 text-xs font-extrabold text-[#123C35]">
            {typedJob.trade}
          </span>
          <span className="rounded-full bg-[#21865B]/15 px-3 py-1 text-xs font-bold uppercase text-[#21865B]">
            {typedJob.status.replace("_", " ")}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[#252B29] sm:text-3xl">
          {typedJob.title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#252B29]/85">
          {typedJob.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-5 border-t border-[#123C35]/10 pt-4 text-sm font-semibold text-[#123C35]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#F4A340]" />
            {typedJob.location} {typedJob.pincode ? `(${typedJob.pincode})` : ""}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <IndianRupee className="h-4 w-4 text-[#F4A340]" />
            ₹{typedJob.budget_min.toLocaleString("en-IN")} – ₹
            {typedJob.budget_max.toLocaleString("en-IN")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#F4A340]" />
            {typedJob.duration}
          </span>
        </div>

        {typedJob.required_skills && typedJob.required_skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {typedJob.required_skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg bg-[#F6F4EE] px-2.5 py-1 text-xs font-bold text-[#252B29]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </section>

      <JobDetailClient
        job={typedJob}
        initialApplications={applications}
        existingReview={existingReview}
        recommendedMatches={recommendedMatches}
        currentUserId={user?.id ?? null}
        currentWorker={worker}
      />
    </div>
  );
}

