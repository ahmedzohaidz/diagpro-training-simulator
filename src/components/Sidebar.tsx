import {
  Activity,
  Bot,
  ClipboardList,
  Gauge,
  History,
  Home,
  ListChecks,
  ScanLine,
  Settings2,
  SlidersHorizontal,
  FileSearch,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { PageKey } from "../types";

interface NavItem {
  key: PageKey;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const navItems: NavItem[] = [
  { key: "dashboard", label: "لوحة التحكم", description: "نظرة عامة", icon: Home },
  { key: "autel", label: "تدريب Autel MK900", description: "خطوات الجهاز", icon: ScanLine },
  { key: "dtc", label: "محاكي DTC", description: "تحليل الأكواد", icon: ClipboardList },
  { key: "electrical", label: "كهرباء السيارات", description: "فحص الدوائر", icon: Zap },
  { key: "transmission", label: "ناقل الحركة", description: "تشخيص القير", icon: Settings2 },
  { key: "liveData", label: "Live Data", description: "قراءة القيم", icon: Gauge },
  { key: "activeTest", label: "Active Test", description: "اختبار المكونات", icon: Activity },
  { key: "quiz", label: "اختبار الموظفين", description: "درجات ومستوى", icon: ListChecks },
  { key: "caseHistory", label: "سجل الحالات", description: "حالات تدريبية", icon: History },
  { key: "autelReport", label: "تحليل تقرير Autel", description: "PDF وصور الشاشة", icon: FileSearch },
  { key: "aiAssistant", label: "مساعد التشخيص الذكي", description: "محلي الآن", icon: Bot },
  { key: "settings", label: "الإعدادات", description: "AI والتخزين", icon: SlidersHorizontal },
];

interface SidebarProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ currentPage, onNavigate, isOpen, onClose }: SidebarProps) {
  const sidebarClasses = [
    "fixed right-0 top-0 z-40 h-screen w-72 border-l border-brand-line bg-white shadow-soft transition-transform duration-200 lg:translate-x-0",
    isOpen ? "translate-x-0" : "translate-x-full",
  ].join(" ");

  return (
    <>
      <aside className={sidebarClasses} aria-label="التنقل الرئيسي">
        <div className="flex h-full flex-col">
          <div className="border-b border-brand-line px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-yellow text-brand-black">
                <Wrench className="h-6 w-6" strokeWidth={2.4} />
              </div>
              <div>
                <p className="text-base font-black text-brand-ink">DiagPro</p>
                <p className="text-xs font-semibold text-neutral-500">مركز التدريب الاحترافي</p>
              </div>
            </div>
          </div>

          <nav className="app-scrollbar flex-1 overflow-y-auto px-3 py-4">
            <div className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.key === currentPage;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onNavigate(item.key);
                      onClose();
                    }}
                    className={[
                      "flex w-full items-center gap-3 rounded-lg px-3 py-3 text-right transition",
                      active
                        ? "bg-brand-black text-white shadow-sm"
                        : "text-neutral-700 hover:bg-brand-soft hover:text-brand-black",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
                        active ? "bg-brand-yellow text-brand-black" : "bg-white text-neutral-600 ring-1 ring-brand-line",
                      ].join(" ")}
                    >
                      <Icon className="h-5 w-5" strokeWidth={2.2} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-extrabold">{item.label}</span>
                      <span className={["block text-xs", active ? "text-neutral-200" : "text-neutral-500"].join(" ")}>
                        {item.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="border-t border-brand-line p-4">
            <div className="rounded-lg bg-brand-soft p-3 text-xs leading-6 text-neutral-700">
              <p className="font-extrabold text-brand-black">تنبيه فني</p>
              <p>استخدم مخطط رسمي عند فحص الأسلاك أو برمجة الوحدات.</p>
            </div>
          </div>
        </div>
      </aside>

      {isOpen ? (
        <button
          type="button"
          aria-label="إغلاق القائمة"
          className="fixed inset-0 z-30 bg-black/35 lg:hidden"
          onClick={onClose}
        />
      ) : null}
    </>
  );
}
