import type { Worker } from "@/types/database";

export interface JobMatchInput {
  trade: string;
  requiredSkills: string[];
  location: string;
  pincode: string;
}

export interface WorkerMatchResult {
  worker: Worker;
  score: number; // 0 - 100
  breakdown: {
    skillScore: number; // max 35
    locationScore: number; // max 20
    reviewScore: number; // max 15
    availabilityScore: number; // max 15
    verificationScore: number; // max 15
  };
  locationMatchType: "pincode" | "city" | "none";
  reason: string;
}

export function scoreWorkerForJob(
  worker: Worker,
  job: JobMatchInput
): WorkerMatchResult {
  // 1. Skill & Trade Match (35%)
  const workerSkills = (worker.worker_skills ?? []).map((s) =>
    s.skill_name.toLowerCase()
  );
  const reqSkills = job.requiredSkills
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const tradeMatches =
    worker.occupation.toLowerCase() === job.trade.toLowerCase();

  let skillMatchRatio = 0;
  if (reqSkills.length > 0) {
    const matched = reqSkills.filter((req) =>
      workerSkills.some((ws) => ws.includes(req) || req.includes(ws))
    ).length;
    skillMatchRatio = matched / reqSkills.length;
  } else {
    skillMatchRatio = tradeMatches ? 1 : 0.2;
  }

  const skillScore = Math.round(
    (tradeMatches ? 18 : 4) + skillMatchRatio * 17
  );

  // 2. Location Proximity (20%) - honest city/pincode matching when coordinates unavailable
  let locationScore = 0;
  let locationMatchType: "pincode" | "city" | "none" = "none";
  const jobCity = job.location.trim().toLowerCase();
  const workerCity = worker.city.trim().toLowerCase();
  const workerArea = worker.area.trim().toLowerCase();

  if (
    job.pincode &&
    worker.pincode &&
    job.pincode.trim() === worker.pincode.trim()
  ) {
    locationScore = 20;
    locationMatchType = "pincode";
  } else if (
    jobCity &&
    (workerCity.includes(jobCity) ||
      jobCity.includes(workerCity) ||
      (workerArea && jobCity.includes(workerArea)))
  ) {
    locationScore = 15;
    locationMatchType = "city";
  } else if (
    job.pincode &&
    worker.pincode &&
    job.pincode.trim().slice(0, 3) === worker.pincode.trim().slice(0, 3)
  ) {
    locationScore = 10;
    locationMatchType = "city";
  }

  // 3. Reviews (15%)
  const rating = Number(worker.average_rating || 0);
  const reviewScore = rating > 0 ? Math.round((rating / 5) * 15) : 0;

  // 4. Availability (15%)
  const availabilityScore = worker.available ? 15 : 0;

  // 5. Verification (15%)
  const verificationScore =
    worker.verification_status === "verified"
      ? 15
      : worker.verification_status === "pending"
        ? 4
        : 0;

  const totalScore = Math.min(
    skillScore +
      locationScore +
      reviewScore +
      availabilityScore +
      verificationScore,
    100
  );

  const reasons: string[] = [];
  if (tradeMatches) {
    reasons.push(`${worker.occupation.toLowerCase()} with relevant skills`);
  }
  if (locationMatchType === "pincode") {
    reasons.push(`matching pincode (${worker.pincode})`);
  } else if (locationMatchType === "city") {
    reasons.push(`located in ${worker.city}`);
  }
  if (worker.available) {
    reasons.push("currently available");
  }
  if (worker.verification_status === "verified") {
    reasons.push("verified identity");
  }
  if (rating >= 4) {
    reasons.push(`${rating.toFixed(1)}★ rated`);
  }

  const strengthLabel =
    totalScore >= 75
      ? "Strong match"
      : totalScore >= 50
        ? "Good match"
        : "Partial match";

  const reason =
    reasons.length > 0
      ? `${strengthLabel}: ${reasons.join(", ")}.`
      : `${strengthLabel} based on available profile signals.`;

  return {
    worker,
    score: totalScore,
    breakdown: {
      skillScore,
      locationScore,
      reviewScore,
      availabilityScore,
      verificationScore,
    },
    locationMatchType,
    reason,
  };
}

