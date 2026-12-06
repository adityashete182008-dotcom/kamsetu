"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import {
  Upload,
  Sparkles,
  Trash2,
  Edit3,
  Loader2,
  Image as ImageIcon,
  Check,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getErrorMessage } from "@/lib/errors";
import { portfolioItemSchema } from "@/lib/validations";
import { TRADES } from "@/lib/constants";
import { useLanguage } from "@/lib/i18n/context";
import { useToast } from "@/components/ui/ToastProvider";
import type { PortfolioItem } from "@/types/database";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function PortfolioManager({
  userId,
  workerId,
  workerOccupation,
  initialItems,
}: {
  userId: string;
  workerId: string;
  workerOccupation: string;
  initialItems: PortfolioItem[];
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const { showToast } = useToast();

  const mainInputRef = useRef<HTMLInputElement | null>(null);
  const beforeInputRef = useRef<HTMLInputElement | null>(null);
  const afterInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<PortfolioItem[]>(initialItems);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(workerOccupation || "Mason");
  const [description, setDescription] = useState("");

  const [mainFile, setMainFile] = useState<File | null>(null);
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const validateAndCompress = async (file: File): Promise<File> => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error("Only JPG, PNG, and WebP images are allowed.");
    }
    if (file.size > MAX_BYTES) {
      throw new Error("Image must be 5MB or smaller before compression.");
    }

    const compressed = await imageCompression(file, {
      maxSizeMB: 0.7,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    });
    return new File([compressed], file.name, { type: compressed.type || file.type });
  };

  const handleMainFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    try {
      const compressed = await validateAndCompress(selected);
      setMainFile(compressed);
      showToast(
        `Image compressed (${Math.round(compressed.size / 1024)} KB) and ready.`,
        "success"
      );
    } catch (err) {
      e.target.value = "";
      setMainFile(null);
      showToast(getErrorMessage(err, "Invalid file"), "error");
    }
  };

  const handleOptionalFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<File | null>>
  ) => {
    const selected = e.target.files?.[0];
    if (!selected) {
      setter(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(selected.type)) {
      e.target.value = "";
      setter(null);
      showToast("Only JPG, PNG, and WebP images are allowed.", "error");
      return;
    }
    if (selected.size > MAX_BYTES) {
      e.target.value = "";
      setter(null);
      showToast("Image must be 5MB or smaller before compression.", "error");
      return;
    }
    setter(selected);
  };

  const handleAiSuggest = async () => {
    if (!mainFile) {
      showToast("Select a work photo first for AI suggestions.", "info");
      return;
    }

    setAiLoading(true);
    try {
      const base64 = await fileToBase64(mainFile);
      const res = await fetch("/api/ai/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: ALLOWED_TYPES.includes(mainFile.type) ? mainFile.type : "image/jpeg",
          language: lang,
          workerOccupation,
        }),
      });
      if (!res.ok) {
        throw new Error("AI suggestion request failed");
      }
      const data = await res.json();
      if (data.category) setCategory(data.category);
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      showToast(
        data.source === "gemini"
          ? "Gemini AI suggested title and description!"
          : "Smart template suggested (edit freely before saving).",
        "success"
      );
    } catch {
      showToast("AI assistant unavailable — please fill details manually.", "info");
    } finally {
      setAiLoading(false);
    }
  };

  const uploadToStorage = async (file: File, prefix: string): Promise<string> => {
    const supabase = createClient();
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${userId}/${prefix}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}.${ext}`;

    const { error } = await supabase.storage
      .from("portfolio-images")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (error) throw error;

    const { data } = supabase.storage.from("portfolio-images").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      showToast("Supabase is not configured.", "error");
      return;
    }
    if (!mainFile) {
      showToast("Please select a main work photo.", "error");
      return;
    }

    const parsed = portfolioItemSchema.safeParse({ title, category, description });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || "Invalid input", "error");
      return;
    }

    setUploading(true);
    setProgress(15);
    try {
      const mainUrl = await uploadToStorage(mainFile, "work");
      setProgress(50);

      let beforeUrl: string | null = null;
      let afterUrl: string | null = null;

      if (beforeFile) {
        const compressedBefore = await validateAndCompress(beforeFile);
        beforeUrl = await uploadToStorage(compressedBefore, "before");
      }
      setProgress(75);

      if (afterFile) {
        const compressedAfter = await validateAndCompress(afterFile);
        afterUrl = await uploadToStorage(compressedAfter, "after");
      }
      setProgress(90);

      const supabase = createClient();
      const { data: inserted, error } = await supabase
        .from("portfolio_items")
        .insert({
          worker_id: workerId,
          title: parsed.data.title,
          category: parsed.data.category,
          description: parsed.data.description,
          image_url: mainUrl,
          before_image_url: beforeUrl,
          after_image_url: afterUrl,
        })
        .select("*")
        .single();

      if (error) throw error;

      setProgress(100);
      setItems((prev) => [inserted as PortfolioItem, ...prev]);
      setTitle("");
      setDescription("");
      setMainFile(null);
      setBeforeFile(null);
      setAfterFile(null);
      if (mainInputRef.current) mainInputRef.current.value = "";
      if (beforeInputRef.current) beforeInputRef.current.value = "";
      if (afterInputRef.current) afterInputRef.current.value = "";
      showToast("Portfolio photo uploaded and Trust Score updated!", "success");
      router.refresh();
    } catch (err) {
      showToast(
        getErrorMessage(err, "Upload failed. Check Storage bucket."),
        "error"
      );
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 600);
    }
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from("portfolio_items").delete().eq("id", id);
    if (error) {
      showToast(error.message, "error");
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast("Portfolio item removed.", "info");
    router.refresh();
  };

  const handleSaveEdit = async (id: string) => {
    const parsed = portfolioItemSchema.safeParse({
      title: editTitle,
      category: editCategory,
      description: editDescription,
    });
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || "Invalid input", "error");
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from("portfolio_items")
      .update({
        title: parsed.data.title,
        category: parsed.data.category,
        description: parsed.data.description,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      showToast(error.message, "error");
      return;
    }

    setItems((prev) =>
      prev.map((item) => (item.id === id ? (data as PortfolioItem) : item))
    );
    setEditingId(null);
    showToast("Portfolio item updated!", "success");
  };

  return (
    <div className="space-y-8">
      {/* UPLOAD FORM */}
      <form
        onSubmit={handleUploadSubmit}
        className="rounded-3xl border border-[#123C35]/12 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#123C35]">
              Add Completed Work Photo
            </h2>
            <p className="text-xs text-[#252B29]/70">
              Images only (JPG/PNG/WebP, max 5MB). Automatically compressed before upload.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAiSuggest}
            disabled={aiLoading || !mainFile}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#F4A340]/20 px-4 text-xs font-extrabold text-[#123C35] hover:bg-[#F4A340]/35 disabled:opacity-50"
          >
            {aiLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-[#F4A340]" />
            )}
            AI Suggest Title & Description
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#252B29]">
              Main Work Photo *
            </label>
            <input
              ref={mainInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleMainFileSelect}
              className="mt-1.5 block w-full text-xs file:mr-3 file:min-h-[40px] file:rounded-xl file:border-0 file:bg-[#123C35] file:px-3 file:text-xs file:font-bold file:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#252B29]">
              Before Photo (Optional)
            </label>
            <input
              ref={beforeInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleOptionalFileSelect(e, setBeforeFile)}
              className="mt-1.5 block w-full text-xs file:mr-3 file:min-h-[40px] file:rounded-xl file:border-0 file:bg-[#F6F4EE] file:px-3 file:text-xs file:font-bold file:text-[#123C35]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#252B29]">
              After Photo (Optional)
            </label>
            <input
              ref={afterInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleOptionalFileSelect(e, setAfterFile)}
              className="mt-1.5 block w-full text-xs file:mr-3 file:min-h-[40px] file:rounded-xl file:border-0 file:bg-[#F6F4EE] file:px-3 file:text-xs file:font-bold file:text-[#123C35]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pf-title" className="block text-sm font-bold text-[#252B29]">
              Project Title *
            </label>
            <input
              id="pf-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Bathroom Waterproofing & Tile Work"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="pf-cat" className="block text-sm font-bold text-[#252B29]">
              Trade / Category *
            </label>
            <select
              id="pf-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 px-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
            >
              {TRADES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="pf-desc" className="block text-sm font-bold text-[#252B29]">
            Work Description
          </label>
          <textarea
            id="pf-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe materials used, finish quality, or scope of work..."
            className="mt-1.5 w-full rounded-xl border border-[#123C35]/20 bg-[#F6F4EE]/60 p-3.5 text-sm focus:border-[#123C35] focus:bg-white focus:outline-none"
          />
        </div>

        {progress > 0 && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-[#123C35]">
              <span>Uploading compressed photos...</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F6F4EE]">
              <div
                className="h-full rounded-full bg-[#21865B] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#123C35] px-6 text-sm font-bold text-white hover:bg-[#0e2f29] disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          Upload to Portfolio
        </button>
      </form>

      {/* EXISTING ITEMS GRID */}
      <div>
        <h2 className="mb-4 text-lg font-extrabold text-[#123C35]">
          Your Portfolio ({items.length})
        </h2>
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#123C35]/25 bg-white p-10 text-center">
            <ImageIcon className="mx-auto h-10 w-10 text-[#123C35]/40" />
            <p className="mt-3 text-sm font-bold text-[#252B29]">
              No portfolio photos yet
            </p>
            <p className="mt-1 text-xs text-[#252B29]/65">
              Upload photos of completed work to earn up to 20 Trust Score points!
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#123C35]/12 bg-white shadow-sm"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-52 w-full object-cover"
                />
                {(item.before_image_url || item.after_image_url) && (
                  <div className="grid grid-cols-2 gap-1 bg-[#F6F4EE] p-1.5">
                    {item.before_image_url && (
                      <div className="relative">
                        <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          Before
                        </span>
                        <img
                          src={item.before_image_url}
                          alt="Before work"
                          className="h-24 w-full rounded object-cover"
                        />
                      </div>
                    )}
                    {item.after_image_url && (
                      <div className="relative">
                        <span className="absolute left-1.5 top-1.5 rounded bg-[#21865B] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          After
                        </span>
                        <img
                          src={item.after_image_url}
                          alt="After work"
                          className="h-24 w-full rounded object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                <div className="p-4">
                  {editingId === item.id ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-[#123C35]/20 px-3 text-sm"
                      />
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-[#123C35]/20 px-3 text-sm"
                      >
                        {TRADES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.id}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={2}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full rounded-lg border border-[#123C35]/20 p-2.5 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(item.id)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#21865B] px-3 text-xs font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-3 text-xs font-bold"
                        >
                          <X className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className="inline-block rounded-full bg-[#F6F4EE] px-2.5 py-0.5 text-[11px] font-bold text-[#123C35]">
                        {item.category}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-[#252B29]">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-1 text-xs text-[#252B29]/75">
                          {item.description}
                        </p>
                      )}
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditTitle(item.title);
                            setEditCategory(item.category);
                            setEditDescription(item.description);
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#123C35]/20 px-3 text-xs font-bold text-[#123C35]"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[#C74646]/25 px-3 text-xs font-bold text-[#C74646]"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

