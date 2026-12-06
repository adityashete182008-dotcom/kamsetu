"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, Scale, X } from "lucide-react";
import { TRADES } from "@/lib/constants";
import { WorkerCard } from "@/components/workers/WorkerCard";
import { useToast } from "@/components/ui/ToastProvider";
import type { Worker } from "@/types/database";

export function WorkerDirectoryClient({
  initialWorkers,
  initialOccupation = "",
  initialLocation = "",
}: {
  initialWorkers: Worker[];
  initialOccupation?: string;
  initialLocation?: string;
}) {
  const { showToast } = useToast();

  const [occupation, setOccupation] = useState(initialOccupation);
  const [skillQuery, setSkillQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState(initialLocation);
  const [pincodeQuery, setPincodeQuery] = useState("");
  const [minExp, setMinExp] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [compareCodes, setCompareCodes] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return initialWorkers.filter((w) => {
      if (occupation && w.occupation.toLowerCase() !== occupation.toLowerCase()) {
        return false;
      }
      if (skillQuery.trim()) {
        const q = skillQuery.trim().toLowerCase();
        const hasSkill = (w.worker_skills ?? []).some((s) =>
          s.skill_name.toLowerCase().includes(q)
        );
        if (!hasSkill) return false;
      }
      if (locationQuery.trim()) {
        const q = locationQuery.trim().toLowerCase();
        const matchesLoc =
          w.city.toLowerCase().includes(q) ||
          w.area.toLowerCase().includes(q) ||
          w.pincode.includes(q);
        if (!matchesLoc) return false;
      }
      if (pincodeQuery.trim()) {
        if (!w.pincode.startsWith(pincodeQuery.trim())) return false;
      }
      if (w.experience_years < minExp) return false;
      if (onlyAvailable && !w.available) return false;
      if (onlyVerified && w.verification_status !== "verified") return false;
      if (Number(w.average_rating || 0) < minRating) return false;
      return true;
    });
  }, [
    initialWorkers,
    occupation,
    skillQuery,
    locationQuery,
    pincodeQuery,
    minExp,
    onlyAvailable,
    onlyVerified,
    minRating,
  ]);

  const toggleCompare = (workerCode: string) => {
    setCompareCodes((prev) => {
      if (prev.includes(workerCode)) {
        return prev.filter((c) => c !== workerCode);
      }
      if (prev.length >= 3) {
        showToast("You can compare up to 3 workers at a time.", "info");
        return prev;
      }
      return [...prev, workerCode];
    });
  };

  const resetFilters = () => {
    setOccupation("");
    setSkillQuery("");
    setLocationQuery("");
    setPincodeQuery("");
    setMinExp(0);
    setOnlyAvailable(false);
    setOnlyVerified(false);
    setMinRating(0);
  };

  return (
    <div className="space-y-6">
      {/* FILTERS PANEL */}
      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#123C35]">
            <SlidersHorizontal className="h-4 w-4 text-[#F4A340]" />
            Filter Skilled Workers ({filtered.length} matching)
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-bold text-[#123C35] hover:underline"
          >
            Reset All Filters
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            aria-label="Profession"
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm"
          >
            <option value="">All Professions</option>
            {TRADES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id}
              </option>
            ))}
          </select>

          <input
            type="text"
            aria-label="Skill"
            value={skillQuery}
            onChange={(e) => setSkillQuery(e.target.value)}
            placeholder="Filter by skill (e.g. Wiring)"
            className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm"
          />

          <input
            type="text"
            aria-label="City or area"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            placeholder="City / Area (e.g. Pune, Solapur)"
            className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm"
          />

          <input
            type="text"
            aria-label="Pincode"
            maxLength={6}
            value={pincodeQuery}
            onChange={(e) => setPincodeQuery(e.target.value.replace(/\D/g, ""))}
            placeholder="Pincode (e.g. 411001)"
            className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm"
          />

          <select
            aria-label="Minimum experience"
            value={minExp}
            onChange={(e) => setMinExp(Number(e.target.value))}
            className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm"
          >
            <option value={0}>Any Experience</option>
            <option value={2}>2+ Years Experience</option>
            <option value={5}>5+ Years Experience</option>
            <option value={10}>10+ Years Experience</option>
          </select>

          <select
            aria-label="Minimum rating"
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="min-h-[44px] rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm"
          >
            <option value={0}>Any Rating</option>
            <option value={3}>3.0★ and above</option>
            <option value={4}>4.0★ and above</option>
            <option value={4.5}>4.5★ and above</option>
          </select>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 accent-[#21865B]"
            />
            Available Now Only
          </label>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/70 px-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={onlyVerified}
              onChange={(e) => setOnlyVerified(e.target.checked)}
              className="h-4 w-4 accent-[#21865B]"
            />
            Verified Identity Only
          </label>
        </div>
      </section>

      {/* COMPARE BAR */}
      {compareCodes.length > 0 && (
        <div className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F4A340] bg-[#123C35] px-5 py-3 text-white shadow-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Scale className="h-5 w-5 text-[#F4A340]" />
            <span className="text-sm font-bold">
              Comparing ({compareCodes.length}/3):
            </span>
            {compareCodes.map((code) => (
              <span
                key={code}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 font-mono text-xs font-bold"
              >
                {code}
                <button
                  type="button"
                  onClick={() => toggleCompare(code)}
                  aria-label={`Remove ${code}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
          <Link
            href={`/compare?ids=${encodeURIComponent(compareCodes.join(","))}`}
            className={`inline-flex min-h-[42px] items-center rounded-xl px-4 text-sm font-bold ${
              compareCodes.length >= 2
                ? "bg-[#F4A340] text-[#252B29]"
                : "pointer-events-none bg-white/20 text-white/60"
            }`}
          >
            {compareCodes.length >= 2
              ? "Compare Side-by-Side"
              : "Select at least 2 workers"}
          </Link>
        </div>
      )}

      {/* RESULTS GRID */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#123C35]/25 bg-white p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-[#123C35]/40" />
          <h2 className="mt-3 text-lg font-bold text-[#123C35]">
            No matching workers found
          </h2>
          <p className="mt-1 text-sm text-[#252B29]/70">
            Try clearing some filters or search another city or trade.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              isCompared={compareCodes.includes(worker.worker_code)}
              onToggleCompare={toggleCompare}
            />
          ))}
        </div>
      )}
    </div>
  );
}

