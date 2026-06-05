import { AlertTriangle, CheckCircle2, Gauge, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import type { DtcFormInput, TrainingCase } from "../types";

interface DiagnosticResultProps {
  result?: TrainingCase;
  form: DtcFormInput;
}

function ResultBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-brand-line bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-base font-black text-brand-black">{title}</h3>
      <div className="text-sm leading-7 text-neutral-700">{children}</div>
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function DiagnosticResult({ result, form }: DiagnosticResultProps) {
  if (!result) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <ResultBlock title="نتيجة التحليل">
          <p className="font-bold text-brand-black">
            لم يتم العثور على حالة محلية مطابقة للكود {form.code || "غير محدد"}.
          </p>
          <p className="mt-2">
            المعلومة تحتاج تأكيد من مخطط رسمي أو مصدر فني موثوق. استخدم منهجية التشخيص:
            قراءة الأكواد، حفظ Freeze Frame، مراجعة Live Data، ثم فحص التغذية والأرضي والإشارة حسب النظام.
          </p>
        </ResultBlock>
        <ResultBlock title="توجيه آمن">
          <div className="flex gap-3 rounded-lg bg-amber-50 p-3 text-amber-900">
            <ShieldAlert className="mt-1 h-5 w-5 shrink-0" />
            <p>لا تغير القطعة مباشرة. افحص قبل التغيير واستخدم مخططًا رسميًا عند فحص الأسلاك.</p>
          </div>
        </ResultBlock>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <section className="rounded-lg border border-brand-line bg-brand-black p-5 text-white shadow-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-bold text-brand-yellow">ملخص العطل</p>
            <h2 className="mt-2 text-2xl font-black">
              {result.code} - {result.titleArabic}
            </h2>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-neutral-200">{result.explanation}</p>
          </div>
          <div className="rounded-lg bg-white px-4 py-3 text-brand-black">
            <p className="text-xs font-bold text-neutral-500">درجة الخطورة</p>
            <p className="text-3xl font-black">{result.severity}/5</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <ResultBlock title="الاحتمالات مرتبة">
          <List items={result.commonCauses} />
        </ResultBlock>
        <ResultBlock title="خطوات الفحص العملية">
          <List items={result.inspectionSteps} />
        </ResultBlock>
        <ResultBlock title="Live Data المطلوب مراقبته">
          <div className="flex flex-wrap gap-2">
            {result.liveDataToCheck.map((item) => (
              <span key={item} className="rounded-full bg-brand-soft px-3 py-1 text-xs font-extrabold text-brand-black">
                {item}
              </span>
            ))}
          </div>
        </ResultBlock>
        <ResultBlock title="اختبار Autel MK900 المناسب">
          <div className="flex gap-3 rounded-lg bg-brand-soft p-3">
            <Gauge className="mt-1 h-5 w-5 shrink-0 text-brand-black" />
            <p>{result.autelPath}</p>
          </div>
        </ResultBlock>
        <ResultBlock title="هل نستخدم Active Test؟">
          <p>{result.activeTestUse}</p>
        </ResultBlock>
        <ResultBlock title="هل نستخدم Special Function؟">
          <p>{result.specialFunctionUse}</p>
        </ResultBlock>
        <ResultBlock title="قطع لا يتم تغييرها قبل الفحص">
          <List items={result.partsNotToReplaceBeforeInspection} />
        </ResultBlock>
        <ResultBlock title="شرح مختصر للعميل">
          <p>{result.customerSummary}</p>
        </ResultBlock>
      </div>

      <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
        <div className="flex gap-3">
          <AlertTriangle className="mt-1 h-5 w-5 shrink-0" />
          <div>
            <p className="font-black">تحذيرات فنية</p>
            <ul className="mt-2 space-y-1 text-sm leading-6">
              {result.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
              <li>استخدم مخطط رسمي عند فحص الأسلاك أو برمجة الوحدات.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
