import { describe, expect, it } from "vitest";
import { abortableDelay } from "./delay";

describe("abortableDelay", () => {
  it("отменяется через AbortSignal", async () => {
    const ac = new AbortController();
    const p = abortableDelay(10_000, ac.signal);
    ac.abort();
    await expect(p).rejects.toMatchObject({ name: "AbortError" });
  });
});
