import { analyzeDtcWithApi, analyzeFileWithApi } from "./clientAiService";
import type { AiProvider, AutelPdfInput, DiagnosticAIInput, ScreenshotInput } from "./types";

export class GeminiClientProvider implements AiProvider {
  analyzeDiagnosticCase(input: DiagnosticAIInput) {
    return analyzeDtcWithApi({ ...input, provider: "gemini" });
  }

  analyzeAutelPdf(input: AutelPdfInput) {
    return analyzeFileWithApi("/api/analyze/pdf", { ...input, provider: "gemini" });
  }

  analyzeScreenshot(input: ScreenshotInput) {
    return analyzeFileWithApi("/api/analyze/screenshot", { ...input, provider: "gemini" });
  }
}
