import { randomUUID } from "node:crypto";

import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createApp } from "../app.js";
import { getMainCircle } from "../lib/circle.js";
import { prisma } from "../lib/prisma.js";
import { ensureUser } from "../lib/users.js";

const clerk = vi.hoisted(() => ({ userId: "" as string | null }));

vi.mock("@clerk/express", () => ({
  getAuth: () => ({ userId: clerk.userId }),
  clerkMiddleware: () => (_req: unknown, _res: unknown, next: () => void) => next(),
  verifyWebhook: vi.fn(),
  verifyToken: vi.fn(),
}));

const PREFIX = "user_test_features_";
const app = createApp();

function asUser(userId: string | null) {
  clerk.userId = userId;
}

function testClerkId(label: string) {
  return `${PREFIX}${label}_${randomUUID().slice(0, 8)}`;
}

async function cleanup() {
  await prisma.user.deleteMany({ where: { clerkId: { startsWith: PREFIX } } });
}

beforeAll(async () => {
  await cleanup();
});

afterAll(async () => {
  await cleanup();
});

describe("auth and identity", () => {
  it("rejects product routes when nobody is signed in", async () => {
    asUser(null);
    const response = await request(app).get("/me");
    expect(response.status).toBe(401);
  });

  it("creates a signed-in profile as already onboarded using Clerk details", async () => {
    const clerkId = testClerkId("mercy");
    const user = await ensureUser(clerkId, {
      first_name: "Mercyqa",
      email_addresses: [{ email_address: "mercyqa@example.com" }],
    });

    expect(user.handle).toBe("mercyqa");
    expect(user.onboardedAt).not.toBeNull();

    asUser(clerkId);
    const response = await request(app).get("/me");
    expect(response.status).toBe(200);
    expect(response.body.handle).toBe("mercyqa");
    expect(response.body.onboardedAt).toBeTruthy();
  });

  it("replaces a pending handle with the name from login", async () => {
    const clerkId = testClerkId("pending");
    const created = await prisma.user.create({
      data: { clerkId, handle: `pending_${clerkId.slice(-8)}` },
    });
    expect(created.onboardedAt).toBeNull();

    const updated = await ensureUser(clerkId, { first_name: "Aminaqa" });
    expect(updated.handle).toBe("aminaqa");
    expect(updated.onboardedAt).not.toBeNull();
  });

  it("saves city without requiring an onboarding handle", async () => {
    const clerkId = testClerkId("city");
    asUser(clerkId);
    await request(app).get("/me").expect(200);

    const response = await request(app).patch("/me").send({ city: "Kisumu" });
    expect(response.status).toBe(200);
    expect(response.body.city).toBe("Kisumu");
    expect(response.body.onboardedAt).toBeTruthy();
  });
});

describe("dashboard body logs", () => {
  it("returns empty live stats instead of sample data", async () => {
    const clerkId = testClerkId("empty");
    asUser(clerkId);

    const response = await request(app).get("/body-logs/stats");
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      checkInsThisMonth: 0,
      averagePain: 0,
      hardDays: 0,
      mostFrequentSymptom: "Not enough data yet",
      topSymptoms: [],
      recentEmotions: [],
      series: [],
    });
  });

  it("builds stats and share summaries from the user's own check-ins", async () => {
    const clerkId = testClerkId("logs");
    asUser(clerkId);

    const created = await request(app).post("/body-logs").send({
      transcript:
        "Pain 8/10. Locations: Lower abdomen, Pelvis. Symptoms: Fatigue, Bloating, Back pain. Emotion: Exhausted but hopeful. The cramping in my lower pelvis started around 5am. Heat helped a little.",
      language: "en-KE",
    });
    expect(created.status).toBe(201);
    expect(created.body.painScore).toBe(8);
    expect(created.body.physicalSymptoms).toEqual(expect.arrayContaining(["Fatigue", "Bloating"]));

    const stats = await request(app).get("/body-logs/stats");
    expect(stats.status).toBe(200);
    expect(stats.body.checkInsThisMonth).toBe(1);
    expect(stats.body.hardDays).toBe(1);
    expect(stats.body.mostFrequentSymptom).not.toBe("Not enough data yet");
    expect(stats.body.topSymptoms[0].label).toBeTruthy();
    expect(stats.body.series).toHaveLength(1);
    expect(stats.body.series[0].pain).toBe(8);

    const report = await request(app)
      .post("/share-reports")
      .send({ includeSections: ["pain", "symptoms"] });
    expect(report.status).toBe(201);
    const summary = JSON.parse(report.body.summary) as {
      checkIns: number;
      hardDays: number;
      symptoms: string[];
      clinicQuestion: string;
    };
    expect(summary.checkIns).toBe(1);
    expect(summary.hardDays).toBe(1);
    expect(summary.symptoms.join(" ")).toMatch(/Fatigue|Bloating|Flare/i);
    expect(summary.clinicQuestion.toLowerCase()).not.toContain("day 18");
  });
});

