import {
  Activity,
  ArrowLeft,
  Award,
  BarChart3,
  Bot,
  ClipboardList,
  Gauge,
  GraduationCap,
  History,
  ListChecks,
  ScanLine,
  Settings2,
  Trophy,
  Wrench,
  Zap,
} from "lucide-react";
import { StatCard } from "../components/StatCard";
import { TrainingCard } from "../components/TrainingCard";
import { getCaseHistory, getDashboardStats, getTrainingProgress } from "../services/storage";
import type { PageKey } from "../types";

interface DashboardProps {
  onNavigate: (page: PageKey) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const stats = getDashboardStats();
  const progress = getTrainingProgress();
  const recentCases = getCaseHistory().slice(0, 4);
  const recommendedPage: PageKey = stats.averageScore === 0 ? "autel" : stats.averageScore <= 50 ? "dtc" : stats.averageScore <= 80 ? "liveData" : "transmission";
  const recommendedLabel =
    recommendedPage === "autel"
      ? "تدريب Autel MK900"
      : recommendedPage === "dtc"
        ? "محاكي DTC"
        : recommendedPage === "liveData"
          ? "محاكي Live Data"
          : "محاكاة ناقل الحركة";

  const cards = [
    {
      title: "تدريب Autel MK900",
      description: "Auto Scan وDTC وFreeze Frame وLive Data وActive Test.",
      icon: ScanLine,
      page: "autel" as PageKey,
    },
    {
      title: "محاكي تشخيص DTC",
      description: "تحليل تدريبي منظم للكود والأعراض وخطوات الفحص.",
      icon: ClipboardList,
      page: "dtc" as PageKey,
    },
    {
      title: "تدريب كهرباء السيارات",
      description: "فيوزات، ريليه، Power، Ground، Signal، CAN Bus.",
      icon: Zap,
      page: "electrical" as PageKey,
    },
    {
      title: "تدريب ناقل الحركة الأوتوماتيكي",
      description: "سولونويدات، ضغط زيت، TCM، Valve Body، Clutch Packs.",
      icon: Settings2,
      page: "transmission" as PageKey,
    },
    {
      title: "محاكي Live Data",
      description: "سيناريوهات طبيعية وتهريب فاكيوم وTCC Slip وغيرها.",
      icon: Gauge,
      page: "liveData" as PageKey,
    },
    {
      title: "محاكي Active Test",
      description: "اختبار المراوح والطرمبة والسولونويدات بأمر الجهاز.",
      icon: Activity,
      page: "activeTest" as PageKey,
    },
    {
      title: "اختبار الموظفين",
      description: "أسئلة اختيار من متعدد ودرجات فورية وحفظ المستوى.",
      icon: ListChecks,
      page: "quiz" as PageKey,
    },
    {
      title: "سجل الحالات التدريبية",
      description: "إضافة وتعديل الحالات وفلترتها حسب النظام والموظف.",
      icon: History,
      page: "caseHistory" as PageKey,
    },
    {
      title: "مساعد التشخيص الذكي",
      description: "ردود محلية من الحالات الجاهزة وتجهيز ربط AI لاحقًا.",
      icon: Bot,
      page: "aiAssistant" as PageKey,
    },
  ];

