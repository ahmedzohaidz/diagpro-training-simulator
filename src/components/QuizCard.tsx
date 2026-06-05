import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { QuizQuestion } from "../types";

interface QuizCardProps {
  question: QuizQuestion;
  onAnswered?: (isCorrect: boolean) => void;
}

export function QuizCard({ question, onAnswered }: QuizCardProps) {
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [question.id]);

  const answered = selected !== null;
  const isCorrect = selected === question.correctIndex;

  function choose(index: number) {
    if (answered) return;
    setSelected(index);
    onAnswered?.(index === question.correctIndex);
  }

  return (
    <section className="rounded-lg border border-brand-line bg-white p-4 shadow-sm">
      <p className="mb-3 text-sm font-extrabold text-neutral-500">سؤال تدريبي</p>
      <h3 className="text-lg font-black leading-8 text-brand-black">{question.question}</h3>
      <div className="mt-4 grid gap-2">
        {question.options.map((option, index) => {
          const optionCorrect = index === question.correctIndex;
          const optionSelected = index === selected;
          const showCorrect = answered && optionCorrect;
          const showWrong = answered && optionSelected && !optionCorrect;

          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(index)}
              className={[
                "flex items-center justify-between rounded-lg border px-4 py-3 text-right text-sm font-bold transition",
                showCorrect
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : showWrong
                    ? "border-red-300 bg-red-50 text-red-800"
                    : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
              ].join(" ")}
            >
              <span>{option}</span>
              {showCorrect ? <CheckCircle2 className="h-5 w-5" /> : null}
              {showWrong ? <XCircle className="h-5 w-5" /> : null}
            </button>
          );
        })}
      </div>
      {answered ? (
        <div
          className={[
            "mt-4 rounded-lg border p-3 text-sm leading-6",
            isCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800",
          ].join(" ")}
        >
          <p className="font-black">{isCorrect ? "إجابة صحيحة" : "إجابة غير صحيحة"}</p>
          <p>{question.explanation}</p>
        </div>
      ) : null}
    </section>
  );
}
