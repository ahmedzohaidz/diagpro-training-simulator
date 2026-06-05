import { CheckCircle2, CircuitBoard, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import { incrementProgressCounter } from "../services/storage";

const topics = [
  "فحص الفيوزات",
  "فحص الريليه",
  "فحص التغذية Power",
  "فحص الأرضي Ground",
  "فحص الإشارة Signal",
  "فحص CAN Bus",
  "فحص الحساسات 3-wire / 2-wire",
  "فحص Short to Ground",
  "فحص Open Circuit",
  "فحص Voltage Drop",
  "متى نستخدم Multimeter",
  "متى نستخدم Oscilloscope",
  "متى نستخدم Active Test",
];

const electricalProblems = [
  {
    id: "fan-no-run",
    title: "مروحة التبريد لا تعمل عند ارتفاع الحرارة",
    options: ["فحص الفيوز والريليه ثم Active Test", "تغيير الكمبيوتر", "تغيير المروحة مباشرة", "مسح الأكواد فقط"],
    correctIndex: 0,
    reason: "الفيوز والريليه وActive Test يوضحان هل الأمر يصل وهل المروحة تستجيب.",
    nextStep: "افحص التغذية والأرضي عند المروحة بمخطط رسمي قبل تغييرها.",
  },
  {
    id: "ac-compressor",
    title: "كمبروسر المكيف لا يعمل رغم طلب السائق",
    options: ["فحص شروط التشغيل والضغط والريليه وأمر A/C", "تغيير الكمبروسر مباشرة", "تغيير TCM", "مسح الأكواد فقط"],
    correctIndex: 0,
    reason: "نظام المكيف قد يمنع التشغيل لحماية الضغط أو الحرارة حتى لو كان الكمبروسر سليمًا.",
    nextStep: "راقب A/C Request وA/C Command ثم افحص الريليه والتغذية حسب مخطط رسمي.",
  },
  {
    id: "crank-no-signal",
    title: "المحرك يدور بالسلف لكن حساس الكرنك لا يعطي إشارة",
    options: ["مراقبة RPM أثناء التشغيل وفحص التغذية/الإشارة", "تغيير ECU مباشرة", "تغيير البخاخات", "مسح الأكواد"],
    correctIndex: 0,
    reason: "غياب RPM أثناء السلف يوجه لفحص حساس الكرنك ودائرته قبل القطع الأخرى.",
    nextStep: "استخدم Multimeter أو Oscilloscope حسب نوع الحساس وبيانات المصنع.",
  },
  {
    id: "weak-ground",
    title: "ضعف أرضي: المكون يعمل ببطء مع وجود فولت بطارية",
    options: ["إجراء Voltage Drop على الأرضي تحت الحمل", "تغيير المكون مباشرة", "رفع قيمة الفيوز", "مسح الأكواد"],
    correctIndex: 0,
    reason: "وجود الفولت بدون قدرة تشغيل قد يعني مقاومة عالية أو ضعف أرضي.",
    nextStep: "نظف وثبت نقاط الأرضي بعد إثبات الهبوط، ثم أعد القياس تحت الحمل.",
  },
  {
    id: "five-volt-short",
    title: "عدة حساسات على 5V Reference قراءاتها متوقفة",
    options: ["فحص قصر على دائرة 5V وعزل الفروع تدريجيًا", "تغيير كل الحساسات", "تغيير البطارية", "تجاهل الأكواد"],
    correctIndex: 0,
    reason: "قصر حساس واحد قد يسقط خط 5V المشترك ويؤثر على عدة حساسات.",
    nextStep: "استخدم مخططًا رسميًا لعزل الفروع بدون إدخال جهد خارجي إلى الدائرة.",
  },
  {
    id: "can-communication",
    title: "فقدان تواصل CAN مع عدة وحدات",
    options: ["فحص التغذية والأرضي وCAN Bus بمخطط رسمي", "تغيير كل الوحدات", "تغيير حساس O2", "تجاهل الأكواد"],
    correctIndex: 0,
    reason: "فقد الاتصال مع عدة وحدات غالبًا يحتاج فحص أساسيات الشبكة والتغذية.",
    nextStep: "افحص الفيوزات المشتركة، الأرضي، مقاومة CAN، وجهود الشبكة حسب بيانات المصنع.",
  },
];

export function ElectricalTraining() {
  const [problemIndex, setProblemIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [counted, setCounted] = useState(false);
  const problem = electricalProblems[problemIndex];
  const answered = selected !== null;
  const isCorrect = selected === problem.correctIndex;

  function choose(index: number) {
    setSelected(index);
    if (index === problem.correctIndex && !counted) {
      incrementProgressCounter("completedCases");
      setCounted(true);
    }
  }

  function nextProblem() {
    setProblemIndex((value) => (value + 1) % electricalProblems.length);
    setSelected(null);
    setCounted(false);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <CircuitBoard className="h-6 w-6 text-brand-black" />
          <h2 className="text-xl font-black text-brand-black">محاور كهرباء السيارات</h2>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {topics.map((topic) => (
            <div key={topic} className="rounded-lg border border-brand-line bg-brand-soft px-3 py-2.5 text-sm font-bold text-neutral-700">
              {topic}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <p className="text-sm font-extrabold text-neutral-500">محاكاة اختيار الخطوة التالية</p>
        <h2 className="mt-2 text-2xl font-black leading-9 text-brand-black">{problem.title}</h2>

        <div className="mt-5 grid gap-3">
          {problem.options.map((option, index) => {
            const optionCorrect = index === problem.correctIndex;
            const showCorrect = answered && optionCorrect;
            const showWrong = answered && selected === index && !optionCorrect;

            return (
              <button
                type="button"
                key={option}
                onClick={() => choose(index)}
                disabled={answered}
                className={[
                  "flex items-center justify-between rounded-lg border px-4 py-3 text-right text-sm font-extrabold transition disabled:cursor-default",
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
              "mt-5 rounded-lg border p-4 text-sm leading-7",
              isCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800",
            ].join(" ")}
          >
            <p className="font-black">{isCorrect ? "صحيح" : "خطأ"}</p>
            <p>{problem.reason}</p>
            <p className="mt-2 font-bold">الخطوة التالية: {problem.nextStep}</p>
          </div>
        ) : null}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={nextProblem}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            حالة أخرى
          </button>
        </div>
      </section>
    </div>
  );
}
