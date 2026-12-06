"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  ShieldCheck,
  Mic,
  QrCode,
  Camera,
  CheckCircle2,
  ArrowRight,
  Users,
  Briefcase,
  Award,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { TRADES } from "@/lib/constants";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { WorkerCard } from "@/components/workers/WorkerCard";
import type { Worker } from "@/types/database";

interface LandingStats {
  workerCount: number;
  verifiedCount: number;
  jobCount: number;
  isConfigured: boolean;
}

const DEMO_TESTIMONIALS = [
  {
    name: "Anjali Deshmukh (Demo Homeowner)",
    city: "Pune, Maharashtra",
    quote:
      "Scanning a mason's KAAM-SETU QR card let us inspect real tile and plastering photos before hiring. We knew his exact experience and verified status upfront.",
    trade: "Home Renovation",
  },
  {
    name: "Ramesh Shinde (Demo Mason)",
    city: "Solapur, Maharashtra",
    quote:
      "I spoke in Marathi for 90 seconds and got my KS-000001 Worker ID. Now homeowners trust my 15 years of work because my portfolio speaks for itself.",
    trade: "Mason • KS-000001",
  },
  {
    name: "Vikram Kulkarni (Demo Site Contractor)",
    city: "Pimpri-Chinchwad",
    quote:
      "Comparing two electricians side-by-side by skills, completed jobs, and availability saved us hours of phone calls.",
    trade: "Residential Contractor",
  },
];

