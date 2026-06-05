import type { DiagnosticAIInput, DiagnosticAIResult, ServiceStatus } from "./types";

export class AiApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => ({}))) as { data?: T; error?: string };
  if (!response.ok) throw new AiApiError(body.error || "تعذر الاتصال بخدمة التحليل.", response.status);
  return (body.data ?? body) as T;
}

export async function analyzeDtcWithApi(input: DiagnosticAIInput): Promise<DiagnosticAIResult> {
  const response = await fetch("/api/analyze/dtc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseResponse<DiagnosticAIResult>(response);
}

export async function analyzeFileWithApi(
  endpoint: "/api/analyze/pdf" | "/api/analyze/screenshot",
  input: { provider: string; file: File; vehicle?: object; technicianName?: string; notes?: string },
): Promise<DiagnosticAIResult> {
  const form = new FormData();
  form.append("provider", input.provider);
  form.append("file", input.file);
  form.append("vehicle", JSON.stringify(input.vehicle ?? {}));
  form.append("technicianName", input.technicianName ?? "");
  form.append("notes", input.notes ?? "");
  const response = await fetch(endpoint, { method: "POST", body: form });
  return parseResponse<DiagnosticAIResult>(response);
}

export async function testServiceConnection(service: ServiceStatus["service"]): Promise<ServiceStatus> {
  const response = await fetch("/api/status/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ service }),
  });
  return parseResponse<ServiceStatus>(response);
}
