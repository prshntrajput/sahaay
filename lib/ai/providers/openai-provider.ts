import OpenAI from "openai";
import type { ChatMessage, ChatOptions, LLMProvider } from "./types";

export class OpenAIProvider implements LLMProvider {
  readonly id = "openai";

  private getClient() {
    return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const client = this.getClient();

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 1024,
    });

    return response.choices[0].message.content ?? "";
  }

  async streamChat(
    messages: ChatMessage[],
    onChunk: (text: string) => void,
    options?: ChatOptions
  ): Promise<void> {
    const client = this.getClient();

    const stream = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens ?? 1024,
      stream: true,
    });

    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content ?? "";
      if (text) onChunk(text);
    }
  }

  // For clinical synthesis (session summaries) where highest quality is needed
  async chatWithGpt4o(messages: ChatMessage[]): Promise<string> {
    const client = this.getClient();

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });

    return response.choices[0].message.content ?? "";
  }

  async moderate(input: string): Promise<boolean> {
    const client = this.getClient();
    const result = await client.moderations.create({
      model: "omni-moderation-latest",
      input,
    });
    return result.results[0]?.flagged ?? false;
  }
}