export function LandingContent({
  featuredWorkers,
  stats,
}: {
  featuredWorkers: Worker[];
  stats: LandingStats;
}) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const [trade, setTrade] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (trade) params.set("occupation", trade);
    if (location.trim()) params.set("location", location.trim());
    router.push(`/workers${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="flex flex-col">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#123C35] text-white">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, #F4A340 0%, transparent 45%), radial-gradient(circle at 15% 85%, #21865B 0%, transparent 40%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F4A340]/40 bg-[#F4A340]/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#F4A340]">
                <ShieldCheck className="h-4 w-4" />
                {t.hero.badge}
              </div>

              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {t.hero.headline}
              </h1>
              <p className="mt-2 text-lg font-bold text-[#F4A340] sm:text-2xl">
                {t.hero.subheadline}
              </p>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85">
                {t.hero.description}
              </p>

              {/* CTAs */}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/workers"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#F4A340] px-6 py-3 text-base font-bold text-[#252B29] shadow-md transition hover:bg-[#e8962e]"
                >
                  <Search className="h-5 w-5" />
                  {t.hero.ctaPrimary}
                </Link>
                <Link
                  href="/onboarding"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  <Mic className="h-5 w-5 text-[#F4A340]" />
                  {t.hero.ctaSecondary}
                </Link>
              </div>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="mt-8 grid gap-2.5 rounded-2xl bg-white p-2.5 text-[#252B29] shadow-xl sm:grid-cols-12"
              >
                <div className="sm:col-span-5">
                  <label htmlFor="hero-trade" className="sr-only">
                    Profession
                  </label>
                  <select
                    id="hero-trade"
                    value={trade}
                    onChange={(e) => setTrade(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#123C35]/15 bg-[#F6F4EE] px-3.5 text-sm font-medium text-[#252B29] focus:border-[#123C35] focus:outline-none"
                  >
                    <option value="">{t.hero.searchTradePlaceholder}</option>
                    {TRADES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="relative sm:col-span-4">
                  <label htmlFor="hero-location" className="sr-only">
                    Location
                  </label>
                  <MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#123C35]/60" />
                  <input
                    id="hero-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={t.hero.searchLocationPlaceholder}
                    className="min-h-[46px] w-full rounded-xl border border-[#123C35]/15 bg-[#F6F4EE] pl-9 pr-3 text-sm font-medium text-[#252B29] placeholder:text-[#252B29]/50 focus:border-[#123C35] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white transition hover:bg-[#0d2d28]"
                  >
                    <Search className="h-4 w-4" />
                    {t.hero.searchButton}
                  </button>
                </div>
              </form>
            </div>

            {/* Hero Right: Digital ID Preview Card */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-md rounded-3xl border border-white/15 bg-white p-6 text-[#252B29] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#123C35]/10 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#123C35] text-[#F4A340]">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold tracking-wider text-[#123C35]">
                        KAAM-SETU WORKER ID
                      </p>
                      <p className="text-[11px] text-[#252B29]/65">
                        Digital Skill Identity Card
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#123C35] px-2.5 py-1 font-mono text-xs font-bold text-[#F4A340]">
                    KS-000001
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#123C35] text-xl font-extrabold text-[#F4A340]">
                    RS
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold text-[#252B29]">
                        Ramesh Shinde
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#21865B]/15 px-2 py-0.5 text-[11px] font-bold text-[#21865B]">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[#123C35]">
                      Mason • 15 yrs experience
                    </p>
                    <p className="text-xs text-[#252B29]/70">
                      Solapur, Maharashtra • 413001
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-[#F6F4EE] p-3 text-center">
                  <div>
                    <p className="text-lg font-extrabold text-[#123C35]">92</p>
                    <p className="text-[11px] font-medium text-[#252B29]/70">
                      Trust Score
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-[#123C35]">18</p>
                    <p className="text-[11px] font-medium text-[#252B29]/70">
                      Jobs Done
                    </p>
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-[#123C35]">4.9★</p>
                    <p className="text-[11px] font-medium text-[#252B29]/70">
                      Rating
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[#123C35]/25 bg-[#F6F4EE]/60 p-3">
                  <div className="text-xs text-[#252B29]/80">
                    <p className="font-bold text-[#123C35]">
                      Scan QR to Verify Skills
                    </p>
                    <p>Portfolio photos, reviews & live availability</p>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#123C35] shadow-sm">
                    <QrCode className="h-8 w-8" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT STATS BAR */}
      <section className="border-b border-[#123C35]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            <div className="rounded-2xl bg-[#F6F4EE] p-4">
              <div className="flex items-center gap-2 text-[#123C35]">
                <Users className="h-5 w-5 text-[#F4A340]" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Registered Workers
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#123C35]">
                {stats.isConfigured ? stats.workerCount : "0 (DB Pending)"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F4EE] p-4">
              <div className="flex items-center gap-2 text-[#123C35]">
                <ShieldCheck className="h-5 w-5 text-[#21865B]" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Verified Identities
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#123C35]">
                {stats.isConfigured ? stats.verifiedCount : "0 (DB Pending)"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F4EE] p-4">
              <div className="flex items-center gap-2 text-[#123C35]">
                <Briefcase className="h-5 w-5 text-[#F4A340]" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Local Jobs Posted
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#123C35]">
                {stats.isConfigured ? stats.jobCount : "0 (DB Pending)"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F4EE] p-4">
              <div className="flex items-center gap-2 text-[#123C35]">
                <Award className="h-5 w-5 text-[#123C35]" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Target Onboarding Time
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#123C35]">
                &lt; 2 Minutes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR TRADES */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
              {t.landing.tradesTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#252B29]/75">
              {t.landing.tradesSubtitle}
            </p>
          </div>
          <Link
            href="/workers"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#123C35] hover:underline"
          >
            {t.landing.viewAllWorkers}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {TRADES.map((item) => (
            <Link
              key={item.id}
              href={`/workers?occupation=${encodeURIComponent(item.id)}`}
              className="group flex min-h-[116px] flex-col justify-between rounded-2xl border border-[#123C35]/10 bg-white p-4 shadow-sm transition hover:border-[#123C35] hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6F4EE] text-[#123C35] transition group-hover:bg-[#123C35] group-hover:text-[#F4A340]">
                <TradeIcon trade={item.id} className="h-5 w-5" />
              </div>
              <div className="mt-3">
                <p className="text-sm font-bold text-[#252B29]">
                  {item.label[lang]}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#252B29]/60">
                  {item.dailyWageRange}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-extrabold text-[#123C35] sm:text-3xl">
            {t.landing.howItWorksTitle}
          </h2>
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123C35] text-[#F4A340]">
                <Mic className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#123C35]">
                {t.landing.step1Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#252B29]/80">
                {t.landing.step1Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123C35] text-[#F4A340]">
                <Camera className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#123C35]">
                {t.landing.step2Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#252B29]/80">
                {t.landing.step2Desc}
              </p>
            </div>

            <div className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123C35] text-[#F4A340]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#123C35]">
                {t.landing.step3Title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#252B29]/80">
                {t.landing.step3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED WORKERS */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
              {t.landing.featuredTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#252B29]/75">
              {t.landing.featuredSubtitle}
            </p>
          </div>
          <Link
            href="/workers"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white"
          >
            {t.landing.viewAllWorkers}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {featuredWorkers.length > 0 ? (
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredWorkers.map((worker) => (
              <WorkerCard key={worker.id} worker={worker} />
            ))}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-[#123C35]/25 bg-white p-8 text-center">
            <p className="text-base font-bold text-[#123C35]">
              {stats.isConfigured
                ? "No verified workers seeded yet."
                : "Connect Supabase in .env.local and run migrations + seed script to display live verified workers."}
            </p>
            <p className="mt-2 text-sm text-[#252B29]/70">
              Workers can register directly via voice onboarding or you can run{" "}
              <code className="rounded bg-[#F6F4EE] px-2 py-0.5 font-mono text-xs">
                npm run seed
              </code>{" "}
              to populate the 12 demo workers.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/onboarding"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4A340] px-5 py-2.5 text-sm font-bold text-[#252B29]"
              >
                Create Worker ID
              </Link>
              <Link
                href="/workers"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[#123C35]/20 px-5 py-2.5 text-sm font-semibold text-[#123C35]"
              >
                Open Discovery Directory
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* QR IDENTITY EXPLANATION */}
      <section className="bg-[#123C35] py-14 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4A340]/20 px-3 py-1 text-xs font-bold text-[#F4A340]">
              <QrCode className="h-4 w-4" />
              QR Digital Trust Credential
            </span>
            <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
              {t.landing.qrTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/85">
              {t.landing.qrDesc}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-white/85">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#F4A340] shrink-0" />
                Concurrency-safe Worker ID (KS-000001) generated in PostgreSQL
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#F4A340] shrink-0" />
                Downloadable PNG & print-friendly physical pocket ID card
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#F4A340] shrink-0" />
                Links directly to live verified status & completed job history
              </li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/id-card/KS-000001"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4A340] px-5 py-2.5 text-sm font-bold text-[#252B29]"
              >
                <QrCode className="h-4 w-4" />
                {t.landing.qrSampleAction}
              </Link>
              <Link
                href="/register?role=worker"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Get Your Own QR Card
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white p-6 text-[#252B29] shadow-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#123C35]">
                Sample QR Verification Flow
              </p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center gap-3 rounded-xl bg-[#F6F4EE] p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#123C35] text-xs font-bold text-white">
                    1
                  </span>
                  <span>Worker shows pocket QR card at site or on WhatsApp</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-[#F6F4EE] p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#123C35] text-xs font-bold text-white">
                    2
                  </span>
                  <span>Homeowner scans QR → opens /workers/KS-000001</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-[#F6F4EE] p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#21865B] text-xs font-bold text-white">
                    3
                  </span>
                  <span>Verifies badge, Trust Score, portfolio & customer reviews</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (CLEARLY LABELLED DEMO CONTENT) */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
            {t.landing.testimonialsTitle}
          </h2>
          <p className="mt-1.5 text-xs font-medium text-[#252B29]/65">
            {t.landing.testimonialsDisclaimer}
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-[#123C35]/10 bg-white p-6 shadow-sm"
            >
              <p className="text-sm leading-relaxed text-[#252B29]/85">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="mt-5 border-t border-[#123C35]/10 pt-3">
                <p className="text-sm font-bold text-[#123C35]">{item.name}</p>
                <p className="text-xs text-[#252B29]/65">
                  {item.trade} • {item.city}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

