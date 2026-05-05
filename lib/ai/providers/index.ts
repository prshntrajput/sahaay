import { GeminiProvider } from "./gemini";
import { OpenAIProvider } from "./openai-provider";
import type { LLMProvider, ChatMessage, ChatOptions } from "./types";

export type { LLMProvider, ChatMessage, ChatOptions };
export { GeminiProvider, OpenAIProvider };

// Singletons — instantiated lazily to avoid import-time credential errors
let _gemini: GeminiProvider | null = null;
let _openai: OpenAIProvider | null = null;

export function getGeminiProvider(): GeminiProvider {
  if (!_gemini) _gemini = new GeminiProvider();
  return _gemini;
}

export function getOpenAIProvider(): OpenAIProvider {
  if (!_openai) _openai = new OpenAIProvider();
  return _openai;
}

/**
 * Returns the default provider (Gemini) with automatic OpenAI fallback.
 *
 * Usage:
 *   const provider = getAIProvider();
 *   const text = await provider.chat(messages);
 */
export function getAIProvider(): LLMProvider {
  // Both keys present — prefer Gemini; OpenAI fallback handled inside withFallback
  if (process.env.GEMINI_API_KEY) return getGeminiProvider();
  if (process.env.OPENAI_API_KEY) return getOpenAIProvider();
  throw new Error("No AI provider configured. Set GEMINI_API_KEY or OPENAI_API_KEY.");
}

/**
 * Calls the primary provider; automatically falls back to OpenAI if Gemini
 * throws (network error, quota exceeded, safety block).
 */
export async function chatWithFallback(
  messages: ChatMessage[],
  options?: ChatOptions
): Promise<{ text: string; provider: string }> {
  // Always try Gemini first if key is present
  if (process.env.GEMINI_API_KEY) {
    try {
      const text = await getGeminiProvider().chat(messages, options);
      return { text, provider: "gemini" };
    } catch (err) {
      // Log and fall through to OpenAI
      console.error("[AI] Gemini failed, falling back to OpenAI:", err);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    const text = await getOpenAIProvider().chat(messages, options);
    return { text, provider: "openai" };
  }

  throw new Error("All AI providers failed.");
}

/**
 * Streaming version with fallback — streams from Gemini, falls back to
 * OpenAI if Gemini fails before or during streaming.
 */
export async function streamWithFallback(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
  options?: ChatOptions
): Promise<{ provider: string }> {
  if (process.env.GEMINI_API_KEY) {
    try {
      await getGeminiProvider().streamChat(messages, onChunk, options);
      return { provider: "gemini" };
    } catch (err) {
      console.error("[AI] Gemini stream failed, falling back to OpenAI:", err);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    await getOpenAIProvider().streamChat(messages, onChunk, options);
    return { provider: "openai" };
  }

  throw new Error("All AI providers failed.");
}
