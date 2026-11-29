"use client";

import { useMemo, useState } from "react";
import { initialMetrics, initialUsers } from "@/lib/dashboard-data";
import type {
  DashboardMetrics,
  DashboardUser,
  NewUserDetails,
  UserStatusFilter,
} from "@/types/user";
import { getUserInitials } from "@/utils/user";

const initialActiveCount = initialUsers.filter(
  (user) => user.status === "Active",
).length;
const initialPendingCount = initialUsers.filter(
  (user) => user.status === "Invited",
).length;

export function useUsers() {
  const [users, setUsers] = useState(initialUsers);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<UserStatusFilter>("All statuses");

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesQuery =
        !normalizedQuery ||
        `${user.name} ${user.email} ${user.team} ${user.role}`
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "All statuses" || user.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [query, statusFilter, users]);

  const metrics: DashboardMetrics = {
    totalMembers: initialMetrics.totalMembers + users.length - initialUsers.length,
    activeMembers:
      initialMetrics.activeMembers +
      users.filter((user) => user.status === "Active").length -
      initialActiveCount,
    pendingInvites:
      initialMetrics.pendingInvites +
      users.filter((user) => user.status === "Invited").length -
      initialPendingCount,
  };

  function addInvitation(details: NewUserDetails) {
    const newUser: DashboardUser = {
      ...details,
      initials: getUserInitials(details.name),
      color: "bg-indigo-100 text-indigo-700",
      team: "Unassigned",
      status: "Invited",
      lastActive: "Invitation sent",
    };

    setUsers((currentUsers) => [newUser, ...currentUsers]);
    setQuery("");
    setStatusFilter("All statuses");
  }

  return {
    users,
    filteredUsers,
    metrics,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    addInvitation,
  };
}
