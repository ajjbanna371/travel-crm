import { PackageListRichTextEditor } from "./package-list-rich-text-editor";

export function PackageExclusionEditor({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return <PackageListRichTextEditor value={value} onChange={onChange} />;
}
