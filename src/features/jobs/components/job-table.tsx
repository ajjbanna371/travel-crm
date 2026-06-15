import { JobStatusBadge } from "@/features/jobs/components/job-status-badge";

type JobLog = {
  id: string;
  queueName: string;
  jobName: string;
  status: string;
  attempts: number;
  createdAt: Date;
  completedAt: Date | null;
  failedAt: Date | null;
  errorMessage: string | null;
};

export function JobTable({ logs }: { logs: JobLog[] }) {
  if (!logs.length) return <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No jobs found.</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead><tr className="border-b text-left text-xs uppercase tracking-[0.12em] text-muted-foreground"><th className="p-3">Created</th><th>Queue</th><th>Job</th><th>Status</th><th>Attempts</th><th>Finished</th><th>Error</th></tr></thead>
        <tbody>{logs.map((log) => (
          <tr key={log.id} className="border-b align-top">
            <td className="p-3">{log.createdAt.toLocaleString("en-IN")}</td>
            <td>{log.queueName}</td>
            <td className="font-medium">{log.jobName}</td>
            <td><JobStatusBadge status={log.status} /></td>
            <td>{log.attempts}</td>
            <td>{(log.completedAt ?? log.failedAt)?.toLocaleString("en-IN") ?? "-"}</td>
            <td className="max-w-xs truncate text-muted-foreground">{log.errorMessage ?? "-"}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}
