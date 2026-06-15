"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  side?: "left" | "right";
  className?: string;
};

export function Drawer({ open, onOpenChange, children, side = "left", className }: DrawerProps) {
  const hiddenX = side === "left" ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-50 bg-black/35 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.aside
            className={cn("h-full w-[300px] bg-card p-4 shadow-card", side === "right" && "ml-auto", className)}
            initial={{ x: hiddenX }}
            animate={{ x: 0 }}
            exit={{ x: hiddenX }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
          >
            <div className="mb-3 flex justify-end">
              <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} aria-label="Close drawer">
                <X className="h-4 w-4" />
              </Button>
            </div>
            {children}
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
