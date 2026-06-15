"use client";

import { useState } from "react";
import { Drawer } from "@/components/ui/drawer";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export function DashboardShell({ children, permissionKeys = ["*"], variant = "agency" }: { children: React.ReactNode; permissionKeys?: string[]; variant?: "agency" | "super-admin" }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar collapsed={collapsed} permissionKeys={permissionKeys} variant={variant} />
      <div
        aria-hidden="true"
        className="hidden shrink-0 transition-[width] duration-300 md:block"
        style={{ width: collapsed ? 72 : 260 }}
      />
      <Drawer open={mobileOpen} onOpenChange={setMobileOpen}>
        <Sidebar collapsed={false} mobile permissionKeys={permissionKeys} variant={variant} />
      </Drawer>
      <div className="min-w-0 flex-1">
        <Topbar collapsed={collapsed} onToggleSidebar={() => setCollapsed((value) => !value)} onOpenMobile={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1600px] p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
