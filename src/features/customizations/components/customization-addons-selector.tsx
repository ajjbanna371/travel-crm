import type { PackageAddon } from "../customizations.types";

export function CustomizationAddonsSelector({ addons }: { addons: PackageAddon[] }) {
  if (!addons.length) return <p className="text-sm text-muted-foreground">No add-ons are currently available for this package.</p>;
  return <div className="grid gap-2 md:grid-cols-2">{addons.map((addon) => <label key={addon.id} className="flex gap-3 rounded-xl border bg-white p-3 text-sm"><input type="checkbox" name="addons" value={addon.id} className="mt-1" /><span><span className="block font-medium">{addon.title} · ₹{Number(addon.price).toLocaleString("en-IN")}</span><span className="text-muted-foreground">{addon.type.replaceAll("_", " ")} {addon.description ? `· ${addon.description}` : ""}</span></span></label>)}</div>;
}
