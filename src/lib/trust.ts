import type { VerificationStatus } from "@/types/database";

export interface TrustScoreBreakdown {
  verificationPts: number;
  verificationMax: number;
  portfolioPts: number;
  portfolioMax: number;
  completedJobsPts: number;
  completedJobsMax: number;
  reviewsPts: number;
  reviewsMax: number;
  total: number;
}

export function calculateTrustBreakdown(params: {
  verificationStatus: VerificationStatus;
  portfolioCount: number;
  completedJobs: number;
  averageRating: number;
  reviewCount: number;
}): TrustScoreBreakdown {
  const verificationPts =
    params.verificationStatus === "verified"
      ? 30
      : params.verificationStatus === "pending"
        ? 5
        : 0;

  const portfolioPts = Math.min(params.portfolioCount * 5, 20);
  const completedJobsPts = Math.min(params.completedJobs * 5, 25);

  let reviewsPts = 0;
  if (params.reviewCount > 0 && params.averageRating > 0) {
    reviewsPts = Math.min(
      Math.round((params.averageRating / 5) * 20) + Math.min(params.reviewCount, 5),
      25
    );
  }

  const total = Math.min(
    verificationPts + portfolioPts + completedJobsPts + reviewsPts,
    100
  );

  return {
    verificationPts,
    verificationMax: 30,
    portfolioPts,
    portfolioMax: 20,
    completedJobsPts,
    completedJobsMax: 25,
    reviewsPts,
    reviewsMax: 25,
    total,
  };
}

export function getTrustTier(score: number): {
  label: string;
  colorClass: string;
} {
  if (score >= 80) {
    return { label: "High Trust", colorClass: "text-[#21865B] bg-[#21865B]/10" };
  }
  if (score >= 50) {
    return { label: "Growing Trust", colorClass: "text-[#123C35] bg-[#123C35]/10" };
  }
  return { label: "Building Profile", colorClass: "text-[#F4A340] bg-[#F4A340]/15" };
}

