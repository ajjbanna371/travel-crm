import { StatusBadge } from "@/components/ui/badge";
import { PACKAGE_CATEGORY_LABELS } from "../packages.constants";
import type { PackageCategory } from "../packages.types";

const classes: Record<PackageCategory, string> = {
  HONEYMOON: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  FAMILY: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  ADVENTURE: "bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  RELIGIOUS: "bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  CORPORATE: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
  WEEKEND: "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300",
  CUSTOM: "bg-muted text-muted-foreground"
};

export function PackageCategoryBadge({ category }: { category: PackageCategory }) {
  return <StatusBadge className={classes[category]}>{PACKAGE_CATEGORY_LABELS[category]}</StatusBadge>;
}
