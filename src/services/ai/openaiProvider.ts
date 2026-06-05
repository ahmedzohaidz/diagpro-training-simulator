import { analyzeDtcWithApi, analyzeFileWithApi } from "./clientAiService";
import type { AiProvider, AutelPdfInput, DiagnosticAIInput, ScreenshotInput } from "./types";

export class OpenAIClientProvider implements AiProvider {
  analyzeDiagnosticCase(input: DiagnosticAIInput) {
    return analyzeDtcWithApi({ ...input, provider: "openai" });
  }

  analyzeAutelPdf(input: AutelPdfInput) {
    return analyzeFileWithApi("/api/analyze/pdf", { ...input, provider: "openai" });
  }

  analyzeScreenshot(input: ScreenshotInput) {
    return analyzeFileWithApi("/api/analyze/screenshot", { ...input, provider: "openai" });
  }
}
