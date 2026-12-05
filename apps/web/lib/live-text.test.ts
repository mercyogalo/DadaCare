import { describe, expect, it } from "vitest";

import { mergeById } from "./live-text";

describe("live text merge", () => {
  it("appends unseen messages and skips duplicates", () => {
    const current = [
      { id: "a", body: "hello" },
      { id: "b", body: "here" },
    ];
    const incoming = [
      { id: "b", body: "here" },
      { id: "c", body: "sister" },
    ];
    expect(mergeById(current, incoming)).toEqual([
      { id: "a", body: "hello" },
      { id: "b", body: "here" },
      { id: "c", body: "sister" },
    ]);
  });
});
