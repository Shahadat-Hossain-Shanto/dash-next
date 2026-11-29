"use client";

import { BriefcaseBusiness, Plus } from "lucide-react";
import { useState } from "react";
import UserOverview from "@/components/dashboard/UserOverview";
import UserTable from "@/components/dashboard/UserTable";
import WorkspaceInsights from "@/components/dashboard/WorkspaceInsights";
import InviteUserDialog from "@/components/ui/InviteUserDialog";
import { useUsers } from "@/hooks/useUsers";

export default function UsersPage() {
  const {
    users,
    filteredUsers,
    metrics,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    addInvitation,
  } = useUsers();
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <>
      <main>
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
              <BriefcaseBusiness size={14} />
              People & access
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
              Users
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Manage members and their access to this workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 sm:self-auto"
          >
            <Plus size={17} />
            Invite user
          </button>
        </div>

        <UserOverview metrics={metrics} />
        <UserTable
          users={users}
          filteredUsers={filteredUsers}
          query={query}
          onQueryChange={setQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
        <WorkspaceInsights />
      </main>
      <InviteUserDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={addInvitation}
      />
    </>
  );
}
