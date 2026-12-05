import { describe, expect, it, vi } from "vitest";

import { extractBodyLog, interpretCheckIn } from "../services/body-log-service.js";

const transcript =
  "The cramping in my lower pelvis started around 5am. Pain is 8/10, I am exhausted and bloated. A heat pack helped a little.";

function jsonResponse(body: unknown, ok = true) {
  return {
    ok,
    json: async () => body,
  } as Response;
}

describe("extractBodyLog", () => {
  it("reads pain score, symptoms, and emotions from the check-in text", () => {
    const log = extractBodyLog(
      "Pelvic pain at 8/10 with fatigue and bloating. I feel exhausted. Heat and rest helped.",
      "en",
    );

    expect(log.painScore).toBe(8);
    expect(log.painLocations).toContain("Pelvis");
    expect(log.physicalSymptoms).toEqual(expect.arrayContaining(["Fatigue", "Bloating"]));
    expect(log.emotionalState).toBe("Exhausted");
    expect(log.medicationsAndRelief).toContain("Heat pack");
    expect(log.gentleBodyInsight).toMatch(/hard-pain/i);
  });

  it("does not invent sample symptoms when the check-in is vague", () => {
    const log = extractBodyLog("Feeling okay today, maybe a 3.", "en");

    expect(log.painScore).toBe(3);
    expect(log.physicalSymptoms).toEqual(["Not specified"]);
    expect(log.painLocations).toEqual(["Not specified"]);
  });
});

describe("interpretCheckIn with AI", () => {
  it("uses the Anthropic reading when the model returns valid JSON", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        content: [
          {
            type: "text",
            text: JSON.stringify({
              painScore: 8,
              painLocations: ["Lower pelvis"],
              physicalSymptoms: ["Cramping", "Bloating", "Fatigue"],
              emotionalState: "Exhausted but hopeful",
              medicationsAndRelief: "Heat pack",
              gentleBodyInsight:
                "Your words describe a hard-pain morning. Rest is allowed, and this record can help a clinician see the pattern.",
            }),
          },
        ],
      }),
    );

    const log = await interpretCheckIn(transcript, "en-KE", {
      apiKey: "test-key",
      model: "claude-opus-5-5",
      version: "2026-10-21",
      fetch: fetchMock as unknown as typeof fetch,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(options.headers).toMatchObject({ "x-api-key": "test-key" });
    expect(String(options.body)).toContain("lower pelvis");
    expect(log.painScore).toBe(8);
    expect(log.painLocations).toContain("Lower pelvis");
    expect(log.physicalSymptoms).toEqual(expect.arrayContaining(["Cramping", "Fatigue"]));
    expect(log.emotionalState).toBe("Exhausted but hopeful");
    expect(log.medicationsAndRelief).toBe("Heat pack");
    expect(log.gentleBodyInsight).toMatch(/hard-pain morning/i);
    expect(log.transcript).toBe(transcript);
  });

  it("falls back to local reading when Anthropic is unavailable", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ error: "overloaded" }, false));

    const log = await interpretCheckIn(
      "Pelvic pain at 8/10 with fatigue. I feel exhausted. Heat helped.",
      "en",
      {
        apiKey: "test-key",
        model: "claude-opus-5-5",
        version: "2026-10-21",
        fetch: fetchMock as unknown as typeof fetch,
      },
    );

    expect(fetchMock).toHaveBeenCalled();
    expect(log.painScore).toBe(8);
    expect(log.physicalSymptoms).toContain("Fatigue");
    expect(log.gentleBodyInsight).toMatch(/hard-pain/i);
  });

  it("skips Anthropic when no API key is configured", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ content: [] }));
    const log = await interpretCheckIn("Feeling okay today, maybe a 3.", "en", {
      apiKey: "",
      model: "claude-opus-5-5",
      version: "2026-10-21",
      fetch: fetchMock as unknown as typeof fetch,
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(log.painScore).toBe(3);
  });
});
