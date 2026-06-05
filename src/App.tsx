import { AppLayout } from "./components/AppLayout";
import { ActiveTestSimulator } from "./pages/ActiveTestSimulator";
import { AiAssistant } from "./pages/AiAssistant";
import { AutelTraining } from "./pages/AutelTraining";
import { AutelReportAnalyzer } from "./pages/AutelReportAnalyzer";
import { CaseHistory } from "./pages/CaseHistory";
import { Dashboard } from "./pages/Dashboard";
import { DtcSimulator } from "./pages/DtcSimulator";
import { ElectricalTraining } from "./pages/ElectricalTraining";
import { EmployeeQuiz } from "./pages/EmployeeQuiz";
import { LiveDataSimulator } from "./pages/LiveDataSimulator";
import { TransmissionTraining } from "./pages/TransmissionTraining";
import { Settings } from "./pages/Settings";
import type { PageKey } from "./types";
import { useState } from "react";

const pageMeta: Record<PageKey, { title: string; description: string }> = {
  dashboard: {
    title: "محاكي تدريب التشخيص الاحترافي",
    description: "تدريب عملي على تشخيص كهرباء السيارات وناقل الحركة الأوتوماتيكي.",
  },
  autel: {
    title: "تدريب Autel MK900",
    description: "محاكاة خطوات Auto Scan وDTC وLive Data وActive Test والوظائف الخاصة.",
  },
  dtc: {
    title: "محاكي تشخيص DTC",
    description: "أدخل بيانات السيارة والكود لتحصل على تحليل تدريبي منظم وآمن.",
  },
  electrical: {
    title: "تدريب كهرباء السيارات",
    description: "تدريب عملي على التغذية والأرضي والإشارة والفيوزات والشبكات.",
  },
  transmission: {
    title: "تدريب ناقل الحركة الأوتوماتيكي",
    description: "سيناريوهات تفاعلية لفحص TCM والسولونويدات والضغط وValve Body.",
  },
  liveData: {
    title: "محاكي Live Data",
    description: "قارن القراءات في سيناريوهات مختلفة وتعلم اكتشاف القيمة غير الطبيعية.",
  },
  activeTest: {
    title: "محاكي Active Test",
    description: "اختبر أوامر تشغيل المكونات وافهم الفرق بين الأمر والاستجابة.",
  },
  quiz: {
    title: "اختبار الموظفين وتقدمهم",
    description: "اختبارات متعددة المجالات مع حفظ الدرجات وتحديد مستوى الموظف.",
  },
  caseHistory: {
    title: "سجل الحالات التدريبية",
    description: "إضافة وتعديل وحذف وفلترة الحالات المحفوظة محليًا.",
  },
  aiAssistant: {
    title: "مساعد التشخيص الذكي",
    description: "واجهة محلية جاهزة للربط لاحقًا مع Gemini أو OpenAI أو Claude.",
  },
  autelReport: {
    title: "تحليل تقرير Autel",
    description: "ارفع تقرير PDF أو صورة شاشة لتوليد تقرير فني وشرح مختصر للعميل.",
  },
  settings: {
    title: "إعدادات الذكاء الاصطناعي والتخزين",
    description: "اختر المزود الافتراضي واختبر اتصال الخادم بدون عرض أي مفاتيح.",
  },
};

export default function App() {
  const [page, setPage] = useState<PageKey>("dashboard");
  const meta = pageMeta[page];

  function renderPage() {
    switch (page) {
      case "dashboard":
        return <Dashboard onNavigate={setPage} />;
      case "autel":
        return <AutelTraining />;
      case "dtc":
        return <DtcSimulator />;
      case "electrical":
        return <ElectricalTraining />;
      case "transmission":
        return <TransmissionTraining />;
      case "liveData":
        return <LiveDataSimulator />;
      case "activeTest":
        return <ActiveTestSimulator />;
      case "quiz":
        return <EmployeeQuiz />;
      case "caseHistory":
        return <CaseHistory />;
      case "aiAssistant":
        return <AiAssistant />;
      case "autelReport":
        return <AutelReportAnalyzer />;
      case "settings":
        return <Settings />;
      default:
        return <Dashboard onNavigate={setPage} />;
    }
  }

  return (
    <AppLayout currentPage={page} title={meta.title} description={meta.description} onNavigate={setPage}>
      {renderPage()}
    </AppLayout>
  );
}
