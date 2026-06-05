import type { CaseRecord } from "../../src/services/storageProvider";

export interface ServerCaseStorageProvider {
  createCase(input: CaseRecord): Promise<CaseRecord>;
  listCases(): Promise<CaseRecord[]>;
  updateCase(id: string, updates: Partial<CaseRecord>): Promise<CaseRecord>;
  deleteCase(id: string): Promise<void>;
  uploadAttachment(caseId: string, file: Express.Multer.File): Promise<{ storagePath: string }>;
  testConnection(): Promise<void>;
}
