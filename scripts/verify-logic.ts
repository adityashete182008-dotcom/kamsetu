import assert from "node:assert/strict";
import { parseVoiceTranscript } from "../src/lib/voice-parser";
import { calculateTrustBreakdown } from "../src/lib/trust";
import { scoreWorkerForJob } from "../src/lib/matching";
import {
  jobSchema,
  registerSchema,
  reviewSchema,
  workerOnboardingSchema,
} from "../src/lib/validations";
import type { Worker } from "../src/types/database";

// 1. Voice parser tests (Hindi, Marathi, English)
const hi = parseVoiceTranscript(
  "मेरा नाम रमेश है। मैं सोलापुर से हूँ। मैं पिछले दस साल से मिस्त्री का काम करता हूँ।"
);
assert.equal(hi.fullName, "रमेश");
assert.equal(hi.city, "Solapur");
assert.equal(hi.occupation, "Mason");
assert.equal(hi.experienceYears, 10);

const mr = parseVoiceTranscript(
  "माझं नाव रमेश आहे. मी सोलापूरचा आहे. मला दहा वर्षांचा गवंडी कामाचा अनुभव आहे."
);
assert.equal(mr.fullName, "रमेश");
assert.equal(mr.city, "Solapur");
assert.equal(mr.occupation, "Mason");
assert.equal(mr.experienceYears, 10);

const en = parseVoiceTranscript(
  "My name is Ramesh. I am an electrician from Pune with five years of experience."
);
assert.equal(en.fullName, "Ramesh");
assert.equal(en.city, "Pune");
assert.equal(en.occupation, "Electrician");
assert.equal(en.experienceYears, 5);

// 2. Trust Score breakdown tests
const trustVerified = calculateTrustBreakdown({
  verificationStatus: "verified",
  portfolioCount: 4,
  completedJobs: 5,
  averageRating: 5,
  reviewCount: 5,
});
assert.equal(trustVerified.total, 100);

const trustPending = calculateTrustBreakdown({
  verificationStatus: "pending",
  portfolioCount: 1,
  completedJobs: 0,
  averageRating: 0,
  reviewCount: 0,
});
assert.equal(trustPending.total, 10);

// 3. Transparent AI matching tests
const sampleWorker: Worker = {
  id: "w1",
  user_id: "u1",
  worker_code: "KS-000001",
  display_name: "Ramesh Shinde",
  occupation: "Mason",
  experience_years: 15,
  city: "Solapur",
  area: "Jule Solapur",
  pincode: "413004",
  latitude: null,
  longitude: null,
  available: true,
  preferred_work_type: "contract",
  verification_status: "verified",
  verified_at: null,
  completed_jobs: 5,
  average_rating: 4.8,
  trust_score: 95,
  bio: "",
  avatar_url: null,
  created_at: new Date().toISOString(),
  worker_skills: [
    { id: "s1", worker_id: "w1", skill_name: "Tile Laying", proficiency: "expert" },
    { id: "s2", worker_id: "w1", skill_name: "Waterproofing", proficiency: "expert" },
  ],
};

const match = scoreWorkerForJob(sampleWorker, {
  trade: "Mason",
  requiredSkills: ["Tile Laying", "Waterproofing"],
  location: "Solapur",
  pincode: "413004",
});
assert.ok(match.score >= 95, `Expected >=95 match score, got ${match.score}`);
assert.equal(match.locationMatchType, "pincode");
assert.ok(match.reason.includes("Strong match"));

// 4. Zod schema tests
assert.equal(
  registerSchema.safeParse({
    fullName: "Ramesh Shinde",
    email: "ramesh@example.com",
    phone: "9876543210",
    password: "password123",
    role: "worker",
    preferredLanguage: "mr",
  }).success,
  true
);

assert.equal(
  workerOnboardingSchema.safeParse({
    fullName: "Ramesh Shinde",
    phone: "9876543210",
    occupation: "Mason",
    skills: ["Brickwork"],
    experienceYears: 10,
    city: "Solapur",
    area: "Jule Solapur",
    pincode: "413004",
    available: true,
    preferredWorkType: "daily",
    bio: "",
  }).success,
  true
);

assert.equal(
  jobSchema.safeParse({
    title: "Kitchen Tile Work",
    description: "Need waterproof tile installation in kitchen.",
    trade: "Mason",
    requiredSkills: ["Tile Laying"],
    location: "Solapur",
    pincode: "413004",
    budgetMin: 3000,
    budgetMax: 5000,
    duration: "3 days",
  }).success,
  true
);

assert.equal(
  reviewSchema.safeParse({
    rating: 5,
    comment: "Excellent workmanship and punctual completion.",
  }).success,
  true
);

console.log("ALL LOGIC UNIT TESTS PASSED!");

