import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";
import { teamDirectory } from "@/lib/dashboard-data";

export default function TeamsPage() {
  return (
    <main>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">Workspace</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Teams
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Organize people into teams and see how your workspace is structured.
          </p>
        </div>
        <Link
          href="/users"
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 sm:self-auto"
        >
          <UsersRound size={17} />
          View users
        </Link>
      </div>

      <section
        aria-label="Workspace teams"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {teamDirectory.map((team) => (
          <article
            key={team.name}
            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/30"
          >
            <div className="flex items-center justify-between">
              <span
                className={`flex size-10 items-center justify-center rounded-xl text-sm font-semibold ${team.color}`}
              >
                {team.initials}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                Active
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              {team.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{team.description}</p>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div>
                <p className="text-lg font-semibold text-slate-900">
                  {team.count}
                </p>
                <p className="text-xs text-slate-500">members</p>
              </div>
              <Link
                href="/users"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View members <ArrowRight size={14} />
              </Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
