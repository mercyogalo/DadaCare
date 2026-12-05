import { describe, expect, it } from "vitest";

import { playNotificationSound, unlockNotificationSound } from "./notification-sound";

describe("notification sound", () => {
  it("does not throw when AudioContext is unavailable", async () => {
    await expect(unlockNotificationSound()).resolves.toBeUndefined();
    expect(() => playNotificationSound()).not.toThrow();
  });
});
