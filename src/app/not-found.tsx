import Link from "next/link";
import { SearchX, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#123C35]/10 text-[#123C35]">
        <SearchX className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#F4A340]">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#123C35]">
        Page Not Found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#252B29]/75">
        The worker profile, job listing, or page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#123C35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0e2f29]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/workers"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#123C35]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#123C35] hover:bg-[#F6F4EE]"
        >
          Browse Skilled Workers
        </Link>
      </div>
    </div>
  );
}

