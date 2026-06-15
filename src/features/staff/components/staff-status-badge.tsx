import { StatusBadge } from "@/components/ui/badge";
export function StaffStatusBadge({ active }: { active: boolean }) { return <StatusBadge tone={active ? "success" : "neutral"}>{active ? "ACTIVE" : "INACTIVE"}</StatusBadge>; }
