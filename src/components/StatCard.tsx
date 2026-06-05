import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  tone?: "yellow" | "dark" | "green" | "red";
}

const tones = {
  yellow: "bg-brand-yellow text-brand-black",
  dark: "bg-brand-black text-white",
  green: "bg-emerald-600 text-white",
  red: "bg-red-600 text-white",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "yellow" }: StatCardProps) {
  return (
    <section className="rounded-lg border border-brand-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-neutral-500">{label}</p>
          <p className="mt-2 text-3xl font-black text-brand-black">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${tones[tone]}`}>
          <Icon className="h-5 w-5" strokeWidth={2.4} />
        </div>
      </div>
      <p className="mt-3 text-xs font-semibold text-neutral-500">{hint}</p>
    </section>
  );
}
