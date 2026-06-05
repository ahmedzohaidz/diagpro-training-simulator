import { BrainCircuit, LoaderCircle, Save, Search } from "lucide-react";
import { useState } from "react";
import { CustomerSummaryCard } from "../components/ai/CustomerSummaryCard";
import { TechnicianReportView } from "../components/ai/TechnicianReportView";
import { DiagnosticResult } from "../components/DiagnosticResult";
import { findTrainingCase } from "../data/trainingCases";
import { getAiProvider } from "../services/ai/aiProviderFactory";
import type { DiagnosticAIResult } from "../services/ai/types";
import { saveAiDiagnosticCase } from "../services/caseService";
import { getAppSettings } from "../services/settings";
import { createId, incrementProgressCounter, upsertCaseHistory } from "../services/storage";
import type { CaseHistoryRecord, DtcFormInput, TrainingCase, VehicleSystem } from "../types";

const systems: VehicleSystem[] = ["Engine", "Transmission", "ABS", "Airbag", "BCM", "HVAC", "EPS"];

const initialForm: DtcFormInput = {
  manufacturer: "",
  model: "",
  year: "",
  engine: "",
  system: "Engine",
  code: "",
  symptoms: "",
  liveData: "",
  notes: "",
};

export function DtcSimulator() {
  const [form, setForm] = useState<DtcFormInput>(initialForm);
  const [result, setResult] = useState<TrainingCase | undefined>();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState<DiagnosticAIResult | null>(null);

  function update<K extends keyof DtcFormInput>(key: K, value: DtcFormInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function analyze() {
    const code = form.code.trim().toUpperCase();
    if (!code) {
      setError("أدخل كود DTC قبل التحليل.");
      return;
    }
    setError("");
    const found = findTrainingCase(code);
    setResult(found);
    setSubmitted(true);
    incrementProgressCounter("dtcTests");
    setSaveMessage("");
  }

  function saveAsCase() {
    const record: CaseHistoryRecord = {
      id: createId("case"),
      date: new Date().toISOString().slice(0, 10),
      employeeName: "موظف التدريب",
      vehicle: [form.manufacturer, form.model, form.year].filter(Boolean).join(" ") || "سيارة تدريبية",
      system: form.system,
      code: form.code.trim().toUpperCase(),
      diagnosis: result?.titleArabic ?? "حالة تحتاج تأكيد من مصدر فني",
      decision: result ? "متابعة خطوات الفحص قبل التغيير" : "تأكيد المعلومة من مخطط رسمي",
      status: "جديد",
      trainingScore: result ? 80 : 50,
    };
    upsertCaseHistory(record);
    setSaveMessage("تم حفظ الحالة في سجل الحالات التدريبية.");
  }

  async function analyzeWithAi() {
    const code = form.code.trim().toUpperCase();
    if (!code) {
      setAiError("أدخل كود DTC قبل التحليل بالذكاء الاصطناعي.");
      return;
    }
    setAiLoading(true);
    setAiError("");
    setAiResult(null);
    try {
      const provider = getAppSettings().aiProvider;
      const result = await getAiProvider(provider).analyzeDiagnosticCase({
        provider,
        vehicle: {
          make: form.manufacturer,
          model: form.model,
          year: form.year,
          engine: form.engine,
        },
        dtcCodes: [code],
        symptoms: form.symptoms,
        liveData: form.liveData,
        technicianNotes: form.notes,
        system: form.system,
      });
      setAiResult(result);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "تعذر التحليل بالذكاء الاصطناعي.");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="grid gap-5">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            الشركة
            <input
              value={form.manufacturer}
              onChange={(event) => update("manufacturer", event.target.value)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="مثال: Toyota"
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            الموديل
            <input
              value={form.model}
              onChange={(event) => update("model", event.target.value)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="Camry"
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            السنة
            <input
              value={form.year}
              onChange={(event) => update("year", event.target.value)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="2020"
              inputMode="numeric"
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            المحرك
            <input
              value={form.engine}
              onChange={(event) => update("engine", event.target.value)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="2.5L"
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            النظام
            <select
              value={form.system}
              onChange={(event) => update("system", event.target.value as VehicleSystem)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
            >
              {systems.map((system) => (
                <option key={system} value={system}>
                  {system}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            DTC Code
            <input
              value={form.code}
              onChange={(event) => update("code", event.target.value.toUpperCase())}
              className="rounded-lg border border-brand-line px-3 py-2.5 font-black uppercase"
              placeholder="P0171"
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700 md:col-span-2">
            الأعراض
            <input
              value={form.symptoms}
              onChange={(event) => update("symptoms", event.target.value)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="تقطيع، تأخير تعشيق، لمبة مكينة..."
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700 md:col-span-2">
            قراءة Live Data اختيارية
            <textarea
              value={form.liveData}
              onChange={(event) => update("liveData", event.target.value)}
              className="min-h-24 rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="STFT 24%, LTFT 18%, TCC Slip 280 rpm..."
            />
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700 md:col-span-2">
            ملاحظات الفني
            <textarea
              value={form.notes}
              onChange={(event) => update("notes", event.target.value)}
              className="min-h-24 rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="متى يظهر العطل؟ هل توجد أعمال سابقة؟"
            />
          </label>
        </div>

        {error ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={analyze}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white"
          >
            <Search className="h-4 w-4" />
            تحليل تدريبي محلي
          </button>
          <button
            type="button"
            disabled={aiLoading}
            onClick={analyzeWithAi}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-yellow px-5 py-2.5 text-sm font-extrabold text-brand-black disabled:opacity-50"
          >
            {aiLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
            {aiLoading ? "جاري التحليل المتقدم..." : "تحليل بالذكاء الاصطناعي"}
          </button>
          {submitted ? (
            <button
              type="button"
              onClick={saveAsCase}
              className="inline-flex items-center gap-2 rounded-lg border border-brand-line bg-white px-5 py-2.5 text-sm font-extrabold text-brand-black hover:bg-brand-soft"
            >
              <Save className="h-4 w-4" />
              حفظ كحالة تدريبية
            </button>
          ) : null}
        </div>
        {saveMessage ? <p className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800">{saveMessage}</p> : null}
        {aiError ? <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">{aiError}</p> : null}
      </section>

      {submitted ? <DiagnosticResult result={result} form={form} /> : null}
      {aiResult ? (
        <>
          <TechnicianReportView
            result={aiResult}
            onSave={async () =>
              (
                await saveAiDiagnosticCase({
                  result: aiResult,
                  symptoms: form.symptoms,
                  liveData: form.liveData,
                  technicianNotes: form.notes,
                  sourceType: "dtc",
                })
              ).message
            }
          />
          <CustomerSummaryCard result={aiResult} />
        </>
      ) : null}
    </div>
  );
}
