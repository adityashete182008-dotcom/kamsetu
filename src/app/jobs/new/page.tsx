"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Briefcase, Sparkles, Loader2, ShieldCheck } from "lucide-react";
import { TRADES } from "@/lib/constants";
import { jobSchema } from "@/lib/validations";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/ToastProvider";
import type { WorkerMatchResult } from "@/lib/matching";

function NewJobFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [trade, setTrade] = useState(searchParams.get("trade") || "Mason");
  const [skillsText, setSkillsText] = useState("");
  const [location, setLocation] = useState("");
  const [pincode, setPincode] = useState("");
  const [budgetMin, setBudgetMin] = useState(2000);
  const [budgetMax, setBudgetMax] = useState(5000);
  const [duration, setDuration] = useState("3 days");

  const [submitting, setSubmitting] = useState(false);
  const [matchingLoading, setMatchingLoading] = useState(false);
  const [matches, setMatches] = useState<WorkerMatchResult[]>([]);

  const handlePreviewMatches = async () => {
    setMatchingLoading(true);
    try {
      const requiredSkills = skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/ai/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trade, requiredSkills, location, pincode }),
      });
      const data = await res.json();
      setMatches(data.matches || []);
    } catch {
      showToast("Unable to preview worker matches right now.", "error");
    } finally {
      setMatchingLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      showToast("Supabase is not configured in .env.local.", "error");
      return;
    }

    const requiredSkills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = jobSchema.safeParse({
      title,
      description,
      trade,
      requiredSkills,
      location,
      pincode,
      budgetMin,
      budgetMax,
      duration,
    });

    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || "Check job form inputs.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        showToast("Please log in to post a job.", "info");
        router.push("/login?redirect=/jobs/new");
        return;
      }

      const { data: job, error } = await supabase
        .from("jobs")
        .insert({
          customer_id: user.id,
          title: parsed.data.title,
          description: parsed.data.description,
          trade: parsed.data.trade,
          required_skills: parsed.data.requiredSkills,
          location: parsed.data.location,
          pincode: parsed.data.pincode,
          budget_min: parsed.data.budgetMin,
          budget_max: parsed.data.budgetMax,
          duration: parsed.data.duration,
          status: "open",
        })
        .select("id")
        .single();

      if (error) throw error;

      await supabase.from("job_events").insert({
        job_id: job.id,
        actor_id: user.id,
        event_type: "job_created",
      });

      showToast("Job posted successfully!", "success");
      router.push(`/jobs/${job.id}`);
      router.refresh();
    } catch (err) {
      showToast(getErrorMessage(err, "Failed to post job."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
        Post a Skilled Job
      </h1>
      <p className="mt-1 text-sm text-[#252B29]/75">
        Describe your project clearly and preview ranked worker recommendations with transparent match reasons.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm lg:col-span-7"
        >
          <div>
            <label htmlFor="j-title" className="block text-sm font-bold text-[#252B29]">
              Job Title *
            </label>
            <input
              id="j-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Kitchen Tile Laying & Waterproofing"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="j-trade" className="block text-sm font-bold text-[#252B29]">
                Required Trade *
              </label>
              <select
                id="j-trade"
                value={trade}
                onChange={(e) => setTrade(e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
              >
                {TRADES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="j-dur" className="block text-sm font-bold text-[#252B29]">
                Duration *
              </label>
              <input
                id="j-dur"
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g. 4 days"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="j-skills" className="block text-sm font-bold text-[#252B29]">
              Required Skills (comma separated)
            </label>
            <input
              id="j-skills"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. Tile Laying, Waterproofing, Plastering"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="j-loc" className="block text-sm font-bold text-[#252B29]">
                City / Area *
              </label>
              <input
                id="j-loc"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Pune"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="j-pin" className="block text-sm font-bold text-[#252B29]">
                6-Digit Pincode *
              </label>
              <input
                id="j-pin"
                type="text"
                required
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="411001"
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="j-bmin" className="block text-sm font-bold text-[#252B29]">
                Minimum Budget (₹) *
              </label>
              <input
                id="j-bmin"
                type="number"
                min={100}
                required
                value={budgetMin}
                onChange={(e) => setBudgetMin(Number(e.target.value))}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="j-bmax" className="block text-sm font-bold text-[#252B29]">
                Maximum Budget (₹) *
              </label>
              <input
                id="j-bmax"
                type="number"
                min={100}
                required
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="j-desc" className="block text-sm font-bold text-[#252B29]">
              Job Description *
            </label>
            <textarea
              id="j-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain exact scope, material availability, and preferred start date..."
              className="mt-1.5 w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 p-3.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handlePreviewMatches}
              disabled={matchingLoading}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#123C35]/25 bg-[#F6F4EE] px-4 text-sm font-bold text-[#123C35]"
            >
              {matchingLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#F4A340]" />
              )}
              Preview AI Worker Matches
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#123C35] px-6 text-sm font-bold text-white hover:bg-[#0e2f29] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Briefcase className="h-4 w-4" />
              )}
              Publish Job
            </button>
          </div>
        </form>

        {/* TRANSPARENT AI MATCHING PANEL */}
        <aside className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2 text-[#123C35]">
            <Sparkles className="h-5 w-5 text-[#F4A340]" />
            <h2 className="text-lg font-extrabold">
              Transparent Worker Matching
            </h2>
          </div>
          <p className="mt-1.5 text-xs text-[#252B29]/70">
            Weights: Skills 35% • City/Pincode Match 20% • Reviews 15% • Availability 15% • Verification 15%.
          </p>

          {matches.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-[#F6F4EE] p-5 text-xs text-[#252B29]/75">
              Select a trade, skills, and city/pincode, then click{" "}
              <strong>Preview AI Worker Matches</strong> to see ranked local workers and why each worker matches.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {matches.map((m) => (
                <div
                  key={m.worker.id}
                  className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/70 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/workers/${m.worker.worker_code}`}
                        className="text-sm font-extrabold text-[#123C35] hover:underline"
                      >
                        {m.worker.display_name}
                      </Link>
                      <p className="text-xs text-[#252B29]/70">
                        {m.worker.occupation} • {m.worker.city} ({m.worker.worker_code})
                      </p>
                    </div>
                    <span className="rounded-full bg-[#123C35] px-2.5 py-1 text-xs font-extrabold text-[#F4A340]">
                      {m.score}% Match
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-medium text-[#252B29]/85">
                    <strong>Why this match?</strong> {m.reason}
                  </p>
                  {m.worker.verification_status === "verified" && (
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#21865B]">
                      <ShieldCheck className="h-3.5 w-3.5" /> Identity Verified
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function NewJobPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
      <NewJobFormInner />
    </Suspense>
  );
}

