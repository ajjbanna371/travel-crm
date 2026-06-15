"use client";

import Link from "next/link";
import { FileText, Trash2, Upload } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteCustomerDocumentAction, uploadCustomerDocumentAction } from "../customers.actions";

type Document = { id: string; customerId: string; title: string; fileUrl: string; fileType: string | null; createdAt: Date };

export function CustomerDocumentsCard({ customerId, documents }: { customerId: string; documents: Document[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <Card id="documents" className="rounded-2xl">
      <CardHeader className="p-4"><CardTitle className="text-base">Documents</CardTitle></CardHeader>
      <CardContent className="space-y-4 p-4 pt-0">
        <form action={uploadCustomerDocumentAction as unknown as (formData: FormData) => Promise<void>} className="grid gap-3 rounded-lg border p-3 md:grid-cols-[1fr_1fr_auto]">
          <input type="hidden" name="customerId" value={customerId} />
          <div><Label>Title</Label><Input name="title" className="mt-2" required placeholder="ID proof" /></div>
          <div><Label>File</Label><Input name="file" type="file" className="mt-2" required accept=".pdf,.jpg,.jpeg,.png,.webp" /></div>
          <Button type="submit" className="self-end"><Upload className="h-4 w-4" /> Upload</Button>
        </form>
        {documents.length ? <div className="divide-y rounded-lg border">{documents.map((document) => <div key={document.id} className="flex items-center justify-between gap-3 p-3 text-sm"><Link href={document.fileUrl} target="_blank" className="flex items-center gap-2 font-medium text-primary"><FileText className="h-4 w-4" />{document.title}</Link><div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">{document.createdAt.toLocaleDateString("en-IN")}</span><Button type="button" variant="danger" size="sm" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("customerId", customerId); fd.set("documentId", document.id); const result = await deleteCustomerDocumentAction(fd); result.success ? toast.success(result.message) : toast.error(result.error); })}><Trash2 className="h-4 w-4" /></Button></div></div>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">Upload ID proof or customer documents.</div>}
      </CardContent>
    </Card>
  );
}
