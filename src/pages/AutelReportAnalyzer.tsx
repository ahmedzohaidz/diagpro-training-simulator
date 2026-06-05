import { FileSearch, LoaderCircle, Upload, XCircle } from "lucide-react";
import { useState } from "react";
import { CustomerSummaryCard } from "../components/ai/CustomerSummaryCard";
import { TechnicianReportView } from "../components/ai/TechnicianReportView";
import { QuizCard } from "../components/QuizCard";
import { getAiProvider } from "../services/ai/aiProviderFactory";
import type { AiProviderName, DiagnosticAIResult, DiagnosticVehicle } from "../services/ai/types";
import { saveAiDiagnosticCase } from "../services/caseService";
import { getAppSettings } from "../services/settings";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const supportedTypes = new Set(["application/pdf", "image/png", "image/jpeg"]);

export function AutelReportAnalyzer() {
  const [provider, setProvider] = useState<AiProviderName>(() => getAppSettings().aiProvider);
  const [file, setFile] = useState<File | null>(null);
  const [vehicle, setVehicle] = useState<DiagnosticVehicle>({});
  const [technicianName, setTechnicianName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<DiagnosticAIResult | null>(null);

  function selectFile(next: File | undefined) {
    setResult(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!supportedTypes.has(next.type)) {
      setError("الملف غير مدعوم. استخدم PDF أو PNG أو JPG أو JPEG.");
      setFile(null);
      return;
    }
    if (next.size > MAX_FILE_SIZE) {
      setError("حجم الملف يتجاوز الحد المسموح 20MB.");
      setFile(null);
      return;
    }
    setError("");
    setFile(next);
  }

  async function analyze() {
    if (!file) {
      setError("اختر تقرير PDF أو صورة شاشة أولًا.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const ai = getAiProvider(provider);
      const shared = { provider, file, vehicle, technicianName, notes };
      const next = file.type === "application/pdf" ? await ai.analyzeAutelPdf(shared) : await ai.analyzeScreenshot(shared);
      setResult(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذر تحليل التقرير.");
    } finally {
      setLoading(false);
    }
  }

  function updateVehicle(key: keyof DiagnosticVehicle, value: string) {
    setVehicle((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="grid gap-5">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="grid gap-5 lg:grid-cols-[0.65fr_1fr]">
          <div>
            <label className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-neutral-300 bg-brand-soft p-5 text-center transition hover:border-brand-yellow">
              <Upload className="h-8 w-8 text-brand-black" />
              <span className="mt-3 font-black text-brand-black">رفع تقرير Autel أو صورة شاشة</span>
              <span className="mt-1 text-xs leading-6 text-neutral-500">PDF / PNG / JPG / JPEG - حتى 20MB</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                className="sr-only"
                onChange={(event) => selectFile(event.target.files?.[0])}
              />
            </label>
            {file ? (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-brand-line p-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-black text-brand-black">{file.name}</p>
                  <p className="text-xs text-neutral-500">{formatBytes(file.size)}</p>
                </div>
                <button type="button" onClick={() => setFile(null)} aria-label="إزالة الملف" className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <SelectProvider value={provider} onChange={setProvider} />
            <Field label="اسم الفني" value={technicianName} onChange={setTechnicianName} />
            <Field label="الشركة" value={vehicle.make ?? ""} onChange={(value) => updateVehicle("make", value)} />
            <Field label="الموديل" value={vehicle.model ?? ""} onChange={(value) => updateVehicle("model", value)} />
            <Field label="السنة" value={vehicle.year ?? ""} onChange={(value) => updateVehicle("year", value)} />
            <Field label="المحرك" value={vehicle.engine ?? ""} onChange={(value) => updateVehicle("engine", value)} />
            <label className="grid gap-2 text-sm font-bold text-neutral-700 md:col-span-2">
              ملاحظات
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="min-h-24 rounded-lg border border-brand-line px-3 py-2.5" />
            </label>
          </div>
        </div>

        {error ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p> : null}
        <button
          type="button"
          disabled={loading}
          onClick={analyze}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-black text-white disabled:opacity-50"
        >
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileSearch className="h-4 w-4" />}
          {loading ? "جاري قراءة تقرير Autel وتحليل الأكواد..." : "حلل التقرير"}
        </button>
      </section>

      {result ? (
        <>
          <TechnicianReportView
            result={result}
            onSave={async () =>
              (
                await saveAiDiagnosticCase({
                  result,
                  technicianName,
                  technicianNotes: notes,
                  sourceType: file?.type === "application/pdf" ? "pdf" : "screenshot",
                  fileName: file?.name,
                  file: file ?? undefined,
                })
              ).message
            }
          />
          <CustomerSummaryCard result={result} />
          {result.trainingQuiz[0] ? (
            <QuizCard
              question={{
                ...result.trainingQuiz[0],
                id: `ai-report-${result.createdAt}`,
              }}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-2 text-sm font-bold text-neutral-700">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="rounded-lg border border-brand-line px-3 py-2.5" />
    </label>
  );
}

function SelectProvider({ value, onChange }: { value: AiProviderName; onChange: (value: AiProviderName) => void }) {
  return (
    <label className="grid gap-2 text-sm font-bold text-neutral-700">
      مزود الذكاء الاصطناعي
      <select value={value} onChange={(event) => onChange(event.target.value as AiProviderName)} className="rounded-lg border border-brand-line px-3 py-2.5">
        <option value="gemini">Gemini</option>
        <option value="openai">OpenAI</option>
      </select>
    </label>
  );
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
