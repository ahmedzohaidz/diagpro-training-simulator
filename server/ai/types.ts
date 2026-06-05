import type { DiagnosticAIInput, DiagnosticAIResult } from "../../src/services/ai/types";

export interface AiAttachment {
  mimeType: string;
  base64: string;
  fileName: string;
}

export interface ServerAiProvider {
  analyze(input: DiagnosticAIInput, attachment?: AiAttachment): Promise<DiagnosticAIResult>;
  testConnection(): Promise<void>;
}
