"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { BellRing, CheckCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { markAllNotificationsReadAction, markNotificationReadAction } from "../notifications.actions";

export function MarkAllNotificationsReadButton({ unreadCount }: { unreadCount: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      const result = await markAllNotificationsReadAction();
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleClick} disabled={pending || unreadCount === 0}>
      <CheckCheck className="h-4 w-4" />
      Mark all read
    </Button>
  );
}

export function MarkNotificationReadButton({ notificationId, isRead }: { notificationId: string; isRead: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    const formData = new FormData();
    formData.set("notificationId", notificationId);
    startTransition(async () => {
      const result = await markNotificationReadAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  }

  if (isRead) return null;

  return (
    <Button type="button" variant="ghost" size="sm" onClick={handleClick} disabled={pending} className="text-muted-foreground">
      <CheckCircle2 className="h-4 w-4" />
      Mark read
    </Button>
  );
}

export function NotificationTypeIcon() {
  return <BellRing className="h-4 w-4" />;
}
