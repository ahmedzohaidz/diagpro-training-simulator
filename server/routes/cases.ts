import { Router } from "express";
import { getServerCaseStorage } from "../storage/storageProvider";
import { caseIdSchema, caseRecordSchema, sanitizeError } from "../utils/validation";
import type { StorageProviderName } from "../../src/services/ai/types";

export const casesRouter = Router();

casesRouter.get("/", async (_req, res) => {
  try {
    res.json({ data: await getServerCaseStorage(selectedProvider(_req)).listCases() });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});

casesRouter.post("/", async (req, res) => {
  const parsed = caseRecordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات الحالة غير صالحة للحفظ." });
    return;
  }
  try {
    res.status(201).json({ data: await getServerCaseStorage(selectedProvider(req)).createCase(parsed.data) });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});

casesRouter.put("/:id", async (req, res) => {
  const caseId = caseIdSchema.safeParse(req.params.id);
  if (!caseId.success) {
    res.status(400).json({ error: "معرّف الحالة غير صالح." });
    return;
  }
  const parsed = caseRecordSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "تحديثات الحالة غير صالحة." });
    return;
  }
  try {
    res.json({ data: await getServerCaseStorage(selectedProvider(req)).updateCase(caseId.data, parsed.data) });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});

casesRouter.delete("/:id", async (req, res) => {
  const caseId = caseIdSchema.safeParse(req.params.id);
  if (!caseId.success) {
    res.status(400).json({ error: "معرّف الحالة غير صالح." });
    return;
  }
  try {
    await getServerCaseStorage(selectedProvider(req)).deleteCase(caseId.data);
    res.json({ data: { deleted: true } });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});

function selectedProvider(req: { header(name: string): string | undefined }): StorageProviderName | undefined {
  const value = req.header("x-storage-provider");
  return value === "firebase" || value === "supabase" ? value : undefined;
}
