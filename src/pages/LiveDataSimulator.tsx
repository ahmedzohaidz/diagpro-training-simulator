import { useState } from "react";
import { LiveDataTable } from "../components/LiveDataTable";
import { QuizCard } from "../components/QuizCard";
import { liveDataScenarios } from "../data/liveDataScenarios";
import { incrementProgressCounter } from "../services/storage";

export function LiveDataSimulator() {
  const [scenarioId, setScenarioId] = useState(liveDataScenarios[0].id);
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false);
  const scenario = liveDataScenarios.find((item) => item.id === scenarioId) ?? liveDataScenarios[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[0.72fr_1fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-brand-black">اختر سيناريو Live Data</h2>
        <div className="mt-4 grid gap-2">
          {liveDataScenarios.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setScenarioId(item.id);
                setAnsweredCorrectly(false);
              }}
              className={[
                "rounded-lg border px-4 py-3 text-right text-sm font-extrabold transition",
                item.id === scenarioId
                  ? "border-brand-black bg-brand-black text-white"
                  : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
              ].join(" ")}
            >
              {item.name}
              <span className={["mt-1 block text-xs font-semibold", item.id === scenarioId ? "text-neutral-200" : "text-neutral-500"].join(" ")}>
                {item.description}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4">
        <div className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <p className="text-sm font-extrabold text-neutral-500">السيناريو الحالي</p>
          <h2 className="mt-1 text-2xl font-black text-brand-black">{scenario.name}</h2>
          <p className="mt-2 text-sm leading-7 text-neutral-600">{scenario.analysis}</p>
        </div>

        <LiveDataTable scenario={scenario} />

        <QuizCard
          question={scenario.quiz}
          onAnswered={(isCorrect) => {
            if (isCorrect && !answeredCorrectly) {
              incrementProgressCounter("completedCases");
              setAnsweredCorrectly(true);
            }
          }}
        />
      </section>
    </div>
  );
}
