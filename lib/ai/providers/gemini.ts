import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
  type Content,
} from "@google/generative-ai";
import type { ChatMessage, ChatOptions, LLMProvider } from "./types";

// Safety settings — permissive for mental-health / childcare context
// (crisis detection is handled in our own guardrails layer before this)
const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

function toGeminiHistory(messages: ChatMessage[]): {
  systemInstruction?: string;
  history: Content[];
  lastUserMessage: string;
} {
  // Gemini separates system instruction from conversation history
  const systemMessages = messages.filter((m) => m.role === "system");
  const conversationMessages = messages.filter((m) => m.role !== "system");

  const systemInstruction = systemMessages.map((m) => m.content).join("\n\n") || undefined;

  // Last message must be the user turn — it goes to sendMessage, not history
  const lastUserMessage = conversationMessages.at(-1)?.content ?? "";
  const historyMessages = conversationMessages.slice(0, -1);

  const history: Content[] = historyMessages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  return { systemInstruction, history, lastUserMessage };
}

export class GeminiProvider implements LLMProvider {
  readonly id = "gemini";

  private getClient() {
    return new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  }

  private getModel(modelName = "gemini-2.0-flash") {
    return this.getClient().getGenerativeModel({
      model: modelName,
      safetySettings: SAFETY_SETTINGS,
    });
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const { systemInstruction, history, lastUserMessage } = toGeminiHistory(messages);

    const model = this.getClient().getGenerativeModel({
      model: "gemini-2.0-flash",
      safetySettings: SAFETY_SETTINGS,
      systemInstruction,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 1024,
      },
    });

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastUserMessage);
    return result.response.text();
  }

  async streamChat(
    messages: ChatMessage[],
    onChunk: (text: string) => void,
    options?: ChatOptions
  ): Promise<void> {
    const { systemInstruction, history, lastUserMessage } = toGeminiHistory(messages);

    const model = this.getClient().getGenerativeModel({
      model: "gemini-2.0-flash",
      safetySettings: SAFETY_SETTINGS,
      systemInstruction,
      generationConfig: {
        temperature: options?.temperature ?? 0.7,
        maxOutputTokens: options?.maxTokens ?? 1024,
      },
    });

    const chat = model.startChat({ history });
    const result = await chat.sendMessageStream(lastUserMessage);

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) onChunk(text);
    }
  }

  // Used for session summary generation where quality matters more
  async chatWithPro(messages: ChatMessage[]): Promise<string> {
    const { systemInstruction, history, lastUserMessage } = toGeminiHistory(messages);

    const model = this.getClient().getGenerativeModel({
      model: "gemini-1.5-pro",
      safetySettings: SAFETY_SETTINGS,
      systemInstruction,
    });

    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastUserMessage);
    return result.response.text();
  }
}
