import { PackageCardPublic } from "./package-card-public";
import { PublicEmptyState } from "./public-empty-state";
import type { PublicPackage } from "../public.types";

export function PackageListPublic({ packages }: { packages: PublicPackage[] }) {
  return packages.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{packages.map((pkg) => <PackageCardPublic key={pkg.id} pkg={pkg} />)}</div> : <PublicEmptyState text="No packages found for your search." />;
}
