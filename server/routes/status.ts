import { Router } from "express";
import { getServerAiProvider } from "../ai/providerFactory";
import { getServerCaseStorage } from "../storage/storageProvider";
import { sanitizeError } from "../utils/validation";
import type { ServiceStatus } from "../../src/services/ai/types";

export const statusRouter = Router();

statusRouter.get("/", (_req, res) => {
  res.json({
    data: {
      api: true,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
      supabaseConfigured: Boolean(process.env.VITE_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
      firebaseConfigured: false,
    },
  });
});

statusRouter.post("/test", async (req, res) => {
  const service = req.body.service as ServiceStatus["service"];
  try {
    if (service === "gemini" || service === "openai") {
      await getServerAiProvider(service).testConnection();
    } else if (service === "supabase" || service === "firebase") {
      await getServerCaseStorage(service).testConnection();
    } else {
      res.status(400).json({ error: "الخدمة المطلوبة غير معروفة." });
      return;
    }
    res.json({ data: { service, configured: true, connected: true, message: "الاتصال بالخدمة يعمل." } });
  } catch (error) {
    res.status(503).json({
      error: sanitizeError(error),
      data: { service, configured: false, connected: false, message: sanitizeError(error) },
    });
  }
});
