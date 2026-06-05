import cors from "cors";
import express from "express";
import { analyzeRouter } from "./routes/analyze";
import { casesRouter } from "./routes/cases";
import { statusRouter } from "./routes/status";
import { uploadRouter } from "./routes/upload";
import { simpleRateLimit } from "./utils/validation";

const app = express();

const allowedOrigins = new Set(
  [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VITE_API_URL
      ? (() => {
          try {
            return new URL(process.env.VITE_API_URL).origin;
          } catch {
            return undefined;
          }
        })()
      : undefined,
  ].filter((origin): origin is string => Boolean(origin)),
);

app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) callback(null, true);
      else callback(new Error("Origin not allowed"));
    },
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use((req, _res, next) => {
  if (!req.path.startsWith("/api")) {
    req.url = `/api${req.url}`;
  }
  next();
});
app.use("/api", simpleRateLimit);

app.get("/api/health", (_req, res) => {
  res.json({ data: { status: "ok", time: new Date().toISOString() } });
});
app.use("/api/analyze", analyzeRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/cases", casesRouter);
app.use("/api/status", statusRouter);

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof Error && error.message === "Origin not allowed") {
    res.status(403).json({ error: "مصدر الطلب غير مسموح." });
    return;
  }
  res.status(500).json({ error: "حدث خطأ داخلي غير متوقع." });
});

export default app;
