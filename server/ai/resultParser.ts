import { diagnosticAIResultSchema } from "../../src/services/ai/diagnosticSchema";
import type { AiProviderName, DiagnosticAIResult } from "../../src/services/ai/types";

export function parseDiagnosticResult(text: string, provider: AiProviderName): DiagnosticAIResult {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/, "")
    .replace(/\s*```$/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("تعذر قراءة استجابة الذكاء الاصطناعي كـ JSON صالح.");
  }
  const result = diagnosticAIResultSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error("استجابة الذكاء الاصطناعي لم تطابق صيغة التقرير المطلوبة.");
  }
  return { ...result.data, provider };
}
