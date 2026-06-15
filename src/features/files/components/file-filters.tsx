import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function FileFilters({ action }: { action: (fd: FormData) => Promise<unknown> }) {
  return (
    <form action={async (fd) => void (await action(fd))} className="grid gap-3 md:grid-cols-5">
      <Input name="search" placeholder="Search filename" />
      <Input name="fileType" placeholder="File type" />
      <Input name="visibility" placeholder="Visibility" />
      <Input name="from" type="date" />
      <Button type="submit">Filter</Button>
    </form>
  );
}
