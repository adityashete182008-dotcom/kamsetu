"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { toPng } from "html-to-image";
import {
  Download,
  Printer,
  ShieldCheck,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import type { Worker } from "@/types/database";
import { useLanguage } from "@/lib/i18n/context";
import { useToast } from "@/components/ui/ToastProvider";

export function WorkerIdCardView({
  worker,
  publicProfileUrl,
}: {
  worker: Worker;
  publicProfileUrl: string;
}) {
  const { t } = useLanguage();
  const { showToast } = useToast();
  const cardRef = useRef<HTMLDivElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloading, setDownloading] = useState(false);

  const initials = (worker.display_name || "KS")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    QRCode.toDataURL(publicProfileUrl, {
      width: 240,
      margin: 1,
      color: {
        dark: "#123C35",
        light: "#FFFFFF",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [publicProfileUrl]);

  const handleDownloadPng = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = `${worker.worker_code}-KAAM-SETU-ID.png`;
      link.href = dataUrl;
      link.click();
      showToast("ID Card PNG downloaded!", "success");
    } catch {
      showToast("Could not generate PNG. Use Print / Save as PDF.", "error");
    } finally {
      setDownloading(false);
    }
  };

  const isVerified = worker.verification_status === "verified";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          href={`/workers/${worker.worker_code}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#123C35] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Profile
        </Link>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white hover:bg-[#0e2f29]"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Generating..." : t.worker.downloadIdCard}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#123C35]/20 bg-white px-4 text-sm font-bold text-[#123C35]"
          >
            <Printer className="h-4 w-4" />
            {t.worker.printIdCard}
          </button>
        </div>
      </div>

      {/* PRINTABLE & DOWNLOADABLE CARD */}
      <div className="flex justify-center">
        <div
          ref={cardRef}
          className="w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#123C35] bg-white shadow-xl"
        >
          {/* Card Header */}
          <div className="bg-[#123C35] px-6 py-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4A340] text-[#123C35]">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-base font-extrabold tracking-wider">KAAM-SETU</p>
                  <p className="text-[11px] text-white/75">
                    Skill Identity Credential
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-white/15 px-3 py-1.5 text-right">
                <p className="text-[10px] uppercase tracking-wider text-white/70">
                  Worker ID
                </p>
                <p className="font-mono text-sm font-extrabold text-[#F4A340]">
                  {worker.worker_code}
                </p>
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div className="p-6">
            <div className="flex items-center gap-4">
              {worker.avatar_url ? (
                <img
                  src={worker.avatar_url}
                  alt={worker.display_name}
                  crossOrigin="anonymous"
                  className="h-20 w-20 rounded-2xl border-2 border-[#123C35]/20 object-cover shrink-0"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#123C35] text-2xl font-extrabold text-[#F4A340]">
                  {initials}
                </div>
              )}

              <div className="min-w-0">
                <h1 className="truncate text-xl font-extrabold text-[#252B29]">
                  {worker.display_name}
                </h1>
                <p className="text-sm font-bold text-[#123C35]">
                  {worker.occupation} • {worker.experience_years} yrs exp
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#252B29]/75">
                  <MapPin className="h-3.5 w-3.5 text-[#123C35]" />
                  {worker.city}
                  {worker.pincode ? ` (${worker.pincode})` : ""}
                </p>
                <div className="mt-2">
                  {isVerified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#21865B]/15 px-2.5 py-0.5 text-xs font-bold text-[#21865B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Identity Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-[#F4A340]/20 px-2.5 py-0.5 text-xs font-bold text-[#8a540d]">
                      Verification Pending
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* QR Section */}
            <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#123C35]/15 bg-[#F6F4EE] p-4">
              <div className="space-y-1 text-xs text-[#252B29]/80">
                <p className="font-extrabold text-[#123C35]">
                  Scan QR to Verify Work History
                </p>
                <p>Trust Score: {worker.trust_score}/100</p>
                <p>Completed Jobs: {worker.completed_jobs}</p>
                <p className="break-all font-mono text-[10px] text-[#252B29]/60">
                  {publicProfileUrl}
                </p>
              </div>
              <div className="shrink-0 rounded-xl bg-white p-2 shadow-sm">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${worker.worker_code}`}
                    className="h-28 w-28"
                  />
                ) : (
                  <div className="h-28 w-28 animate-pulse rounded bg-[#123C35]/10" />
                )}
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="border-t border-[#123C35]/10 bg-[#F6F4EE] px-6 py-3 text-center">
            <p className="text-xs font-extrabold tracking-wide text-[#123C35]">
              Har Hunar Ki Pehchaan. Har Worker Ko Kaam.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center no-print">
        <Link
          href={`/workers/${worker.worker_code}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#123C35] hover:underline"
        >
          Open QR Destination Page (/workers/{worker.worker_code})
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

