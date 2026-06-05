import { CheckCircle2, LoaderCircle, Save, ShieldAlert, XCircle } from "lucide-react";
import { useState } from "react";
import { testServiceConnection } from "../services/ai/clientAiService";
import type { AiProviderName, ServiceStatus, StorageProviderName } from "../services/ai/types";
import { getAppSettings, saveAppSettings } from "../services/settings";

export function Settings() {
  const [settings, setSettings] = useState(() => getAppSettings());
  const [statuses, setStatuses] = useState<Partial<Record<ServiceStatus["service"], ServiceStatus>>>({});
  const [testing, setTesting] = useState<ServiceStatus["service"] | null>(null);
  const [saved, setSaved] = useState(false);

  async function test(service: ServiceStatus["service"]) {
    setTesting(service);
    try {
      const result = await testServiceConnection(service);
      setStatuses((current) => ({ ...current, [service]: result }));
    } catch (error) {
      setStatuses((current) => ({
        ...current,
        [service]: {
          service,
          configured: false,
          connected: false,
          message: error instanceof Error ? error.message : "تعذر اختبار الاتصال.",
        },
      }));
    } finally {
      setTesting(null);
    }
  }

  function save() {
    saveAppSettings(settings);
    setSaved(true);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1fr]">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-brand-black">الإعدادات الافتراضية</h2>
        <div className="mt-5 grid gap-4">
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            مزود AI الافتراضي
            <select
              value={settings.aiProvider}
              onChange={(event) => setSettings((current) => ({ ...current, aiProvider: event.target.value as AiProviderName }))}
              className="rounded-lg border border-brand-line px-3 py-2.5"
            >
              <option value="gemini">Gemini</option>
              <option value="openai">OpenAI</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            مزود التخزين
            <select
              value={settings.storageProvider}
              onChange={(event) => setSettings((current) => ({ ...current, storageProvider: event.target.value as StorageProviderName }))}
              className="rounded-lg border border-brand-line px-3 py-2.5"
            >
              <option value="supabase">Supabase</option>
              <option value="firebase">Firebase</option>
            </select>
          </label>
          <button type="button" onClick={save} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-black text-white">
            <Save className="h-4 w-4" />
            حفظ الإعدادات
          </button>
          {saved ? <p className="rounded-lg bg-emerald-50 p-3 text-sm font-bold text-emerald-800">تم حفظ الاختيارات محليًا بدون أي مفاتيح سرية.</p> : null}
        </div>
        <div className="mt-5 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
          <ShieldAlert className="mt-1 h-5 w-5 shrink-0" />
          <p>المفاتيح لا تظهر هنا ولا تحفظ في LocalStorage. إعداد المفاتيح يتم داخل ملف .env في الخادم فقط.</p>
        </div>
      </section>

      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-brand-black">اختبار اتصال الخدمات</h2>
        <div className="mt-5 grid gap-3">
          {(["gemini", "openai", "supabase", "firebase"] as const).map((service) => {
            const status = statuses[service];
            return (
              <div key={service} className="flex flex-col gap-3 rounded-lg border border-brand-line p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-black text-brand-black">{serviceLabel(service)}</p>
                  <p className="mt-1 text-xs leading-6 text-neutral-500">{status?.message ?? "لم يتم الاختبار بعد."}</p>
                </div>
                <div className="flex items-center gap-2">
                  {status ? status.connected ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <XCircle className="h-5 w-5 text-red-600" /> : null}
                  <button
                    type="button"
                    disabled={testing !== null}
                    onClick={() => test(service)}
                    className="rounded-lg bg-brand-soft px-4 py-2 text-sm font-black text-brand-black disabled:opacity-50"
                  >
                    {testing === service ? <LoaderCircle className="h-4 w-4 animate-spin" /> : "اختبار الاتصال"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function serviceLabel(service: ServiceStatus["service"]) {
  return service === "gemini" ? "Gemini" : service === "openai" ? "OpenAI" : service === "supabase" ? "Supabase" : "Firebase";
}
