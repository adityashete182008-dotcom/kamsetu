import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAppUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { WorkerIdCardView } from "@/components/id-card/WorkerIdCardView";
import type { Worker } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function IdCardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-xl font-bold text-[#123C35]">
            Database Not Connected
          </h1>
          <p className="mt-2 text-sm text-[#252B29]/75">
            Connect Supabase in <code className="font-mono">.env.local</code> and seed demo workers to view live QR ID cards for{" "}
            <span className="font-mono font-bold">{id}</span>.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  const query = supabase!
    .from("workers")
    .select("*, worker_skills(*)")
    .limit(1);

  const { data: worker } = await (isUuid
    ? query.eq("id", id)
    : query.eq("worker_code", id.toUpperCase())
  ).maybeSingle();

  if (!worker) {
    notFound();
  }

  const typedWorker = worker as Worker;
  const appUrl = getAppUrl().replace(/\/$/, "");
  const publicUrl = `${appUrl}/workers/${typedWorker.worker_code}`;

  return <WorkerIdCardView worker={typedWorker} publicProfileUrl={publicUrl} />;
}

