import { calculateTrustBreakdown, getTrustTier } from "@/lib/trust";
import type { VerificationStatus } from "@/types/database";

export function TrustBreakdownCard({
  verificationStatus,
  portfolioCount,
  completedJobs,
  averageRating,
  reviewCount,
  storedScore,
}: {
  verificationStatus: VerificationStatus;
  portfolioCount: number;
  completedJobs: number;
  averageRating: number;
  reviewCount: number;
  storedScore: number;
}) {
  const breakdown = calculateTrustBreakdown({
    verificationStatus,
    portfolioCount,
    completedJobs,
    averageRating,
    reviewCount,
  });
  const tier = getTrustTier(storedScore || breakdown.total);

  const bars = [
    {
      label: "Identity Verification",
      pts: breakdown.verificationPts,
      max: breakdown.verificationMax,
      note:
        verificationStatus === "verified"
          ? "Admin verified"
          : verificationStatus === "pending"
            ? "Pending admin check"
            : "Rejected",
    },
    {
      label: "Work Portfolio Proofs",
      pts: breakdown.portfolioPts,
      max: breakdown.portfolioMax,
      note: `${portfolioCount} photo(s) uploaded`,
    },
    {
      label: "Completed Jobs",
      pts: breakdown.completedJobsPts,
      max: breakdown.completedJobsMax,
      note: `${completedJobs} confirmed job(s)`,
    },
    {
      label: "Customer Reviews",
      pts: breakdown.reviewsPts,
      max: breakdown.reviewsMax,
      note:
        reviewCount > 0
          ? `${averageRating.toFixed(1)}★ (${reviewCount} reviews)`
          : "No reviews yet",
    },
  ];

  return (
    <section className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#123C35]">
          Transparent Trust Score
        </h2>
        <span
          className={`rounded-full px-3 py-1 text-xs font-extrabold ${tier.colorClass}`}
        >
          {storedScore || breakdown.total}/100 • {tier.label}
        </span>
      </div>

      <div className="mt-4 space-y-3.5">
        {bars.map((bar) => {
          const pct = Math.round((bar.pts / bar.max) * 100);
          return (
            <div key={bar.label}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#252B29]">{bar.label}</span>
                <span className="font-semibold text-[#123C35]">
                  {bar.pts}/{bar.max} pts •{" "}
                  <span className="text-[#252B29]/65">{bar.note}</span>
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F6F4EE]">
                <div
                  className="h-full rounded-full bg-[#123C35]"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

