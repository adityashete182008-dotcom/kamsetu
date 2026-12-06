import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TRADES } from "@/lib/constants";

const requestSchema = z.object({
  imageBase64: z.string().min(10),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  language: z.enum(["en", "hi", "mr"]).default("en"),
  workerOccupation: z.string().optional().default("Mason"),
});

function buildFallbackSuggestion(occupation: string, language: "en" | "hi" | "mr") {
  const validTrade =
    TRADES.find((t) => t.id.toLowerCase() === occupation.toLowerCase())?.id ||
    "Mason";

  const templates: Record<"en" | "hi" | "mr", { title: string; description: string }> = {
    en: {
      title: `${validTrade} Project Work Sample`,
      description: `Completed ${validTrade.toLowerCase()} work demonstrating clean finishing, durable materials, and on-site workmanship.`,
    },
    hi: {
      title: `${validTrade} कार्य नमूना`,
      description: `मजबूत सामग्री और साफ-सुथरी फिनिशिंग के साथ पूरा किया गया ${validTrade} का काम।`,
    },
    mr: {
      title: `${validTrade} कामाचा नमुना`,
      description: `उत्तम दर्जाचे साहित्य आणि अचूक फिनिशिंगसह पूर्ण केलेले ${validTrade} काम.`,
    },
  };

  return {
    category: validTrade,
    ...templates[language],
    source: "fallback" as const,
  };
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid image or parameters" },
      { status: 400 }
    );
  }

  const { imageBase64, mimeType, language, workerOccupation } = parsed.data;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.includes("your-gemini-api-key")) {
    return NextResponse.json(buildFallbackSuggestion(workerOccupation, language));
  }

  const langName =
    language === "hi" ? "Hindi" : language === "mr" ? "Marathi" : "English";
  const allowedCategories = TRADES.map((t) => t.id).join(", ");

  const prompt = `You are assisting an Indian skilled informal worker (KAAM-SETU platform) to caption a work portfolio photo.
Analyze the uploaded photo and respond ONLY with valid JSON with keys: "category", "title", "description".
- "category": pick the closest single trade from [${allowedCategories}].
- "title": concise 3-7 word work title in ${langName}.
- "description": honest 1-2 sentence description of the workmanship visible in ${langName}. Do not invent measurements or brands not visible.`;

  try {
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: cleanBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3,
          },
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        buildFallbackSuggestion(workerOccupation, language)
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return NextResponse.json(
        buildFallbackSuggestion(workerOccupation, language)
      );
    }

    const cleanedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const aiJson = JSON.parse(cleanedJson) as {
      category?: string;
      title?: string;
      description?: string;
    };

    const matchedTrade = TRADES.find(
      (t) => t.id.toLowerCase() === (aiJson.category || "").toLowerCase()
    )?.id;

    const fallback = buildFallbackSuggestion(workerOccupation, language);

    return NextResponse.json({
      category: matchedTrade || fallback.category,
      title: aiJson.title?.trim() || fallback.title,
      description: aiJson.description?.trim() || fallback.description,
      source: "gemini" as const,
    });
  } catch {
    return NextResponse.json(buildFallbackSuggestion(workerOccupation, language));
  }
}

