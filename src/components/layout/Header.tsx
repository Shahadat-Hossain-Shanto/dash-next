import { Bell, CircleHelp, Menu, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { getInitials } from "@/lib/auth-api";

type HeaderProps = {
  onToggleNavigation: () => void;
};

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/users": "Users",
  "/roles": "Roles & permissions",
  "/teams": "Teams",
};

export default function Header({ onToggleNavigation }: HeaderProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const pageTitle = pageTitles[pathname] ?? "Workspace";

  return (
    <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-[15px] backdrop-blur-md sm:px-[15px]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Toggle sidebar"
          aria-controls="dashboard-sidebar"
          onClick={onToggleNavigation}
          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <Menu size={19} strokeWidth={2} />
        </button>
        <div className="hidden items-center gap-2 text-sm sm:flex">
          <span className="text-slate-400">Workspace</span>
          <span className="text-slate-300">/</span>
          <span className="font-medium text-slate-700">{pageTitle}</span>
        </div>
        <span className="text-sm font-semibold text-slate-700 sm:hidden">
          {pageTitle}
        </span>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <label className="hidden h-9 w-56 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 md:flex">
          <Search size={16} className="text-slate-400" />
          <span className="flex-1 text-xs text-slate-400">Search anything...</span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
            /
          </kbd>
        </label>
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={19} strokeWidth={1.8} />
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full border-2 border-white bg-rose-500" />
        </button>
        <button
          type="button"
          aria-label="Help"
          className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 sm:block"
        >
          <CircleHelp size={19} strokeWidth={1.8} />
        </button>
        <div
          aria-label={user?.name}
          title={user?.name}
          className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 ring-2 ring-white"
        >
          {getInitials(user?.name ?? "User")}
        </div>
      </div>
    </header>
  );
}
