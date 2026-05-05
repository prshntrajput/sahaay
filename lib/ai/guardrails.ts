// Guardrails run before and after every AI call.
// Crisis detection → keyword match (sync, instant).
// Moderation → Gemini safety settings handle it at inference time;
//   OpenAI omni-moderation used as a secondary pass when OPENAI_API_KEY is set.

const CRISIS_KEYWORDS = [
  "suicide",
  "kill myself",
  "end my life",
  "self harm",
  "hurt myself",
  "hurt my child",
  "abuse",
  "emergency",
];

const CRISIS_RESPONSE = `I can hear that things are very difficult right now. Please reach out for immediate support:

**Vandrevala Foundation Helpline**: 1860-2662-345 (24/7, free)
**iCall**: 9152987821
**Emergency Services**: 112

Your therapist can also be messaged directly through Sahaay. You are not alone.`;

export type GuardrailResult =
  | { ok: true }
  | { ok: false; reason: "crisis" | "moderation"; response: string };

export async function checkInputGuardrails(
  input: string
): Promise<GuardrailResult> {
  // 1. Sync crisis keyword check (runs first — no API call needed)
  const lowerInput = input.toLowerCase();
  if (CRISIS_KEYWORDS.some((kw) => lowerInput.includes(kw))) {
    return { ok: false, reason: "crisis", response: CRISIS_RESPONSE };
  }

  // 2. OpenAI moderation as secondary check (only if key is available)
  //    Gemini's safety filters handle the primary moderation at inference time.
  if (process.env.OPENAI_API_KEY) {
    const { getOpenAIProvider } = await import("./providers");
    const flagged = await getOpenAIProvider().moderate(input);
    if (flagged) {
      return {
        ok: false,
        reason: "moderation",
        response:
          "I'm not able to respond to that. If you need support, please contact your care team or call 1860-2662-345.",
      };
    }
  }

  return { ok: true };
}

export async function checkOutputGuardrails(output: string): Promise<string> {
  const diagnosticPatterns = [
    /\byou (have|likely have|probably have|may have)\b.*(autism|adhd|disorder|syndrome)/i,
    /\bdiagnos/i,
    /\b(prescribe|take|dosage|mg|medication)\b/i,
  ];

  const hasDiagnosticLanguage = diagnosticPatterns.some((p) => p.test(output));
  if (hasDiagnosticLanguage) {
    return (
      output +
      "\n\n*Note: I'm not a medical professional. Please discuss any diagnostic or medication questions with your child's doctor or therapist.*"
    );
  }

  return output;
}

// Strip child's real name from content before sending to any AI provider
export function scrubPii(text: string, childName: string, pseudonym: string): string {
  return text.replace(new RegExp(childName, "gi"), pseudonym);
}
