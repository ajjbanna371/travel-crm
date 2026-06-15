"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteBlogAction } from "../blogs.actions";

export function BlogDeleteButton({ blogId }: { blogId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      size="sm"
      variant="danger"
      disabled={pending}
      onClick={() => {
        if (!confirm("Delete this blog?")) return;
        const formData = new FormData();
        formData.set("id", blogId);
        startTransition(async () => {
          const result = await deleteBlogAction(formData);
          if (!result.success) toast.error(result.error);
          else {
            toast.success(result.message);
            router.push("/agency/blogs");
          }
        });
      }}
    >
      <Trash2 className="h-4 w-4" /> {pending ? "Deleting..." : "Delete"}
    </Button>
  );
}

