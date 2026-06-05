import { ChevronDown, ClipboardCopy, Save, ShieldAlert, Wrench } from "lucide-react";
import { useState } from "react";
import type { DiagnosticAIResult } from "../../services/ai/types";

interface TechnicianReportViewProps {
  result: DiagnosticAIResult;
  onSave?: () => Promise<string>;
}

export function TechnicianReportView({ result, onSave }: TechnicianReportViewProps) {
  const [message, setMessage] = useState("");
  const severity = Math.max(0, ...result.detectedCodes.map((item) => item.severity));

  async function copyReport() {
    const report = [
      result.technicianReport.quickSummary,
      "الاحتمالات:",
      ...result.technicianReport.mostLikelyCauses,
      "خطة الفحص:",
      ...result.technicianReport.inspectionPlan.map((item) => `${item.step}. ${item.title}: ${item.details}`),
      "تحذيرات:",
      ...result.technicianReport.warnings,
    ].join("\n");
    await navigator.clipboard.writeText(report);
    setMessage("تم نسخ تقرير الفني.");
  }

  return (
    <section className="grid gap-4">
      <div className="rounded-lg border border-brand-line bg-brand-black p-5 text-white shadow-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-black text-brand-yellow">تقرير الفني</p>
            <h2 className="mt-2 text-2xl font-black">{result.technicianReport.quickSummary}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge label={`الثقة: ${confidenceArabic(result.confidence)}`} tone={result.confidence === "high" ? "green" : "yellow"} />
            <Badge label={`الخطورة: ${severity}/5`} tone={severity >= 4 ? "red" : "yellow"} />
            {result.needsOfficialDiagram ? <Badge label="يحتاج مخطط رسمي" tone="red" /> : null}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={copyReport} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-black text-brand-black">
            <ClipboardCopy className="h-4 w-4" />
            نسخ تقرير الفني
          </button>
          {onSave ? (
            <button
              type="button"
              onClick={async () => setMessage(await onSave())}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-yellow px-4 py-2 text-sm font-black text-brand-black"
            >
              <Save className="h-4 w-4" />
              حفظ الحالة
            </button>
          ) : null}
        </div>
        {message ? <p className="mt-3 text-sm font-bold text-brand-yellow">{message}</p> : null}
      </div>

      <div className="grid gap-3">
        <ReportSection title="الأكواد المكتشفة" defaultOpen>
          {result.detectedCodes.length ? (
            <div className="grid gap-2 md:grid-cols-2">
              {result.detectedCodes.map((item) => (
                <div key={`${item.code}-${item.system}`} className="rounded-lg bg-brand-soft p-3 text-sm">
                  <p className="font-black text-brand-black">{item.code} - {item.titleArabic}</p>
                  <p className="mt-1 text-neutral-600">{item.system} / أولوية {item.priority} / خطورة {item.severity}</p>
                </div>
              ))}
            </div>
          ) : (
            <p>لم يتم استخراج كود واضح. مستوى الثقة منخفض ويجب مراجعة التقرير يدويًا.</p>
          )}
        </ReportSection>

        <ReportSection title="الاحتمالات الأعلى">
          <BulletList items={result.technicianReport.mostLikelyCauses} />
        </ReportSection>

        <ReportSection title="خطة الفحص خطوة بخطوة" defaultOpen>
          <div className="space-y-3">
            {result.technicianReport.inspectionPlan.map((item) => (
              <div key={`${item.step}-${item.title}`} className="rounded-lg border border-brand-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-black text-brand-black">{item.step}. {item.title}</p>
                  <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-black text-brand-black">{item.tool}</span>
                </div>
                <p className="mt-2 text-sm leading-7 text-neutral-700">{item.details}</p>
                {item.expectedResult ? <p className="mt-2 text-sm"><strong>المتوقع:</strong> {item.expectedResult}</p> : null}
                {item.nextActionIfFail ? <p className="mt-1 text-sm"><strong>إذا فشل:</strong> {item.nextActionIfFail}</p> : null}
              </div>
            ))}
          </div>
        </ReportSection>

        <ReportSection title="Live Data المطلوب مراقبتها">
          <div className="grid gap-2 md:grid-cols-2">
            {result.technicianReport.liveDataToCheck.map((item) => (
              <div key={item.name} className="rounded-lg bg-brand-soft p-3 text-sm">
                <p className="font-black text-brand-black">{item.name}</p>
                <p className="mt-1 leading-6 text-neutral-700">{item.interpretation}</p>
              </div>
            ))}
          </div>
        </ReportSection>

        <ReportSection title="Active Test والوظائف الخاصة">
          <h4 className="font-black text-brand-black">Active Test</h4>
          <BulletList items={result.technicianReport.activeTests.map((item) => `${item.name}: ${item.purpose} - المتوقع: ${item.expectedResponse}`)} />
          <h4 className="mt-4 font-black text-brand-black">Special Functions</h4>
          <BulletList items={result.technicianReport.specialFunctions.map((item) => `${item.name}: ${item.whenToUse}. تحذير: ${item.warning}`)} />
        </ReportSection>

        <ReportSection title="الفحوصات الفنية">
          <h4 className="font-black text-brand-black">فحص الأسلاك</h4>
          <BulletList items={result.technicianReport.wiringChecks} />
          <h4 className="mt-4 font-black text-brand-black">فحص ميكانيكي</h4>
          <BulletList items={result.technicianReport.mechanicalChecks} />
          {result.technicianReport.transmissionChecks?.length ? (
            <>
              <h4 className="mt-4 font-black text-brand-black">فحص ناقل الحركة</h4>
              <BulletList items={result.technicianReport.transmissionChecks} />
            </>
          ) : null}
        </ReportSection>

        <ReportSection title="قطع ممنوع تغييرها قبل الفحص">
          <BulletList items={result.technicianReport.partsNotToReplaceBeforeTesting} />
        </ReportSection>

        <ReportSection title="التحذيرات" warning>
          <BulletList items={result.technicianReport.warnings} />
        </ReportSection>
      </div>
    </section>
  );
}

function ReportSection({ title, children, defaultOpen = false, warning = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean; warning?: boolean }) {
  return (
    <details open={defaultOpen} className={["group rounded-lg border bg-white shadow-sm", warning ? "border-red-200" : "border-brand-line"].join(" ")}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 font-black text-brand-black">
        <span className="flex items-center gap-2">{warning ? <ShieldAlert className="h-5 w-5 text-red-600" /> : <Wrench className="h-5 w-5" />}{title}</span>
        <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-brand-line px-4 py-4 text-sm leading-7 text-neutral-700">{children}</div>
    </details>
  );
}

function BulletList({ items }: { items: string[] }) {
  return <ul className="space-y-2">{items.map((item) => <li key={item} className="rounded-lg bg-brand-soft px-3 py-2">{item}</li>)}</ul>;
}

function Badge({ label, tone }: { label: string; tone: "green" | "yellow" | "red" }) {
  const classes = tone === "green" ? "bg-emerald-100 text-emerald-800" : tone === "red" ? "bg-red-100 text-red-800" : "bg-brand-yellow text-brand-black";
  return <span className={`rounded-full px-3 py-1 text-xs font-black ${classes}`}>{label}</span>;
}

function confidenceArabic(value: DiagnosticAIResult["confidence"]) {
  return value === "high" ? "مرتفعة" : value === "medium" ? "متوسطة" : "منخفضة";
}
