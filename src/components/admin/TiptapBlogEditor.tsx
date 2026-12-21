"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Link2, Image as ImageIcon, Eye, Save } from "lucide-react";

export interface BlogPostRecord {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  category: string;
  status: string;
  seoTitle: string;
  seoDescription: string;
  primaryKeyword: string;
  noIndex: boolean;
}

export function TiptapBlogEditor({
  initialPost,
  onSaved,
  onCancel,
}: {
  initialPost?: BlogPostRecord | null;
  onSaved: (redirectCreated?: boolean) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<BlogPostRecord>(
    initialPost || {
      title: "",
      slug: "",
      excerpt: "",
      contentHtml: "<p>Write your Uphariq guide, Vastu advice, or gifting article here...</p>",
      featuredImage: "",
      category: "Devotional & Spiritual Guides",
      status: "DRAFT",
      seoTitle: "",
      seoDescription: "",
      primaryKeyword: "",
      noIndex: false,
    }
  );
  const [saving, setSaving] = useState(false);
  const [previewMobile, setPreviewMobile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      LinkExt.configure({ openOnClick: false }),
      ImageExt,
      Placeholder.configure({ placeholder: "Start writing your article..." }),
    ],
    content: form.contentHtml,
    onUpdate({ editor: ed }) {
      setForm((prev) => ({ ...prev, contentHtml: ed.getHTML() }));
    },
  });

  useEffect(() => {
    if (editor && initialPost && editor.getHTML() !== initialPost.contentHtml) {
      editor.commands.setContent(initialPost.contentHtml || "<p></p>");
    }
  }, [editor, initialPost]);

  const handleSave = async (statusOverride?: string) => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          status: statusOverride || form.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save blog post.");
        return;
      }
      onSaved(Boolean(data.redirectCreated));
    } finally {
      setSaving(false);
    }
  };

  const wordCount = form.contentHtml.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5ddd3] pb-4">
        <div>
          <h3 className="font-heading text-lg font-semibold">
            {form.id ? "Edit Blog Article" : "Create New Blog Article"}
          </h3>
          <p className="text-xs text-[#797068]">
            {wordCount} words · ~{Math.max(1, Math.round(wordCount / 200))} min read
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMobile((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs rounded-lg border border-[#dcd2c6] hover:bg-[#f3efe9]"
          >
            <Eye className="w-3.5 h-3.5" /> {previewMobile ? "Editor Mode" : "Mobile Preview"}
          </button>
          <button type="button" onClick={onCancel} className="px-3 py-2 text-xs text-[#797068]">
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("DRAFT")}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#23211f]"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("PUBLISHED")}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#23211f] text-white"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Publish"}
          </button>
        </div>
      </div>

      {error && <p className="text-xs text-red-700 bg-red-50 p-3 rounded-xl">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-[#e5ddd3] rounded-2xl p-5 space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#797068]">
              Post details &amp; content
            </h4>
            <div>
              <label className="block text-xs font-medium text-[#5b534b] mb-1">Article Title (H1)</label>
              <input
                value={form.title}
                onChange={(e) => {
                  const t = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: t,
                    slug: prev.id ? prev.slug : t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
                  }));
                }}
                placeholder="Article Headline (H1)"
                className="w-full text-base font-semibold px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl bg-white"
              />
            </div>

            {previewMobile ? (
              <div className="mx-auto w-[375px] border-4 border-[#23211f] rounded-[2rem] p-5 bg-white shadow-xl max-h-[540px] overflow-y-auto">
                <p className="text-[10px] uppercase tracking-widest text-[#8c6239]">{form.category}</p>
                <h1 className="font-editorial text-2xl font-semibold mt-1 mb-3">{form.title || "Untitled"}</h1>
                <div className="uphariq-prose text-xs" dangerouslySetInnerHTML={{ __html: form.contentHtml }} />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#5b534b] mb-1">Content</label>
                <div className="bg-white border border-[#dcd2c6] rounded-xl overflow-hidden">
                  {/* Tiptap Formatting Toolbar */}
                  {editor && (
                    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#e5ddd3] bg-[#faf8f5]">
                      <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className="p-1.5 rounded hover:bg-[#e5ddd3]" title="Bold"><Bold className="w-4 h-4" /></button>
                      <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className="p-1.5 rounded hover:bg-[#e5ddd3]" title="Italic"><Italic className="w-4 h-4" /></button>
                      <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className="p-1.5 rounded hover:bg-[#e5ddd3]" title="Heading 2"><Heading2 className="w-4 h-4" /></button>
                      <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className="p-1.5 rounded hover:bg-[#e5ddd3]" title="Heading 3"><Heading3 className="w-4 h-4" /></button>
                      <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className="p-1.5 rounded hover:bg-[#e5ddd3]" title="Bullet List"><List className="w-4 h-4" /></button>
                      <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className="p-1.5 rounded hover:bg-[#e5ddd3]" title="Numbered List"><ListOrdered className="w-4 h-4" /></button>
                      <button
                        type="button"
                        onClick={() => {
                          const url = window.prompt("Enter link URL:");
                          if (url) editor.chain().focus().setLink({ href: url }).run();
                        }}
                        className="p-1.5 rounded hover:bg-[#e5ddd3]"
                        title="Insert Link"
                      >
                        <Link2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const url = window.prompt("Enter image URL:");
                          if (url) editor.chain().focus().setImage({ src: url }).run();
                        }}
                        className="p-1.5 rounded hover:bg-[#e5ddd3]"
                        title="Insert Image"
                      >
                        <ImageIcon className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <EditorContent editor={editor} className="uphariq-prose p-4 min-h-[280px] focus:outline-none text-sm" />
                </div>
              </div>
            )}
          </div>

          {/* Panel 2: Excerpt */}
          <div className="bg-white border border-[#e5ddd3] rounded-2xl p-5 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#797068]">
              Excerpt
            </h4>
            <p className="text-xs text-[#797068]">
              Summary displayed on blog listing cards, homepage journal sections, and social previews.
            </p>
            <textarea
              rows={3}
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="Add a concise summary of the post..."
              className="w-full text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg"
            />
          </div>

          {/* Google Search Listing Preview (Section 11) */}
          <div className="bg-white border border-[#e5ddd3] rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#797068]">
              Search Engine Listing Preview (Google SERP)
            </h4>
            <div className="p-4 rounded-xl bg-[#faf8f5] border border-[#ece5dc] space-y-1">
              <p className="text-xs text-[#2c5e3b]">https://www.uphariq.com/blog/{form.slug || "article-handle"}</p>
              <p className="text-base font-medium text-[#1a0dab]">
                {form.seoTitle || form.title || "Article Meta Title | Uphariq"}
              </p>
              <p className="text-xs text-[#545454] line-clamp-2">
                {form.seoDescription || form.excerpt || "Write a compelling 140–155 character meta description for search engines."}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <input
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                placeholder="Meta Title (50–60 chars)"
                className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg"
              />
              <input
                value={form.primaryKeyword}
                onChange={(e) => setForm({ ...form, primaryKeyword: e.target.value })}
                placeholder="Primary Keyword"
                className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg"
              />
            </div>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              placeholder="Meta Description (120–155 chars)"
              className="w-full text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg"
            />
          </div>
        </div>

        {/* Sidebar Meta */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#e5ddd3] rounded-2xl p-4 space-y-3 text-xs">
            <h4 className="font-semibold text-sm text-[#23211f]">Article Settings</h4>
            <div>
              <label className="block text-[#797068] mb-1">URL Handle (auto-creates 301 if changed)</label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full px-3 py-2 border border-[#dcd2c6] rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-[#797068] mb-1">Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 border border-[#dcd2c6] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[#797068] mb-1">Featured Image URL</label>
              <input
                value={form.featuredImage}
                onChange={(e) => setForm({ ...form, featuredImage: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 border border-[#dcd2c6] rounded-lg"
              />
            </div>
            <label className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                checked={form.noIndex}
                onChange={(e) => setForm({ ...form, noIndex: e.target.checked })}
              />
              <span>Exclude from search indexing (noindex)</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
