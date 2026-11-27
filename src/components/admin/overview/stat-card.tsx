
import type { LucideIcon } from "lucide-react";

type Props = {
  title: string;
  value: string;
  change?: string;
  icon: LucideIcon;
  iconClass: string;
  badgeClass?: string;
};

export default function StatCard({
  title,
  value,
  change,
  icon: Icon,
  iconClass,
  badgeClass = "bg-emerald-50 text-emerald-600",
}: Props) {
  return (
    <article className="min-w-0 rounded-2xl bg-white p-5 shadow-sm border border-white hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-[27px] font-bold tracking-tight text-[#101c38]">
            {value}
          </p>
        </div>

        <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${iconClass}`}>
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-3 min-h-5">
        {change ? (
          <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${badgeClass}`}>
            {change}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">
            Awaiting inventory data
          </span>
        )}
      </div>
    </article>
  );
}
