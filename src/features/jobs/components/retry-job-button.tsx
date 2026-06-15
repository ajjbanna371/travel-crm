import { Button } from "@/components/ui/button";
import { retryJobAction } from "@/features/jobs/jobs.actions";

export function RetryJobButton({ jobLogId }: { jobLogId: string }) {
  return (
    <form action={retryJobAction}>
      <input type="hidden" name="jobLogId" value={jobLogId} />
      <Button size="sm" variant="outline" type="submit">Retry</Button>
    </form>
  );
}
