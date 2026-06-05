import { Router } from "express";
import multer from "multer";
import { getServerAiProvider } from "../ai/providerFactory";
import { parseAutelPdf } from "../parsers/pdfParser";
import { diagnosticInputSchema, parseJsonField, sanitizeError, validateUploadedFile } from "../utils/validation";
import type { AiProviderName, DiagnosticVehicle } from "../../src/services/ai/types";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
export const analyzeRouter = Router();

analyzeRouter.post("/dtc", async (req, res) => {
  const parsed = diagnosticInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات التحليل غير مكتملة أو غير صالحة." });
    return;
  }
  try {
    const result = await getServerAiProvider(parsed.data.provider).analyze(parsed.data);
    res.json({ data: result });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});

analyzeRouter.post("/pdf", upload.single("file"), async (req, res) => {
  const fileError = validateUploadedFile(req.file, "pdf");
  if (fileError) {
    res.status(400).json({ error: fileError });
    return;
  }
  const provider = req.body.provider as AiProviderName;
  if (!["gemini", "openai"].includes(provider)) {
    res.status(400).json({ error: "اختر مزود ذكاء اصطناعي صالحًا." });
    return;
  }
  try {
    let parsedPdf = { text: "", detectedCodes: [] as string[], systems: [] as string[], weakExtraction: true };
    try {
      parsedPdf = await parseAutelPdf(req.file!.buffer);
    } catch {
      parsedPdf = { text: "", detectedCodes: [], systems: [], weakExtraction: true };
    }
    const vehicle = parseJsonField<DiagnosticVehicle>(req.body.vehicle, {});
    const extractedText = parsedPdf.weakExtraction ? "" : parsedPdf.text.slice(0, 100_000);
    const result = await getServerAiProvider(provider).analyze(
      {
        provider,
        vehicle,
        dtcCodes: parsedPdf.detectedCodes,
        symptoms: "",
        liveData: "",
        technicianNotes: String(req.body.notes ?? ""),
        technicianName: String(req.body.technicianName ?? ""),
        system: parsedPdf.systems.join(", ") || "غير محدد",
        extractedText,
      },
      {
        mimeType: req.file!.mimetype,
        base64: req.file!.buffer.toString("base64"),
        fileName: req.file!.originalname,
      },
    );
    res.json({ data: { ...result, rawExtractedText: parsedPdf.text.slice(0, 100_000), pdfExtractionWeak: parsedPdf.weakExtraction } });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});

analyzeRouter.post("/screenshot", upload.single("file"), async (req, res) => {
  const fileError = validateUploadedFile(req.file, "image");
  if (fileError) {
    res.status(400).json({ error: fileError });
    return;
  }
  const provider = req.body.provider as AiProviderName;
  if (!["gemini", "openai"].includes(provider)) {
    res.status(400).json({ error: "اختر مزود ذكاء اصطناعي صالحًا." });
    return;
  }
  try {
    const vehicle = parseJsonField<DiagnosticVehicle>(req.body.vehicle, {});
    const result = await getServerAiProvider(provider).analyze(
      {
        provider,
        vehicle,
        dtcCodes: [],
        symptoms: "",
        liveData: "",
        technicianNotes: String(req.body.notes ?? ""),
        technicianName: String(req.body.technicianName ?? ""),
        system: "غير محدد",
        extractedText: "",
      },
      {
        mimeType: req.file!.mimetype,
        base64: req.file!.buffer.toString("base64"),
        fileName: req.file!.originalname,
      },
    );
    res.json({ data: result });
  } catch (error) {
    res.status(503).json({ error: sanitizeError(error) });
  }
});
