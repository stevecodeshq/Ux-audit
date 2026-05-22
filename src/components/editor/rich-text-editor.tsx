"use client";

import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Unlink } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function ToolbarButton({
  active,
  onClick,
  icon: Icon,
  label
}: {
  active?: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-2xl transition",
        active
          ? "bg-slate-950 text-white"
          : "bg-white/80 text-slate-600 hover:bg-slate-100"
      )}
      onClick={onClick}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export function RichTextEditor({
  content,
  onChange
}: {
  content: string;
  onChange: (value: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3]
        }
      }),
      Link.configure({
        openOnClick: false,
        autolink: true
      }),
      Placeholder.configure({
        placeholder:
          "Draft the article here. Structure it around the brief, then watch the audit panel update as you work."
      })
    ],
    content,
    editorProps: {
      attributes: {
        class:
          "prose-content min-h-[520px] max-w-none rounded-[28px] px-6 py-6 outline-none"
      }
    },
    onUpdate({ editor: currentEditor }) {
      onChange(currentEditor.getHTML());
    }
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    if (editor.getHTML() !== content) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);

  if (!editor) {
    return (
      <Card className="p-6">
        <p className="text-sm text-slate-500">Loading editor...</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-white/70 px-4 py-4">
        <ToolbarButton
          label="Bold"
          active={editor.isActive("bold")}
          icon={Bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <ToolbarButton
          label="Italic"
          active={editor.isActive("italic")}
          icon={Italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <ToolbarButton
          label="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          icon={Heading2}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        />
        <ToolbarButton
          label="Heading 3"
          active={editor.isActive("heading", { level: 3 })}
          icon={Heading3}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        />
        <ToolbarButton
          label="Bullet list"
          active={editor.isActive("bulletList")}
          icon={List}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <ToolbarButton
          label="Ordered list"
          active={editor.isActive("orderedList")}
          icon={ListOrdered}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
        <ToolbarButton
          label="Quote"
          active={editor.isActive("blockquote")}
          icon={Quote}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
        <ToolbarButton
          label="Add link"
          active={editor.isActive("link")}
          icon={Link2}
          onClick={() => {
            const url = window.prompt("Paste the link URL");
            if (!url) {
              return;
            }
            editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
          }}
        />
        <ToolbarButton
          label="Remove link"
          icon={Unlink}
          onClick={() => editor.chain().focus().unsetLink().run()}
        />
        <div className="ml-auto">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          >
            Clear formatting
          </Button>
        </div>
      </div>
      <EditorContent editor={editor} />
    </Card>
  );
}
