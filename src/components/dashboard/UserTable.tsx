import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { statusStyles } from "@/lib/dashboard-data";
import type {
  DashboardUser,
  UserStatusFilter,
} from "@/types/user";
import UserAvatar from "@/components/ui/UserAvatar";

type UserTableProps = {
  users: DashboardUser[];
  filteredUsers: DashboardUser[];
  query: string;
  onQueryChange: (query: string) => void;
  statusFilter: UserStatusFilter;
  onStatusFilterChange: (status: UserStatusFilter) => void;
};

export default function UserTable({
  users,
  filteredUsers,
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
}: UserTableProps) {
  return (
    <section
      id="users"
      className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30"
    >
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">All users</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {users.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            A list of everyone with access to this workspace.
          </p>
        </div>
        <div className="flex flex-col gap-2 min-[460px]:flex-row">
          <label className="flex h-9 min-w-0 items-center gap-2 rounded-lg border border-slate-200 px-3 min-[460px]:w-52">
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
          <label className="relative">
            <span className="sr-only">Filter by status</span>
            <select
              value={statusFilter}
              onChange={(event) =>
                onStatusFilterChange(event.target.value as UserStatusFilter)
              }
              className="h-9 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 text-sm text-slate-600 outline-none hover:bg-slate-50 min-[460px]:w-auto"
            >
              <option>All statuses</option>
              <option>Active</option>
              <option>Invited</option>
              <option>Suspended</option>
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium text-slate-500">
              <th scope="col" className="w-12 px-6 py-3.5">
                <input
                  type="checkbox"
                  aria-label="Select all users"
                  className="size-4 rounded border-slate-300 accent-indigo-600"
                />
              </th>
              <th scope="col" className="px-3 py-3.5 font-medium">
                Name
              </th>
              <th scope="col" className="px-3 py-3.5 font-medium">
                Access role
              </th>
              <th scope="col" className="px-3 py-3.5 font-medium">
                Team
              </th>
              <th scope="col" className="px-3 py-3.5 font-medium">
                Status
              </th>
              <th scope="col" className="px-3 py-3.5 font-medium">
                Last active
              </th>
              <th scope="col" className="w-12 px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((user) => (
              <tr
                key={user.email}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-6 py-4">
                  <input
                    type="checkbox"
                    aria-label={`Select ${user.name}`}
                    className="size-4 rounded border-slate-300 accent-indigo-600"
                  />
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-3">
                    <UserAvatar user={user} />
                    <div>
                      <p className="whitespace-nowrap text-sm font-medium text-slate-800">
                        {user.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3.5">
                  <span className="whitespace-nowrap text-sm text-slate-600">
                    {user.role}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-slate-600">
                    <span className="size-2 rounded-full bg-indigo-400" />
                    {user.team}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[user.status]}`}
                  >
                    <span className="mr-1.5 size-1.5 rounded-full bg-current" />
                    {user.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-sm text-slate-500">
                  {user.lastActive}
                </td>
                <td className="px-5 py-3.5">
                  <button
                    type="button"
                    aria-label={`More options for ${user.name}`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <MoreHorizontal size={17} />
                  </button>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    No users found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try another search or status filter.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-medium text-slate-700">
            {filteredUsers.length}
          </span>{" "}
          of{" "}
          <span className="font-medium text-slate-700">{users.length}</span>{" "}
          users
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-400 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={14} />
            Previous
          </button>
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
