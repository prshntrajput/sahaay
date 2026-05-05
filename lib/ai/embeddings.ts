// Embeddings always use OpenAI text-embedding-3-small (1536 dim).
// The DB schema uses vector(1536) — changing embedding dim requires a full migration.
// Gemini text-embedding-004 is 768-dim and not compatible without schema changes.
// OpenAI embedding cost is ~$0.00002/1K tokens — negligible even on free tier.

import OpenAI from "openai";

function getOpenAI() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is required for embeddings. Gemini embeddings use 768 dims and are incompatible with the current vector(1536) schema."
    );
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await getOpenAI().embeddings.create({
    model: "text-embedding-3-small",
    input: text.slice(0, 8000),
  });

  return response.data[0].embedding;
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await getOpenAI().embeddings.create({
    model: "text-embedding-3-small",
    input: texts.map((t) => t.slice(0, 8000)),
  });

  return response.data.map((d) => d.embedding);
}

export const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;
