import { describe, it, expect, vi, beforeEach } from "vitest";

// Test the provider selection logic without making real API calls
describe("AI provider selection", () => {
  beforeEach(() => {
    // Reset module registry so env changes take effect
    vi.resetModules();
  });

  it("selects Gemini when GEMINI_API_KEY is set", async () => {
    process.env.GEMINI_API_KEY = "test-key";
    delete process.env.OPENAI_API_KEY;

    const { getAIProvider } = await import("@/lib/ai/providers");
    const provider = getAIProvider();
    expect(provider.id).toBe("gemini");

    delete process.env.GEMINI_API_KEY;
  });

  it("falls back to OpenAI when only OPENAI_API_KEY is set", async () => {
    delete process.env.GEMINI_API_KEY;
    process.env.OPENAI_API_KEY = "sk-test";

    const { getAIProvider } = await import("@/lib/ai/providers");
    const provider = getAIProvider();
    expect(provider.id).toBe("openai");

    delete process.env.OPENAI_API_KEY;
  });

  it("throws when no provider is configured", async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENAI_API_KEY;

    const { getAIProvider } = await import("@/lib/ai/providers");
    expect(() => getAIProvider()).toThrow("No AI provider configured");
  });
});
