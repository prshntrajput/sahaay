import { db } from "@/lib/db/client";
import { aiDocuments, progressLogs, sessionNotes } from "@/lib/db/schema";
import { sql, eq, and, gte, isNull } from "drizzle-orm";
import { generateEmbedding } from "./embeddings";
import { buildSaathiSystemPrompt } from "./prompts/saathi";
import { checkInputGuardrails, checkOutputGuardrails, scrubPii } from "./guardrails";
import { chatWithFallback } from "./providers";
import type { ChatMessage } from "./providers";

interface RagContext {
  childId: string;
  childName: string;
  childAge: number;
  conditions: string[];
  conversationHistory: ChatMessage[];
  userMessage: string;
}

export async function runSaathiRag(ctx: RagContext): Promise<{
  response: string;
  provider: string;
  wasGuardrailed: boolean;
}> {
  // 1. Guardrail check on input
  const guardrail = await checkInputGuardrails(ctx.userMessage);
  if (!guardrail.ok) {
    return { response: guardrail.response, provider: "guardrail", wasGuardrailed: true };
  }

  // 2. PII scrub — use pseudonym when querying/logging
  const pseudonym = `Child-${ctx.childId.slice(0, 6)}`;
  const scrubbedMessage = scrubPii(ctx.userMessage, ctx.childName, pseudonym);

  // 3. Embed the query for vector search
  const queryEmbedding = await generateEmbedding(scrubbedMessage);
  const embeddingVector = `[${queryEmbedding.join(",")}]`;

  // 4. Search ai_documents (knowledge base)
  const relevantDocs = await db.execute(sql`
    select title, body, source, evidence_level
    from ai_documents
    where condition_relevance && ${ctx.conditions}::text[]
       or condition_relevance = '{}'
    order by embedding <=> ${embeddingVector}::vector
    limit 3
  `) as unknown as { rows: any[] };

  // 5. Search recent progress logs for this child
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const recentLogs = await db.execute(sql`
    select log_date, mood, notes, behaviors, triggers, interventions_tried
    from progress_logs
    where child_id = ${ctx.childId}
      and deleted_at is null
      and created_at >= ${ninetyDaysAgo.toISOString()}
    order by embedding <=> ${embeddingVector}::vector
    limit 5
  `) as unknown as { rows: any[] };

  // 6. Build context strings
  const docsContext = (relevantDocs.rows as any[])
    .map(
      (d: any) =>
        `[${d.evidence_level}] ${d.title}\n${d.body.slice(0, 400)}${d.source ? ` (Source: ${d.source})` : ""}`
    )
    .join("\n\n");

  const logsContext = (recentLogs.rows as any[])
    .map(
      (l: any) =>
        `${l.log_date} — Mood: ${l.mood ?? "not logged"}. ${l.notes ?? ""}${
          l.behaviors?.length ? ` Behaviors: ${l.behaviors.join(", ")}.` : ""
        }`
    )
    .join("\n");

  // 7. Assemble messages for the LLM
  const systemPrompt = buildSaathiSystemPrompt({
    childName: pseudonym, // always use pseudonym in LLM calls
    childAge: ctx.childAge,
    conditions: ctx.conditions,
    recentSummary: logsContext || undefined,
    relevantDocuments: docsContext || undefined,
  });

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...ctx.conversationHistory.slice(-10), // last 10 turns for context window
    { role: "user", content: scrubbedMessage },
  ];

  // 8. Call LLM with Gemini-first fallback
  const { text: rawResponse, provider } = await chatWithFallback(messages);

  // 9. Guardrail check on output
  const safeResponse = await checkOutputGuardrails(rawResponse);

  return { response: safeResponse, provider, wasGuardrailed: false };
}
