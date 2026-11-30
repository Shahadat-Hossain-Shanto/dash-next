import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Settings,
  Sparkles,
  UsersRound,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { getInitials } from "@/lib/auth-api";

type SidebarProps = {
  desktopOpen: boolean;
  mobileOpen: boolean;
  onClose: () => void;
};

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 px-3 pt-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
      {children}
    </p>
  );
}

function SidebarLink({
  href,
  icon: Icon,
  children,
  active = false,
  onClick,
}: {
  href: string;
  icon: LucideIcon;
  children: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors ${
        active
          ? "bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-400/20"
          : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <Icon className="size-[18px] shrink-0" strokeWidth={1.8} />
      {children}
    </Link>
  );
}

export default function Sidebar({
  desktopOpen,
  mobileOpen,
  onClose,
}: SidebarProps) {
  const [peopleOpen, setPeopleOpen] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      window.alert(
        error instanceof Error
          ? `Signed out locally, but the server could not confirm logout: ${error.message}`
          : "Signed out locally, but the server could not confirm logout.",
      );
    } finally {
      router.replace("/login");
    }
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <aside
        id="dashboard-sidebar"
        aria-label="Sidebar navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-white/[0.06] bg-[#101827] text-white shadow-2xl shadow-slate-950/10 transition-transform duration-200 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${desktopOpen ? "lg:translate-x-0" : "lg:-translate-x-full"}`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-white/[0.07] px-5">
          <Link href="/" onClick={onClose} className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/40">
              <Sparkles size={18} strokeWidth={2} />
            </span>
            <span className="text-[16px] font-semibold tracking-tight text-white">
              mosaic
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[0.07] hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* <button
          type="button"
          className="mx-3 mt-4 flex items-center gap-3 rounded-xl border border-white/[0.09] bg-white/[0.04] p-3 text-left transition-colors hover:bg-white/[0.07]"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-orange-400/15 text-sm font-bold text-orange-300 ring-1 ring-inset ring-orange-300/15">
            A
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-slate-100">
              Acme Studio
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-400">
              Free workspace
            </span>
          </span>
          <ChevronDown size={15} className="text-slate-500" />
        </button> */}

        <nav
          className="flex-1 overflow-y-auto px-3 pb-4"
          aria-label="Main navigation"
        >
          <SectionLabel>Workspace</SectionLabel>
          <SidebarLink
            href="/"
            icon={LayoutDashboard}
            active={pathname === "/"}
            onClick={onClose}
          >
            Overview
          </SidebarLink>

          <SectionLabel>People</SectionLabel>
          <button
            type="button"
            aria-expanded={peopleOpen}
            onClick={() => setPeopleOpen((open) => !open)}
            className={`flex h-10 w-full items-center justify-between rounded-lg px-3 text-left text-[13px] font-semibold transition-colors ${
              ["/users", "/roles", "/teams"].includes(pathname)
                ? "text-white"
                : "text-slate-200 hover:bg-white/[0.06]"
            }`}
          >
            <span className="flex items-center gap-3">
              <UsersRound size={18} strokeWidth={1.8} />
              User management
            </span>
            <ChevronDown
              size={15}
              className={`text-slate-500 transition-transform ${
                peopleOpen ? "" : "-rotate-90"
              }`}
            />
          </button>
          {peopleOpen && (
            <div className="ml-[21px] mt-1 space-y-1 border-l border-slate-700/80 pl-3">
              <SidebarLink
                href="/users"
                icon={UsersRound}
                active={pathname === "/users"}
                onClick={onClose}
              >
                Users
              </SidebarLink>
              <SidebarLink
                href="/roles"
                icon={Settings}
                active={pathname === "/roles"}
                onClick={onClose}
              >
                Roles & permissions
              </SidebarLink>
              <SidebarLink
                href="/teams"
                icon={UsersRound}
                active={pathname === "/teams"}
                onClick={onClose}
              >
                Teams
              </SidebarLink>
            </div>
          )}

          <SectionLabel>Insights</SectionLabel>
          <SidebarLink href="/#reports" icon={Activity} onClick={onClose}>
            Reports
          </SidebarLink>
          <SidebarLink href="/#activity" icon={CalendarDays} onClick={onClose}>
            Activity
          </SidebarLink>

          <SectionLabel>Workspace settings</SectionLabel>
          <SidebarLink href="/roles#permissions" icon={Settings} onClick={onClose}>
            Settings
          </SidebarLink>
        </nav>

        <div className="border-t border-white/[0.07] p-3">
          <Link
            href="/#help"
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <LifeBuoy size={18} strokeWidth={1.8} />
            Help & support
          </Link>
          <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] p-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-indigo-400/20 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-300/15">
              {getInitials(user?.name ?? "User")}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-slate-100">
                {user?.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {user?.email}
              </p>
            </div>
            <button
              type="button"
              aria-label="Sign out"
              onClick={() => void handleLogout()}
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-white/[0.08] hover:text-white"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
