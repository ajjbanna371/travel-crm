"use client";

import { Extension } from "@tiptap/core";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Link from "@tiptap/extension-link";
import { TextStyle } from "@tiptap/extension-text-style";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { BubbleMenu as TiptapBubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import {
  BoldIcon,
  CodeIcon,
  HighlighterIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  Quote,
  RedoIcon,
  StrikethroughIcon,
  UnderlineIcon,
  UndoIcon,
  UnlinkIcon
} from "lucide-react";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const TextStyleOptions = Extension.create({
  name: "textStyleOptions",
  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize || null,
            renderHTML: (attributes) => attributes.fontSize ? { style: `font-size: ${attributes.fontSize}` } : {}
          },
          fontFamily: {
            default: null,
            parseHTML: (element) => element.style.fontFamily || null,
            renderHTML: (attributes) => attributes.fontFamily ? { style: `font-family: ${attributes.fontFamily}` } : {}
          }
        }
      }
    ];
  }
});

const extensions = [
  StarterKit.configure({
    bulletList: { keepMarks: true, keepAttributes: false },
    orderedList: { keepMarks: true, keepAttributes: false }
  }),
  TextStyle,
  TextStyleOptions,
  Color,
  Highlight.configure({ multicolor: true }),
  Underline,
  Link.configure({
    openOnClick: false,
    autolink: true,
    defaultProtocol: "https",
    protocols: ["http", "https", "mailto", "tel"]
  })
];

const editorContentClassName = cn(
  "prose prose-sm max-w-none px-4 py-3 outline-none",
  "min-h-[160px] focus:outline-none",
  "[&_ul]:ml-5 [&_ul]:list-disc [&_ol]:ml-5 [&_ol]:list-decimal",
  "[&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:italic",
  "[&_h1]:text-4xl [&_h1]:font-bold [&_h1]:leading-tight",
  "[&_h2]:text-3xl [&_h2]:font-semibold [&_h2]:leading-tight",
  "[&_h3]:text-2xl [&_h3]:font-semibold [&_h3]:leading-snug",
  "[&_h4]:text-xl [&_h4]:font-semibold",
  "[&_h5]:text-lg [&_h5]:font-semibold",
  "[&_h6]:text-base [&_h6]:font-semibold"
);

export const CrmRichTextEditor = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function CrmRichTextEditor({ defaultValue, value, onChange, onBlur, placeholder, rows = 8, className, ...props }, ref) {
  const hiddenRef = useRef<HTMLTextAreaElement>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const initialContent = String(value ?? defaultValue ?? "");
  const hiddenValueProps = value !== undefined ? { value: String(value ?? "") } : { defaultValue: initialContent };
  useImperativeHandle(ref, () => hiddenRef.current as HTMLTextAreaElement);

  const editor = useEditor({
    extensions,
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: editorContentClassName
      },
      handleDOMEvents: {
        blur: () => {
          if (hiddenRef.current) onBlur?.({ target: hiddenRef.current, currentTarget: hiddenRef.current } as React.FocusEvent<HTMLTextAreaElement>);
          return false;
        }
      }
    },
    onUpdate: ({ editor }) => emit(editor.getHTML())
  });

  useEffect(() => {
    if (value === undefined) return;
    const next = String(value ?? "");
    if (next === lastEmittedRef.current) return;
    if (hiddenRef.current && hiddenRef.current.value !== next) hiddenRef.current.value = next;
    if (editor && editor.getHTML() !== next) editor.commands.setContent(next, { emitUpdate: false });
  }, [editor, value]);

  function emit(next: string) {
    lastEmittedRef.current = next;
    if (!hiddenRef.current) return;
    hiddenRef.current.value = next;
    onChange?.({ target: hiddenRef.current, currentTarget: hiddenRef.current } as React.ChangeEvent<HTMLTextAreaElement>);
  }

  return (
    <div className={cn("relative rounded-lg border bg-background shadow-sm", className)}>
      {editor ? (
        <>
          <ToolBar editor={editor} />
          <BubbleMenu editor={editor} />
        </>
      ) : null}
      <EditorContent editor={editor} className="min-h-[160px]" style={{ minHeight: Number(rows) * 28 }} />
      {editor?.isEmpty ? <div className="pointer-events-none absolute left-4 top-[58px] text-sm text-muted-foreground">{placeholder}</div> : null}
      <Textarea
        ref={hiddenRef}
        {...hiddenValueProps}
        readOnly
        tabIndex={-1}
        aria-hidden
        className="hidden"
        onBlur={onBlur}
        {...props}
      />
    </div>
  );
});

export const PackageRichTextEditor = CrmRichTextEditor;

