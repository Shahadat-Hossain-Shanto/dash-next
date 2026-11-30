"use client";

import {
  Building2,
  LoaderCircle,
  Pencil,
  Phone,
  Search,
  Trash2,
} from "lucide-react";
import { getInitials } from "@/lib/auth-api";
import type { UserRecord } from "@/lib/users-api";

type UserTableProps = {
  users: UserRecord[];
  filteredUsers: UserRecord[];
  query: string;
  onQueryChange: (query: string) => void;
  isLoading: boolean;
  error: string | null;
  canEdit: boolean;
  canDelete: boolean;
  busyUserId: number | null;
  onEdit: (user: UserRecord) => void;
  onDelete: (user: UserRecord) => void;
  onRetry: () => void;
};

export default function UserTable({
  users,
  filteredUsers,
  query,
  onQueryChange,
  isLoading,
  error,
  canEdit,
  canDelete,
  busyUserId,
  onEdit,
  onDelete,
  onRetry,
}: UserTableProps) {
  const hasActions = canEdit || canDelete;

  return (
    <section
      id="users"
      className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              All users
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {users.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            User accounts and their workspace access.
          </p>
        </div>
        <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100 sm:w-64">
          <Search size={15} className="shrink-0 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search users"
            aria-label="Search users"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </label>
      </div>

      {error && (
        <div className="m-5 flex flex-col items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
          <p role="alert" className="flex-1 text-sm text-rose-700">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="text-sm font-semibold text-rose-700 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium text-slate-500">
              <th scope="col" className="px-5 py-3.5 font-medium sm:px-6">
                User
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium">
                Role
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium">
                Department
              </th>
              <th scope="col" className="px-4 py-3.5 font-medium">
                Mobile
              </th>
              {hasActions && (
                <th scope="col" className="px-5 py-3.5 text-right font-medium sm:px-6">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((user) => (
              <tr
                key={user.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-5 py-3.5 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 ring-1 ring-white">
                      {getInitials(user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {user.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                    {user.role || "No role"}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-2 text-sm text-slate-600">
                    <Building2 size={15} className="text-slate-400" />
                    {user.department || "—"}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  {user.mobile ? (
                    <span className="inline-flex items-center gap-2 text-sm text-slate-600">
                      <Phone size={14} className="text-slate-400" />
                      {user.mobile}
                    </span>
                  ) : (
                    <span className="text-sm text-slate-400">—</span>
                  )}
                </td>
                {hasActions && (
                  <td className="px-5 py-3.5 sm:px-6">
                    <div className="flex justify-end gap-1">
                      {canEdit && (
                        <button
                          type="button"
                          aria-label={`Edit ${user.name}`}
                          disabled={busyUserId !== null}
                          onClick={() => onEdit(user)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-40"
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          aria-label={`Delete ${user.name}`}
                          disabled={busyUserId !== null}
                          onClick={() => onDelete(user)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
                        >
                          {busyUserId === user.id ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {!isLoading && !error && filteredUsers.length === 0 && (
              <tr>
                <td
                  colSpan={hasActions ? 5 : 4}
                  className="px-6 py-12 text-center"
                >
                  <p className="text-sm font-medium text-slate-700">
                    {users.length ? "No matching users" : "No users found"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {users.length
                      ? "Try a different name, email, role, or department."
                      : "Create a user to add them to this workspace."}
                  </p>
                </td>
              </tr>
            )}
            {isLoading && (
              <tr>
                <td
                  colSpan={hasActions ? 5 : 4}
                  className="px-6 py-12 text-center"
                >
                  <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                    <LoaderCircle size={16} className="animate-spin" />
                    Loading users...
                  </span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3.5 sm:px-6">
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-medium text-slate-700">
            {filteredUsers.length}
          </span>{" "}
          of{" "}
          <span className="font-medium text-slate-700">{users.length}</span>{" "}
          users
        </p>
      </div>
    </section>
  );
}
