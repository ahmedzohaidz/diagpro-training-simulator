import { diagnosticAIJsonSchema } from "../../src/services/ai/diagnosticSchema";
import { buildDiagnosticUserPrompt, DIAGNOSTIC_SYSTEM_PROMPT } from "../../src/services/ai/promptBuilder";
import type { DiagnosticAIInput, DiagnosticAIResult } from "../../src/services/ai/types";
import { parseDiagnosticResult } from "./resultParser";
import type { AiAttachment, ServerAiProvider } from "./types";
import https from "node:https";

async function requestJson(url: string, body?: unknown, headers: Record<string, string> = {}, timeoutMs = 30_000) {
  return new Promise<{ statusCode: number; body: string }>((resolve, reject) => {
    const request = https.request(url, { method: body ? "POST" : "GET", headers }, (response) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
      response.on("end", () => {
        resolve({ statusCode: response.statusCode ?? 0, body: Buffer.concat(chunks).toString("utf8") });
      });
    });
    request.on("error", reject);
    request.setTimeout(timeoutMs, () => request.destroy(new Error("Request timeout")));
    if (body) request.write(JSON.stringify(body));
    request.end();
  });
}

function buildAttachmentPrompt(input: DiagnosticAIInput): string {
  return `حلل المرفق التشخيصي التالي وأخرج JSON فقط حسب DiagnosticAIResult.
بيانات السيارة: ${JSON.stringify(input.vehicle)}
النظام: ${input.system || "غير محدد"}
أكواد DTC المعروفة مسبقًا: ${input.dtcCodes.join(", ") || "لا يوجد"}
الأعراض: ${input.symptoms || "غير مدخلة"}
ملاحظات الفني: ${input.technicianNotes || "غير مدخلة"}
النص المستخرج: ${input.extractedText || "لا يوجد"}

إذا كان المرفق صورة أو PDF فاستخرج الأكواد والأنظمة والسيارة إن ظهرت وملخصًا واضحًا.
ركز على نتيجة عملية مختصرة ومؤكدة، ولا تكرر الشرح الطويل.`;
}

export class OpenAIServerProvider implements ServerAiProvider {
  private readonly apiKey = process.env.OPENAI_API_KEY;
  private readonly modelCandidates = this.buildModelCandidates();

  private ensureConfigured() {
    if (!this.apiKey) throw new Error("مزود OpenAI غير مضبوط في الخادم. أضف OPENAI_API_KEY إلى ملف .env.");
  }

  private buildModelCandidates() {
    const candidates = [process.env.OPENAI_MODEL?.trim(), "gpt-4.1-mini", "gpt-4o-mini"].filter(
      (value): value is string => Boolean(value),
    );
    return [...new Set(candidates)];
  }

  private async requestWithModel(model: string, input: DiagnosticAIInput, attachment?: AiAttachment) {
    const content: Array<Record<string, unknown>> = [{ type: "input_text", text: attachment ? buildAttachmentPrompt(input) : buildDiagnosticUserPrompt(input) }];
    if (attachment?.mimeType.startsWith("image/")) {
      content.push({ type: "input_image", image_url: `data:${attachment.mimeType};base64,${attachment.base64}`, detail: "high" });
    }
    const { statusCode, body } = await requestJson(
      "https://api.openai.com/v1/responses",
      {
        model,
        instructions: DIAGNOSTIC_SYSTEM_PROMPT,
        input: [{ role: "user", content }],
        max_output_tokens: 1400,
        text: {
          format: {
            type: "json_schema",
            name: "diagnostic_ai_result",
            schema: diagnosticAIJsonSchema,
            strict: true,
          },
        },
      },
      {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      120_000,
    );
    return new Response(body, { status: statusCode });
  }

  async analyze(input: DiagnosticAIInput, attachment?: AiAttachment): Promise<DiagnosticAIResult> {
    this.ensureConfigured();
    const response = await this.tryModels((model) => this.requestWithModel(model, input, attachment));
    const data = (await response.json()) as {
      output_text?: string;
      output?: Array<{ content?: Array<{ text?: string }> }>;
    };
    const text = data.output_text ?? data.output?.flatMap((item) => item.content ?? []).map((item) => item.text ?? "").join("") ?? "";
    if (!text) throw new Error("لم ترجع OpenAI تقريرًا قابلًا للقراءة.");
    return parseDiagnosticResult(text, "openai");
  }

  async testConnection() {
    this.ensureConfigured();
    const { statusCode } = await requestJson("https://api.openai.com/v1/models", undefined, {
      Authorization: `Bearer ${this.apiKey}`,
    });
    if (statusCode < 200 || statusCode >= 300) throw new Error("تعذر الاتصال بخدمة OpenAI. تحقق من المفتاح.");
  }

  private async tryModels(responseFactory: (model: string) => Promise<Response>): Promise<Response> {
    let lastError = "";
    for (const model of this.modelCandidates) {
      const response = await responseFactory(model);
      if (response.ok) return response;
      lastError = await response.text();
      if (!/model_not_found|does not exist|invalid_request/i.test(lastError)) {
        break;
      }
    }
    throw new Error("تعذر الاتصال بخدمة OpenAI. تحقق من المفتاح والموديل.");
  }
}
