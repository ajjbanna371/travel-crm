"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function FileReplaceDialog({ action, fileId }: { action: (fd: FormData) => Promise<unknown>; fileId: string }) {
  return (
    <form action={async (fd) => void (await action(fd))} className="space-y-3">
      <input type="hidden" name="fileId" value={fileId} />
      <Input name="file" type="file" />
      <Button type="submit">Replace</Button>
    </form>
  );
}
