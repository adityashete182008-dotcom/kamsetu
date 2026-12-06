"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus, Loader2, Hammer, Briefcase } from "lucide-react";
import { registerSchema } from "@/lib/validations";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useLanguage } from "@/lib/i18n/context";
import { useToast } from "@/components/ui/ToastProvider";
import type { z } from "zod";

type RegisterFormValues = z.infer<typeof registerSchema>;

function RegisterFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "worker" ? "worker" : "customer";
  const { lang } = useLanguage();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmationNotice, setConfirmationNotice] = useState(false);
  const configured = isSupabaseConfigured();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: initialRole,
      preferredLanguage: lang,
    },
  });

  const [selectedRole, setSelectedRole] = useState<"worker" | "customer">(initialRole);

  const selectRole = (role: "worker" | "customer") => {
    setSelectedRole(role);
    setValue("role", role);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    if (!configured) {
      setServerError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.fullName,
          phone: values.phone || "",
          role: values.role, // Server trigger restricts to 'worker' | 'customer'
          preferred_language: values.preferredLanguage,
        },
      },
    });

    if (error) {
      setServerError(error.message);
      showToast(error.message, "error");
      return;
    }

    if (data.session) {
      showToast("Account created successfully!", "success");
      router.push(values.role === "worker" ? "/onboarding" : "/dashboard");
      router.refresh();
    } else {
      setConfirmationNotice(true);
      showToast("Check your email to confirm your account.", "info");
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:py-14">
      <div className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#123C35]">
          Join KAAM-SETU
        </h1>
        <p className="mt-1 text-sm text-[#252B29]/75">
          Create a verified worker identity or hire skilled tradespeople locally.
        </p>

        {confirmationNotice ? (
          <div className="mt-6 rounded-2xl border border-[#21865B]/30 bg-[#21865B]/10 p-5">
            <h2 className="text-base font-bold text-[#21865B]">
              Confirm Your Email Address
            </h2>
            <p className="mt-2 text-sm text-[#252B29]/80">
              We sent a confirmation link to your email. Once confirmed, log in to complete your profile.
            </p>
            <Link
              href="/login"
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
            >
              Go to Log In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {serverError && (
              <div
                role="alert"
                className="rounded-xl border border-[#C74646]/30 bg-[#C74646]/10 p-3 text-sm font-medium text-[#C74646]"
              >
                {serverError}
              </div>
            )}

            {/* Role Selection */}
            <div>
              <span className="block text-sm font-semibold text-[#252B29]">
                I am joining as:
              </span>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => selectRole("worker")}
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 text-sm font-bold transition ${
                    selectedRole === "worker"
                      ? "border-[#123C35] bg-[#123C35]/8 text-[#123C35]"
                      : "border-[#123C35]/15 bg-[#F6F4EE]/60 text-[#252B29]/75"
                  }`}
                >
                  <Hammer className="h-5 w-5 text-[#F4A340]" />
                  Skilled Worker
                </button>
                <button
                  type="button"
                  onClick={() => selectRole("customer")}
                  className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-3 text-sm font-bold transition ${
                    selectedRole === "customer"
                      ? "border-[#123C35] bg-[#123C35]/8 text-[#123C35]"
                      : "border-[#123C35]/15 bg-[#F6F4EE]/60 text-[#252B29]/75"
                  }`}
                >
                  <Briefcase className="h-5 w-5 text-[#123C35]" />
                  Customer / Contractor
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="fullName"
                className="block text-sm font-semibold text-[#252B29]"
              >
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                {...register("fullName")}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
                placeholder="e.g. Ramesh Shinde"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-[#C74646]">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-[#252B29]"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
                  placeholder="name@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-[#C74646]">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-semibold text-[#252B29]"
                >
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  {...register("phone")}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
                  placeholder="9876543210"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-[#C74646]">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#252B29]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  {...register("password")}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
                  placeholder="At least 6 characters"
                />
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-[#C74646]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="preferredLanguage"
                  className="block text-sm font-semibold text-[#252B29]"
                >
                  Preferred Language
                </label>
                <select
                  id="preferredLanguage"
                  {...register("preferredLanguage")}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white transition hover:bg-[#0e2f29] disabled:opacity-60"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Create Account
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#252B29]/75">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#123C35] hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
      <RegisterFormInner />
    </Suspense>
  );
}

