import Link from "next/link";
import { getCurrentUserContext } from "@/lib/auth/server";
import { VoiceOnboardingForm } from "@/components/onboarding/VoiceOnboardingForm";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const { user, profile, worker, configured } = await getCurrentUserContext();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123C35] sm:text-3xl">
            Worker Digital Identity Onboarding
          </h1>
          <p className="mt-1 text-sm text-[#252B29]/75">
            Speak in Marathi, Hindi, or English — or fill out your skills in under 2 minutes.
          </p>
        </div>
        {worker && (
          <Link
            href={`/workers/${worker.worker_code}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-4 text-sm font-bold text-white"
          >
            View My ID: {worker.worker_code}
          </Link>
        )}
      </div>

      {!user && configured && (
        <div className="mb-6 rounded-2xl border border-[#F4A340]/40 bg-[#F4A340]/10 p-4 text-sm text-[#252B29]">
          You can test voice recognition right now. To save your official{" "}
          <span className="font-mono font-bold">KS-XXXXXX</span> Worker ID,{" "}
          <Link href="/register?role=worker" className="font-bold text-[#123C35] underline">
            register as a worker
          </Link>{" "}
          or{" "}
          <Link href="/login?redirect=/onboarding" className="font-bold text-[#123C35] underline">
            log in
          </Link>
          .
        </div>
      )}

      <VoiceOnboardingForm
        userId={user?.id ?? null}
        profile={profile}
        existingWorker={worker}
      />
    </div>
  );
}

