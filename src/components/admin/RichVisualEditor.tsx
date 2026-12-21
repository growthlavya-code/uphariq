"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
  RemoveFormatting,
  Minus,
} from "lucide-react";

/**
 * Shopify-style visual WYSIWYG rich text editor.
 * Users edit formatted text directly (headings, bold, lists, quotes, images, links)
 * without ever seeing or typing raw HTML tags.
 */
/** Removes scripts, frames, inline event handlers and javascript: URLs from HTML source input. */
export function sanitizeEditorHtml(html: string): { html: string; removed: number } {
  if (typeof document === "undefined") return { html, removed: 0 };
  const tpl = document.createElement("template");
  tpl.innerHTML = html || "";
  let removed = 0;
  tpl.content.querySelectorAll("script,iframe,object,embed,style,link,meta,form").forEach((n) => {
    n.remove();
    removed++;
  });
  tpl.content.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((a) => {
      if (/^on/i.test(a.name) || (/^(href|src|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) {
        el.removeAttribute(a.name);
        removed++;
      }
    });
  });
  return { html: tpl.innerHTML, removed };
}

export function RichVisualEditor({
  value,
  onChange,
  placeholder = "Start writing here...",
  minHeight = 220,
  allowHtmlSource = false,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  /** Shows an "Edit HTML" toggle for authorized users; output is sanitized when leaving source mode. */
  allowHtmlSource?: boolean;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string>(value || "");
  const [sourceMode, setSourceMode] = useState(false);
  const [sourceText, setSourceText] = useState("");
  const [sanitizeNote, setSanitizeNote] = useState("");

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastHtmlRef.current && el.innerHTML !== value) {
      el.innerHTML = value || "";
      lastHtmlRef.current = value || "";
    }
  }, [value, sourceMode]);

  const toggleSource = () => {
    if (!sourceMode) {
      setSourceText(editorRef.current?.innerHTML || value || "");
      setSanitizeNote("");
      setSourceMode(true);
      return;
    }
    const { html, removed } = sanitizeEditorHtml(sourceText);
    lastHtmlRef.current = "";
    onChange(html);
    setSanitizeNote(removed ? `Removed ${removed} unsafe element(s)/attribute(s) such as scripts or event handlers.` : "");
    setSourceMode(false);
  };

  const exec = (cmd: string, arg?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(cmd, false, arg);
    const next = el.innerHTML;
    lastHtmlRef.current = next;
    onChange(next);
  };

  const handleHeading = (tag: string) => {
    exec("formatBlock", tag);
  };

  const handleLink = () => {
    const url = window.prompt("Enter link URL (https://... or /collections/...):");
    if (url && url.trim()) exec("createLink", url.trim());
  };

  const handleImage = () => {
    const url = window.prompt("Enter image URL (https://...):");
    if (url && url.trim()) exec("insertImage", url.trim());
  };

  const btnClass =
    "p-1.5 rounded-md text-[#303030] hover:bg-[#e8e8e8] transition-colors flex items-center justify-center";

  return (
    <div className="border border-[#c9cccf] rounded-xl overflow-hidden bg-white focus-within:border-[#1a1a1a] transition-colors">
      {/* Shopify-style Visual Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 bg-[#f7f7f7] border-b border-[#e3e3e3]">
        <select
          aria-label="Text style"
          defaultValue="p"
          onChange={(e) => handleHeading(e.target.value)}
          className="text-xs font-medium text-[#303030] bg-transparent px-2 py-1 rounded hover:bg-[#e8e8e8] mr-1 outline-none"
        >
          <option value="p">Paragraph</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
        </select>

        <span className="w-px h-4 bg-[#d4d4d4] mx-1" />

        <button type="button" onClick={() => exec("bold")} className={btnClass} title="Bold">
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("italic")} className={btnClass} title="Italic">
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("underline")} className={btnClass} title="Underline">
          <Underline className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("strikeThrough")} className={btnClass} title="Strikethrough">
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-[#d4d4d4] mx-1" />

        <button type="button" onClick={() => exec("justifyLeft")} className={btnClass} title="Align Left">
          <AlignLeft className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("justifyCenter")} className={btnClass} title="Align Center">
          <AlignCenter className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("justifyRight")} className={btnClass} title="Align Right">
          <AlignRight className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-[#d4d4d4] mx-1" />

        <button type="button" onClick={() => exec("insertUnorderedList")} className={btnClass} title="Bullet List">
          <List className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("insertOrderedList")} className={btnClass} title="Numbered List">
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("formatBlock", "blockquote")} className={btnClass} title="Quote">
          <Quote className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("insertHorizontalRule")} className={btnClass} title="Divider">
          <Minus className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-[#d4d4d4] mx-1" />

        <button type="button" onClick={handleLink} className={btnClass} title="Insert Link">
          <Link2 className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={handleImage} className={btnClass} title="Insert Image">
          <ImageIcon className="w-3.5 h-3.5" />
        </button>

        <span className="w-px h-4 bg-[#d4d4d4] mx-1" />

        <button type="button" onClick={() => exec("undo")} className={btnClass} title="Undo">
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("redo")} className={btnClass} title="Redo">
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={() => exec("removeFormat")} className={btnClass} title="Clear Formatting">
          <RemoveFormatting className="w-3.5 h-3.5" />
        </button>
        {allowHtmlSource && (
          <button
            type="button"
            onClick={toggleSource}
            className="ml-auto text-xs font-semibold px-2 py-1 rounded-md text-[#176C78] hover:bg-[#e6f1f2]"
            title="Authorized users only. Unsafe code is removed automatically."
          >
            {sourceMode ? "Back to visual editor" : "Edit HTML"}
          </button>
        )}
      </div>

      {sanitizeNote && <div className="px-4 py-2 text-xs text-[#A26416] bg-[#fdf6eb] border-b border-[#ecd3ac]">{sanitizeNote}</div>}

      {sourceMode ? (
        <textarea
          aria-label="HTML source"
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          spellCheck={false}
          className="w-full px-4 py-3 font-mono text-xs text-[#18212A] outline-none bg-[#fbfcfd]"
          style={{ minHeight }}
        />
      ) : (
      /* Visual editable canvas */
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={() => {
          const next = editorRef.current?.innerHTML || "";
          lastHtmlRef.current = next;
          onChange(next);
        }}
        className="px-4 py-3 text-sm text-[#303030] leading-relaxed outline-none prose prose-sm max-w-none empty:before:content-[attr(data-placeholder)] empty:before:text-[#8a8a8a]"
        style={{ minHeight }}
      />
      )}
    </div>
  );
}
