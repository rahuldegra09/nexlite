
"use client";

import { useState, type ReactNode } from "react";
import AdminSidebar from "./admin-sidebar";
import AdminTopbar from "./admin-topbar";

type AdminShellProps = {
  children: ReactNode;
  userName: string;
  userRole: string;
};

export default function AdminShell({
  children,
  userName,
  userRole,
}: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f0f1f7] text-slate-900">
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggle={() => setCollapsed((value) => !value)}
        onClose={() => setMobileOpen(false)}
      />

      <div
        className={`min-h-screen flex flex-col transition-[margin] duration-300 ${
          collapsed ? "lg:ml-[76px]" : "lg:ml-[250px]"
        }`}
      >
        <AdminTopbar
          userName={userName}
          userRole={userRole}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="flex-1 min-w-0 p-2 sm:p-2 xl:p-3">
          {children}
        </main>

        <footer className="px-6 py-4 text-xs text-slate-400">
          © {new Date().getFullYear()} Nexlite Warehouse Management
        </footer>
      </div>
    </div>
  );
}
