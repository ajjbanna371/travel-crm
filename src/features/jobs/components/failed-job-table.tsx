import { RetryJobButton } from "@/features/jobs/components/retry-job-button";

type FailedJobLog = {
  id: string;
  queueName: string;
  jobName: string;
  attempts: number;
  failedAt: Date | null;
  errorMessage: string | null;
};

export function FailedJobTable({ logs }: { logs: FailedJobLog[] }) {
  if (!logs.length) return <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No failed jobs found.</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead><tr className="border-b text-left text-xs uppercase tracking-[0.12em] text-muted-foreground"><th className="p-3">Failed at</th><th>Queue</th><th>Job</th><th>Error</th><th>Attempts</th><th>Action</th></tr></thead>
        <tbody>{logs.map((log) => (
          <tr key={log.id} className="border-b align-top">
            <td className="p-3">{log.failedAt?.toLocaleString("en-IN") ?? "-"}</td>
            <td>{log.queueName}</td>
            <td className="font-medium">{log.jobName}</td>
            <td className="max-w-md text-muted-foreground">{log.errorMessage ?? "-"}</td>
            <td>{log.attempts}</td>
            <td><RetryJobButton jobLogId={log.id} /></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
