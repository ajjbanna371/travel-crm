import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";

export function PackageDescriptionEditor({ register }: { register: { name: string; onChange: React.ChangeEventHandler<HTMLTextAreaElement>; onBlur: React.FocusEventHandler<HTMLTextAreaElement>; ref: React.Ref<HTMLTextAreaElement> } }) {
  return <CrmRichTextEditor rows={8} {...register} />;
}
