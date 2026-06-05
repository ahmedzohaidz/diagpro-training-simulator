import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CaseRecord } from "../../src/services/storageProvider";
import type { ServerCaseStorageProvider } from "./types";

export class SupabaseCaseStorage implements ServerCaseStorageProvider {
  private client(): SupabaseClient {
    const url = process.env.VITE_SUPABASE_URL;
    const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceRole) {
      throw new Error("Supabase غير مضبوط في الخادم. أضف VITE_SUPABASE_URL وSUPABASE_SERVICE_ROLE_KEY إلى .env.");
    }
    return createClient(url, serviceRole, { auth: { persistSession: false } });
  }

  async createCase(input: CaseRecord) {
    const { data, error } = await this.client().from("diagnostic_cases").insert(input).select().single();
    if (error) throw new Error("تعذر حفظ الحالة في Supabase.");
    return data as CaseRecord;
  }

  async listCases() {
    const { data, error } = await this.client().from("diagnostic_cases").select("*").order("created_at", { ascending: false });
    if (error) throw new Error("تعذر قراءة الحالات من Supabase.");
    return (data ?? []) as CaseRecord[];
  }

  async updateCase(id: string, updates: Partial<CaseRecord>) {
    const { data, error } = await this.client().from("diagnostic_cases").update(updates).eq("id", id).select().single();
    if (error) throw new Error("تعذر تحديث الحالة في Supabase.");
    return data as CaseRecord;
  }

  async deleteCase(id: string) {
    const { error } = await this.client().from("diagnostic_cases").delete().eq("id", id);
    if (error) throw new Error("تعذر حذف الحالة من Supabase.");
  }

  async uploadAttachment(caseId: string, file: Express.Multer.File) {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${caseId}/${Date.now()}-${safeName}`;
    const client = this.client();
    const { error: uploadError } = await client.storage.from("diagnostic-attachments").upload(storagePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
    if (uploadError) throw new Error("تعذر رفع المرفق إلى Supabase Storage.");
    const { error: rowError } = await client.from("attachments").insert({
      case_id: caseId,
      file_name: file.originalname,
      file_type: file.mimetype,
      file_size: file.size,
      storage_path: storagePath,
    });
    if (rowError) throw new Error("تم رفع الملف لكن تعذر تسجيل بيانات المرفق.");
    return { storagePath };
  }

  async testConnection() {
    const { error } = await this.client().from("diagnostic_cases").select("id").limit(1);
    if (error) throw new Error("تعذر الاتصال بجدول diagnostic_cases في Supabase.");
  }
}
