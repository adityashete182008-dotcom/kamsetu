"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  ShieldCheck,
  Clock,
  Star,
  CheckCircle2,
  Scale,
  ArrowRight,
  QrCode,
} from "lucide-react";
import type { Worker } from "@/types/database";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { useLanguage } from "@/lib/i18n/context";

export function WorkerCard({
  worker,
  isCompared = false,
  onToggleCompare,
}: {
  worker: Worker;
  isCompared?: boolean;
  onToggleCompare?: (workerCode: string) => void;
}) {
  const { t } = useLanguage();
  const initials = (worker.display_name || "KS")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isVerified = worker.verification_status === "verified";

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#123C35]/12 bg-white p-5 shadow-sm transition-all hover:border-[#123C35]/30 hover:shadow-md">
      <div>
        {/* Top Row: Avatar + Name + Code */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {worker.avatar_url ? (
              <img
                src={worker.avatar_url}
                alt={worker.display_name}
                className="h-14 w-14 rounded-2xl object-cover border border-[#123C35]/10 shrink-0"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#123C35] text-lg font-extrabold text-[#F4A340]">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="truncate text-lg font-bold text-[#252B29]">
                  {worker.display_name || "Skilled Worker"}
                </h3>
                {isVerified && (
                  <span
                    title={t.worker.verified}
                    className="inline-flex items-center gap-1 rounded-full bg-[#21865B]/10 px-2 py-0.5 text-[11px] font-bold text-[#21865B]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                )}
                {worker.verification_status === "pending" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F4A340]/15 px-2 py-0.5 text-[11px] font-bold text-[#8a540d]">
                    Pending
                  </span>
                )}
              </div>

              <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#123C35]">
                <TradeIcon trade={worker.occupation} className="h-4 w-4 text-[#F4A340]" />
                <span>{worker.occupation}</span>
                <span className="text-[#252B29]/30">•</span>
                <span className="font-mono text-xs text-[#252B29]/65">
                  {worker.worker_code}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Location + Exp + Availability */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#252B29]/75">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#123C35]" />
            {worker.area ? `${worker.area}, ` : ""}
            {worker.city} {worker.pincode ? `(${worker.pincode})` : ""}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#123C35]" />
            {worker.experience_years} {t.worker.yearsExp}
          </span>
          <span
            className={`inline-flex items-center gap-1 font-semibold ${
              worker.available ? "text-[#21865B]" : "text-[#252B29]/55"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {worker.available ? t.worker.available : t.worker.unavailable}
          </span>
        </div>

        {/* Skills */}
        {worker.worker_skills && worker.worker_skills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {worker.worker_skills.slice(0, 4).map((skill) => (
              <span
                key={skill.id || skill.skill_name}
                className="rounded-lg bg-[#F6F4EE] px-2.5 py-1 text-xs font-medium text-[#252B29]/85 border border-[#123C35]/10"
              >
                {skill.skill_name}
              </span>
            ))}
            {worker.worker_skills.length > 4 && (
              <span className="rounded-lg bg-[#F6F4EE] px-2 py-1 text-xs font-semibold text-[#123C35]">
                +{worker.worker_skills.length - 4}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Metrics & Actions */}
      <div className="mt-5 border-t border-[#123C35]/10 pt-4">
        <div className="mb-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 font-semibold text-[#252B29]">
            <Star className="h-4 w-4 fill-[#F4A340] text-[#F4A340]" />
            <span>
              {Number(worker.average_rating) > 0
                ? Number(worker.average_rating).toFixed(1)
                : "New"}
            </span>
            <span className="text-[#252B29]/50">
              ({worker.completed_jobs} jobs)
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#123C35]/8 px-2.5 py-1 font-bold text-[#123C35]">
            <span>{t.worker.trustScore}:</span>
            <span>{worker.trust_score}/100</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/workers/${worker.worker_code}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0e2f29]"
          >
            {t.worker.viewProfile}
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/id-card/${worker.worker_code}`}
            title={t.worker.viewIdCard}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#123C35]/20 bg-[#F6F4EE] px-3 text-[#123C35] transition hover:bg-[#123C35]/10"
          >
            <QrCode className="h-4 w-4" />
          </Link>
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(worker.worker_code)}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-3 text-xs font-bold transition ${
                isCompared
                  ? "border-[#F4A340] bg-[#F4A340]/20 text-[#252B29]"
                  : "border-[#123C35]/20 bg-white text-[#123C35] hover:bg-[#F6F4EE]"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              {isCompared ? t.worker.removeFromCompare : t.worker.addToCompare}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

