import type { DiagnosticAIResult, StorageProviderName } from "./ai/types";
import { getAppSettings } from "./settings";

export interface CaseRecord {
  id?: string;
  created_at?: string;
  technician_name?: string;
  provider: string;
  vehicle_make?: string;
  vehicle_model?: string;
  vehicle_year?: string;
  vehicle_engine?: string;
  vin?: string;
  system: string;
  dtc_codes: string[];
  symptoms?: string;
  live_data?: unknown;
  technician_notes?: string;
  ai_result: DiagnosticAIResult;
  customer_summary: string;
  status?: string;
  source_type: string;
  file_url?: string;
}

export interface CaseStorageProvider {
  createCase(input: CaseRecord): Promise<CaseRecord>;
  listCases(): Promise<CaseRecord[]>;
  updateCase(id: string, updates: Partial<CaseRecord>): Promise<CaseRecord>;
  deleteCase(id: string): Promise<void>;
}

class ApiCaseStorage implements CaseStorageProvider {
  async request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(path, {
      ...init,
      headers: {
        "x-storage-provider": getAppSettings().storageProvider,
        ...(init?.headers ?? {}),
      },
    });
    const body = (await response.json().catch(() => ({}))) as { data?: T; error?: string };
    if (!response.ok) throw new Error(body.error || "تعذر الاتصال بالتخزين السحابي.");
    return (body.data ?? body) as T;
  }

  createCase(input: CaseRecord) {
    return this.request<CaseRecord>("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  }

  listCases() {
    return this.request<CaseRecord[]>("/api/cases");
  }

  updateCase(id: string, updates: Partial<CaseRecord>) {
    return this.request<CaseRecord>(`/api/cases/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
  }

  async deleteCase(id: string) {
    await this.request(`/api/cases/${encodeURIComponent(id)}`, { method: "DELETE" });
  }
}

export function getCaseStorageProvider(_provider?: StorageProviderName): CaseStorageProvider {
  return new ApiCaseStorage();
}

export async function uploadCaseAttachment(caseId: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("caseId", caseId);
  form.append("file", file);
  const response = await fetch("/api/upload", {
    method: "POST",
    headers: { "x-storage-provider": getAppSettings().storageProvider },
    body: form,
  });
  const body = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new Error(body.error || "تعذر رفع المرفق.");
}
