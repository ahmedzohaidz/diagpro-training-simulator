import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { diagnosticAIResultSchema } from "../../src/services/ai/diagnosticSchema";

export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export const PDF_MIME_TYPES = new Set(["application/pdf"]);
export const IMAGE_MIME_TYPES = new Set(["image/png", "image/jpeg"]);
const allowedExtensions = new Set(["pdf", "png", "jpg", "jpeg"]);

export const diagnosticInputSchema = z.object({
  provider: z.enum(["gemini", "openai"]),
  vehicle: z
    .object({
      make: z.string().max(100).optional().default(""),
      model: z.string().max(100).optional().default(""),
      year: z.string().max(20).optional().default(""),
      engine: z.string().max(100).optional().default(""),
      vin: z.string().max(50).optional().default(""),
    })
    .default({}),
  dtcCodes: z.array(z.string().max(20)).max(30).default([]),
  symptoms: z.string().max(5000).default(""),
  liveData: z.string().max(15000).default(""),
  technicianNotes: z.string().max(10000).default(""),
  technicianName: z.string().max(150).optional().default(""),
  system: z.string().max(100).default("غير محدد"),
  extractedText: z.string().max(100000).optional().default(""),
});

export const caseRecordSchema = z
  .object({
    technician_name: z.string().max(150).optional(),
    provider: z.enum(["gemini", "openai"]),
    vehicle_make: z.string().max(100).optional(),
    vehicle_model: z.string().max(100).optional(),
    vehicle_year: z.string().max(20).optional(),
    vehicle_engine: z.string().max(100).optional(),
    vin: z.string().max(50).optional(),
    system: z.string().max(100),
    dtc_codes: z.array(z.string().max(20)).max(30),
    symptoms: z.string().max(5000).optional(),
    live_data: z.unknown().optional(),
    technician_notes: z.string().max(10000).optional(),
    ai_result: diagnosticAIResultSchema,
    customer_summary: z.string().max(10000),
    status: z.enum(["new", "in_progress", "closed"]).optional(),
    source_type: z.enum(["dtc", "pdf", "screenshot"]),
    file_url: z.string().max(500).optional(),
  })
  .strict();

export const caseIdSchema = z.string().uuid();

export function parseJsonField<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string" || !value.trim()) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function validateUploadedFile(file: Express.Multer.File | undefined, expected: "pdf" | "image"): string | null {
  if (!file) return "اختر ملفًا قبل بدء التحليل.";
  if (file.size > MAX_FILE_SIZE) return "حجم الملف يتجاوز الحد المسموح 20MB.";
  const extension = file.originalname.split(".").pop()?.toLowerCase() ?? "";
  if (!allowedExtensions.has(extension)) return "امتداد الملف غير مدعوم. استخدم PDF أو PNG أو JPG أو JPEG.";
  if (expected === "pdf" && !PDF_MIME_TYPES.has(file.mimetype)) return "الملف المرفوع ليس PDF صالحًا.";
  if (expected === "image" && !IMAGE_MIME_TYPES.has(file.mimetype)) return "الصورة غير مدعومة. استخدم PNG أو JPG أو JPEG.";
  return null;
}

export function sanitizeError(error: unknown): string {
  if (error instanceof Error) {
    if (error.message.includes("غير مضبوط") || error.message.includes("غير متاح") || error.message.includes("تعذر")) {
      return error.message;
    }
  }
  return "تعذر إكمال العملية. تحقق من إعدادات الخادم وحاول مرة أخرى.";
}

const requests = new Map<string, { count: number; resetAt: number }>();

export function simpleRateLimit(req: Request, res: Response, next: NextFunction) {
  const key = req.ip ?? "local";
  const now = Date.now();
  const current = requests.get(key);
  if (!current || current.resetAt < now) {
    requests.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (current.count >= 30) {
    res.status(429).json({ error: "تم تجاوز عدد الطلبات المؤقت. انتظر دقيقة ثم حاول مرة أخرى." });
    return;
  }
  current.count += 1;
  next();
}
