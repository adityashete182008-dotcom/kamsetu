import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{8,15}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  role: z.enum(["worker", "customer"]),
  preferredLanguage: z.enum(["en", "hi", "mr"]),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const workerOnboardingSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  phone: z.string().trim().min(8, "Valid phone number is required").max(15),
  occupation: z.string().trim().min(2, "Please select a trade"),
  skills: z.array(z.string().trim().min(1)).min(1, "Add at least one skill").max(15),
  experienceYears: z.coerce.number().int().min(0).max(70),
  city: z.string().trim().min(2, "City is required").max(80),
  area: z.string().trim().max(100).optional().default(""),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit Indian pincode"),
  available: z.boolean().default(true),
  preferredWorkType: z.enum(["daily", "contract", "project", "full_time"]),
  bio: z.string().trim().max(400).optional().default(""),
});

export const portfolioItemSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(100),
  category: z.string().trim().min(2, "Category is required").max(60),
  description: z.string().trim().max(500).optional().default(""),
});

export const jobSchema = z
  .object({
    title: z.string().trim().min(4, "Job title must be at least 4 characters").max(120),
    description: z.string().trim().min(10, "Provide a clear job description").max(1500),
    trade: z.string().trim().min(2, "Select a required trade"),
    requiredSkills: z.array(z.string().trim().min(1)).max(12).default([]),
    location: z.string().trim().min(2, "City / Area is required").max(120),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
    budgetMin: z.coerce.number().int().min(100, "Minimum budget must be at least ₹100"),
    budgetMax: z.coerce.number().int().min(100, "Maximum budget must be at least ₹100"),
    duration: z.string().trim().min(2, "Duration is required").max(80),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["budgetMax"],
  });

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(4, "Please write a brief review").max(600),
});
