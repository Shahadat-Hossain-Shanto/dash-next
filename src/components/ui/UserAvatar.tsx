import type { DashboardUser } from "@/types/user";

export default function UserAvatar({ user }: { user: DashboardUser }) {
  return (
    <div
      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-white ${user.color}`}
      aria-hidden="true"
    >
      {user.initials}
    </div>
  );
}
