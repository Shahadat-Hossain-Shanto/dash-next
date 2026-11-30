import Link from "next/link";
import { ArrowRight, Clock3, FileBarChart2 } from "lucide-react";
import UserOverview from "@/components/dashboard/UserOverview";
import WorkspaceInsights from "@/components/dashboard/WorkspaceInsights";
import { initialMetrics } from "@/lib/dashboard-data";

const recentActivity = [
  {
    initials: "OR",
    color: "bg-rose-100 text-rose-700",
    text: "Olivia Rhye",
    action: "updated the Design workspace",
    time: "12 minutes ago",
  },
  {
    initials: "PB",
    color: "bg-violet-100 text-violet-700",
    text: "Phoenix Baker",
    action: "joined the workspace",
    time: "1 hour ago",
  },
  {
    initials: "AM",
    color: "bg-indigo-100 text-indigo-700",
    text: "Alex Morgan",
    action: "invited a new member",
    time: "Yesterday",
  },
];

export default function OverviewPage() {
  return (
    <main id="overview">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            Acme Studio workspace
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Overview
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            A quick look at your users, roles, and workspace activity.
          </p>
        </div>
        <Link
          href="/users"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 sm:self-auto"
        >
          Manage users <ArrowRight size={16} />
        </Link>
      </div>

      <UserOverview metrics={initialMetrics} />
      <WorkspaceInsights />

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div
          id="reports"
          className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <FileBarChart2 size={19} />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Workspace report
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Member activity over the last 30 days
              </p>
            </div>
          </div>
          <div className="mt-6 flex items-end gap-2">
            <p className="text-3xl font-semibold tracking-tight text-slate-900">
              84%
            </p>
            <p className="mb-1 text-sm font-medium text-emerald-600">
              +6.4% this month
            </p>
          </div>
          <div className="mt-4 flex h-16 items-end gap-1.5" aria-label="Activity trend">
            {[38, 54, 46, 68, 51, 76, 62, 88, 70, 96, 78, 100].map(
              (height, index) => (
                <span
                  key={index}
                  className={`flex-1 rounded-t-sm ${
                    index === 11 ? "bg-indigo-600" : "bg-indigo-100"
                  }`}
                  style={{ height: `${height}%` }}
                />
              ),
            )}
          </div>
          <Link
            href="/users"
            className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View user activity <ArrowRight size={15} />
          </Link>
        </div>

        <div
          id="activity"
          className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent activity
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest updates from your workspace.
              </p>
            </div>
            <Clock3 size={18} className="text-slate-400" />
          </div>
          <div className="mt-5 divide-y divide-slate-100">
            {recentActivity.map((activity) => (
              <div
                key={`${activity.text}-${activity.time}`}
                className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${activity.color}`}
                >
                  {activity.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">{activity.text}</span>{" "}
                    {activity.action}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/users"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all activity <ArrowRight size={15} />
          </Link>
        </div>
      </section>
      <div id="help" className="sr-only">
        Help and support
      </div>
    </main>
  );
}
