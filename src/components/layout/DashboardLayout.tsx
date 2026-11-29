"use client";

import { useEffect, useState, type ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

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

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <Sidebar
        desktopOpen={desktopSidebarOpen}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          desktopSidebarOpen ? "lg:pl-[264px]" : "lg:pl-0"
        }`}
      >
        <Header onToggleNavigation={toggleSidebar} />
        <div className="w-full px-[15px] py-7 sm:py-8">
          {children}
          <Footer />
        </div>
      </div>
    </div>
  );
}
