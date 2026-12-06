"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/ToastProvider";
import type { Language, Profile } from "@/types/database";

export function CustomerProfileEditor({
  profile,
  userId,
}: {
  profile: Profile | null;
  userId: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [language, setLanguage] = useState<Language>(
    profile?.preferred_language || "en"
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          phone: phone.trim(),
          preferred_language: language,
        })
        .eq("id", userId);
      if (error) throw error;
      showToast("Profile updated!", "success");
      router.refresh();
    } catch (err) {
      showToast(getErrorMessage(err, "Could not update profile."), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm space-y-4"
    >
      <div>
        <label className="block text-sm font-bold text-[#252B29]">Full Name</label>
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-bold text-[#252B29]">Phone</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
        />
      </div>
      <div>
        <label className="block text-sm font-bold text-[#252B29]">
          Preferred Language
        </label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
          className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm"
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी (Hindi)</option>
          <option value="mr">मराठी (Marathi)</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#123C35] px-5 text-sm font-bold text-white"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <CheckCircle2 className="h-4 w-4" />
        )}
        Save Changes
      </button>
    </form>
  );
}

