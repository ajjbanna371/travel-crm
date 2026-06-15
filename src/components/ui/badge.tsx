import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", {
  variants: {
    tone: {
      success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
      warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
      danger: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
      info: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300",
      neutral: "bg-muted text-muted-foreground"
    }
  },
  defaultVariants: {
    tone: "neutral"
  }
});

export function StatusBadge({
  className,
  tone,
  children
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)}>{children}</span>;
}
