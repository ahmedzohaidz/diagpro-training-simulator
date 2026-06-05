import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";

interface TrainingCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  onStart: () => void;
}

export function TrainingCard({ title, description, icon: Icon, onStart }: TrainingCardProps) {
  return (
    <article className="flex min-h-[178px] flex-col justify-between rounded-lg border border-brand-line bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-soft">
      <div>
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-yellow text-brand-black">
          <Icon className="h-6 w-6" strokeWidth={2.4} />
        </div>
        <h3 className="text-lg font-black text-brand-black">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-neutral-600">{description}</p>
      </div>
      <button
        type="button"
        onClick={onStart}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-brand-black px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-neutral-800"
      >
        ابدأ التدريب
        <ArrowLeft className="h-4 w-4" />
      </button>
    </article>
  );
}
