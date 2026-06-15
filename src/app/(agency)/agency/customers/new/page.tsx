import { PageHeader } from "@/components/layout/page-header";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { CustomerForm } from "@/features/customers/components/customer-form";

export default async function NewCustomerPage() {
  await requireTenant();
  await requirePermission("customer.create");
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Customers" title="New Customer" description="Create a customer record inside your agency workspace." />
      <CustomerForm />
    </div>
  );
}
