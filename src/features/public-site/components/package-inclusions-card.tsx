export function PackageInclusionsCard({ inclusions, exclusions }: { inclusions: string[]; exclusions: string[] }) {
  return <div className="grid gap-4 md:grid-cols-2"><List title="Inclusions" rows={inclusions} /><List title="Exclusions" rows={exclusions} /></div>;
}
function List({ title, rows }: { title: string; rows: string[] }) { return <div className="rounded-2xl border bg-white p-5"><h3 className="font-heading text-xl font-semibold">{title}</h3>{rows.length ? <ul className="mt-4 space-y-2 text-sm text-muted-foreground">{rows.map((row) => <li key={row}>- {row}</li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">Details will be shared by our travel expert.</p>}</div>; }