export function CrmRichTextViewer({ content, className }: { content: string; className?: string }) {
  const editor = useEditor({
    extensions,
    content,
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(editorContentClassName, className)
      }
    }
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== content) editor.commands.setContent(content, { emitUpdate: false });
  }, [content, editor]);

  return <EditorContent editor={editor} className="min-h-[160px]" />;
}

function LinkComponent({ editor, children }: { editor: Editor; children: ReactNode }) {
  const [linkUrl, setLinkUrl] = useState("");
  const [open, setOpen] = useState(false);

  function saveLink() {
    const url = linkUrl.trim();
    if (url) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    else editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setOpen(false);
    setLinkUrl("");
  }

  return (
    <span className="relative inline-flex">
      <span onClick={() => setOpen((current) => !current)}>{children}</span>
      {open ? (
        <div className="absolute left-0 top-10 z-50 w-80 rounded-lg border bg-background p-3 shadow-lg">
          <p className="mb-2 text-sm font-medium">Insert Link</p>
          <Input
            placeholder="https://example.com"
            type="url"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") saveLink();
              if (event.key === "Escape") setOpen(false);
            }}
          />
          <div className="mt-3 flex justify-end gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="button" size="sm" onClick={saveLink}>Save</Button>
          </div>
        </div>
      ) : null}
    </span>
  );
}

function ToolBar({ editor }: { editor: Editor }) {
  const editorState = useEditorState({
    editor,
    selector: (ctx) => ({
      isBold: ctx.editor.isActive("bold"),
      isItalic: ctx.editor.isActive("italic"),
      isUnderline: ctx.editor.isActive("underline"),
      isStrike: ctx.editor.isActive("strike"),
      isHighlight: ctx.editor.isActive("highlight"),
      isCode: ctx.editor.isActive("code"),
      isBulletList: ctx.editor.isActive("bulletList"),
      isOrderedList: ctx.editor.isActive("orderedList"),
      isBlockquote: ctx.editor.isActive("blockquote"),
      isLink: ctx.editor.isActive("link"),
      canRedo: ctx.editor.can().redo(),
      canUndo: ctx.editor.can().undo(),
      isHeading1: ctx.editor.isActive("heading", { level: 1 }),
      isHeading2: ctx.editor.isActive("heading", { level: 2 }),
      isHeading3: ctx.editor.isActive("heading", { level: 3 }),
      isHeading4: ctx.editor.isActive("heading", { level: 4 }),
      isHeading5: ctx.editor.isActive("heading", { level: 5 }),
      isHeading6: ctx.editor.isActive("heading", { level: 6 })
    })
  });

  function handleHeadingChange(value: string) {
    if (value === "paragraph") editor.chain().focus().setParagraph().run();
    else editor.chain().focus().setHeading({ level: Number(value.replace("heading", "")) as 1 | 2 | 3 | 4 | 5 | 6 }).run();
  }

  function handleSizeChange(value: string) {
    if (value === "normal") editor.chain().focus().setMark("textStyle", { fontSize: null }).run();
    else editor.chain().focus().setMark("textStyle", { fontSize: value }).run();
  }

  function handleFontChange(value: string) {
    if (value === "default") editor.chain().focus().setMark("textStyle", { fontFamily: null }).run();
    else editor.chain().focus().setMark("textStyle", { fontFamily: value }).run();
  }

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-t-lg border-b bg-muted/60 p-2">
      <Select className="h-8 w-[150px]" value={editorState.isHeading1 ? "heading1" : editorState.isHeading2 ? "heading2" : editorState.isHeading3 ? "heading3" : editorState.isHeading4 ? "heading4" : editorState.isHeading5 ? "heading5" : editorState.isHeading6 ? "heading6" : "paragraph"} onChange={(event) => handleHeadingChange(event.target.value)}>
        <option value="paragraph">Paragraph</option>
        <option value="heading1">Heading 1</option>
        <option value="heading2">Heading 2</option>
        <option value="heading3">Heading 3</option>
        <option value="heading4">Heading 4</option>
        <option value="heading5">Heading 5</option>
        <option value="heading6">Heading 6</option>
      </Select>
      <Select className="h-8 w-[120px]" defaultValue="normal" onChange={(event) => handleSizeChange(event.target.value)}>
        <option value="normal">Text size</option>
        <option value="12px">Small</option>
        <option value="14px">Normal</option>
        <option value="18px">Large</option>
        <option value="24px">Title</option>
        <option value="32px">Hero</option>
      </Select>
      <Select className="h-8 w-[130px]" defaultValue="default" onChange={(event) => handleFontChange(event.target.value)}>
        <option value="default">Font</option>
        <option value="Arial">Arial</option>
        <option value="Georgia">Georgia</option>
        <option value="Times New Roman">Latin serif</option>
        <option value="Verdana">Verdana</option>
      </Select>
      <EditorToggle pressed={editorState.isBold} onClick={() => editor.chain().focus().toggleBold().run()} label="Bold"><BoldIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isItalic} onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic"><ItalicIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isUnderline} onClick={() => editor.chain().focus().toggleUnderline().run()} label="Underline"><UnderlineIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isStrike} onClick={() => editor.chain().focus().toggleStrike().run()} label="Strikethrough"><StrikethroughIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isHighlight} onClick={() => editor.chain().focus().toggleHighlight({ color: "#fdeb80" }).run()} label="Highlight"><HighlighterIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isCode} onClick={() => editor.chain().focus().toggleCode().run()} label="Code"><CodeIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isBulletList} onClick={() => editor.chain().focus().toggleBulletList().run()} label="Bullet list"><ListIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isOrderedList} onClick={() => editor.chain().focus().toggleOrderedList().run()} label="Numbered list"><ListOrderedIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isBlockquote} onClick={() => editor.chain().focus().toggleBlockquote().run()} label="Quote"><Quote className="h-4 w-4" /></EditorToggle>
      {editorState.isLink ? (
        <EditorToggle pressed onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()} label="Remove link"><UnlinkIcon className="h-4 w-4" /></EditorToggle>
      ) : (
        <LinkComponent editor={editor}>
          <EditorToggle pressed={false} onClick={() => undefined} label="Insert link"><LinkIcon className="h-4 w-4" /></EditorToggle>
        </LinkComponent>
      )}
      <Button type="button" size="sm" variant="ghost" onClick={() => editor.chain().focus().undo().run()} disabled={!editorState.canUndo} aria-label="Undo"><UndoIcon className="h-4 w-4" /></Button>
      <Button type="button" size="sm" variant="ghost" onClick={() => editor.chain().focus().redo().run()} disabled={!editorState.canRedo} aria-label="Redo"><RedoIcon className="h-4 w-4" /></Button>
    </div>
  );
}

