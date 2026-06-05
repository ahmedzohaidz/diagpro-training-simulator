import { Router } from "express";
import multer from "multer";
import type { StorageProviderName } from "../../src/services/ai/types";
import { getServerCaseStorage } from "../storage/storageProvider";
import { caseIdSchema, sanitizeError, validateUploadedFile } from "../utils/validation";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
export const uploadRouter = Router();

uploadRouter.post("/", upload.single("file"), async (req, res) => {
  const kind = req.file?.mimetype === "application/pdf" ? "pdf" : "image";
  const error = validateUploadedFile(req.file, kind);
  if (error) {
    res.status(400).json({ error });
    return;
  }
  const caseId = String(req.body.caseId ?? "");
  if (!caseId) {
    res.json({
      data: {
        fileName: req.file!.originalname,
        fileType: req.file!.mimetype,
        fileSize: req.file!.size,
        accepted: true,
      },
    });
    return;
  }
  const parsedCaseId = caseIdSchema.safeParse(caseId);
  if (!parsedCaseId.success) {
    res.status(400).json({ error: "معرّف الحالة غير صالح." });
    return;
  }
  try {
    const selected = req.header("x-storage-provider");
    const provider = selected === "firebase" || selected === "supabase" ? (selected as StorageProviderName) : undefined;
    const uploaded = await getServerCaseStorage(provider).uploadAttachment(parsedCaseId.data, req.file!);
    res.json({ data: { ...uploaded, accepted: true } });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});
