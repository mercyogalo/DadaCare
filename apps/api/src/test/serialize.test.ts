import { describe, expect, it } from "vitest";

import { displayHandle, serializeMessage } from "../lib/serialize.js";

describe("circle message payload", () => {
  it("includes the author id so the chat can mark a message as mine", () => {
    const payload = serializeMessage(
      {
        id: "11111111-1111-1111-1111-111111111111",
        groupId: "22222222-2222-2222-2222-222222222222",
        userId: "33333333-3333-3333-3333-333333333333",
        body: "Sending love",
        kind: "text",
        fileUrl: null,
        fileName: null,
        fileMime: null,
        createdAt: new Date("2026-12-05T01:00:00.000Z"),
        user: { handle: "zuri" },
        reactions: [{ userId: "33333333-3333-3333-3333-333333333333", emoji: "heart" }],
      },
      "44444444-4444-4444-4444-444444444444",
    );

    expect(payload.authorId).toBe("33333333-3333-3333-3333-333333333333");
    expect(payload.handle).toBe("@zuri");
    expect(payload.likedByMe).toBe(false);
    expect(payload.likeCount).toBe(1);
  });

  it("prefixes handles for display", () => {
    expect(displayHandle("mercy")).toBe("@mercy");
    expect(displayHandle("@mercy")).toBe("@mercy");
  });
});
