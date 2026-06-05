import { Bot, Send, ShieldAlert } from "lucide-react";
import { FormEvent, useState } from "react";
import { diagnoseWithAI, type AIResponse } from "../services/aiProvider";

export function AiAssistant() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AIResponse | null>(null);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!question.trim()) {
      setError("اكتب سؤالًا أو كود DTC أولًا.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const result = await diagnoseWithAI({ question });
      setResponse(result);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.78fr_1fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-yellow text-brand-black">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-brand-black">مساعد التشخيص الذكي</h2>
            <p className="text-sm text-neutral-600">نسخة محلية بدون API حقيقي.</p>
          </div>
        </div>

        <form onSubmit={submit} className="grid gap-4">
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            اكتب سؤال التشخيص
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              className="min-h-40 rounded-lg border border-brand-line px-3 py-2.5"
              placeholder="مثال: عندي P0741 وTCC Slip مرتفع، ما خطوات الفحص؟"
            />
          </label>
          {error ? <p className="rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {loading ? "جار التحليل..." : "إرسال"}
          </button>
        </form>

        <div className="mt-5 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0" />
          <p>هذه النسخة تعمل محليًا. يمكن لاحقًا ربطها بذكاء اصطناعي عبر API آمن.</p>
        </div>
      </section>

      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <p className="text-sm font-extrabold text-neutral-500">الرد التجريبي</p>
        {response ? (
          <div className="mt-4 grid gap-4">
            <div className="rounded-lg bg-brand-soft p-4">
              <p className="font-black text-brand-black">{response.matchedCode ? `مطابقة محلية: ${response.matchedCode}` : "توجيه عام"}</p>
              <p className="mt-2 text-sm leading-7 text-neutral-700">{response.summary}</p>
            </div>
            <div>
              <h3 className="font-black text-brand-black">خطوات مقترحة</h3>
              <ul className="mt-3 space-y-2 text-sm leading-7 text-neutral-700">
                {response.recommendations.map((item) => (
                  <li key={item} className="rounded-lg border border-brand-line px-3 py-2">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <p className="rounded-lg bg-amber-50 p-4 text-sm font-bold leading-7 text-amber-900">{response.safetyNote}</p>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-brand-soft p-4 text-sm leading-7 text-neutral-600">
            اكتب كودًا موجودًا في الحالات المحلية مثل P0171 أو P0741 ليعرض المساعد ردًا تدريبيًا مبنيًا على البيانات المحلية.
          </p>
        )}
      </section>
    </div>
  );
}
