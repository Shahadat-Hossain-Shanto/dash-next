import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  change: string;
  trend: "up" | "neutral";
  icon: LucideIcon;
  iconColor: string;
};

export default function MetricCard({
  label,
  value,
  change,
  trend,
  icon: Icon,
  iconColor,
}: MetricCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`flex size-9 items-center justify-center rounded-lg ${iconColor}`}>
          <Icon size={18} strokeWidth={1.9} />
        </span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <p className="text-[26px] font-semibold leading-none tracking-tight text-slate-900">
          {value}
        </p>
        <span
          className={`inline-flex items-center gap-0.5 text-xs font-medium ${
            trend === "up" ? "text-emerald-600" : "text-slate-500"
          }`}
        >
          {trend === "up" && <ArrowUpRight size={14} />}
          {change}
        </span>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {trend === "up" ? "vs. last month" : "in this workspace"}
      </p>
    </div>
  );
}
