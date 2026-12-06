import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  ShieldCheck,
  Clock,
  Star,
  QrCode,
  CheckCircle2,
  Share2,
  Briefcase,
  ArrowLeft,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAppUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { TrustBreakdownCard } from "@/components/workers/TrustBreakdownCard";
import { TradeIcon } from "@/components/ui/TradeIcon";
import type { PortfolioItem, Review, Worker, WorkerSkill } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function WorkerPublicProfilePage({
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
            Configure Supabase in <code className="font-mono">.env.local</code> to load public worker profile{" "}
            <span className="font-mono font-bold">{id}</span>.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  // Query ONLY public professional tables (never exposes private email/phone from profiles)
  const baseQuery = supabase!
    .from("workers")
    .select("*, worker_skills(*), portfolio_items(*), reviews(*)")
    .limit(1);

  const { data: worker } = await (isUuid
    ? baseQuery.eq("id", id)
    : baseQuery.eq("worker_code", id.toUpperCase())
  ).maybeSingle();

  if (!worker) {
    notFound();
  }

  const typedWorker = worker as Worker & {
    worker_skills: WorkerSkill[];
    portfolio_items: PortfolioItem[];
    reviews: Review[];
  };

  const initials = (typedWorker.display_name || "KS")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const appUrl = getAppUrl().replace(/\/$/, "");
  const profileUrl = `${appUrl}/workers/${typedWorker.worker_code}`;
  const whatsappText = encodeURIComponent(
    `Check out ${typedWorker.display_name} (${typedWorker.occupation}, ${typedWorker.city}) on KAAM-SETU — Worker ID: ${typedWorker.worker_code}: ${profileUrl}`
  );
  const whatsappShareUrl = `https://wa.me/?text=${whatsappText}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/workers"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#123C35] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Worker Directory
        </Link>
        <div className="flex flex-wrap gap-2">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#21865B] px-4 text-sm font-bold text-white"
          >
            <Share2 className="h-4 w-4" />
            Share on WhatsApp
          </a>
          <Link
            href={`/id-card/${typedWorker.worker_code}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4A340] px-4 text-sm font-bold text-[#252B29]"
          >
            <QrCode className="h-4 w-4" />
            View QR ID Card
          </Link>
        </div>
      </div>

      {/* HERO PROFILE CARD */}
      <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4 sm:gap-5">
            {typedWorker.avatar_url ? (
              <img
                src={typedWorker.avatar_url}
                alt={typedWorker.display_name}
                className="h-20 w-20 rounded-3xl object-cover border border-[#123C35]/15 shrink-0"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[#123C35] text-2xl font-extrabold text-[#F4A340]">
                {initials}
              </div>
            )}

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#252B29] sm:text-3xl">
                  {typedWorker.display_name}
                </h1>
                <span className="rounded-lg bg-[#123C35] px-2.5 py-1 font-mono text-xs font-bold text-[#F4A340]">
                  {typedWorker.worker_code}
                </span>
                {typedWorker.verification_status === "verified" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#21865B]/15 px-3 py-1 text-xs font-bold text-[#21865B]">
                    <ShieldCheck className="h-4 w-4" />
                    Verified Worker
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-[#F4A340]/20 px-3 py-1 text-xs font-bold text-[#8a540d]">
                    {typedWorker.verification_status === "pending"
                      ? "Verification Pending"
                      : "Verification Rejected"}
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-[#123C35]">
                <span className="inline-flex items-center gap-1.5">
                  <TradeIcon
                    trade={typedWorker.occupation}
                    className="h-4 w-4 text-[#F4A340]"
                  />
                  {typedWorker.occupation}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {typedWorker.experience_years} years experience
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {typedWorker.area ? `${typedWorker.area}, ` : ""}
                  {typedWorker.city} ({typedWorker.pincode})
                </span>
              </div>

              {typedWorker.bio && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#252B29]/80">
                  {typedWorker.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 rounded-2xl bg-[#F6F4EE] p-4 md:items-end">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                typedWorker.available
                  ? "bg-[#21865B]/15 text-[#21865B]"
                  : "bg-[#252B29]/10 text-[#252B29]/70"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {typedWorker.available ? "Available for Work" : "Currently Busy"}
            </span>
            <p className="text-xs font-medium text-[#252B29]/70">
              Work type:{" "}
              <span className="font-bold capitalize text-[#123C35]">
                {typedWorker.preferred_work_type.replace("_", " ")}
              </span>
            </p>
            <Link
              href={`/jobs/new?trade=${encodeURIComponent(typedWorker.occupation)}`}
              className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#123C35] px-4 text-xs font-bold text-white"
            >
              <Briefcase className="h-4 w-4" />
              Post a Job for This Trade
            </Link>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-6 border-t border-[#123C35]/10 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#123C35]">
            Verified Skills & Specializations
          </h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {typedWorker.worker_skills.map((skill) => (
              <span
                key={skill.id}
                className="rounded-xl border border-[#123C35]/15 bg-[#F6F4EE] px-3 py-1.5 text-xs font-bold text-[#252B29]"
              >
                {skill.skill_name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Portfolio + Work History */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#123C35]">
              Work Portfolio ({typedWorker.portfolio_items.length})
            </h2>
            {typedWorker.portfolio_items.length === 0 ? (
              <p className="mt-3 text-sm text-[#252B29]/65">
                No work photographs uploaded yet.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {typedWorker.portfolio_items.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/60"
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-44 w-full object-cover"
                    />
                    {(item.before_image_url || item.after_image_url) && (
                      <div className="grid grid-cols-2 gap-1 p-1">
                        {item.before_image_url && (
                          <img
                            src={item.before_image_url}
                            alt="Before"
                            className="h-20 w-full rounded object-cover"
                          />
                        )}
                        {item.after_image_url && (
                          <img
                            src={item.after_image_url}
                            alt="After"
                            className="h-20 w-full rounded object-cover"
                          />
                        )}
                      </div>
                    )}
                    <div className="p-3.5">
                      <span className="text-[11px] font-bold text-[#123C35]">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-bold text-[#252B29]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-1 text-xs text-[#252B29]/75">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Work History & Reviews */}
          <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#123C35]">
              Verified Customer Reviews ({typedWorker.reviews.length})
            </h2>
            {typedWorker.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-[#252B29]/65">
                No verified reviews yet. Reviews appear only after a customer confirms job completion.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {typedWorker.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE]/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[#F4A340]">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-[#F4A340]" />
                        ))}
                        <span className="ml-1 text-xs font-bold text-[#252B29]">
                          {rev.rating}/5
                        </span>
                      </div>
                      <span className="text-xs text-[#252B29]/60">
                        {new Date(rev.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#252B29]/85">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Trust Score Breakdown & Timeline */}
        <div className="space-y-6 lg:col-span-5">
          <TrustBreakdownCard
            verificationStatus={typedWorker.verification_status}
            portfolioCount={typedWorker.portfolio_items.length}
            completedJobs={typedWorker.completed_jobs}
            averageRating={Number(typedWorker.average_rating || 0)}
            reviewCount={typedWorker.reviews.length}
            storedScore={typedWorker.trust_score}
          />

          <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#123C35]">
              Reputation Timeline
            </h2>
            <ol className="mt-4 space-y-3 border-l-2 border-[#123C35]/20 pl-4 text-sm">
              <li>
                <p className="font-bold text-[#252B29]">
                  Worker ID Issued ({typedWorker.worker_code})
                </p>
                <p className="text-xs text-[#252B29]/65">
                  {new Date(typedWorker.created_at).toLocaleDateString("en-IN")}
                </p>
              </li>
              {typedWorker.verified_at && (
                <li>
                  <p className="font-bold text-[#21865B]">Identity Verified</p>
                  <p className="text-xs text-[#252B29]/65">
                    {new Date(typedWorker.verified_at).toLocaleDateString("en-IN")}
                  </p>
                </li>
              )}
              <li>
                <p className="font-bold text-[#252B29]">
                  {typedWorker.completed_jobs} Completed Job(s) on KAAM-SETU
                </p>
                <p className="text-xs text-[#252B29]/65">
                  Customer-confirmed milestones
                </p>
              </li>
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}

