"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/ToastProvider";

export function AvailabilityToggle({
  workerId,
  initialAvailable,
}: {
  workerId: string;
  initialAvailable: boolean;
}) {
  const [available, setAvailable] = useState(initialAvailable);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const toggle = async () => {
    const next = !available;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("workers")
        .update({ available: next })
        .eq("id", workerId);
      if (error) throw error;
      setAvailable(next);
      showToast(
        next ? "You are now marked Available for work." : "Status set to Busy.",
        "success"
      );
      router.refresh();
    } catch (err) {
      showToast(
        getErrorMessage(err, "Could not update availability."),
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={saving}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
        available
          ? "bg-[#21865B] text-white hover:bg-[#1b6d4a]"
          : "bg-[#252B29]/15 text-[#252B29]"
      }`}
    >
      {saving ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : available ? (
        <CheckCircle2 className="h-4 w-4" />
      ) : (
        <XCircle className="h-4 w-4" />
      )}
      {available ? "Available for Work" : "Currently Busy"}
    </button>
  );
}

