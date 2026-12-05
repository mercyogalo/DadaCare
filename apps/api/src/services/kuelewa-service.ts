import { env } from "../config/env.js";

type KuelewaAnswer = {
  explanation: string;
  comfort: string[];
  questions: string[];
};

const GLOSSARY: Record<string, KuelewaAnswer> = {
  dysmenorrhea: {
    explanation:
      "Dysmenorrhea is the medical word for painful periods. It can be cramping in the lower belly, back, or thighs. For some women with endometriosis or adenomyosis, the pain is more than ordinary period cramps.",
    comfort: [
      "A warm compress on the lower belly can ease cramping.",
      "Rest is a valid plan on a hard day. You do not have to push through.",
    ],
    questions: [
      "Could this pain pattern be related to endometriosis or adenomyosis?",
      "What options exist besides painkillers for flare days?",
    ],
  },
  endometriosis: {
    explanation:
      "Endometriosis is when tissue like the lining of the uterus grows outside it. It can cause pelvic pain, heavy or painful periods, fatigue, and pain with sex or bowel movements. It is a real condition, not 'just bad periods'.",
    comfort: [
      "Your pain is valid even if a scan looked 'normal'.",
      "Ask for a gynaecologist who treats endometriosis if your questions are dismissed.",
    ],
    questions: [
      "Could my symptoms fit endometriosis, even if ultrasound is normal?",
      "What treatment options exist besides painkillers?",
    ],
  },
  pcos: {
    explanation:
      "PCOS (polycystic ovary syndrome) is a hormone pattern that can affect periods, ovulation, skin, hair, and metabolism. Not every woman with PCOS has ovarian cysts, and not every woman with cysts has PCOS.",
    comfort: [
      "Cycle changes do not mean you failed your body.",
      "Food, sleep, and movement can support you, but they are not a moral test.",
    ],
    questions: [
      "Which of the PCOS criteria do I meet, and what does that mean for me?",
      "Should we check insulin, thyroid, or other hormones too?",
    ],
  },
  fibroids: {
    explanation:
      "Fibroids are growths in the uterus. They are usually not cancer. They can cause heavy bleeding, pressure, pain, or no symptoms at all, depending on size and place.",
    comfort: [
      "Heavy bleeding is a medical issue, not something to hide.",
      "You can ask how big they are and whether they explain your symptoms.",
    ],
    questions: [
      "Where are the fibroids, and could they explain my bleeding or pain?",
      "What are the options besides surgery, and when is surgery discussed?",
    ],
  },
  adenomyosis: {
    explanation:
      "Adenomyosis is when tissue like the uterine lining grows into the muscle wall of the uterus. It can cause heavy, painful periods and a tender, bulky uterus.",
    comfort: [
      "Pain that stops you from working or studying is enough reason to ask for help.",
      "You can take a written symptom list into the room so you do not have to remember under stress.",
    ],
    questions: [
      "Could adenomyosis explain my heavy, painful periods?",
      "What imaging or treatment would you recommend next?",
    ],
  },
};

const FALLBACK: KuelewaAnswer = {
  explanation:
    "I can help unpack medical words in plain language. I cannot diagnose, prescribe, or replace a clinician. Bring this note to clinic if it helps you be believed.",
  comfort: [
    "Write the words you heard at clinic and ask what they mean in your own language.",
    "You can take a sister or a written list into the appointment.",
  ],
  questions: [
    "Can you explain this in simpler words, and what I should watch for at home?",
    "When should I come back sooner than the next scheduled visit?",
  ],
};

function localAnswer(question: string): KuelewaAnswer {
  const lower = question.toLowerCase();
  for (const [key, value] of Object.entries(GLOSSARY)) {
    if (lower.includes(key)) return value;
  }
  return {
    ...FALLBACK,
    explanation: `${FALLBACK.explanation} You asked: “${question.trim()}”.`,
  };
}

export async function explainWithKuelewa(question: string): Promise<KuelewaAnswer> {
  if (!env.ANTHROPIC_API_KEY) return localAnswer(question);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": env.ANTHROPIC_VERSION || "2026-10-21",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.ANTHROPIC_MODEL || env.ANTHROPIC_FAST_MODEL || "claude-opus-5-5",
        max_tokens: 700,
        system:
          "You are Kuelewa, a calm Kenyan women's health explainer. Never diagnose or prescribe. Return JSON with keys explanation, comfort (string array), questions (string array). Use plain English a patient can take to clinic.",
        messages: [{ role: "user", content: question }],
      }),
    });
    if (!response.ok) return localAnswer(question);
    const payload = (await response.json()) as {
      content?: { type: string; text?: string }[];
    };
    const text = payload.content?.find((block) => block.type === "text")?.text ?? "";
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) return localAnswer(question);
    const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1)) as KuelewaAnswer;
    if (!parsed.explanation) return localAnswer(question);
    return {
      explanation: parsed.explanation,
      comfort: parsed.comfort ?? FALLBACK.comfort,
      questions: parsed.questions ?? FALLBACK.questions,
    };
  } catch {
    return localAnswer(question);
  }
}
