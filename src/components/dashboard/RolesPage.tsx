import Link from "next/link";
import { Check, ShieldCheck, X } from "lucide-react";
import { roleSummaries, rolePermissions } from "@/lib/dashboard-data";

export default function RolesPage() {
  return (
    <main>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            People & access
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Roles & permissions
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Choose what each workspace role can view and manage.
          </p>
        </div>
        <a
          href="#permissions"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 sm:self-auto"
        >
          <ShieldCheck size={17} />
          View permissions
        </a>
      </div>

      <section
        aria-label="Workspace roles"
        className="grid gap-4 md:grid-cols-3"
      >
        {roleSummaries.map((role) => (
          <article
            key={role.name}
            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30"
          >
            <div className="flex items-start justify-between">
              <span
                className={`flex size-10 items-center justify-center rounded-xl text-sm font-semibold ${role.color}`}
              >
                {role.initials}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {role.count}
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              {role.name}
            </h2>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              {role.description}
            </p>
          </article>
        ))}
      </section>

      <section
        id="permissions"
        className="mt-6 overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30"
      >
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <h2 className="text-base font-semibold text-slate-900">
            Permission matrix
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review the default access granted to each role.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium text-slate-500">
                <th scope="col" className="px-5 py-3.5 font-medium sm:px-6">
                  Permission
                </th>
                <th scope="col" className="px-4 py-3.5 font-medium">
                  Admin
                </th>
                <th scope="col" className="px-4 py-3.5 font-medium">
                  Member
                </th>
                <th scope="col" className="px-4 py-3.5 font-medium">
                  Viewer
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rolePermissions.map((permission) => (
                <tr key={permission.name}>
                  <th
                    scope="row"
                    className="px-5 py-4 text-sm font-medium text-slate-700 sm:px-6"
                  >
                    {permission.name}
                  </th>
                  {[permission.admin, permission.member, permission.viewer].map(
                    (allowed, index) => (
                      <td key={index} className="px-4 py-4">
                        {allowed ? (
                          <Check
                            size={17}
                            aria-label="Allowed"
                            className="text-emerald-600"
                          />
                        ) : (
                          <X
                            size={16}
                            aria-label="Not allowed"
                            className="text-slate-300"
                          />
                        )}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-start gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-xs leading-5 text-slate-500 sm:px-6">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-indigo-500" />
          Admins can manage workspace access. You can update role assignments
          from the <Link href="/users" className="font-medium text-indigo-600">users page</Link>.
        </div>
      </section>
    </main>
  );
}
