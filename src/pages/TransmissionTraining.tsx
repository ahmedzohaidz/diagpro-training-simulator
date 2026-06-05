import { CheckCircle2, LockKeyhole, RotateCcw, ShieldAlert, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { transmissionScenarios } from "../data/transmissionScenarios";
import { incrementProgressCounter } from "../services/storage";

const extraBadOption = "تغيير القير مباشرة";

export function TransmissionTraining() {
  const [scenarioId, setScenarioId] = useState(transmissionScenarios[0].id);
  const [chosen, setChosen] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [completed, setCompleted] = useState(false);
  const scenario = transmissionScenarios.find((item) => item.id === scenarioId) ?? transmissionScenarios[0];
  const checkOptions = useMemo(() => [...scenario.orderedChecks, extraBadOption], [scenario]);

  function reset(nextScenarioId = scenarioId) {
    setScenarioId(nextScenarioId);
    setChosen([]);
    setScore(0);
    setFeedback("");
    setCompleted(false);
  }

  function chooseCheck(option: string) {
    if (completed) return;

    const expected = scenario.orderedChecks[chosen.length];
    if (option === expected) {
      const nextChosen = [...chosen, option];
      const nextScore = score + 10;
      setChosen(nextChosen);
      setScore(nextScore);
      setFeedback(`صحيح: ${option}`);

      if (nextChosen.length === scenario.orderedChecks.length) {
        setCompleted(true);
        incrementProgressCounter("transmissionTests");
        incrementProgressCounter("completedCases");
      }
    } else {
      setFeedback(`الترتيب غير مناسب الآن. الخطوة المتوقعة: ${expected}`);
    }
  }

  return (
    <div className="grid gap-5">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-[0.65fr_1fr]">
          <div>
            <label className="grid gap-2 text-sm font-bold text-neutral-700">
              اختر حالة ناقل الحركة
              <select
                value={scenarioId}
                onChange={(event) => reset(event.target.value)}
                className="rounded-lg border border-brand-line px-3 py-2.5"
              >
                {transmissionScenarios.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <div className="mt-4 rounded-lg bg-brand-black p-4 text-white">
              <p className="text-sm font-bold text-brand-yellow">القرار التدريبي</p>
              <h2 className="mt-2 text-2xl font-black">{scenario.decision}</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-200">
                لا تعتمد على القرار النهائي قبل إكمال ترتيب الفحوصات.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <InfoList title="الأعراض" items={scenario.symptoms} />
            <InfoList title="الأكواد المحتملة" items={scenario.possibleCodes} />
            <InfoList title="Live Data المطلوب" items={scenario.liveDataRequired} />
            <InfoList title="فحص الزيت" items={scenario.fluidChecks} />
            <InfoList title="الفحص الكهربائي" items={scenario.electricalChecks} />
            <InfoList title="الفحص الميكانيكي" items={scenario.mechanicalChecks} />
            <InfoList title="فحص السولونويد" items={scenario.solenoidChecks} />
            <InfoList title="فحص ضغط الزيت" items={scenario.pressureChecks} />
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_0.75fr]">
        <div className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-extrabold text-neutral-500">محاكاة ناقل الحركة</p>
              <h2 className="mt-1 text-xl font-black text-brand-black">اختر الفحوصات بالترتيب الصحيح</h2>
            </div>
            <div className="rounded-lg bg-brand-yellow px-4 py-2 text-sm font-black text-brand-black">النقاط: {score}</div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {checkOptions.map((option) => {
              const selected = chosen.includes(option);
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => chooseCheck(option)}
                  disabled={selected || completed || option === extraBadOption}
                  className={[
                    "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-right text-sm font-extrabold transition disabled:cursor-default",
                    selected
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : option === extraBadOption
                        ? "border-red-200 bg-red-50 text-red-800 opacity-80"
                        : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
                  ].join(" ")}
                >
                  <span>{option}</span>
                  {option === extraBadOption ? <LockKeyhole className="h-4 w-4 shrink-0" /> : null}
                </button>
              );
            })}
          </div>
          <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs font-bold leading-6 text-red-800">
            قرار تغيير القير مقفل داخل المحاكاة. يجب إكمال قراءة الأكواد وفحص الزيت وLive Data والضغط أولًا، ثم
            تحديد إصلاح كهربائي أو هيدروليكي أو ميكانيكي موثق.
          </p>

          {feedback ? (
            <p className="mt-4 rounded-lg border border-brand-line bg-brand-soft p-3 text-sm font-bold text-neutral-700">
              {feedback}
            </p>
          ) : null}

          {completed ? (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-7 text-emerald-800">
              <p className="font-black">اكتملت المحاكاة</p>
              <p>تم حفظ اختبار ناقل الحركة وتحديث تقدم الموظف.</p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => reset()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-brand-line bg-white px-4 py-2 text-sm font-extrabold text-brand-black hover:bg-brand-soft"
          >
            <RotateCcw className="h-4 w-4" />
            إعادة المحاكاة
          </button>
        </div>

        <div className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <h3 className="text-lg font-black text-brand-black">مسار الموظف</h3>
          <div className="mt-4 space-y-3">
            {scenario.orderedChecks.map((check, index) => {
              const done = chosen[index] === check;
              const current = chosen.length === index && !completed;
              return (
                <div
                  key={check}
                  className={[
                    "flex items-center gap-3 rounded-lg border px-3 py-3 text-sm font-bold",
                    done
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : current
                        ? "border-brand-yellow bg-yellow-50 text-brand-black"
                        : "border-brand-line bg-white text-neutral-500",
                  ].join(" ")}
                >
                  {done ? <CheckCircle2 className="h-5 w-5" /> : current ? <ShieldAlert className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                  <span>{check}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-lg bg-brand-soft p-4 text-sm leading-7 text-neutral-700">
            <p className="font-black text-brand-black">Valve Body</p>
            <p>{scenario.valveBodyLikelihood}</p>
            <p className="mt-3 font-black text-brand-black">Clutch Pack</p>
            <p>{scenario.clutchPackLikelihood}</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-brand-line bg-brand-soft p-4">
      <h3 className="font-black text-brand-black">{title}</h3>
      <ul className="mt-2 space-y-1 text-sm leading-6 text-neutral-700">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