function BubbleMenu({ editor }: { editor: Editor }) {
  const editorState = useEditorState({
    editor,
    selector: (ctx) => ({
      isBold: ctx.editor.isActive("bold"),
      isItalic: ctx.editor.isActive("italic"),
      isUnderline: ctx.editor.isActive("underline"),
      isHighlight: ctx.editor.isActive("highlight"),
      isStrike: ctx.editor.isActive("strike"),
      isCode: ctx.editor.isActive("code"),
      isBulletList: ctx.editor.isActive("bulletList"),
      isOrderedList: ctx.editor.isActive("orderedList"),
      isBlockquote: ctx.editor.isActive("blockquote"),
      isLink: ctx.editor.isActive("link")
    })
  });

  return (
    <TiptapBubbleMenu editor={editor} className="z-50 flex items-center gap-1 rounded-md border bg-background p-1 shadow-md">
      <EditorToggle pressed={editorState.isBold} onClick={() => editor.chain().focus().toggleBold().run()} label="Bold"><BoldIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isItalic} onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic"><ItalicIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isUnderline} onClick={() => editor.chain().focus().toggleUnderline().run()} label="Underline"><UnderlineIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isStrike} onClick={() => editor.chain().focus().toggleStrike().run()} label="Strikethrough"><StrikethroughIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isHighlight} onClick={() => editor.chain().focus().toggleHighlight({ color: "#fdeb80" }).run()} label="Highlight"><HighlighterIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isCode} onClick={() => editor.chain().focus().toggleCode().run()} label="Code"><CodeIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isBulletList} onClick={() => editor.chain().focus().toggleBulletList().run()} label="Bullet list"><ListIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isOrderedList} onClick={() => editor.chain().focus().toggleOrderedList().run()} label="Numbered list"><ListOrderedIcon className="h-4 w-4" /></EditorToggle>
      <EditorToggle pressed={editorState.isBlockquote} onClick={() => editor.chain().focus().toggleBlockquote().run()} label="Quote"><Quote className="h-4 w-4" /></EditorToggle>
      {editorState.isLink ? (
        <EditorToggle pressed onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()} label="Remove link"><UnlinkIcon className="h-4 w-4" /></EditorToggle>
      ) : (
        <LinkComponent editor={editor}>
          <EditorToggle pressed={false} onClick={() => undefined} label="Insert link"><LinkIcon className="h-4 w-4" /></EditorToggle>
        </LinkComponent>
      )}
    </TiptapBubbleMenu>
  );
}

function EditorToggle({ pressed, label, children, onClick }: { pressed: boolean; label: string; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      className={cn("inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs transition hover:bg-background", pressed ? "bg-background text-primary shadow-sm" : "text-muted-foreground")}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
