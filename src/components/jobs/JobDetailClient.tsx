"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Send,
  Star,
  ShieldCheck,
  Loader2,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { reviewSchema } from "@/lib/validations";
import { useToast } from "@/components/ui/ToastProvider";
import type { Application, Job, Review, Worker } from "@/types/database";
import type { WorkerMatchResult } from "@/lib/matching";

export function JobDetailClient({
  job,
  initialApplications,
  existingReview,
  recommendedMatches,
  currentUserId,
  currentWorker,
}: {
  job: Job;
  initialApplications: Array<Application & { worker?: Worker }>;
  existingReview: Review | null;
  recommendedMatches: WorkerMatchResult[];
  currentUserId: string | null;
  currentWorker: Worker | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [applications, setApplications] = useState(initialApplications);
  const [jobStatus, setJobStatus] = useState(job.status);
  const [applyMessage, setApplyMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittedReview, setSubmittedReview] = useState<Review | null>(
    existingReview
  );

  const isCustomerOwner = Boolean(currentUserId && currentUserId === job.customer_id);
  const myApplication = currentWorker
    ? applications.find((a) => a.worker_id === currentWorker.id)
    : undefined;

  const completedApp = applications.find((a) => a.status === "completed");
  const hiredApp = applications.find((a) => a.status === "hired");

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorker || !currentUserId) {
      showToast("Create your Worker ID first to apply for jobs.", "info");
      router.push("/onboarding");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data: created, error } = await supabase
        .from("applications")
        .insert({
          job_id: job.id,
          worker_id: currentWorker.id,
          message:
            applyMessage.trim() ||
            `I am available for this ${job.trade} project.`,
          status: "pending",
        })
        .select("*, worker:workers(*)")
        .single();

      if (error) throw error;

      // Notify customer & record job event
      await Promise.all([
        supabase.from("notifications").insert({
          user_id: job.customer_id,
          message: `${currentWorker.display_name} (${currentWorker.worker_code}) applied to "${job.title}".`,
          type: "application",
        }),
        supabase.from("job_events").insert({
          job_id: job.id,
          actor_id: currentUserId,
          event_type: "worker_applied",
        }),
      ]);

      setApplications((prev) => [
        created as Application & { worker?: Worker },
        ...prev,
      ]);
      setApplyMessage("");
      showToast("Application submitted!", "success");
    } catch (err) {
      showToast(getErrorMessage(err, "Could not apply."), "error");
    } finally {
      setBusy(false);
    }
  };

  const updateApplicationStatus = async (
    app: Application & { worker?: Worker },
    nextStatus: "shortlisted" | "hired" | "rejected" | "completed"
  ) => {
    if (!currentUserId) return;
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("applications")
        .update({ status: nextStatus })
        .eq("id", app.id);
      if (error) throw error;

      if (nextStatus === "hired") {
        const { error: jobErr } = await supabase
          .from("jobs")
          .update({ status: "in_progress" })
          .eq("id", job.id);
        if (jobErr) throw jobErr;
        setJobStatus("in_progress");
      } else if (nextStatus === "completed") {
        const { error: jobErr } = await supabase
          .from("jobs")
          .update({ status: "completed" })
          .eq("id", job.id);
        if (jobErr) throw jobErr;
        setJobStatus("completed");
      }

      if (app.worker?.user_id) {
        await supabase.from("notifications").insert({
          user_id: app.worker.user_id,
          message: `Your application for "${job.title}" was marked as ${nextStatus.toUpperCase()}.`,
          type: "job_status",
        });
      }

      await supabase.from("job_events").insert({
        job_id: job.id,
        actor_id: currentUserId,
        event_type: `application_${nextStatus}`,
      });

      setApplications((prev) =>
        prev.map((item) =>
          item.id === app.id ? { ...item, status: nextStatus } : item
        )
      );
      showToast(`Worker marked as ${nextStatus}.`, "success");
      router.refresh();
    } catch (err) {
      showToast(getErrorMessage(err, "Status update failed."), "error");
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !completedApp) return;

    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || "Invalid review.", "error");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { data: rev, error } = await supabase
        .from("reviews")
        .insert({
          job_id: job.id,
          worker_id: completedApp.worker_id,
          customer_id: currentUserId,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        })
        .select("*")
        .single();

      if (error) throw error;

      if (completedApp.worker?.user_id) {
        await supabase.from("notifications").insert({
          user_id: completedApp.worker.user_id,
          message: `You received a ${parsed.data.rating}★ verified review for "${job.title}"!`,
          type: "review",
        });
      }

      setSubmittedReview(rev as Review);
      showToast("Verified review published! Worker Trust Score updated.", "success");
      router.refresh();
    } catch (err) {
      showToast(getErrorMessage(err, "Could not submit review."), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* WORKER APPLICATION BOX */}
      {!isCustomerOwner && jobStatus === "open" && (
        <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-[#123C35]">
            Apply for This Job
          </h2>
          {myApplication ? (
            <div className="mt-3 rounded-2xl bg-[#21865B]/10 p-4 text-sm font-semibold text-[#21865B]">
              You have already applied. Current status:{" "}
              <span className="uppercase">{myApplication.status}</span>
            </div>
          ) : currentWorker ? (
            <form onSubmit={handleApply} className="mt-3 space-y-3">
              <textarea
                rows={3}
                value={applyMessage}
                onChange={(e) => setApplyMessage(e.target.value)}
                placeholder="Write a brief note about your relevant experience or availability..."
                className="w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 p-3 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F4A340] px-5 text-sm font-bold text-[#252B29] hover:bg-[#e5942e]"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Submit Application as {currentWorker.worker_code}
              </button>
            </form>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6F4EE] p-4">
              <p className="text-sm text-[#252B29]/80">
                Sign in with a Worker ID to apply for this job.
              </p>
              <Link
                href="/onboarding"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white"
              >
                Worker Onboarding
              </Link>
            </div>
          )}
        </section>
      )}

      {/* CUSTOMER HIRING PIPELINE */}
      {isCustomerOwner && (
        <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-[#123C35]">
              Applicants & Hiring Pipeline ({applications.length})
            </h2>
            <span className="rounded-full bg-[#123C35]/10 px-3 py-1 text-xs font-bold uppercase text-[#123C35]">
              Job Status: {jobStatus.replace("_", " ")}
            </span>
          </div>

          {applications.length === 0 ? (
            <p className="mt-4 text-sm text-[#252B29]/70">
              No workers have applied yet. Recommended workers are shown on the right.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="rounded-2xl border border-[#123C35]/12 bg-[#F6F4EE]/60 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/workers/${app.worker?.worker_code || app.worker_id}`}
                          className="text-base font-extrabold text-[#123C35] hover:underline"
                        >
                          {app.worker?.display_name || "Worker"}
                        </Link>
                        <span className="font-mono text-xs text-[#252B29]/65">
                          {app.worker?.worker_code}
                        </span>
                        {app.worker?.verification_status === "verified" && (
                          <ShieldCheck className="h-4 w-4 text-[#21865B]" />
                        )}
                      </div>
                      <p className="text-xs text-[#252B29]/75">
                        {app.worker?.occupation} • {app.worker?.experience_years} yrs •{" "}
                        {app.worker?.city} • Trust: {app.worker?.trust_score}/100
                      </p>
                      {app.message && (
                        <p className="mt-2 text-sm text-[#252B29]/85">
                          &ldquo;{app.message}&rdquo;
                        </p>
                      )}
                    </div>

                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase text-[#123C35] border border-[#123C35]/15">
                      {app.status}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {app.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateApplicationStatus(app, "shortlisted")}
                          className="min-h-[40px] rounded-xl bg-[#F4A340] px-3.5 text-xs font-bold text-[#252B29]"
                        >
                          Shortlist
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateApplicationStatus(app, "hired")}
                          className="min-h-[40px] rounded-xl bg-[#123C35] px-3.5 text-xs font-bold text-white"
                        >
                          Hire Worker
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateApplicationStatus(app, "rejected")}
                          className="min-h-[40px] rounded-xl border border-[#C74646]/30 px-3.5 text-xs font-bold text-[#C74646]"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {app.status === "shortlisted" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => updateApplicationStatus(app, "hired")}
                        className="min-h-[40px] rounded-xl bg-[#123C35] px-4 text-xs font-bold text-white"
                      >
                        Hire Worker
                      </button>
                    )}

                    {app.status === "hired" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => updateApplicationStatus(app, "completed")}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#21865B] px-4 text-xs font-bold text-white"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm Work Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VERIFIED REVIEW SUBMISSION (ONLY AFTER COMPLETION) */}
          {(jobStatus === "completed" || completedApp) && (
            <div className="mt-6 border-t border-[#123C35]/10 pt-5">
              <h3 className="text-base font-extrabold text-[#123C35]">
                Verified Customer Review
              </h3>
              {submittedReview ? (
                <div className="mt-3 rounded-2xl bg-[#21865B]/10 p-4">
                  <div className="flex items-center gap-1 text-[#F4A340]">
                    {Array.from({ length: submittedReview.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-[#F4A340]" />
                    ))}
                    <span className="ml-1 text-xs font-bold text-[#21865B]">
                      Review Submitted
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#252B29]">
                    {submittedReview.comment}
                  </p>
                </div>
              ) : completedApp ? (
                <form onSubmit={handleReviewSubmit} className="mt-3 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#252B29]">
                      Rating (1–5 Stars)
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="mt-1 min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE] px-3 text-sm"
                    >
                      <option value={5}>5 Stars — Excellent Work</option>
                      <option value={4}>4 Stars — Good Quality</option>
                      <option value={3}>3 Stars — Satisfactory</option>
                      <option value={2}>2 Stars — Needs Improvement</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share honest feedback on punctuality, quality, and professionalism..."
                    className="w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 p-3 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
                  >
                    <Star className="h-4 w-4 text-[#F4A340]" />
                    Submit Verified Review
                  </button>
                </form>
              ) : (
                hiredApp && (
                  <p className="mt-2 text-xs text-[#252B29]/70">
                    Confirm work completion on the hired worker above to unlock reviews.
                  </p>
                )
              )}
            </div>
          )}
        </section>
      )}

      {/* RECOMMENDED MATCHES */}
      {recommendedMatches.length > 0 && (
        <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#123C35]">
            <Sparkles className="h-5 w-5 text-[#F4A340]" />
            <h2 className="text-lg font-extrabold">
              AI Recommended Workers for This Job
            </h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {recommendedMatches.map((m) => (
              <div
                key={m.worker.id}
                className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/60 p-4"
              >
                <div className="flex items-center justify-between">
                  <Link
                    href={`/workers/${m.worker.worker_code}`}
                    className="font-bold text-[#123C35] hover:underline"
                  >
                    {m.worker.display_name} ({m.worker.worker_code})
                  </Link>
                  <span className="rounded-full bg-[#123C35] px-2.5 py-0.5 text-xs font-bold text-[#F4A340]">
                    {m.score}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#252B29]/80">{m.reason}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

