import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/auth/server";
import { VoiceOnboardingForm } from "@/components/onboarding/VoiceOnboardingForm";
import { CustomerProfileEditor } from "@/components/dashboard/CustomerProfileEditor";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
  const { user, profile, worker, configured } = await requireAuthenticatedUser(
    "/dashboard/profile"
  );

  if (!configured || !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Supabase Configuration Required
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/75">
            Configure .env.local to edit your profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#123C35]">
            Edit Profile
          </h1>
          <p className="text-sm text-[#252B29]/75">
            Update your personal details, skills, city, and work preferences.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#123C35]/20 bg-white px-4 text-sm font-bold text-[#123C35]"
        >
          Back to Dashboard
        </Link>
      </div>

      {worker || profile?.role === "worker" ? (
        <VoiceOnboardingForm
          userId={user.id}
          profile={profile}
          existingWorker={worker}
        />
      ) : (
        <CustomerProfileEditor profile={profile} userId={user.id} />
      )}
    </div>
  );
}

