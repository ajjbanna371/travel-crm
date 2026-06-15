"use client";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactInquiryAction } from "../public.actions";

export function ContactInquiryForm() {
  const [pending, startTransition] = useTransition();
  return <form className="grid gap-3 rounded-2xl border bg-white p-5 shadow-sm" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; startTransition(async () => { const result = await submitContactInquiryAction(new FormData(form)); if (!result.success) toast.error(result.error); else { toast.success(result.message); form.reset(); } }); }}><Input name="name" placeholder="Name" required /><Input name="phone" placeholder="Phone" required /><Input name="email" type="email" placeholder="Email" /><Textarea name="message" rows={5} placeholder="Message" required /><Button disabled={pending}>{pending ? "Sending..." : "Send message"}</Button></form>;
}
