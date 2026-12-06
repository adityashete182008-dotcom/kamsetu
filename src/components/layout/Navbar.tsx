"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  ShieldCheck,
  Search,
  Briefcase,
  LayoutDashboard,
  UserPlus,
  LogOut,
  LogIn,
  Globe,
  Scale,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Language, UserRole } from "@/types/database";

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    let active = true;

    const loadProfileForUser = async (userId: string, email: string | null) => {
      if (!active) return;
      setUserEmail(email);
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, preferred_language")
        .eq("id", userId)
        .maybeSingle();
      if (!active) return;
      setUserRole((profile?.role as UserRole) ?? null);
    };

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      if (data.user) {
        await loadProfileForUser(data.user.id, data.user.email ?? null);
      } else {
        setUserEmail(null);
        setUserRole(null);
      }
    };

    loadUser();

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      if (session?.user) {
        loadProfileForUser(session.user.id, session.user.email ?? null);
      } else {
        setUserEmail(null);
        setUserRole(null);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleLanguageChange = async (next: Language) => {
    setLang(next);
    if (!isSupabaseConfigured()) return;
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        await supabase
          .from("profiles")
          .update({ preferred_language: next })
          .eq("id", data.user.id);
      }
    } catch {
      // Non-blocking preference persistence
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (href: string) =>
    `inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
      pathname === href || (href !== "/" && pathname.startsWith(href))
        ? "bg-[#123C35]/10 text-[#123C35] font-semibold"
        : "text-[#252B29]/80 hover:bg-[#123C35]/5 hover:text-[#123C35]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#123C35]/10 bg-white/95 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123C35] text-[#F4A340] shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-[#123C35]">
              {t.brand.name}
            </span>
            <span className="hidden text-[11px] font-medium text-[#252B29]/65 sm:block">
              हर हुनर की पहचान
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <Link href="/workers" className={navLinkClass("/workers")}>
            <Search className="h-4 w-4" />
            {t.nav.findWorkers}
          </Link>
          <Link href="/jobs" className={navLinkClass("/jobs")}>
            <Briefcase className="h-4 w-4" />
            {t.nav.browseJobs}
          </Link>
          <Link href="/compare" className={navLinkClass("/compare")}>
            <Scale className="h-4 w-4" />
            {t.nav.compare}
          </Link>
          {userEmail && (
            <Link href="/dashboard" className={navLinkClass("/dashboard")}>
              <LayoutDashboard className="h-4 w-4" />
              {t.nav.dashboard}
            </Link>
          )}
          {userRole === "admin" && (
            <Link href="/admin" className={navLinkClass("/admin")}>
              <ShieldCheck className="h-4 w-4 text-[#F4A340]" />
              {t.nav.admin}
            </Link>
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div
            className="flex items-center rounded-xl border border-[#123C35]/15 bg-[#F6F4EE] p-1"
            role="group"
            aria-label="Language selector"
          >
            <Globe className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-[#123C35]/70 sm:block" />
            {(
              [
                { code: "en", label: "EN" },
                { code: "hi", label: "हिं" },
                { code: "mr", label: "मर" },
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`min-h-[36px] min-w-[36px] rounded-lg px-2 text-xs font-bold transition-all ${
                  lang === item.code
                    ? "bg-[#123C35] text-white shadow-sm"
                    : "text-[#252B29]/75 hover:text-[#123C35]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Auth Buttons Desktop */}
          <div className="hidden items-center gap-2 md:flex">
            {userEmail ? (
              <>
                <Link
                  href="/onboarding"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#F4A340] px-3.5 py-2 text-sm font-bold text-[#252B29] transition hover:bg-[#e5942e]"
                >
                  <UserPlus className="h-4 w-4" />
                  {t.nav.createId}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#123C35]/20 px-3.5 py-2 text-sm font-semibold text-[#123C35] hover:bg-[#F6F4EE]"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#123C35]/20 px-4 py-2 text-sm font-semibold text-[#123C35] hover:bg-[#F6F4EE]"
                >
                  <LogIn className="h-4 w-4" />
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#123C35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0e2f29]"
                >
                  <UserPlus className="h-4 w-4" />
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#123C35]/15 text-[#123C35] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#123C35]/10 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              href="/workers"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/workers")}
            >
              <Search className="h-4 w-4" />
              {t.nav.findWorkers}
            </Link>
            <Link
              href="/jobs"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/jobs")}
            >
              <Briefcase className="h-4 w-4" />
              {t.nav.browseJobs}
            </Link>
            <Link
              href="/compare"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/compare")}
            >
              <Scale className="h-4 w-4" />
              {t.nav.compare}
            </Link>
            {userEmail ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass("/dashboard")}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {t.nav.dashboard}
                </Link>
                <Link
                  href="/onboarding"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass("/onboarding")}
                >
                  <UserPlus className="h-4 w-4" />
                  {t.nav.createId}
                </Link>
                {userRole === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass("/admin")}
                  >
                    <ShieldCheck className="h-4 w-4 text-[#F4A340]" />
                    {t.nav.admin}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#C74646]/30 px-4 py-2 text-sm font-semibold text-[#C74646]"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#123C35]/20 text-sm font-semibold text-[#123C35]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-[#123C35] text-sm font-semibold text-white"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

