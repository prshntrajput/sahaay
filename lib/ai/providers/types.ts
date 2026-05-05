export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: false; // streaming handled separately
}

export interface LLMProvider {
  id: string;
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;
  streamChat(
    messages: ChatMessage[],
    onChunk: (text: string) => void,
    options?: ChatOptions
  ): Promise<void>;
}
