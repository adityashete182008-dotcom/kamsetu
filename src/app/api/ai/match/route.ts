import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { scoreWorkerForJob } from "@/lib/matching";
import type { Worker } from "@/types/database";

const matchSchema = z.object({
  trade: z.string().min(1),
  requiredSkills: z.array(z.string()).default([]),
  location: z.string().default(""),
  pincode: z.string().default(""),
});

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ matches: [], note: "Supabase not configured" });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = matchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid job criteria" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: workers } = await supabase!
    .from("workers")
    .select("*, worker_skills(*)")
    .order("trust_score", { ascending: false })
    .limit(100);

  const scored = ((workers as Worker[]) ?? [])
    .map((w) => scoreWorkerForJob(w, parsed.data))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return NextResponse.json({
    matches: scored,
    methodology: {
      skills: "35%",
      location: "20% (city/pincode match)",
      reviews: "15%",
      availability: "15%",
      verification: "15%",
    },
  });
}

