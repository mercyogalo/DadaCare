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

export function extractBodyLog(transcript: string, language: string) {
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
