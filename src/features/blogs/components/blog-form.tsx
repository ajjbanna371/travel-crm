"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBlogAction, updateBlogAction } from "../blogs.actions";
import type { Blog } from "../blogs.types";

export function BlogForm({ blog }: { blog?: Blog }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(formData: FormData) {
    if (blog) formData.set("id", blog.id);
    startTransition(async () => {
      const result = blog ? await updateBlogAction(formData) : await createBlogAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      router.push(`/agency/blogs/${result.data?.id ?? blog?.id}`);
    });
  }

  return (
    <form action={submit} className="space-y-4">
      <Card className="rounded-xl">
        <CardHeader className="p-4"><CardTitle className="text-base">Blog Details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">
          <Field label="Title"><Input name="title" defaultValue={blog?.title ?? ""} required minLength={3} maxLength={180} /></Field>
          <Field label="Slug"><Input name="slug" defaultValue={blog?.slug ?? ""} placeholder="Auto-generated from title if empty" /></Field>
          <Field label="Category"><Input name="category" defaultValue={blog?.category ?? ""} placeholder="Travel tips, Goa, honeymoon, etc." /></Field>
          <div className="md:col-span-2">
            <Field label="Upload banner image"><Input name="bannerFile" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" /></Field>
          </div>
          <Field label="Meta title"><Input name="metaTitle" defaultValue={blog?.metaTitle ?? ""} maxLength={255} placeholder="SEO browser title" /></Field>
          <Field label="Meta description"><Input name="metaDescription" defaultValue={blog?.metaDescription ?? ""} maxLength={500} placeholder="SEO search result description" /></Field>
          <div className="md:col-span-2">
            <Field label="Description">
              <CrmRichTextEditor name="description" rows={12} defaultValue={blog?.description ?? ""} />
            </Field>
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending}>{pending ? "Saving..." : blog ? "Update Blog" : "Create Blog"}</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div></div>;
}
