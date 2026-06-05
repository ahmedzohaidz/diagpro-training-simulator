import type { CaseRecord } from "../../src/services/storageProvider";
import type { ServerCaseStorageProvider } from "./types";

const unavailable = () => {
  throw new Error("Firebase Adapter مجهز كواجهة فقط في Phase 2. استخدم Supabase حاليًا أو أكمل إعداد Firebase Admin في الخادم.");
};

export class FirebaseCaseStorage implements ServerCaseStorageProvider {
  createCase(_input: CaseRecord): Promise<CaseRecord> {
    return unavailable();
  }
  listCases(): Promise<CaseRecord[]> {
    return unavailable();
  }
  updateCase(_id: string, _updates: Partial<CaseRecord>): Promise<CaseRecord> {
    return unavailable();
  }
  deleteCase(_id: string): Promise<void> {
    return unavailable();
  }
  uploadAttachment(_caseId: string, _file: Express.Multer.File): Promise<{ storagePath: string }> {
    return unavailable();
  }
  testConnection(): Promise<void> {
    return unavailable();
  }
}
