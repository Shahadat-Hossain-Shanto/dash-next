import type { DashboardUser, UserStatus } from "@/types/user";

export const initialUsers: DashboardUser[] = [
  {
    name: "Olivia Rhye",
    email: "olivia@acme.com",
    initials: "OR",
    color: "bg-rose-100 text-rose-700",
    role: "Workspace admin",
    team: "Design",
    status: "Active",
    lastActive: "Just now",
  },
  {
    name: "Phoenix Baker",
    email: "phoenix@acme.com",
    initials: "PB",
    color: "bg-violet-100 text-violet-700",
    role: "Member",
    team: "Engineering",
    status: "Active",
    lastActive: "2 minutes ago",
  },
  {
    name: "Lana Steiner",
    email: "lana@acme.com",
    initials: "LS",
    color: "bg-amber-100 text-amber-700",
    role: "Member",
    team: "Product",
    status: "Active",
    lastActive: "1 hour ago",
  },
  {
    name: "Demi Wilkinson",
    email: "demi@acme.com",
    initials: "DW",
    color: "bg-sky-100 text-sky-700",
    role: "Billing admin",
    team: "Operations",
    status: "Invited",
    lastActive: "Invitation sent",
  },
  {
    name: "Candice Wu",
    email: "candice@acme.com",
    initials: "CW",
    color: "bg-emerald-100 text-emerald-700",
    role: "Member",
    team: "Design",
    status: "Active",
    lastActive: "Yesterday",
  },
  {
    name: "Natali Craig",
    email: "natali@acme.com",
    initials: "NC",
    color: "bg-orange-100 text-orange-700",
    role: "Viewer",
    team: "Marketing",
    status: "Suspended",
    lastActive: "Oct 24, 2024",
  },
  {
    name: "Drew Cano",
    email: "drew@acme.com",
    initials: "DC",
    color: "bg-indigo-100 text-indigo-700",
    role: "Member",
    team: "Engineering",
    status: "Active",
    lastActive: "Oct 23, 2024",
  },
];

export const initialMetrics = {
  totalMembers: 2480,
  activeMembers: 2186,
  pendingInvites: 24,
};

export const statusStyles: Record<UserStatus, string> = {
  Active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Invited: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Suspended: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export const teamDistribution = [
  { name: "Engineering", count: 18, width: "w-[82%]", color: "bg-indigo-500" },
  { name: "Design", count: 12, width: "w-[58%]", color: "bg-violet-400" },
  { name: "Product", count: 9, width: "w-[43%]", color: "bg-sky-400" },
  { name: "Operations", count: 6, width: "w-[29%]", color: "bg-amber-400" },
];

export const roleSummaries = [
  {
    name: "Workspace admin",
    description: "Full access to workspace settings",
    count: "3 users",
    initials: "AD",
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Member",
    description: "Can collaborate on assigned projects",
    count: "36 users",
    initials: "ME",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    name: "Viewer",
    description: "Can view shared workspace content",
    count: "8 users",
    initials: "VI",
    color: "bg-sky-100 text-sky-700",
  },
];

export const rolePermissions = [
  { name: "Manage workspace settings", admin: true, member: false, viewer: false },
  { name: "Invite and remove members", admin: true, member: false, viewer: false },
  { name: "Create and edit projects", admin: true, member: true, viewer: false },
  { name: "Comment and collaborate", admin: true, member: true, viewer: false },
  { name: "View shared content", admin: true, member: true, viewer: true },
];

export const teamDirectory = [
  {
    name: "Engineering",
    count: 18,
    initials: "EN",
    description: "Build and maintain the product.",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    name: "Design",
    count: 12,
    initials: "DE",
    description: "Create thoughtful product experiences.",
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Product",
    count: 9,
    initials: "PR",
    description: "Shape the roadmap and priorities.",
    color: "bg-sky-100 text-sky-700",
  },
  {
    name: "Operations",
    count: 6,
    initials: "OP",
    description: "Keep teams and processes running.",
    color: "bg-amber-100 text-amber-700",
  },
];
