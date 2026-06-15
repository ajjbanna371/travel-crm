import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";

export function PackageTermsEditor({ register, placeholder }: { register: { name: string; onChange: React.ChangeEventHandler<HTMLTextAreaElement>; onBlur: React.FocusEventHandler<HTMLTextAreaElement>; ref: React.Ref<HTMLTextAreaElement> }; placeholder?: string }) {
  return <CrmRichTextEditor rows={7} {...register} placeholder={placeholder} />;
}
