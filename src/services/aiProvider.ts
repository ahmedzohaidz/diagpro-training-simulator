import { findTrainingCase, trainingCases } from "../data/trainingCases";
export { getAiProvider } from "./ai/aiProviderFactory";
export type {
  AiProvider,
  AiProviderName,
  AutelPdfInput,
  DiagnosticAIInput,
  DiagnosticAIResult,
  ScreenshotInput,
} from "./ai/types";

export interface AIInput {
  question: string;
}

export interface AIResponse {
  summary: string;
  recommendations: string[];
  safetyNote: string;
  matchedCode?: string;
}

export async function diagnoseWithAI(input: AIInput): Promise<AIResponse> {
  const normalized = input.question.toUpperCase();
  const matchedByCode = trainingCases.find((item) => normalized.includes(item.code));
  const explicitCode = normalized.match(/[PCBU]\d{4}/)?.[0];
  const matched = matchedByCode ?? (explicitCode ? findTrainingCase(explicitCode) : undefined);

  if (matched) {
    return {
      matchedCode: matched.code,
      summary: `${matched.code} - ${matched.titleArabic}: ${matched.explanation}`,
      recommendations: [
        "سجل Freeze Frame ولا تمسح الكود قبل حفظ البيانات.",
        ...matched.inspectionSteps.slice(0, 3),
        "افحص قبل التغيير، واستخدم مخطط رسمي عند فحص الأسلاك أو برمجة الوحدات.",
      ],
      safetyNote:
        "هذه النسخة تعمل محليًا اعتمادًا على بيانات تدريبية. لا تستخدمها كبديل لمخطط رسمي أو مصدر فني موثوق.",
    };
  }

  return {
    summary:
      "لم أجد حالة محلية مطابقة مباشرة. تعامل مع العطل بمنهجية: قراءة الأكواد، حفظ Freeze Frame، مراجعة Live Data، ثم فحص التغذية والأرضي والإشارة حسب النظام.",
    recommendations: [
      "اكتب كود DTC إن وجد مثل P0171 أو P0741 لتحصل على تدريب محلي أدق.",
      "لا تغير القطعة مباشرة؛ افحص السبب المحتمل أولًا.",
      "المعلومة تحتاج تأكيد من مخطط رسمي أو مصدر فني موثوق عند فحص الأسلاك.",
    ],
    safetyNote: "هذه النسخة تعمل محليًا. يمكن لاحقًا ربطها بذكاء اصطناعي عبر API آمن.",
  };
}
