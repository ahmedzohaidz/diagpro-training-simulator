import { diagnosticAIJsonSchema } from "../../src/services/ai/diagnosticSchema";
import { buildDiagnosticUserPrompt, DIAGNOSTIC_SYSTEM_PROMPT } from "../../src/services/ai/promptBuilder";
import type { DiagnosticAIInput, DiagnosticAIResult } from "../../src/services/ai/types";
import { parseDiagnosticResult } from "./resultParser";
import type { AiAttachment, ServerAiProvider } from "./types";

export class GeminiServerProvider implements ServerAiProvider {
  private readonly apiKey = process.env.GEMINI_API_KEY;
  private readonly modelCandidates = this.buildModelCandidates();

  private ensureConfigured() {
    if (!this.apiKey) throw new Error("مزود Gemini غير مضبوط في الخادم. أضف GEMINI_API_KEY إلى ملف .env.");
  }

  private buildModelCandidates() {
    const candidates = [process.env.GEMINI_MODEL?.trim(), "gemini-2.5-flash", "gemini-2.5-pro"].filter(
      (value): value is string => Boolean(value),
    );
    return [...new Set(candidates)];
  }

  private async generateWithModel(model: string, input: DiagnosticAIInput, attachment?: AiAttachment) {
    const parts: Array<Record<string, unknown>> = [{ text: buildDiagnosticUserPrompt(input) }];
    if (attachment) {
      parts.push({ inline_data: { mime_type: attachment.mimeType, data: attachment.base64 } });
    }
    return fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(this.apiKey!)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: DIAGNOSTIC_SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts }],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: diagnosticAIJsonSchema,
            temperature: 0.2,
          },
        }),
      },
    );
  }

  async analyze(input: DiagnosticAIInput, attachment?: AiAttachment): Promise<DiagnosticAIResult> {
    this.ensureConfigured();
    const response = await this.tryModels((model) => this.generateWithModel(model, input, attachment));
    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    if (!text) throw new Error("لم ترجع Gemini تقريرًا قابلًا للقراءة.");
    return parseDiagnosticResult(text, "gemini");
  }

  async testConnection() {
    this.ensureConfigured();
    await this.tryModels(async (model) => {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}?key=${encodeURIComponent(this.apiKey!)}`,
        {},
      );
      if (!response.ok) throw new Error(await response.text());
      return response;
    });
  }

  private async tryModels(responseFactory: (model: string) => Promise<Response>): Promise<Response> {
    let lastError: string | undefined;
    for (const model of this.modelCandidates) {
      const response = await responseFactory(model);
      if (response.ok) return response;
      const body = await response.text();
      lastError = body;
      if (!/model_not_found|not exist|invalid_request/i.test(body)) {
        break;
      }
    }
    throw new Error(lastError && /model_not_found|not exist|invalid_request/i.test(lastError) ? "تعذر الاتصال بخدمة Gemini. تحقق من المفتاح والموديل." : "تعذر الاتصال بخدمة Gemini. تحقق من المفتاح والموديل.");
  }
}
