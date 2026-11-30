import { ChevronRight, Shield } from "lucide-react";
import Link from "next/link";
import { roleSummaries } from "@/lib/dashboard-data";

export default function WorkspaceInsights() {
  return (
    <section
      id="roles"
      className="mt-6 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6"
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Roles & permissions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Keep access aligned with how your workspace operates.
          </p>
        </div>
        <span className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
          <Shield size={18} />
        </span>
      </div>
      <div className="mt-5 divide-y divide-slate-100">
        {roleSummaries.map((role) => (
          <div
            key={role.name}
            className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
          >
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${role.color}`}
            >
              {role.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800">{role.name}</p>
              <p className="truncate text-xs text-slate-500">
                {role.description}
              </p>
            </div>
            <span className="whitespace-nowrap text-xs text-slate-500">
              {role.count}
            </span>
          </div>
        ))}
      </div>
      <Link
        href="/roles"
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        Manage roles <ChevronRight size={15} />
      </Link>
    </section>
  );
}
