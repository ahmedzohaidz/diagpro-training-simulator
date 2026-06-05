import { Copy, MessageCircle } from "lucide-react";
import { useState } from "react";
import type { DiagnosticAIResult } from "../../services/ai/types";

export function CustomerSummaryCard({ result }: { result: DiagnosticAIResult }) {
  const [copied, setCopied] = useState(false);
  const vehicle = [result.vehicle.make, result.vehicle.model, result.vehicle.year].filter(Boolean).join(" ") || "السيارة";
  const message = `عميلنا العزيز، بعد الفحص الأولي لسيارتك ${vehicle} ظهر لدينا ${result.customerSummary.shortExplanation}. ننصح بالخطوة التالية: ${result.customerSummary.recommendedNextStep}. سيتم الفحص قبل تغيير أي قطعة.`;

  async function copy() {
    await navigator.clipboard.writeText(message);
    setCopied(true);
  }

  return (
    <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <MessageCircle className="h-6 w-6 text-emerald-600" />
          <div>
            <h2 className="text-xl font-black text-brand-black">شرح مختصر للعميل</h2>
            <p className="text-sm text-neutral-500">لغة مبسطة بدون وعود قبل الفحص.</p>
          </div>
        </div>
        <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-black text-brand-black">
          التعقيد: {result.customerSummary.estimatedComplexity}
        </span>
      </div>
      <div className="mt-4 grid gap-3 text-sm leading-7 text-neutral-700">
        <p className="rounded-lg bg-brand-soft p-3">{result.customerSummary.shortExplanation}</p>
        <p><strong>الخطوة المقترحة:</strong> {result.customerSummary.recommendedNextStep}</p>
        <p><strong>خطورة التجاهل:</strong> {result.customerSummary.riskIfIgnored}</p>
      </div>
      <button type="button" onClick={copy} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-black text-white">
        <Copy className="h-4 w-4" />
        {copied ? "تم نسخ رسالة واتساب" : "نسخ رسالة واتساب"}
      </button>
    </section>
  );
}
