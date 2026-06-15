import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export function StaffRoleCard({ staff }: { staff: any }) { return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Role</CardTitle></CardHeader><CardContent className="p-4 pt-0 text-sm">{staff.roleName || "No role assigned"}</CardContent></Card>; }
