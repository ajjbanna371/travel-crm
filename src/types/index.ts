import type React from "react";

export type StatusTone = "success" | "warning" | "danger" | "neutral" | "info";

export type NavItem = {
  title: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
  children?: Array<{ title: string; href: string; permission?: string }>;
};
