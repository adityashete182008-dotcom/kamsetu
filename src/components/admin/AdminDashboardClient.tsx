"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  XCircle,
  Trash2,
  Star,
  Users,
  CheckCircle2,
  Briefcase,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/ToastProvider";
import type { Review, Worker } from "@/types/database";

export function AdminDashboardClient({
  initialWorkers,
  initialReviews,
  stats,
  tradeChartData,
}: {
  initialWorkers: Worker[];
  initialReviews: Array<Review & { worker?: { display_name: string; worker_code: string } }>;
  stats: {
    totalWorkers: number;
    verifiedWorkers: number;
    pendingWorkers: number;
    totalJobs: number;
  };
  tradeChartData: Array<{ trade: string; count: number }>;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [workers, setWorkers] = useState(initialWorkers);
  const [reviews, setReviews] = useState(initialReviews);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleVerification = async (
    worker: Worker,
    nextStatus: "verified" | "rejected"
  ) => {
    setBusyId(worker.id);
    try {
      const supabase = createClient();
      const verifiedAt = nextStatus === "verified" ? new Date().toISOString() : null;
      const { error } = await supabase
        .from("workers")
        .update({
          verification_status: nextStatus,
          verified_at: verifiedAt,
        })
        .eq("id", worker.id);

      if (error) throw error;

      await supabase.from("notifications").insert({
        user_id: worker.user_id,
        message:
          nextStatus === "verified"
            ? `Congratulations! Your Worker ID ${worker.worker_code} is now Verified.`
            : `Your verification request for ${worker.worker_code} was marked rejected. Please update your details.`,
        type: "verification",
      });

      setWorkers((prev) =>
        prev.map((w) =>
          w.id === worker.id
            ? { ...w, verification_status: nextStatus, verified_at: verifiedAt }
            : w
        )
      );
      showToast(
        `${worker.display_name} (${worker.worker_code}) marked as ${nextStatus}.`,
        "success"
      );
      router.refresh();
    } catch (err) {
      showToast(getErrorMessage(err, "Verification update failed."), "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setBusyId(reviewId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", reviewId);
      if (error) throw error;
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast("Review removed.", "info");
      router.refresh();
    } catch (err) {
      showToast(getErrorMessage(err, "Could not delete review."), "error");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* KPI CARDS */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-[#123C35]">
            <Users className="h-4 w-4 text-[#F4A340]" />
            Total Workers
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#123C35]">
            {stats.totalWorkers}
          </p>
        </div>

        <div className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-[#21865B]">
            <CheckCircle2 className="h-4 w-4" />
            Verified Workers
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#21865B]">
            {stats.verifiedWorkers}
          </p>
        </div>

        <div className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-[#8a540d]">
            <ShieldCheck className="h-4 w-4 text-[#F4A340]" />
            Pending Queue
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#8a540d]">
            {stats.pendingWorkers}
          </p>
        </div>

        <div className="rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-[#123C35]">
            <Briefcase className="h-4 w-4 text-[#123C35]" />
            Total Jobs
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#123C35]">
            {stats.totalJobs}
          </p>
        </div>
      </div>

      {/* RECHARTS DISTRIBUTION */}
      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#123C35]">
          Registered Workers by Trade
        </h2>
        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={tradeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e2d9" />
              <XAxis dataKey="trade" tick={{ fontSize: 12, fill: "#252B29" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#252B29" }} />
              <Tooltip />
              <Bar dataKey="count" fill="#123C35" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* VERIFICATION QUEUE */}
      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#123C35]">
          Worker Verification & Records ({workers.length})
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#123C35]/10 text-xs uppercase text-[#252B29]/65">
                <th className="py-3 pr-4">Worker</th>
                <th className="py-3 pr-4">Trade & City</th>
                <th className="py-3 pr-4">Trust Score</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C35]/10">
              {workers.map((w) => (
                <tr key={w.id}>
                  <td className="py-3 pr-4">
                    <Link
                      href={`/workers/${w.worker_code}`}
                      className="font-bold text-[#123C35] hover:underline"
                    >
                      {w.display_name}
                    </Link>
                    <p className="font-mono text-xs text-[#252B29]/65">
                      {w.worker_code}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{w.occupation}</p>
                    <p className="text-xs text-[#252B29]/65">
                      {w.city} ({w.pincode})
                    </p>
                  </td>
                  <td className="py-3 pr-4 font-bold text-[#123C35]">
                    {w.trust_score}/100
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        w.verification_status === "verified"
                          ? "bg-[#21865B]/15 text-[#21865B]"
                          : w.verification_status === "pending"
                            ? "bg-[#F4A340]/20 text-[#8a540d]"
                            : "bg-[#C74646]/15 text-[#C74646]"
                      }`}
                    >
                      {w.verification_status}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === w.id || w.verification_status === "verified"}
                        onClick={() => handleVerification(w, "verified")}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#21865B] px-3 text-xs font-bold text-white disabled:opacity-40"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === w.id || w.verification_status === "rejected"}
                        onClick={() => handleVerification(w, "rejected")}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#C74646]/30 px-3 text-xs font-bold text-[#C74646] disabled:opacity-40"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* REVIEW MODERATION */}
      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-[#123C35]">
          Review Moderation ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="mt-3 text-sm text-[#252B29]/65">No reviews submitted yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/60 p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-bold text-[#F4A340]">
                      <Star className="h-4 w-4 fill-[#F4A340]" />
                      {rev.rating}/5
                    </span>
                    <span className="text-xs font-bold text-[#123C35]">
                      for {rev.worker?.display_name || "Worker"} (
                      {rev.worker?.worker_code || ""})
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#252B29]">{rev.comment}</p>
                </div>

                <button
                  type="button"
                  disabled={busyId === rev.id}
                  onClick={() => handleDeleteReview(rev.id)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#C74646]/30 px-3 text-xs font-bold text-[#C74646]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