describe("Dada Circle chat", () => {
  it("opens one shared room, sends text, and notifies the other sister", async () => {
    const senderId = testClerkId("sender");
    const listenerId = testClerkId("listener");

    asUser(senderId);
    const room = await request(app).get("/circle/room");
    expect(room.status).toBe(200);
    expect(room.body.name).toBe("Dada Circle");
    expect(room.body.joined).toBe(true);
    expect(room.body.id).toBeTruthy();

    asUser(listenerId);
    await request(app).get("/circle/room").expect(200);

    asUser(senderId);
    const sent = await request(app)
      .post(`/circle/groups/${room.body.id}/messages`)
      .send({ body: "Holding you today, sister." });
    expect(sent.status).toBe(201);
    expect(sent.body.body).toBe("Holding you today, sister.");
    expect(sent.body.kind).toBe("text");
    expect(sent.body.authorId).toBeTruthy();
    expect(sent.body.handle).toMatch(/^@/);

    const thread = await request(app).get(`/circle/groups/${room.body.id}/messages`);
    expect(thread.status).toBe(200);
    expect(thread.body.some((item: { body: string }) => item.body === "Holding you today, sister.")).toBe(
      true,
    );

    asUser(listenerId);
    const notifications = await request(app).get("/circle/notifications");
    expect(notifications.status).toBe(200);
    expect(notifications.body.some((item: { body: string }) => item.body.includes("Holding you today"))).toBe(
      true,
    );

    await request(app).post("/circle/notifications/read").expect(200);
    const afterRead = await request(app).get("/circle/notifications");
    expect(afterRead.body.every((item: { readAt: string | null }) => item.readAt)).toBe(true);
  });

  it("follows new messages over HTTP live text", async () => {
    const senderId = testClerkId("live_sender");
    const listenerId = testClerkId("live_listener");

    asUser(listenerId);
    await request(app).get("/circle/room").expect(200);

    asUser(senderId);
    const room = await request(app).get("/circle/room");
    expect(room.status).toBe(200);

    const first = await request(app)
      .post(`/circle/groups/${room.body.id}/messages`)
      .send({ body: "First live line" });
    expect(first.status).toBe(201);

    asUser(listenerId);
    const notices = await request(app).get("/circle/notifications");
    expect(notices.status).toBe(200);
    const firstNotice = notices.body.find((item: { body: string }) => item.body.includes("First live"));
    expect(firstNotice?.id).toBeTruthy();

    asUser(senderId);
    const second = await request(app)
      .post(`/circle/groups/${room.body.id}/messages`)
      .send({ body: "Second live line" });
    expect(second.status).toBe(201);

    asUser(listenerId);
    const live = await request(app).get(
      `/circle/live?groupId=${room.body.id}&afterMessage=${first.body.id}&afterNotification=${firstNotice.id}&wait=0`,
    );
    expect(live.status).toBe(200);
    expect(live.body.messages.some((item: { body: string }) => item.body === "Second live line")).toBe(
      true,
    );
    expect(live.body.notifications.some((item: { body: string }) => item.body.includes("Second live"))).toBe(
      true,
    );
  });

  it("accepts an attached file in the shared room", async () => {
    const clerkId = testClerkId("file");
    asUser(clerkId);
    const room = await request(app).get("/circle/room");
    expect(room.status).toBe(200);

    const sent = await request(app)
      .post(`/circle/groups/${room.body.id}/messages`)
      .field("body", "Lab notes")
      .attach("file", Buffer.from("hemoglobin 11.2"), {
        filename: "notes.txt",
        contentType: "text/plain",
      });

    expect(sent.status).toBe(201);
    expect(sent.body.kind).toBe("file");
    expect(sent.body.fileName).toBe("notes.txt");
    expect(sent.body.fileUrl).toMatch(/^\/uploads\//);
  });

  it("always resolves to the same Dada Circle room", async () => {
    const first = await getMainCircle();
    const second = await getMainCircle();
    expect(first.id).toBe(second.id);
    expect(first.name).toBe("Dada Circle");
  });
});
