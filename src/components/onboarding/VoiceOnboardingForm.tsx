"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  Mic,
  MicOff,
  CheckCircle2,
  Plus,
  X,
  Loader2,
  Sparkles,
  Volume2,
} from "lucide-react";
import { TRADES, WORK_TYPES } from "@/lib/constants";
import { TradeIcon } from "@/components/ui/TradeIcon";
import { useLanguage } from "@/lib/i18n/context";
import { parseVoiceTranscript } from "@/lib/voice-parser";
import { workerOnboardingSchema } from "@/lib/validations";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getErrorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/ToastProvider";
import type { Profile, Worker } from "@/types/database";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

export function VoiceOnboardingForm({
  userId,
  profile,
  existingWorker,
}: {
  userId: string | null;
  profile: Profile | null;
  existingWorker: Worker | null;
}) {
  const { lang, t } = useLanguage();
  const router = useRouter();
  const { showToast } = useToast();

  const detectedSupport = useSyncExternalStore(
    () => () => {},
    () => {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };
      return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    },
    () => true
  );
  const [manualUnsupported, setManualUnsupported] = useState(false);
  const voiceSupported = detectedSupport && !manualUnsupported;
  const setVoiceSupported = (supported: boolean) => setManualUnsupported(!supported);
  const [voiceLang, setVoiceLang] = useState<"mr-IN" | "hi-IN" | "en-IN">(
    lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN"
  );
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  // Form state
  const [fullName, setFullName] = useState(
    existingWorker?.display_name || profile?.full_name || ""
  );
  const [phone, setPhone] = useState(profile?.phone || "");
  const [occupation, setOccupation] = useState(
    existingWorker?.occupation || "Mason"
  );
  const [skills, setSkills] = useState<string[]>(
    existingWorker?.worker_skills?.map((s) => s.skill_name) || ["Brickwork", "Plastering"]
  );
  const [customSkill, setCustomSkill] = useState("");
  const [experienceYears, setExperienceYears] = useState<number>(
    existingWorker?.experience_years ?? 5
  );
  const [city, setCity] = useState(existingWorker?.city || "");
  const [area, setArea] = useState(existingWorker?.area || "");
  const [pincode, setPincode] = useState(existingWorker?.pincode || "");
  const [preferredWorkType, setPreferredWorkType] = useState<
    "daily" | "contract" | "project" | "full_time"
  >(existingWorker?.preferred_work_type || "daily");
  const [available, setAvailable] = useState(
    existingWorker?.available ?? true
  );
  const [bio, setBio] = useState(existingWorker?.bio || "");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const applyParsedTranscript = (text: string) => {
    const parsed = parseVoiceTranscript(text);
    if (parsed.fullName) setFullName(parsed.fullName);
    if (parsed.occupation) {
      setOccupation(parsed.occupation);
      if (parsed.skills.length > 0) {
        setSkills((prev) => Array.from(new Set([...prev, ...parsed.skills])));
      }
    }
    if (typeof parsed.experienceYears === "number") {
      setExperienceYears(parsed.experienceYears);
    }
    if (parsed.city) setCity(parsed.city);
  };

  const toggleListening = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceSupported(false);
      showToast(t.onboarding.voiceUnsupported, "info");
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = voiceLang;
      recognition.interimResults = true;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let combined = "";
        for (let i = 0; i < event.results.length; i += 1) {
          combined += event.results[i][0]?.transcript || "";
        }
        setTranscript(combined);
        applyParsedTranscript(combined);
      };

      recognition.onerror = (event) => {
        setListening(false);
        const msg =
          event?.error === "not-allowed"
            ? "Microphone permission denied. Please allow mic access or fill fields manually below."
            : event?.error === "no-speech"
              ? "No speech detected. Please speak clearly or fill fields manually below."
              : "Could not capture audio. You can edit fields manually below.";
        showToast(msg, "error");
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setVoiceSupported(false);
      setListening(false);
    }
  };

  const handleSampleVoiceSimulation = (sampleText: string) => {
    setTranscript(sampleText);
    applyParsedTranscript(sampleText);
    showToast("Sample speech parsed into profile fields below!", "success");
  };

  const selectedTradeDef = TRADES.find((tr) => tr.id === occupation) || TRADES[0];

  const toggleSkill = (skill: string) => {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkill("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = workerOnboardingSchema.safeParse({
      fullName,
      phone,
      occupation,
      skills,
      experienceYears,
      city,
      area,
      pincode,
      available,
      preferredWorkType,
      bio,
    });

    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "Please check all fields.";
      setErrorMsg(firstErr);
      showToast(firstErr, "error");
      return;
    }

    if (!isSupabaseConfigured()) {
      setErrorMsg("Supabase is not configured. Add credentials to .env.local to save.");
      return;
    }

    if (!userId) {
      showToast("Please log in or register first to save your Worker ID.", "info");
      router.push("/register?role=worker");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();

      // 1. Update profile name & phone
      const { error: profileErr } = await supabase
        .from("profiles")
        .update({
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
        })
        .eq("id", userId);

      if (profileErr) throw profileErr;

      // 2. Upsert worker record (worker_code auto-generated by PostgreSQL sequence on insert)
      let workerId = existingWorker?.id;
      let workerCode = existingWorker?.worker_code;

      if (existingWorker) {
        const { data: updated, error: updateErr } = await supabase
          .from("workers")
          .update({
            display_name: parsed.data.fullName,
            occupation: parsed.data.occupation,
            experience_years: parsed.data.experienceYears,
            city: parsed.data.city,
            area: parsed.data.area,
            pincode: parsed.data.pincode,
            available: parsed.data.available,
            preferred_work_type: parsed.data.preferredWorkType,
            bio: parsed.data.bio,
          })
          .eq("id", existingWorker.id)
          .select("id, worker_code")
          .single();

        if (updateErr) throw updateErr;
        workerId = updated.id;
        workerCode = updated.worker_code;
      } else {
        const { data: inserted, error: insertErr } = await supabase
          .from("workers")
          .insert({
            user_id: userId,
            display_name: parsed.data.fullName,
            occupation: parsed.data.occupation,
            experience_years: parsed.data.experienceYears,
            city: parsed.data.city,
            area: parsed.data.area,
            pincode: parsed.data.pincode,
            available: parsed.data.available,
            preferred_work_type: parsed.data.preferredWorkType,
            bio: parsed.data.bio,
          })
          .select("id, worker_code")
          .single();

        if (insertErr) throw insertErr;
        workerId = inserted.id;
        workerCode = inserted.worker_code;
      }

      // 3. Sync skills
      if (workerId) {
        await supabase.from("worker_skills").delete().eq("worker_id", workerId);
        const skillRows = parsed.data.skills.map((skillName) => ({
          worker_id: workerId,
          skill_name: skillName,
          proficiency: "intermediate",
        }));
        const { error: skillsErr } = await supabase
          .from("worker_skills")
          .insert(skillRows);
        if (skillsErr) throw skillsErr;
      }

      showToast(
        `Worker profile saved! Your Worker ID is ${workerCode}`,
        "success"
      );
      router.push(`/workers/${workerCode}`);
      router.refresh();
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to save worker profile.");
      setErrorMsg(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* VOICE ONBOARDING PANEL */}
      <section className="rounded-3xl border border-[#123C35]/15 bg-[#123C35] p-6 text-white shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F4A340]/20 px-3 py-1 text-xs font-bold text-[#F4A340]">
              <Volume2 className="h-3.5 w-3.5" />
              Voice Onboarding
            </div>
            <h2 className="mt-3 text-xl font-extrabold">{t.onboarding.voiceSectionTitle}</h2>
            <p className="mt-1 text-sm text-white/80">{t.onboarding.voiceSectionDesc}</p>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/10 p-1">
            {(
              [
                { code: "mr-IN", label: "मराठी" },
                { code: "hi-IN", label: "हिन्दी" },
                { code: "en-IN", label: "English" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setVoiceLang(opt.code)}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-bold transition ${
                  voiceLang === opt.code
                    ? "bg-[#F4A340] text-[#252B29]"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {voiceSupported ? (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleListening}
              className={`inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl px-6 py-3 text-base font-bold shadow-lg transition ${
                listening
                  ? "animate-pulse bg-[#C74646] text-white"
                  : "bg-[#F4A340] text-[#252B29] hover:bg-[#e5942e]"
              }`}
            >
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              {listening ? t.onboarding.stopVoice : t.onboarding.startVoice}
            </button>
            {listening && (
              <span className="text-sm font-medium text-[#F4A340]">
                {t.onboarding.voiceListening}
              </span>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm text-white/90">
            {t.onboarding.voiceUnsupported}
          </div>
        )}

        {/* Quick Voice Example Phrases for Demo & Accessibility */}
        <div className="mt-4">
          <p className="text-xs font-semibold text-white/70">
            Try sample voice phrase (or speak directly into your microphone):
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                handleSampleVoiceSimulation(
                  "माझं नाव रमेश आहे. मी सोलापूरचा आहे. मला दहा वर्षांचा गवंडी कामाचा अनुभव आहे."
                )
              }
              className="min-h-[38px] rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-left text-xs text-white hover:bg-white/20"
            >
              <Sparkles className="mr-1 inline h-3 w-3 text-[#F4A340]" />
              Marathi: &ldquo;माझं नाव रमेश आहे...&rdquo;
            </button>
            <button
              type="button"
              onClick={() =>
                handleSampleVoiceSimulation(
                  "मेरा नाम सुरेश है। मैं पुणे से हूँ। मैं पिछले आठ साल से इलेक्ट्रीशियन का काम करता हूँ।"
                )
              }
              className="min-h-[38px] rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-left text-xs text-white hover:bg-white/20"
            >
              <Sparkles className="mr-1 inline h-3 w-3 text-[#F4A340]" />
              Hindi: &ldquo;मेरा नाम सुरेश है...&rdquo;
            </button>
            <button
              type="button"
              onClick={() =>
                handleSampleVoiceSimulation(
                  "My name is Ganesh. I am a carpenter from Pimpri with six years of experience."
                )
              }
              className="min-h-[38px] rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-left text-xs text-white hover:bg-white/20"
            >
              <Sparkles className="mr-1 inline h-3 w-3 text-[#F4A340]" />
              English: &ldquo;My name is Ganesh...&rdquo;
            </button>
          </div>
        </div>

        {transcript && (
          <div className="mt-4 rounded-2xl bg-white/10 p-3.5 text-sm">
            <p className="text-xs font-bold text-[#F4A340]">
              {t.onboarding.recognizedLabel}
            </p>
            <p className="mt-1 font-medium text-white">{transcript}</p>
          </div>
        )}
      </section>

      {/* MANUAL / EDITABLE ONBOARDING FORM */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm sm:p-8 space-y-6"
      >
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-[#C74646]/30 bg-[#C74646]/10 p-3.5 text-sm font-medium text-[#C74646]"
          >
            {errorMsg}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wb-name" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.fullName} *
            </label>
            <input
              id="wb-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Ramesh Shinde"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-phone" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.phone} *
            </label>
            <input
              id="wb-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Large Selectable Trade Cards */}
        <div>
          <span className="block text-sm font-bold text-[#252B29]">
            {t.onboarding.selectTrade} *
          </span>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {TRADES.map((tr) => {
              const active = occupation === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setOccupation(tr.id);
                    if (skills.length === 0) {
                      setSkills(tr.suggestedSkills.slice(0, 2));
                    }
                  }}
                  className={`flex min-h-[60px] items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
                    active
                      ? "border-[#123C35] bg-[#123C35] text-white shadow-sm"
                      : "border-[#123C35]/15 bg-[#F6F4EE]/70 text-[#252B29] hover:border-[#123C35]/40"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      active ? "bg-[#F4A340] text-[#252B29]" : "bg-white text-[#123C35]"
                    }`}
                  >
                    <TradeIcon trade={tr.id} className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold leading-tight">
                    {tr.label[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills */}
        <div>
          <label className="block text-sm font-bold text-[#252B29]">
            {t.onboarding.skills} *
          </label>
          <p className="text-xs text-[#252B29]/65">{t.onboarding.skillsHint}</p>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {selectedTradeDef.suggestedSkills.map((sk) => {
              const chosen = skills.includes(sk);
              return (
                <button
                  key={sk}
                  type="button"
                  onClick={() => toggleSkill(sk)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    chosen
                      ? "border-[#21865B] bg-[#21865B] text-white"
                      : "border-[#123C35]/20 bg-[#F6F4EE] text-[#252B29]"
                  }`}
                >
                  {chosen && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {sk}
                </button>
              );
            })}
          </div>

          {/* Selected custom & all skills */}
          {skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {skills.map((sk) => (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1 rounded-full bg-[#123C35]/10 px-3 py-1 text-xs font-bold text-[#123C35]"
                >
                  {sk}
                  <button
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    aria-label={`Remove ${sk}`}
                    className="rounded-full p-0.5 hover:bg-[#123C35]/20"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomSkill();
                }
              }}
              placeholder="Add another skill (e.g. Waterproofing)"
              className="min-h-[44px] flex-1 rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomSkill}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#123C35]/20 bg-[#F6F4EE] px-4 text-sm font-bold text-[#123C35]"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>

        {/* Experience + Location */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="wb-exp" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.experience} *
            </label>
            <input
              id="wb-exp"
              type="number"
              min={0}
              max={70}
              required
              value={experienceYears}
              onChange={(e) => setExperienceYears(Number(e.target.value))}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-city" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.city} *
            </label>
            <input
              id="wb-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Solapur"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-area" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.area}
            </label>
            <input
              id="wb-area"
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Jule Solapur"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="wb-pin" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.pincode} *
            </label>
            <input
              id="wb-pin"
              type="text"
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              placeholder="413001"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Work type & availability */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wb-type" className="block text-sm font-bold text-[#252B29]">
              {t.onboarding.workType}
            </label>
            <select
              id="wb-type"
              value={preferredWorkType}
              onChange={(e) =>
                setPreferredWorkType(
                  e.target.value as "daily" | "contract" | "project" | "full_time"
                )
              }
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            >
              {WORK_TYPES.map((wt) => (
                <option key={wt.id} value={wt.id}>
                  {wt.label[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-4">
              <span className="text-sm font-bold text-[#252B29]">
                {t.onboarding.availableNow}
              </span>
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
                className="h-5 w-5 accent-[#21865B]"
              />
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="wb-bio" className="block text-sm font-bold text-[#252B29]">
            {t.onboarding.bio}
          </label>
          <textarea
            id="wb-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Briefly describe your specialty, tools, or past residential/commercial projects..."
            className="mt-1.5 w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 p-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F4A340] px-6 text-base font-extrabold text-[#252B29] shadow-md transition hover:bg-[#e5942e] disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <CheckCircle2 className="h-5 w-5" />
          )}
          {existingWorker ? t.common.save : t.onboarding.saveProfile}
        </button>
      </form>
    </div>
  );
}

