export type UserRole = "worker" | "customer" | "admin";
export type Language = "en" | "hi" | "mr";
export type VerificationStatus = "pending" | "verified" | "rejected";
export type PreferredWorkType = "daily" | "contract" | "project" | "full_time";
export type SkillProficiency = "beginner" | "intermediate" | "expert";
export type JobStatus = "open" | "in_progress" | "completed" | "cancelled";
export type ApplicationStatus =
  | "pending"
  | "shortlisted"
  | "hired"
  | "rejected"
  | "completed";

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  role: UserRole;
  preferred_language: Language;
  created_at: string;
  updated_at: string;
}

export interface WorkerSkill {
  id: string;
  worker_id: string;
  skill_name: string;
  proficiency: SkillProficiency;
}

export interface PortfolioItem {
  id: string;
  worker_id: string;
  category: string;
  title: string;
  description: string;
  image_url: string;
  before_image_url: string | null;
  after_image_url: string | null;
  created_at: string;
}

export interface Worker {
  id: string;
  user_id: string;
  worker_code: string;
  display_name: string;
  occupation: string;
  experience_years: number;
  city: string;
  area: string;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
  available: boolean;
  preferred_work_type: PreferredWorkType;
  verification_status: VerificationStatus;
  verified_at: string | null;
  completed_jobs: number;
  average_rating: number;
  trust_score: number;
  bio: string;
  avatar_url: string | null;
  created_at: string;
  worker_skills?: WorkerSkill[];
  portfolio_items?: PortfolioItem[];
  reviews?: Review[];
}

export interface Job {
  id: string;
  customer_id: string;
  title: string;
  description: string;
  trade: string;
  required_skills: string[];
  location: string;
  pincode: string;
  budget_min: number;
  budget_max: number;
  duration: string;
  status: JobStatus;
  created_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  worker_id: string;
  message: string;
  status: ApplicationStatus;
  applied_at: string;
  worker?: Worker;
  job?: Job;
}

export interface Review {
  id: string;
  job_id: string;
  worker_id: string;
  customer_id: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  message: string;
  type: string;
  read_at: string | null;
  created_at: string;
}

export interface JobEvent {
  id: string;
  job_id: string;
  actor_id: string;
  event_type: string;
  created_at: string;
}

