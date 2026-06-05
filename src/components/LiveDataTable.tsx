import type { LiveDataScenario } from "../types";

interface LiveDataTableProps {
  scenario: LiveDataScenario;
}

export function LiveDataTable({ scenario }: LiveDataTableProps) {
  const abnormal = new Set(scenario.abnormalKeys);

  return (
    <div className="overflow-hidden rounded-lg border border-brand-line bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-right text-sm">
          <thead className="bg-brand-black text-white">
            <tr>
              <th className="px-4 py-3 font-black">القيمة</th>
              <th className="px-4 py-3 font-black">القراءة</th>
              <th className="px-4 py-3 font-black">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-line">
            {Object.entries(scenario.values).map(([key, value]) => {
              const isAbnormal = abnormal.has(key);
              return (
                <tr key={key} className={isAbnormal ? "bg-amber-50" : "bg-white"}>
                  <td className="px-4 py-3 font-extrabold text-brand-black">{key}</td>
                  <td className="px-4 py-3 text-neutral-700">{value}</td>
                  <td className="px-4 py-3">
                    <span
                      className={[
                        "rounded-full px-3 py-1 text-xs font-black",
                        isAbnormal ? "bg-amber-200 text-amber-950" : "bg-emerald-50 text-emerald-700",
                      ].join(" ")}
                    >
                      {isAbnormal ? "غير طبيعي" : "طبيعي"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
