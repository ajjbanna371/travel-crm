import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { CustomerForm } from "@/features/customers/components/customer-form";
import { getCustomerById } from "@/features/customers/customers.service";

export default async function EditCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const tenant = await requireTenant();
  await requirePermission("customer.update");
  const { id } = await params;
  const context = { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
  const customer = await getCustomerById(context, id);
  if (!customer) notFound();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Customers" title="Edit Customer" description="Update customer details. Status changes are tracked in audit logs." />
      <CustomerForm customer={customer} />
    </div>
  );
}
