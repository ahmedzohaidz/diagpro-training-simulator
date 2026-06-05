import { ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { QuizCard } from "../components/QuizCard";
import { getTrainingProgress, incrementProgressCounter, updateTrainingProgress } from "../services/storage";
import type { QuizQuestion } from "../types";

interface AutelStep {
  title: string;
  whenToUse: string;
  whenNotToUse: string;
  details: string[];
  warning: string;
  quiz: QuizQuestion;
}

const autelSteps: AutelStep[] = [
  {
    title: "Auto Scan",
    whenToUse: "عند بداية التشخيص للحصول على صورة كاملة عن الوحدات والأكواد.",
    whenNotToUse: "لا تستخدمه كبديل عن قراءة أعراض العميل أو فحص البطارية والتغذية.",
    details: ["اختيار السيارة أو VIN", "حفظ تقرير الفحص", "تحديد الوحدات التي لا تتصل"],
    warning: "ضع شاحن بطارية عند الفحص الطويل أو البرمجة.",
    quiz: {
      id: "autel-step-1",
      question: "ما أهم فائدة من Auto Scan؟",
      options: ["صورة كاملة عن الوحدات والأكواد", "تغيير القطعة مباشرة", "رفع ضغط القير"],
      correctIndex: 0,
      explanation: "Auto Scan يعطيك خريطة أولية للأعطال والاتصال بين الوحدات.",
    },
  },
  {
    title: "قراءة الأكواد DTC",
    whenToUse: "بعد Auto Scan أو عند دخول نظام محدد مثل Engine أو Transmission.",
    whenNotToUse: "لا تمسح الأكواد قبل حفظها وحفظ Freeze Frame.",
    details: ["فرّق بين Current وPending وHistory", "سجل الأكواد المرافقة", "ابدأ بالكود الأساسي لا النتائج الثانوية"],
    warning: "مسح الأكواد قبل حفظ البيانات يضعف التشخيص.",
    quiz: {
      id: "autel-step-2",
      question: "قبل مسح الأكواد ماذا تفعل؟",
      options: ["حفظ الأكواد وFreeze Frame", "تغيير الحساس", "فصل البطارية"],
      correctIndex: 0,
      explanation: "البيانات المحفوظة تساعدك في إعادة بناء ظروف ظهور العطل.",
    },
  },
  {
    title: "قراءة Freeze Frame",
    whenToUse: "عند معرفة ظروف ظهور الكود مثل السرعة والحرارة والحمل.",
    whenNotToUse: "لا تعتمد عليها وحدها بدون Live Data واختبار عملي.",
    details: ["راجع RPM والحرارة والحمل", "قارنها بأعراض العميل", "استخدمها لتحديد اختبار قيادة آمن"],
    warning: "Freeze Frame لقطة واحدة وليست كل القصة.",
    quiz: {
      id: "autel-step-3",
      question: "Freeze Frame يعرض:",
      options: ["ظروف ظهور الكود", "ألوان الأسلاك", "أمر تغيير القير"],
      correctIndex: 0,
      explanation: "هو لقطة لحالة السيارة وقت تسجيل العطل.",
    },
  },
  {
    title: "الدخول إلى Live Data",
    whenToUse: "لمقارنة قراءة الحساسات والأوامر والاستجابة أثناء التشغيل.",
    whenNotToUse: "لا تقرأ قيمة واحدة بمعزل عن باقي القيم.",
    details: ["اختر قائمة بيانات قصيرة ومركزة", "راقب القيم عند السلانسيه وتحت الحمل", "قارن Commanded مع Actual"],
    warning: "القيم التدريبية لا تغني عن مواصفات المصنع.",
    quiz: {
      id: "autel-step-4",
      question: "لماذا نستخدم Live Data؟",
      options: ["لمراقبة القيم والأوامر والاستجابة", "لمسح الأكواد فقط", "لتغيير الكمبيوتر"],
      correctIndex: 0,
      explanation: "Live Data يوضح هل العطل موجود الآن وكيف تستجيب الأنظمة.",
    },
  },
  {
    title: "استخدام Graph",
    whenToUse: "عند الحاجة لملاحظة تذبذب أو انقطاع سريع في الإشارة.",
    whenNotToUse: "لا تستخدم الرسم بدون فهم وحدة القياس ونطاق القيمة.",
    details: ["قارن حساسين معًا", "ابحث عن Dropouts", "استخدمه مع O2 وTPS وسرعات القير"],
    warning: "الرسم يساعد في رؤية النمط لكنه لا يحدد السبب وحده.",
    quiz: {
      id: "autel-step-5",
      question: "Graph مفيد أكثر عندما تريد:",
      options: ["رؤية التذبذب أو الانقطاع", "تغيير الزيت", "مسح كل الوحدات"],
      correctIndex: 0,
      explanation: "الرسم يظهر التغير الزمني بشكل أوضح من رقم ثابت.",
    },
  },
  {
    title: "استخدام Active Test",
    whenToUse: "لتشغيل مكوّن كهربائي بأمر من جهاز الفحص وفحص استجابته.",
    whenNotToUse: "لا تستخدمه إذا كانت شروط الأمان غير متوفرة أو المكوّن قد يسبب حركة خطرة.",
    details: ["اقرأ التحذير قبل التشغيل", "راقب الأمر والاستجابة", "افحص التغذية والأرضي إذا لم يستجب المكوّن"],
    warning: "أمّن السيارة والمنطقة قبل تشغيل مراوح أو سولونويدات أو مضخات.",
    quiz: {
      id: "autel-step-6",
      question: "متى تستخدم Active Test؟",
      options: [
        "لتغيير القطعة مباشرة",
        "لتشغيل مكوّن كهربائي بأمر من جهاز الفحص وفحص استجابته",
        "لمسح الأكواد فقط",
      ],
      correctIndex: 1,
      explanation: "الهدف هو مقارنة الأمر بالاستجابة، لا القفز للاستبدال.",
    },
  },
  {
    title: "Special Functions",
    whenToUse: "بعد إصلاح السبب وعند الحاجة لوظائف مثل Reset أو Learn أو Calibration.",
    whenNotToUse: "لا تستخدمها كحل سريع لعطل غير مشخص.",
    details: ["راجع شروط المصنع", "استخدم شاحن بطارية", "اقرأ التحذيرات قبل التنفيذ"],
    warning: "بعض الوظائف قد تغير تعلم وحدة أو توقف نظامًا إذا أسيء استخدامها.",
    quiz: {
      id: "autel-step-7",
      question: "قبل Special Function ماذا يلزم؟",
      options: ["معرفة الشروط والتحذيرات", "تجربتها مباشرة", "تجاهل الأكواد"],
      correctIndex: 0,
      explanation: "الوظائف الخاصة يجب أن تنفذ بشروط المصنع وبعد تشخيص السبب.",
    },
  },
  {
    title: "Reset / Learn / Calibration",
    whenToUse: "عند استبدال أو إصلاح جزء يتطلب تعلمًا حسب بيانات المصنع.",
    whenNotToUse: "لا تستخدمها لإخفاء عطل ميكانيكي أو كهربائي قائم.",
    details: ["تحقق من الجهد", "اتبع خطوات الجهاز حرفيًا", "اختبر النظام بعد الإجراء"],
    warning: "استخدم مخططًا ومصدرًا رسميًا قبل برمجة أو تهيئة الوحدات.",
    quiz: {
      id: "autel-step-8",
      question: "Reset أو Learn لا يستخدم عندما:",
      options: ["العطل غير مشخص بعد", "تم إصلاح السبب وتوفرت الشروط", "بيانات المصنع تطلب ذلك"],
      correctIndex: 0,
      explanation: "استخدام Reset قبل التشخيص قد يخفي البيانات ولا يحل السبب.",
    },
  },
];

export function AutelTraining() {
  const [stepIndex, setStepIndex] = useState(() => Math.min(getTrainingProgress().autelStep, autelSteps.length - 1));
  const [answered, setAnswered] = useState(false);
  const [completed, setCompleted] = useState(false);
  const step = autelSteps[stepIndex];
  const progress = useMemo(() => Math.round(((stepIndex + 1) / autelSteps.length) * 100), [stepIndex]);

  function goNext() {
    const nextIndex = Math.min(stepIndex + 1, autelSteps.length - 1);
    updateTrainingProgress({ autelStep: nextIndex });
    setStepIndex(nextIndex);
    setAnswered(false);
  }

  function finish() {
    updateTrainingProgress({ autelStep: autelSteps.length - 1 });
    incrementProgressCounter("completedCases");
    setCompleted(true);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.55fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        {stepIndex >= 6 ? (
          <div className="mb-5 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm leading-7 text-red-800">
            <ShieldAlert className="mt-1 h-5 w-5 shrink-0" />
            <div>
              <p className="font-black">تحذير قبل Reset / Learn / Calibration / Programming</p>
              <p>
                لا تنفذ أي إجراء فعلي قبل إصلاح سبب العطل، تثبيت جهد البطارية، قراءة شروط المصنع، والتأكد من
                توفر اتصال وبرمجة آمنين.
              </p>
            </div>
          </div>
        ) : null}
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-extrabold text-neutral-500">الخطوة {stepIndex + 1} من {autelSteps.length}</p>
            <h2 className="mt-1 text-2xl font-black text-brand-black">{step.title}</h2>
          </div>
          <div className="min-w-48 rounded-lg bg-brand-soft p-3">
            <div className="mb-2 flex justify-between text-xs font-black text-neutral-600">
              <span>التقدم</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 rounded-full bg-white">
              <div className="h-2 rounded-full bg-brand-yellow" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-brand-soft p-4">
            <h3 className="font-black text-brand-black">متى تستخدم الوظيفة؟</h3>
            <p className="mt-2 text-sm leading-7 text-neutral-700">{step.whenToUse}</p>
          </div>
          <div className="rounded-lg bg-neutral-100 p-4">
            <h3 className="font-black text-brand-black">متى لا تستخدمها؟</h3>
            <p className="mt-2 text-sm leading-7 text-neutral-700">{step.whenNotToUse}</p>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-brand-line p-4">
          <h3 className="font-black text-brand-black">خطوات عملية</h3>
          <ul className="mt-3 grid gap-2 text-sm leading-7 text-neutral-700">
            {step.details.map((item) => (
              <li key={item} className="flex gap-2">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0" />
          <p>{step.warning}</p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => {
              setStepIndex((value) => Math.max(value - 1, 0));
              setAnswered(false);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-brand-line bg-white px-4 py-2 text-sm font-extrabold text-brand-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowRight className="h-4 w-4" />
            السابق
          </button>
          {stepIndex === autelSteps.length - 1 ? (
            <button
              type="button"
              disabled={!answered}
              onClick={finish}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              إنهاء التدريب
              <CheckCircle2 className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!answered}
              onClick={goNext}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              التالي
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
        </div>
        {completed ? (
          <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
            تم حفظ إكمال تدريب Autel في تقدم الموظف.
          </p>
        ) : null}
      </section>

      <QuizCard question={step.quiz} onAnswered={() => setAnswered(true)} />
    </div>
  );
}
