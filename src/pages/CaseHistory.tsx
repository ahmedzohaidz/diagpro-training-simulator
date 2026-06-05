import { Cloud, Edit2, Filter, RefreshCw, Save, Trash2, Wifi, WifiOff } from "lucide-react";
import { useMemo, useState } from "react";
import { createId, deleteCaseHistory, getCaseHistory, upsertCaseHistory } from "../services/storage";
import { getCaseStorageProvider, type CaseRecord } from "../services/storageProvider";
import type { CaseHistoryRecord, VehicleSystem } from "../types";

const systems: VehicleSystem[] = ["Engine", "Transmission", "ABS", "Airbag", "BCM", "HVAC", "EPS"];
const statuses: CaseHistoryRecord["status"][] = ["جديد", "جاري", "تم الحل", "يحتاج مساعدة"];

interface DisplayCase {
  id: string;
  date: string;
  employeeName: string;
  vehicle: string;
  system: string;
  code: string;
  status: string;
  trainingScore: number | null;
  source: "local" | "cloud";
  localRecord?: CaseHistoryRecord;
}

function emptyRecord(): CaseHistoryRecord {
  return {
    id: createId("case"),
    date: new Date().toISOString().slice(0, 10),
    employeeName: "",
    vehicle: "",
    system: "Engine",
    code: "",
    diagnosis: "",
    decision: "",
    status: "جديد",
    trainingScore: 0,
  };
}

