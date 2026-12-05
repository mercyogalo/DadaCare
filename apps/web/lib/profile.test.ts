import { describe, expect, it } from "vitest";

import type { Me } from "./types";
import { clerkDisplayName, clerkEmail, profileSubtitle } from "./profile";

describe("clerk identity helpers", () => {
  it("prefers the signed-in first name over a generated handle", () => {
    expect(
      clerkDisplayName(
        { firstName: "Mercy", primaryEmailAddress: { emailAddress: "mercy@example.com" } },
        "pending_abc",
      ),
    ).toBe("Mercy");
  });

  it("falls back to the email local part, then the provided handle", () => {
    expect(
      clerkDisplayName({ primaryEmailAddress: { emailAddress: "zuri@example.com" } }, "sister"),
    ).toBe("zuri");
    expect(clerkDisplayName(null, "pending_user")).toBe("pending_user");
  });

  it("shows the login email as the subtitle when present", () => {
    const user = { firstName: "Mercy", primaryEmailAddress: { emailAddress: "mercy@example.com" } };
    expect(clerkEmail(user)).toBe("mercy@example.com");
    const nairobi = { city: "Nairobi" } as Me;
    const kisumu = { city: "Kisumu" } as Me;
    expect(profileSubtitle(user, nairobi)).toBe("mercy@example.com");
    expect(profileSubtitle(null, kisumu)).toBe("Kisumu, Kenya");
  });
});
