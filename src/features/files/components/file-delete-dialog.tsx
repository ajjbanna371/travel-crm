"use client";

import { Button } from "@/components/ui/button";

export function FileDeleteDialog({ action, fileId }: { action: (fd: FormData) => Promise<unknown>; fileId: string }) {
  return (
    <form action={async (fd) => void (await action(fd))}>
      <input type="hidden" name="fileId" value={fileId} />
      <Button type="submit" variant="danger">Delete</Button>
    </form>
  );
}
