import { z } from "zod";

import { env } from "../config/env.js";

const LOCATION_WORDS = [
  ["pelvic", "Pelvis"],
  ["abdomen", "Lower abdomen"],
  ["belly", "Lower abdomen"],
  ["back", "Lower back"],
  ["thigh", "Thighs"],
  ["head", "Head"],
  ["chest", "Chest"],
] as const;

const SYMPTOM_WORDS = [
  ["fatigue", "Fatigue"],
  ["tired", "Fatigue"],
  ["bloat", "Bloating"],
  ["nausea", "Nausea"],
  ["cramp", "Cramping"],
  ["dizzy", "Dizziness"],
  ["spotting", "Spotting"],
  ["flare", "Flare"],
] as const;

const EMOTION_WORDS = [
  ["exhaust", "Exhausted"],
  ["hope", "Hopeful"],
  ["anxious", "Anxious"],
  ["anxiety", "Anxious"],
  ["sad", "Low"],
  ["overwhelm", "Overwhelmed"],
  ["calm", "Calm"],
  ["angry", "Frustrated"],
] as const;

const RELIEF_WORDS = [
  ["rest", "Rest"],
  ["heat", "Heat pack"],
  ["warm", "Heat pack"],
  ["panadol", "Panadol"],
  ["ibuprofen", "Ibuprofen"],
  ["tea", "Tea and rest"],
] as const;

const aiReadingSchema = z.object({
  painScore: z.number().int().min(0).max(10),
  painLocations: z.array(z.string().min(1).max(80)).min(1).max(8),
  physicalSymptoms: z.array(z.string().min(1).max(80)).min(1).max(8),
  emotionalState: z.string().min(1).max(80),
  medicationsAndRelief: z.string().max(160).nullable(),
  gentleBodyInsight: z.string().min(8).max(500),
});

export type ExtractedBodyLog = {
  transcript: string;
  language: string;
  painScore: number;
  painLocations: string[];
  physicalSymptoms: string[];
  emotionalState: string;
  medicationsAndRelief: string | null;
  gentleBodyInsight: string;
};

export type AnthropicClient = {
  apiKey: string;
  model: string;
  version: string;
  fetch: typeof fetch;
};

function findLabels(text: string, pairs: readonly (readonly [string, string])[]) {
  const lower = text.toLowerCase();
  return pairs.filter(([needle]) => lower.includes(needle)).map(([, label]) => label);
}

function inferPain(text: string) {
  const lower = text.toLowerCase();
  const scored = text.match(/\b([0-9]|10)\s*(?:\/\s*10)?\b/);
  if (scored) {
    const value = Number(scored[1]);
    if (value >= 0 && value <= 10) return value;
  }
  if (/unbearable|siku ngumu|cannot move|can't move/.test(lower)) return 9;
  if (/flare|sharp|severe/.test(lower)) return 8;
  if (/moderate|manageable/.test(lower)) return 5;
  if (/mild|ok|okay|better/.test(lower)) return 3;
  return 6;
}

function defaultClient(): AnthropicClient {
  return {
    apiKey: env.ANTHROPIC_API_KEY,
    model: env.ANTHROPIC_MODEL || env.ANTHROPIC_FAST_MODEL || "claude-opus-5-5",
    version: env.ANTHROPIC_VERSION || "2026-10-21",
    fetch,
  };
}

export function extractBodyLog(transcript: string, language: string): ExtractedBodyLog {
  const painScore = inferPain(transcript);
  const painLocations = findLabels(transcript, LOCATION_WORDS);
  const physicalSymptoms = findLabels(transcript, SYMPTOM_WORDS);
  const emotions = findLabels(transcript, EMOTION_WORDS);
  const relief = findLabels(transcript, RELIEF_WORDS);
  const gentleBodyInsight =
    painScore >= 8
      ? "Your words point to a hard-pain day. Rest is allowed. If this feels unsafe or new, reach a clinician or a trusted person."
      : painScore >= 6
        ? "Pelvic pain and tiredness often travel together. Tracking them helps a clinician see the pattern, not just one visit."
        : "A gentler day still belongs in your record. Small notes make the next clinic visit easier to tell.";

  return {
    transcript,
    language: language.startsWith("sw") ? "sw" : "en",
    painScore,
    painLocations: painLocations.length ? painLocations : ["Not specified"],
    physicalSymptoms: physicalSymptoms.length ? physicalSymptoms : ["Not specified"],
    emotionalState: emotions[0] ?? "Unspecified",
    medicationsAndRelief: relief.length ? relief.join(", ") : null,
    gentleBodyInsight,
  };
}

function parseAiReading(text: string) {
  const jsonStart = text.indexOf("{");
  const jsonEnd = text.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) return null;
  const parsed = aiReadingSchema.safeParse(JSON.parse(text.slice(jsonStart, jsonEnd + 1)));
  return parsed.success ? parsed.data : null;
}

export async function interpretWithAnthropic(
  transcript: string,
  language: string,
  client: AnthropicClient,
) {
  const response = await client.fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": client.apiKey,
      "anthropic-version": client.version,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: client.model,
      max_tokens: 500,
      system:
        "You are Sema na Mwili, a calm Kenyan women's health companion. Read a check-in. Never diagnose or prescribe. Return ONLY JSON with keys painScore (0-10 integer), painLocations (string array), physicalSymptoms (string array), emotionalState (string), medicationsAndRelief (string or null), gentleBodyInsight (1-2 supportive sentences, not a diagnosis). Use the woman's words. If something is missing, use Not specified or null.",
      messages: [
        {
          role: "user",
          content: `Language hint: ${language}\n\nCheck-in:\n${transcript}`,
        },
      ],
    }),
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = payload.content?.find((block) => block.type === "text")?.text ?? "";
  return parseAiReading(text);
}

export async function interpretCheckIn(
  transcript: string,
  language: string,
  client: AnthropicClient = defaultClient(),
): Promise<ExtractedBodyLog> {
  const local = extractBodyLog(transcript, language);
  if (!client.apiKey) return local;

  try {
    const ai = await interpretWithAnthropic(transcript, language, client);
    if (!ai) return local;
    return {
      transcript: local.transcript,
      language: local.language,
      painScore: ai.painScore,
      painLocations: ai.painLocations,
      physicalSymptoms: ai.physicalSymptoms,
      emotionalState: ai.emotionalState,
      medicationsAndRelief: ai.medicationsAndRelief,
      gentleBodyInsight: ai.gentleBodyInsight,
    };
  } catch {
    return local;
  }
}
