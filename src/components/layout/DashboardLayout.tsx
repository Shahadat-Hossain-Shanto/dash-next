"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const router = useRouter();
  const { user, isLoading, sessionError, restoreSession } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isLoading && !user && !sessionError) router.replace("/login");
  }, [isLoading, user, sessionError, router]);

  useEffect(() => {
    const desktopBreakpoint = window.matchMedia("(min-width: 1024px)");
    const closeMobileSidebar = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileNavOpen(false);
    };

    desktopBreakpoint.addEventListener("change", closeMobileSidebar);
    return () =>
      desktopBreakpoint.removeEventListener("change", closeMobileSidebar);
  }, []);

  function toggleSidebar() {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setMobileNavOpen(false);
      setDesktopSidebarOpen((open) => !open);
      return;
    }

    setMobileNavOpen((open) => !open);
  }

  if (!user) {
    if (sessionError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc] px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
            <h1 className="text-lg font-semibold text-slate-900">
              Could not verify your session
            </h1>
            <p className="mt-2 text-sm text-slate-500">{sessionError}</p>
            <button
              type="button"
              onClick={() => void restoreSession()}
              className="mt-5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try again
            </button>
          </div>
        </main>
      );
    }

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <p className="text-sm text-slate-500" role="status">
          Checking your session...
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <Sidebar
        desktopOpen={desktopSidebarOpen}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ${
          desktopSidebarOpen ? "lg:pl-[264px]" : "lg:pl-0"
        }`}
      >
        <Header onToggleNavigation={toggleSidebar} />
        <div className="flex w-full flex-1 flex-col px-5 pt-7 sm:pt-8">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </div>
    </div>
  );
}
