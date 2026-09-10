/**
 * ===================================================
 * Skripizee — AI Provider Unit Tests
 * ===================================================
 */

import { describe, it, expect } from "vitest";
import { estimateCost } from "./ai-provider";

describe("estimateCost", () => {
  it("computes gpt-4o cost from token usage", () => {
    // $2.5 per 1M input tokens + $10 per 1M output tokens
    expect(estimateCost("gpt-4o", 1_000_000, 1_000_000)).toBe(12.5);
  });

  it("uses the default price for unknown models", () => {
    expect(estimateCost("custom-model", 1_000_000, 0)).toBe(2.5);
  });

  it("returns zero for no tokens", () => {
    expect(estimateCost("gpt-4o", 0, 0)).toBe(0);
  });
});
