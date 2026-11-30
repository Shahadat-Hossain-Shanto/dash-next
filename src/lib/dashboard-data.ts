export const initialMetrics = {
  totalMembers: 2480,
  activeMembers: 2186,
  pendingInvites: 24,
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
