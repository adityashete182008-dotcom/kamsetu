"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn, ShieldCheck, Loader2, Info } from "lucide-react";
import { loginSchema } from "@/lib/validations";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useToast } from "@/components/ui/ToastProvider";
import type { z } from "zod";

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    if (!configured) {
      setServerError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setServerError(error.message);
      showToast(error.message, "error");
      return;
    }

    showToast("Welcome back to KAAM-SETU!", "success");
    router.push(redirectTarget);
    router.refresh();
  };

  const fillDemo = (email: string, pass: string) => {
    setValue("email", email);
    setValue("password", pass);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123C35] text-[#F4A340]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#123C35]">
              Log In to KAAM-SETU
            </h1>
            <p className="text-xs text-[#252B29]/70">
              Access your Worker ID, jobs, and dashboard
            </p>
          </div>
        </div>

        {!configured && (
          <div className="mt-5 rounded-2xl border border-[#F4A340]/40 bg-[#F4A340]/10 p-3.5 text-xs text-[#252B29]">
            <p className="font-bold text-[#123C35]">Supabase Setup Required</p>
            <p className="mt-1">
              Configure <code className="font-mono">.env.local</code> with your Supabase project credentials to sign in.
            </p>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-[#C74646]/30 bg-[#C74646]/10 p-3 text-sm font-medium text-[#C74646]"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-[#252B29]"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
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
              htmlFor="password"
              className="block text-sm font-semibold text-[#252B29]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register("password")}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-[#C74646]">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white transition hover:bg-[#0e2f29] disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Log In
          </button>
        </form>

        {/* Demo credentials helper */}
        <div className="mt-6 rounded-2xl border border-[#123C35]/10 bg-[#F6F4EE] p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#123C35]">
            <Info className="h-4 w-4 text-[#F4A340]" />
            Seeded Demo Accounts (after running npm run seed)
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("ramesh.worker@kaamsetu.demo", "KaamSetu@2026")}
              className="min-h-[38px] rounded-lg border border-[#123C35]/20 bg-white px-2 text-xs font-semibold text-[#123C35] hover:bg-[#123C35] hover:text-white"
            >
              Worker
            </button>
            <button
              type="button"
              onClick={() => fillDemo("anjali.customer@kaamsetu.demo", "KaamSetu@2026")}
              className="min-h-[38px] rounded-lg border border-[#123C35]/20 bg-white px-2 text-xs font-semibold text-[#123C35] hover:bg-[#123C35] hover:text-white"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@kaamsetu.demo", "KaamSetuAdmin@2026")}
              className="min-h-[38px] rounded-lg border border-[#123C35]/20 bg-white px-2 text-xs font-semibold text-[#123C35] hover:bg-[#123C35] hover:text-white"
            >
              Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-[#252B29]/75">
          New to KAAM-SETU?{" "}
          <Link href="/register" className="font-bold text-[#123C35] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm">Loading...</div>}>
      <LoginFormInner />
    </Suspense>
  );
}

