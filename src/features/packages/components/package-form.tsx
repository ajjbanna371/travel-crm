"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";
import { addPackageGalleryImageUrlsAction, createPackageAction, publishPackageAction, updatePackageAction, uploadPackageBannerAction, uploadPackageGalleryImagesAction } from "../packages.actions";
import { PACKAGE_CATEGORIES, PACKAGE_STATUSES } from "../packages.constants";
import { createPackageSchema } from "../packages.schema";
import { PackageAvailableDatesEditor } from "./package-available-dates-editor";
import { PackageExclusionEditor } from "./package-exclusion-editor";
import { PackageInclusionEditor } from "./package-inclusion-editor";
import type { Package } from "../packages.types";

type FormValues = z.input<typeof createPackageSchema>;

export function PackageForm({ pkg, canPublish = false }: { pkg?: Package; canPublish?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const bannerFileRef = useRef<HTMLInputElement>(null);
  const galleryFilesRef = useRef<HTMLInputElement>(null);
  const galleryUrlsRef = useRef<HTMLTextAreaElement>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(createPackageSchema),
    defaultValues: {
      title: pkg?.title ?? "",
      slug: pkg?.slug ?? "",
      destination: pkg?.destination ?? "",
      startLocation: pkg?.startLocation ?? "",
      endLocation: pkg?.endLocation ?? "",
      category: pkg?.category ?? "CUSTOM",
      duration: pkg?.duration ?? "",
      days: pkg?.days ?? 1,
      nights: pkg?.nights ?? 0,
      startingPrice: Number(pkg?.startingPrice ?? 0),
      finalPrice: Number(pkg?.finalPrice ?? 0),
      discount: Number(pkg?.discount ?? 0),
      bannerImageUrl: pkg?.bannerImageUrl ?? "",
      shortDescription: pkg?.shortDescription ?? "",
      fullDescription: pkg?.fullDescription ?? "",
      inclusions: pkg?.inclusions ?? [],
      exclusions: pkg?.exclusions ?? [],
      termsAndConditions: pkg?.termsAndConditions ?? "",
      cancellationPolicy: pkg?.cancellationPolicy ?? "",
      availableDates: pkg?.availableDates ?? [],
      status: pkg?.status ?? "DRAFT",
      isFeatured: pkg?.isFeatured ?? false
    }
  });

  const watchedDays = form.watch("days");
  const watchedNights = form.watch("nights");
  useEffect(() => {
    const days = Number(watchedDays || 1);
    const nights = Math.max(days - 1, 0);
    if (Number(watchedNights) !== nights) form.setValue("nights", nights, { shouldValidate: true });
    form.setValue("duration", `${days} Days / ${nights} Nights`, { shouldValidate: true });
  }, [watchedDays]);

  async function uploadDraftMedia(packageId: string) {
    const bannerFile = bannerFileRef.current?.files?.[0];
    if (bannerFile && bannerFile.size > 0) {
      const bannerData = new FormData();
      bannerData.set("packageId", packageId);
      bannerData.set("file", bannerFile);
      const result = await uploadPackageBannerAction(bannerData);
      if (!result.success) toast.error(`Banner upload failed: ${result.error}`);
    }
    const galleryFiles = Array.from(galleryFilesRef.current?.files ?? []).filter((file) => file.size > 0);
    if (galleryFiles.length) {
      const galleryData = new FormData();
      galleryData.set("packageId", packageId);
      galleryFiles.forEach((file) => galleryData.append("files", file));
      const result = await uploadPackageGalleryImagesAction(galleryData);
      if (!result.success) toast.error(`Gallery upload failed: ${result.error}`);
    }
    const urls = galleryUrlsRef.current?.value.trim();
    if (urls) {
      const urlData = new FormData();
      urlData.set("packageId", packageId);
      urlData.set("imageUrls", urls);
      const result = await addPackageGalleryImageUrlsAction(urlData);
      if (!result.success) toast.error(`Gallery URL add failed: ${result.error}`);
    }
  }

  function submit(data: FormValues, publish = false) {
    const formData = new FormData();
    if (pkg) formData.set("id", pkg.id);
    Object.entries(data).forEach(([key, value]) => formData.set(key, Array.isArray(value) ? JSON.stringify(value) : String(value ?? "")));
    startTransition(async () => {
      const result = pkg ? await updatePackageAction(formData) : await createPackageAction(formData);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      const packageId = result.data?.id ?? pkg?.id;
      if (!packageId) {
        toast.error("Package saved, but package id was not returned.");
        return;
      }
      await uploadDraftMedia(packageId);
      if (publish && canPublish) {
        const publishData = new FormData();
        publishData.set("id", packageId);
        const publishResult = await publishPackageAction(publishData);
        if (!publishResult.success) toast.error(publishResult.error); else toast.success(publishResult.message);
      } else {
        toast.success(result.message);
      }
      router.push(`/agency/packages/${packageId}`);
    });
  }

  return (
    <form onSubmit={form.handleSubmit((data) => submit(data))} className="space-y-4">
      <Section title="Package Details" description="Create the package foundation and trip duration. Nights and duration are generated from the days count.">
        <Field label="Package name" error={form.formState.errors.title?.message}><Input {...form.register("title")} placeholder="Example: Manali Family Tour" /></Field>
        <Field label="Slug"><Input {...form.register("slug")} placeholder="Auto-generated from title if empty" /></Field>
        <Field label="Destination" error={form.formState.errors.destination?.message}><Input {...form.register("destination")} placeholder="Example: Manali, Himachal Pradesh" /></Field>
        <Field label="Start location"><Input {...form.register("startLocation")} placeholder="Example: Delhi" /></Field>
        <Field label="End location"><Input {...form.register("endLocation")} placeholder="Example: Chandigarh" /></Field>
        <Field label="Category"><Select {...form.register("category")}>{PACKAGE_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</Select></Field>
        <Field label="Days"><Input type="number" min={1} max={365} {...form.register("days")} /></Field>
        <Field label="Nights"><Input type="number" min={0} max={364} {...form.register("nights")} /></Field>
        <Field label="Duration"><Input readOnly {...form.register("duration")} className="bg-muted" placeholder="Auto-generated from days and nights" /></Field>
        <Field label="Status"><Select {...form.register("status")}>{PACKAGE_STATUSES.map((item) => <option key={item} value={item}>{item}</option>)}</Select></Field>
        <label className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm"><input type="checkbox" {...form.register("isFeatured")} /> Featured package</label>
      </Section>
      <Section title="Pricing"><Field label="Starting price"><Input type="number" {...form.register("startingPrice")} /></Field><Field label="Final price"><Input type="number" {...form.register("finalPrice")} /></Field><Field label="Discount"><Input type="number" {...form.register("discount")} /></Field></Section>
      <Section title="Descriptions" description="Use bullets, highlight, alignment, font size, and Latin font styles for public-facing package content."><Controller control={form.control} name="shortDescription" render={({ field }) => <div className="md:col-span-2"><Field label="Short description" error={form.formState.errors.shortDescription?.message as string | undefined}><CrmRichTextEditor rows={5} name={field.name} value={String(field.value ?? "")} onChange={(event) => field.onChange(event.target.value)} onBlur={field.onBlur} ref={field.ref} /></Field></div>} /><Controller control={form.control} name="fullDescription" render={({ field }) => <div className="md:col-span-2"><Field label="Full description" error={form.formState.errors.fullDescription?.message as string | undefined}><CrmRichTextEditor rows={8} name={field.name} value={String(field.value ?? "")} onChange={(event) => field.onChange(event.target.value)} onBlur={field.onBlur} ref={field.ref} /></Field></div>} /></Section>
      <Section title="Inclusions / Exclusions"><Controller control={form.control} name="inclusions" render={({ field }) => <Field label="Inclusions"><PackageInclusionEditor value={(field.value as string[]) ?? []} onChange={field.onChange} /></Field>} /><Controller control={form.control} name="exclusions" render={({ field }) => <Field label="Exclusions"><PackageExclusionEditor value={(field.value as string[]) ?? []} onChange={field.onChange} /></Field>} /></Section>
      <Section title="Terms"><Controller control={form.control} name="termsAndConditions" render={({ field }) => <Field label="Terms and conditions" error={form.formState.errors.termsAndConditions?.message as string | undefined}><CrmRichTextEditor rows={7} name={field.name} value={String(field.value ?? "")} onChange={(event) => field.onChange(event.target.value)} onBlur={field.onBlur} ref={field.ref} /></Field>} /><Controller control={form.control} name="cancellationPolicy" render={({ field }) => <Field label="Cancellation policy" error={form.formState.errors.cancellationPolicy?.message as string | undefined}><CrmRichTextEditor rows={7} name={field.name} value={String(field.value ?? "")} onChange={(event) => field.onChange(event.target.value)} onBlur={field.onBlur} ref={field.ref} /></Field>} /></Section>
      <Section title="Media" description="Use either hosted image URLs or upload image files from your device."><Field label="Cover image URL"><Input {...form.register("bannerImageUrl")} placeholder="https://example.com/banner.webp" /></Field><Field label="Or upload cover image"><Input ref={bannerFileRef} name="bannerFile" type="file" accept="image/jpeg,image/jpg,image/png,image/webp" /></Field><div className="md:col-span-2"><Field label="Gallery image URLs"><Textarea ref={galleryUrlsRef} rows={5} placeholder="Add one image URL per line or comma-separated URLs" /></Field></div><div className="md:col-span-2"><Field label="Or upload gallery images"><Input ref={galleryFilesRef} name="galleryFiles" type="file" multiple accept="image/jpeg,image/jpg,image/png,image/webp" /></Field></div></Section>
      <Section title="Available Dates"><Controller control={form.control} name="availableDates" render={({ field }) => <div className="md:col-span-2"><Field label="Dates"><PackageAvailableDatesEditor value={(field.value as string[]) ?? []} onChange={field.onChange} /></Field></div>} /></Section>
      <Section title="Review"><div className="space-y-2 text-sm md:col-span-2"><p className="font-medium">{form.watch("title") || "Untitled package"}</p><p className="text-muted-foreground">{form.watch("destination")} · {form.watch("duration")} · ₹{Number(form.watch("finalPrice") ?? 0).toLocaleString("en-IN")}</p><div className="prose prose-sm max-w-none text-muted-foreground" dangerouslySetInnerHTML={{ __html: form.watch("shortDescription") || "No description added yet." }} /></div></Section>
      <div className="flex flex-wrap gap-2">
        <Button disabled={pending}>{pending ? "Saving..." : "Save Draft"}</Button>
        {canPublish ? <Button type="button" variant="secondary" disabled={pending} onClick={form.handleSubmit((data) => submit(data, true))}>Publish</Button> : null}
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return <Card className="rounded-xl shadow-sm"><CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle>{description ? <p className="text-sm text-muted-foreground">{description}</p> : null}</CardHeader><CardContent className="grid gap-4 p-4 pt-0 md:grid-cols-2">{children}</CardContent></Card>;
}

function Field({ label, children, error }: { label: string; children: React.ReactNode; error?: string }) {
  return <div><Label>{label}</Label><div className="mt-2">{children}</div>{error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}</div>;
}
