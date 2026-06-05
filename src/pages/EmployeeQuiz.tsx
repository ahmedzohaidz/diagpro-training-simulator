import { BarChart3, CheckCircle2, GraduationCap, XCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { quizCategories, quizzesByCategory } from "../data/quizzes";
import { getStrongWeakAreas, getLevel, scoreQuiz } from "../services/scoring";
import { getTrainingProgress, saveQuizScore } from "../services/storage";

export function EmployeeQuiz() {
  const [category, setCategory] = useState(quizCategories[0]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finishedScore, setFinishedScore] = useState<number | null>(null);
  const progress = getTrainingProgress();
  const questions = quizzesByCategory[category];
  const question = questions[questionIndex];
  const selectedCorrect = selected === question.correctIndex;

  const insight = useMemo(() => getStrongWeakAreas(progress.scores), [progress.scores]);

  function reset(nextCategory = category) {
    setCategory(nextCategory);
    setQuestionIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setFinishedScore(null);
  }

  function choose(index: number) {
    if (selected !== null) return;
    setSelected(index);
    if (index === question.correctIndex) setCorrectCount((value) => value + 1);
  }

  function next() {
    if (questionIndex === questions.length - 1) {
      const totalCorrect = correctCount + (selected === question.correctIndex ? 0 : 0);
      const finalScore = scoreQuiz(totalCorrect, questions.length);
      saveQuizScore(category, finalScore);
      setFinishedScore(finalScore);
      return;
    }
    setQuestionIndex((value) => value + 1);
    setSelected(null);
  }

  function recommendation(score: number): string {
    if (score <= 50) return `أعد تدريب ${category} من البداية وركز على خطوات الفحص الأساسية قبل الانتقال للمحاكاة التالية.`;
    if (score <= 80) return `نتيجتك متوسطة. نفذ سيناريو عملي في ${category} ثم أعد الاختبار لرفع الدقة.`;
    return `نتيجتك متقدمة. انتقل إلى سيناريو ناقل الحركة أو سجل الحالات لتطبيق القرار الفني كاملًا.`;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.7fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {quizCategories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => reset(item)}
              className={[
                "rounded-lg border px-4 py-2 text-sm font-extrabold transition",
                item === category
                  ? "border-brand-black bg-brand-black text-white"
                  : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
              ].join(" ")}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-lg bg-brand-soft p-4">
          <div className="mb-3 flex items-center justify-between gap-3 text-sm font-black text-neutral-600">
            <span>
              سؤال {questionIndex + 1} من {questions.length}
            </span>
            <span>{category}</span>
          </div>
          <h2 className="text-xl font-black leading-9 text-brand-black">{question.question}</h2>
        </div>

        <div className="mt-5 grid gap-3">
          {question.options.map((option, index) => {
            const correct = index === question.correctIndex;
            const chosen = selected === index;
            return (
              <button
                key={option}
                type="button"
                onClick={() => choose(index)}
                className={[
                  "flex items-center justify-between rounded-lg border px-4 py-3 text-right text-sm font-extrabold transition",
                  selected !== null && correct
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : chosen
                      ? "border-red-300 bg-red-50 text-red-800"
                      : "border-brand-line bg-white text-neutral-700 hover:bg-brand-soft",
                ].join(" ")}
              >
                <span>{option}</span>
                {selected !== null && correct ? <CheckCircle2 className="h-5 w-5" /> : null}
                {chosen && !correct ? <XCircle className="h-5 w-5" /> : null}
              </button>
            );
          })}
        </div>

        {selected !== null ? (
          <div
            className={[
              "mt-5 rounded-lg border p-4 text-sm leading-7",
              selectedCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800",
            ].join(" ")}
          >
            <p className="font-black">{selectedCorrect ? "إجابة صحيحة" : "إجابة غير صحيحة"}</p>
            <p>{question.explanation}</p>
          </div>
        ) : null}

        <button
          type="button"
          disabled={selected === null}
          onClick={next}
          className="mt-5 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {questionIndex === questions.length - 1 ? "إنهاء الاختبار وحفظ الدرجة" : "السؤال التالي"}
        </button>

        {finishedScore !== null ? (
          <div className="mt-5 rounded-lg border border-brand-line bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-neutral-500">النتيجة الفورية</p>
                <p className="mt-1 text-4xl font-black text-brand-black">{finishedScore}%</p>
              </div>
              <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-black text-brand-black">
                مستوى {getLevel(finishedScore)}
              </span>
            </div>
            <div className="mt-4 rounded-lg bg-brand-soft p-4 text-sm leading-7 text-neutral-700">
              <p className="font-black text-brand-black">التوصية التدريبية التالية</p>
              <p className="mt-1">{recommendation(finishedScore)}</p>
            </div>
          </div>
        ) : null}
      </section>

      <aside className="grid gap-4">
        <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <GraduationCap className="h-5 w-5 text-brand-black" />
            <h2 className="text-lg font-black text-brand-black">تقدم الموظف</h2>
          </div>
          <div className="grid gap-3">
            <ProgressItem label="أفضل مجال" value={insight.strongest} />
            <ProgressItem label="أضعف مجال" value={insight.weakest} />
            <ProgressItem
              label="توصية تدريبية"
              value={insight.weakest === "لا توجد بيانات" ? "ابدأ باختبار Autel ثم DTC" : `راجع تدريب ${insight.weakest}`}
            />
          </div>
        </section>

        <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <BarChart3 className="h-5 w-5 text-brand-black" />
            <h2 className="text-lg font-black text-brand-black">آخر الدرجات</h2>
          </div>
          <div className="space-y-2">
            {progress.scores.length > 0 ? (
              progress.scores.slice(0, 8).map((score) => (
                <div key={score.id} className="flex items-center justify-between rounded-lg bg-brand-soft px-3 py-2 text-sm">
                  <span className="font-bold text-neutral-700">{score.category}</span>
                  <span className="font-black text-brand-black">{score.score}%</span>
                </div>
              ))
            ) : (
              <p className="rounded-lg bg-brand-soft p-3 text-sm leading-6 text-neutral-600">لا توجد درجات محفوظة بعد.</p>
            )}
          </div>
        </section>
      </aside>
    </div>
  );
}

function ProgressItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-brand-soft p-3">
      <p className="text-xs font-bold text-neutral-500">{label}</p>
      <p className="mt-1 text-sm font-black text-brand-black">{value}</p>
    </div>
  );
}