  return (
    <div className="grid gap-5">
      <section className="overflow-hidden rounded-lg border border-brand-line bg-brand-black text-white shadow-soft">
        <div className="grid gap-5 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-yellow px-3 py-1 text-xs font-black text-brand-black">
                مستوى الموظف: {stats.level}
              </span>
              <span className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-neutral-200">
                التوصية الحالية: {recommendedLabel}
              </span>
            </div>
            <h2 className="mt-4 text-2xl font-black">ابدأ بمسار واضح، ثم انتقل للاختبارات العملية</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-neutral-300">
              يبدأ المسار بأساسيات جهاز الفحص وقراءة الأكواد، ثم تحليل Live Data وActive Test، وينتهي بحالات
              ناقل الحركة والقرارات المتقدمة.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(recommendedPage)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-yellow px-6 py-3 text-sm font-black text-brand-black transition hover:bg-yellow-300"
          >
            ابدأ من هنا
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="عدد الحالات المنجزة"
          value={stats.completedCases}
          hint="محفوظ من التدريب المحلي"
          icon={Trophy}
          tone="yellow"
        />
        <StatCard
          label="متوسط درجة الموظف"
          value={`${stats.averageScore}%`}
          hint="من آخر الاختبارات"
          icon={BarChart3}
          tone="dark"
        />
        <StatCard label="اختبارات DTC" value={stats.dtcTests} hint="عدد التحليلات" icon={ClipboardList} />
        <StatCard
          label="اختبارات القير"
          value={stats.transmissionTests}
          hint="محاكاة ناقل الحركة"
          icon={Settings2}
          tone="green"
        />
        <StatCard
          label="مستوى الموظف"
          value={stats.level}
          hint="مبتدئ / متوسط / متقدم"
          icon={GraduationCap}
          tone={stats.level === "متقدم" ? "green" : "yellow"}
        />
      </section>

      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-black text-brand-black">مسار الموظف: مبتدئ إلى متقدم</h2>
            <p className="mt-1 text-sm leading-6 text-neutral-600">
              ابدأ من قراءة الأكواد ثم Live Data، وبعدها Active Test والوظائف الخاصة بشروط آمنة.
            </p>
          </div>
          <div className="rounded-lg bg-brand-yellow px-4 py-3 text-sm font-black text-brand-black">
            تقدم Autel: الخطوة {Math.min(progress.autelStep + 1, 8)} من 8
          </div>
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          {[
            {
              title: "مبتدئ",
              description: "Autel MK900، قراءة DTC، وأساسيات كهرباء السيارات.",
              active: stats.level === "مبتدئ",
            },
            {
              title: "متوسط",
              description: "تحليل Live Data، Active Test، وربط الأعراض بالقراءات.",
              active: stats.level === "متوسط",
            },
            {
              title: "متقدم",
              description: "تشخيص ناقل الحركة، الضغط، الشبكات، والقرار الفني.",
              active: stats.level === "متقدم",
            },
          ].map((stage) => (
            <div
              key={stage.title}
              className={[
                "rounded-lg border p-4",
                stage.active ? "border-brand-yellow bg-yellow-50" : "border-brand-line bg-brand-soft",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-black text-brand-black">{stage.title}</p>
                <Award className={stage.active ? "h-5 w-5 text-amber-600" : "h-5 w-5 text-neutral-400"} />
              </div>
              <p className="mt-2 text-sm leading-6 text-neutral-600">{stage.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <TrainingCard
            key={card.title}
            title={card.title}
            description={card.description}
            icon={card.icon}
            onStart={() => onNavigate(card.page)}
          />
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_0.75fr]">
        <div className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <Wrench className="h-5 w-5 text-brand-black" />
            <h2 className="text-lg font-black text-brand-black">قواعد السلامة داخل التدريب</h2>
          </div>
          <div className="grid gap-3 text-sm leading-7 text-neutral-700 md:grid-cols-2">
            <p className="rounded-lg bg-brand-soft p-3">لا تقل "غيّر القطعة" مباشرة. استخدم "افحص قبل التغيير".</p>
            <p className="rounded-lg bg-brand-soft p-3">لا تقدم Pinout أو ألوان أسلاك دقيقة بدون مصدر رسمي.</p>
            <p className="rounded-lg bg-brand-soft p-3">لا تستخدم Reset أو Learn بدون شروط المصنع والتحذيرات.</p>
            <p className="rounded-lg bg-brand-soft p-3">استخدم مخطط رسمي عند فحص الأسلاك أو برمجة الوحدات.</p>
          </div>
        </div>

        <div className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-brand-black">آخر الحالات</h2>
          <div className="mt-4 space-y-3">
            {recentCases.length > 0 ? (
              recentCases.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => onNavigate("caseHistory")}
                  className="block w-full rounded-lg border border-brand-line p-3 text-right transition hover:bg-brand-soft"
                >
                  <p className="font-black text-brand-black">
                    {item.code} - {item.vehicle}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {item.employeeName} / {item.status}
                  </p>
                </button>
              ))
            ) : (
              <p className="rounded-lg bg-brand-soft p-4 text-sm leading-6 text-neutral-600">
                لا توجد حالات محفوظة بعد. أضف حالة من سجل الحالات أو احفظ نتيجة من محاكي DTC.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
