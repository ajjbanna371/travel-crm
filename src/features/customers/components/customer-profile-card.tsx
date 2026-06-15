import Link from "next/link";
import { CalendarPlus, Edit, FileText, Mail, MessageCircle, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCustomerEnumLabel } from "../customers.constants";
import { CustomerStatusBadge } from "./customer-status-badge";
import { CustomerTypeBadge } from "./customer-type-badge";
import type { Customer } from "../customers.types";

export function CustomerProfileCard({ customer }: { customer: Customer }) {
  const location = [customer.city, customer.state, customer.country].filter(Boolean).join(", ") || "-";
  const whatsappNumber = String(customer.whatsapp || customer.mobile).replace(/\D/g, "");

  return (
    <Card className="overflow-hidden rounded-2xl border">
      <CardHeader className="border-b bg-muted/20 p-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-2xl">{customer.name}</CardTitle>
            <div className="flex flex-wrap gap-2">
              <CustomerTypeBadge type={customer.customerType} />
              <CustomerStatusBadge status={customer.status} />
            </div>
          </div>
          <Link href={`/agency/customers/${customer.id}/edit`}>
            <Button size="sm">
              <Edit className="h-4 w-4" /> Edit customer
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-4">
        <div className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-2">
          <Info label="Mobile" value={customer.mobile} />
          <Info label="WhatsApp" value={customer.whatsapp || "-"} />
          <Info label="Email" value={customer.email || "-"} />
          <Info label="Business name" value={customer.businessName || "-"} />
          <Info label="Partner type" value={formatCustomerEnumLabel(customer.partnerType)} />
          <Info label="Preferred communication" value={formatCustomerEnumLabel(customer.preferredCommunication)} />
          <Info label="Preferred vehicle" value={customer.preferredVehicleType || "-"} />
          <Info label="Location" value={location} />
        </div>

        {customer.address ? <p className="rounded-xl border bg-muted/20 p-4 text-sm">{customer.address}</p> : null}

        {customer.notes ? (
          <div className="rounded-xl border bg-muted/20 p-4 text-sm">
            <p className="mb-1 text-xs uppercase tracking-[0.12em] text-muted-foreground">Notes</p>
            <p className="whitespace-pre-wrap">{customer.notes}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Link href={`/agency/proforma-invoices/new?customerId=${customer.id}`}>
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4" /> Generate Proforma
            </Button>
          </Link>
          <Link href={`/agency/bookings/new?customerId=${customer.id}`}>
            <Button variant="outline" size="sm">
              <CalendarPlus className="h-4 w-4" /> Create booking
            </Button>
          </Link>
          {customer.email ? (
            <a href={`mailto:${customer.email}`}>
              <Button variant="outline" size="sm">
                <Mail className="h-4 w-4" /> Email
              </Button>
            </a>
          ) : null}
          {whatsappNumber ? (
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </Button>
            </a>
          ) : null}
          <a href="#documents">
            <Button variant="outline" size="sm">
              <StickyNote className="h-4 w-4" /> Documents
            </Button>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
