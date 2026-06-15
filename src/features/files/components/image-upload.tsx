"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ImageUpload({ action, label = "Upload image" }: { action: (fd: FormData) => Promise<{ success: boolean; message?: string }>; label?: string }) {
  const [preview, setPreview] = useState<string | null>(null);
  return (
    <form action={async (fd) => void (await action(fd))} className="space-y-3">
      <Input
        name="file"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          setPreview(file ? URL.createObjectURL(file) : null);
        }}
      />
      {preview ? <img src={preview} alt="Preview" className="max-h-48 rounded-lg border object-cover" /> : null}
      <Button type="submit" className="w-full">
        <Upload className="h-4 w-4" />
        {label}
      </Button>
    </form>
  );
}
