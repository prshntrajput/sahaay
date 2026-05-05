import { describe, it, expect, vi } from "vitest";
import { checkOutputGuardrails, scrubPii } from "@/lib/ai/guardrails";

// checkInputGuardrails calls OpenAI — unit-test only the sync helpers
describe("checkOutputGuardrails", () => {
  it("appends disclaimer when diagnostic language is detected", async () => {
    const input = "You likely have autism and should take 10mg of X.";
    const result = await checkOutputGuardrails(input);
    expect(result).toContain("*Note:");
  });

  it("returns clean output unchanged when no diagnostic language", async () => {
    const input = "Try singing songs together during bath time.";
    const result = await checkOutputGuardrails(input);
    expect(result).toBe(input);
  });
});

describe("scrubPii", () => {
  it("replaces child name with pseudonym", () => {
    const result = scrubPii("Arjun had a good day. Arjun slept well.", "Arjun", "Child-A");
    expect(result).toBe("Child-A had a good day. Child-A slept well.");
  });

  it("is case-insensitive", () => {
    const result = scrubPii("ARJUN was happy", "Arjun", "Child-A");
    expect(result).toBe("Child-A was happy");
  });
});
