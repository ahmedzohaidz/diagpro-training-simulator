import { Play, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { activeTests } from "../data/activeTests";
import { incrementProgressCounter } from "../services/storage";

export function ActiveTestSimulator() {
  const [testId, setTestId] = useState(activeTests[0].id);
  const [ran, setRan] = useState(false);
  const [selectedCause, setSelectedCause] = useState<number | null>(null);
  const [counted, setCounted] = useState(false);
  const test = activeTests.find((item) => item.id === testId) ?? activeTests[0];
  const isCorrect = selectedCause === test.correctCauseIndex;

  function reset(nextId: string) {
    setTestId(nextId);
    setRan(false);
    setSelectedCause(null);
    setCounted(false);
  }

  function chooseCause(index: number) {
    setSelectedCause(index);
    if (index === test.correctCauseIndex && !counted) {
      incrementProgressCounter("completedCases");
      setCounted(true);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.7fr_1fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-brand-black">اختبارات Active Test</h2>
        <div className="mt-4 grid gap-2">
          {activeTests.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => reset(item.id)}
              className={[
                "rounded-lg border px-4 py-3 text-right text-sm font-extrabold transition",
                item.id === testId
                  ? "border-brand-black bg-brand-black text-white"
                  : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
              ].join(" ")}
            >
              {item.name}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <p className="text-sm font-extrabold text-neutral-500">الاختبار الحالي</p>
        <h2 className="mt-1 text-2xl font-black text-brand-black">{test.name}</h2>
        <p className="mt-3 text-sm leading-7 text-neutral-700">{test.goal}</p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Info title="قبل الاختبار افحص" items={test.beforeTest} />
          <div className="rounded-lg bg-brand-soft p-4 text-sm leading-7 text-neutral-700">
            <p className="font-black text-brand-black">المتوقع عند التشغيل</p>
            <p className="mt-2">{test.expectedResult}</p>
          </div>
        </div>

        <div className="mt-5 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0" />
          <p>لا تنفذ Active Test لمكوّن قد يتحرك أو يسخن أو يسبب خطرًا إلا بعد تأمين السيارة والمنطقة.</p>
        </div>

        <button
          type="button"
          onClick={() => setRan(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white"
        >
          <Play className="h-4 w-4" />
          تشغيل الاختبار
        </button>

        {ran ? (
          <div className="mt-5 grid gap-4">
            <div className="rounded-lg border border-brand-line bg-brand-soft p-4">
              <p className="text-sm font-black text-brand-black">نتيجة افتراضية</p>
              <p className="mt-2 text-sm leading-7 text-neutral-700">{test.defaultResult}</p>
            </div>
            <div>
              <p className="mb-3 text-sm font-black text-brand-black">اختر السبب الأكثر احتمالًا</p>
              <div className="grid gap-2">
                {test.likelyCauses.map((cause, index) => (
                  <button
                    key={cause}
                    type="button"
                    onClick={() => chooseCause(index)}
                    className={[
                      "rounded-lg border px-4 py-3 text-right text-sm font-extrabold transition",
                      selectedCause === index
                        ? isCorrect
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-red-300 bg-red-50 text-red-800"
                        : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
                    ].join(" ")}
                  >
                    {cause}
                  </button>
                ))}
              </div>
            </div>

            {selectedCause !== null ? (
              <p className="rounded-lg bg-brand-soft p-4 text-sm font-bold leading-7 text-neutral-700">
                {isCorrect ? "صحيح. " : "غير صحيح. "}
                {test.explanation}
              </p>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}

function Info({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-brand-line bg-white p-4">
      <p className="font-black text-brand-black">{title}</p>
      <ul className="mt-2 space-y-1 text-sm leading-6 text-neutral-700">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
