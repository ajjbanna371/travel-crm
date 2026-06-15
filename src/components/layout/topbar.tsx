"use client";

import { useState } from "react";
import { Bell, ChevronDown, Command, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Settings, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initials } from "@/lib/utils";

type TopbarProps = {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
};

export function Topbar({ collapsed, onToggleSidebar, onOpenMobile }: TopbarProps) {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const userName = "Aarav Mehta";
  const userRole = pathname.startsWith("/super-admin") ? "Super Admin" : pathname.startsWith("/driver") ? "Driver" : "Agency";
  const notificationHref = pathname.startsWith("/super-admin") ? "/super-admin/security-events" : "/agency/notifications";
  const profileHref = pathname.startsWith("/super-admin") ? "/super-admin/dashboard" : pathname.startsWith("/driver") ? "/driver/dashboard" : "/agency/dashboard";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/88 px-4 backdrop-blur-xl">
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onOpenMobile} aria-label="Open navigation">
        <Menu className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" className="hidden md:inline-flex" onClick={onToggleSidebar} aria-label="Toggle sidebar">
        {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
      </Button>
      <div className="hidden min-w-0 flex-col md:flex">
        <span className="text-xs text-muted-foreground">Workspace / Dashboard</span>
        <span className="font-heading text-sm font-semibold">Operations command center</span>
      </div>
      <div className="relative ml-auto hidden w-full max-w-md lg:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="h-9 bg-card pl-9 pr-20" placeholder="Search customers, bookings, trips..." />
        <span className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] text-muted-foreground">
          <Command className="h-3 w-3" /> K
        </span>
      </div>
      <Link href={notificationHref} className={buttonVariants({ variant: "outline", size: "icon" })} aria-label="Notifications">
        <Bell className="h-4 w-4" />
      </Link>
      <Button variant="outline" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
        <Sun className="h-4 w-4 dark:hidden" />
        <Moon className="hidden h-4 w-4 dark:block" />
      </Button>
      <div className="relative">
        <button
          type="button"
          onClick={() => setProfileOpen((value) => !value)}
          className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm font-medium"
          aria-haspopup="menu"
          aria-expanded={profileOpen}
          aria-label="Profile menu"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-xs font-bold text-white">{initials(userName)}</span>
          <span className="hidden sm:inline text-left">
            <span className="block leading-none">{userName}</span>
            <span className="block text-[11px] font-normal text-muted-foreground">{userRole}</span>
          </span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </button>
        {profileOpen ? (
          <>
            <button type="button" className="fixed inset-0 z-20" aria-label="Close profile menu" onClick={() => setProfileOpen(false)} />
            <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border bg-card p-1 shadow-lg">
              <Link href={profileHref} onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent">
                <Settings className="h-4 w-4" />
                Dashboard
              </Link>
              <Link href="/logout" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent">
                <LogOut className="h-4 w-4" />
                Logout
              </Link>
            </div>
          </>
        ) : null}
      </div>
    </header>
  );
}
