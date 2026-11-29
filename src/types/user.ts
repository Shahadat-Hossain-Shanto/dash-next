export type UserStatus = "Active" | "Invited" | "Suspended";

export type UserStatusFilter = "All statuses" | UserStatus;

export type DashboardUser = {
  name: string;
  email: string;
  initials: string;
  color: string;
  role: string;
  team: string;
  status: UserStatus;
  lastActive: string;
};

export type NewUserDetails = Pick<DashboardUser, "name" | "email" | "role">;

export type DashboardMetrics = {
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
};
