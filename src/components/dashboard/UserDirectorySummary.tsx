import { Building2, Phone, ShieldCheck, UsersRound } from "lucide-react";
import type { UserRecord } from "@/lib/users-api";

export default function UserDirectorySummary({
  users,
}: {
  users: UserRecord[];
}) {
  const roles = new Set(
    users.flatMap((user) =>
      user.role
        .split(",")
        .map((role) => role.trim())
        .filter(Boolean),
    ),
  );
  const departments = new Set(
    users.map((user) => user.department?.trim()).filter(Boolean),
  );
  const withMobile = users.filter((user) => user.mobile?.trim()).length;
  const stats = [
    {
      label: "Total users",
      value: users.length,
      detail: "In this workspace",
      icon: UsersRound,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Assigned roles",
      value: roles.size,
      detail: "Roles currently in use",
      icon: ShieldCheck,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Departments",
      value: departments.size,
      detail: "Represented in directory",
      icon: Building2,
      color: "bg-sky-50 text-sky-600",
    },
    {
      label: "Mobile contacts",
      value: withMobile,
      detail: "Users with a phone number",
      icon: Phone,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <section
      aria-label="User directory summary"
      className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat) => (
        <article
          key={stat.label}
          className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-200/30"
        >
          <div className="flex items-start justify-between">
            <span className="text-sm font-medium text-slate-500">
              {stat.label}
            </span>
            <span
              className={`flex size-9 items-center justify-center rounded-lg ${stat.color}`}
            >
              <stat.icon size={18} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
            {stat.value.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
        </article>
      ))}
    </section>
  );
}