export function CaseHistory() {
  const [records, setRecords] = useState<CaseHistoryRecord[]>(() => getCaseHistory());
  const [form, setForm] = useState<CaseHistoryRecord>(emptyRecord());
  const [cloudRecords, setCloudRecords] = useState<CaseRecord[]>([]);
  const [sourceFilter, setSourceFilter] = useState<"all" | "local" | "cloud">("all");
  const [cloudConnected, setCloudConnected] = useState<boolean | null>(null);
  const [cloudMessage, setCloudMessage] = useState("لم تتم المزامنة بعد.");
  const [syncing, setSyncing] = useState(false);
  const [systemFilter, setSystemFilter] = useState<"all" | VehicleSystem>("all");
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [codeSearch, setCodeSearch] = useState("");

  const filtered = useMemo(() => {
    const local: DisplayCase[] = records.map((record) => ({
      id: record.id,
      date: record.date,
      employeeName: record.employeeName,
      vehicle: record.vehicle,
      system: record.system,
      code: record.code,
      status: record.status,
      trainingScore: record.trainingScore,
      source: "local",
      localRecord: record,
    }));
    const cloud: DisplayCase[] = cloudRecords.map((record) => ({
      id: record.id ?? `${record.created_at}-${record.dtc_codes.join("-")}`,
      date: record.created_at?.slice(0, 10) ?? "",
      employeeName: record.technician_name || "فني غير محدد",
      vehicle: [record.vehicle_make, record.vehicle_model, record.vehicle_year].filter(Boolean).join(" ") || "سيارة غير محددة",
      system: record.system,
      code: record.dtc_codes.join(", ") || "بدون كود",
      status: record.status || "new",
      trainingScore: null,
      source: "cloud",
    }));

    return [...local, ...cloud].filter((record) => {
      const sourceMatch = sourceFilter === "all" || record.source === sourceFilter;
      const systemMatch = systemFilter === "all" || record.system === systemFilter;
      const employeeMatch = record.employeeName.toLowerCase().includes(employeeFilter.toLowerCase());
      const codeMatch = record.code.toLowerCase().includes(codeSearch.toLowerCase());
      return sourceMatch && systemMatch && employeeMatch && codeMatch;
    });
  }, [records, cloudRecords, sourceFilter, systemFilter, employeeFilter, codeSearch]);

  function update<K extends keyof CaseHistoryRecord>(key: K, value: CaseHistoryRecord[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function save() {
    if (!form.employeeName.trim() || !form.vehicle.trim() || !form.code.trim()) return;
    const next = upsertCaseHistory({
      ...form,
      code: form.code.trim().toUpperCase(),
      trainingScore: Math.max(0, Math.min(100, Number(form.trainingScore) || 0)),
    });
    setRecords(next);
    setForm(emptyRecord());
  }

  function remove(id: string) {
    setRecords(deleteCaseHistory(id));
  }

  async function syncCloud() {
    setSyncing(true);
    try {
      const cloud = await getCaseStorageProvider().listCases();
      setCloudRecords(cloud);
      setCloudConnected(true);
      setCloudMessage(`متصل - تم تحميل ${cloud.length} حالة سحابية.`);
    } catch (error) {
      setCloudConnected(false);
      setCloudMessage(error instanceof Error ? error.message : "تعذر الاتصال بالتخزين السحابي.");
    } finally {
      setSyncing(false);
    }
  }

  async function removeDisplay(record: DisplayCase) {
    if (record.source === "local") {
      remove(record.id);
      return;
    }
    try {
      await getCaseStorageProvider().deleteCase(record.id);
      setCloudRecords((current) => current.filter((item) => item.id !== record.id));
      setCloudMessage("تم حذف الحالة السحابية.");
    } catch (error) {
      setCloudMessage(error instanceof Error ? error.message : "تعذر حذف الحالة السحابية.");
      setCloudConnected(false);
    }
  }

  return (
    <div className="grid gap-5">
      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-brand-black">{records.some((item) => item.id === form.id) ? "تعديل حالة" : "إضافة حالة تدريبية"}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Input label="التاريخ" value={form.date} onChange={(value) => update("date", value)} type="date" />
          <Input label="اسم الموظف" value={form.employeeName} onChange={(value) => update("employeeName", value)} />
          <Input label="السيارة" value={form.vehicle} onChange={(value) => update("vehicle", value)} />
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            النظام
            <select
              value={form.system}
              onChange={(event) => update("system", event.target.value as VehicleSystem)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
            >
              {systems.map((system) => (
                <option key={system} value={system}>
                  {system}
                </option>
              ))}
            </select>
          </label>
          <Input label="الكود" value={form.code} onChange={(value) => update("code", value.toUpperCase())} />
          <Input label="التشخيص المختصر" value={form.diagnosis} onChange={(value) => update("diagnosis", value)} />
          <Input label="القرار" value={form.decision} onChange={(value) => update("decision", value)} />
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            الحالة
            <select
              value={form.status}
              onChange={(event) => update("status", event.target.value as CaseHistoryRecord["status"])}
              className="rounded-lg border border-brand-line px-3 py-2.5"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <Input
            label="الدرجة التدريبية"
            value={String(form.trainingScore)}
            onChange={(value) => update("trainingScore", Number(value))}
            type="number"
          />
        </div>
        <button
          type="button"
          onClick={save}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-black px-5 py-2.5 text-sm font-extrabold text-white"
        >
          <Save className="h-4 w-4" />
          حفظ الحالة
        </button>
      </section>

      <section className="rounded-lg border border-brand-line bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Filter className="h-5 w-5 text-brand-black" />
            <h2 className="text-xl font-black text-brand-black">فلترة وبحث</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={["inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-black", cloudConnected ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-600"].join(" ")}>
              {cloudConnected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
              {cloudConnected ? "متصل" : "غير متصل"}
            </span>
            <button
              type="button"
              disabled={syncing}
              onClick={syncCloud}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-black px-4 py-2 text-sm font-black text-white disabled:opacity-50"
            >
              <RefreshCw className={["h-4 w-4", syncing ? "animate-spin" : ""].join(" ")} />
              مزامنة الحالات
            </button>
          </div>
        </div>
        <p className="mb-4 rounded-lg bg-brand-soft p-3 text-xs font-bold leading-6 text-neutral-600">{cloudMessage}</p>
        <div className="grid gap-4 md:grid-cols-4">
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            مصدر الحالة
            <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value as typeof sourceFilter)} className="rounded-lg border border-brand-line px-3 py-2.5">
              <option value="all">الكل</option>
              <option value="local">Local</option>
              <option value="cloud">Cloud</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-bold text-neutral-700">
            حسب النظام
            <select
              value={systemFilter}
              onChange={(event) => setSystemFilter(event.target.value as "all" | VehicleSystem)}
              className="rounded-lg border border-brand-line px-3 py-2.5"
            >
              <option value="all">كل الأنظمة</option>
              {systems.map((system) => (
                <option key={system} value={system}>
                  {system}
                </option>
              ))}
            </select>
          </label>
          <Input label="حسب الموظف" value={employeeFilter} onChange={setEmployeeFilter} />
          <Input label="بحث بالكود" value={codeSearch} onChange={setCodeSearch} />
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-brand-line bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-right text-sm">
            <thead className="bg-brand-black text-white">
              <tr>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">الموظف</th>
                <th className="px-4 py-3">السيارة</th>
                <th className="px-4 py-3">النظام</th>
                <th className="px-4 py-3">الكود</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">الدرجة</th>
                <th className="px-4 py-3">المصدر</th>
                <th className="px-4 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {filtered.map((record) => (
                <tr key={record.id}>
                  <td className="px-4 py-3">{record.date}</td>
                  <td className="px-4 py-3 font-bold">{record.employeeName}</td>
                  <td className="px-4 py-3">{record.vehicle}</td>
                  <td className="px-4 py-3">{record.system}</td>
                  <td className="px-4 py-3 font-black">{record.code}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-black text-brand-black">{record.status}</span>
                  </td>
                  <td className="px-4 py-3">{record.trainingScore === null ? "-" : `${record.trainingScore}%`}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-black text-brand-black">
                      {record.source === "cloud" ? <Cloud className="h-3.5 w-3.5" /> : null}
                      {record.source === "cloud" ? "Cloud" : "Local"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {record.localRecord ? (
                        <button
                          type="button"
                          onClick={() => setForm(record.localRecord!)}
                          aria-label="تعديل"
                          className="rounded-lg border border-brand-line p-2 text-brand-black hover:bg-brand-soft"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removeDisplay(record)}
                        aria-label="حذف"
                        className="rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-neutral-500">
                    لا توجد حالات مطابقة.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-bold text-neutral-700">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        className="rounded-lg border border-brand-line px-3 py-2.5"
      />
    </label>
  );
}
