import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#123C35]/10 bg-[#123C35] text-white no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4A340] text-[#123C35]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">KAAM-SETU</span>
            </div>
            <p className="mt-3 text-sm text-white/80">
              Har Hunar Ki Pehchaan. Har Worker Ko Kaam.
            </p>
            <p className="mt-2 text-xs text-white/65">
              Digital trust infrastructure for India&apos;s informal skilled workforce.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#F4A340]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/workers" className="hover:text-white">
                  Find Skilled Workers
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-white">
                  Browse Local Jobs
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white">
                  Compare Workers
                </Link>
              </li>
              <li>
                <Link href="/onboarding" className="hover:text-white">
                  Voice Worker Onboarding
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#F4A340]">
              Trust & Safety
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/workers/KS-000001" className="hover:text-white">
                  Sample Public Profile
                </Link>
              </li>
              <li>
                <Link href="/id-card/KS-000001" className="hover:text-white">
                  Sample QR Identity Card
                </Link>
              </li>
              <li>
                <Link href="/jobs/new" className="hover:text-white">
                  Post a Verified Job
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  Worker & Customer Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#F4A340]">
              Languages & Standards
            </h3>
            <p className="mt-3 text-sm text-white/80">
              Available in English, हिन्दी (Hindi), and मराठी (Marathi) with mobile-first accessibility and QR-verifiable credentials.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row">
          <p>© {new Date().getFullYear()} KAAM-SETU — Digital Workforce Trust Platform.</p>
          <p>Built with Next.js, Tailwind CSS, Supabase & Gemini AI.</p>
        </div>
      </div>
    </footer>
  );
}

