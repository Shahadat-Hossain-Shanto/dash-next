export const initialMetrics = {
  totalMembers: 2480,
  activeMembers: 2186,
  pendingInvites: 24,
};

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
