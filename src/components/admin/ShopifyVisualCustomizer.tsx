"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Monitor,
  Smartphone,
  RefreshCw,
  Save,
  ExternalLink,
  Layers,
} from "lucide-react";

export interface HomepageSectionItem {
  id: string;
  key: string;
  type: string;
  title: string;
  subtitle: string | null;
  isVisible: boolean;
  sortOrder: number;
  status?: string;
  config?: Record<string, unknown>;
}

const SECTION_TEMPLATES = [
  { type: "PROMO_BANNER", label: "Promotional Campaign Banner", defaultTitle: "Festive Wall Art Sale — Extra 10% Off with WELCOME10" },
  { type: "FEATURED_COLLECTIONS", label: "Featured Collection Showcase", defaultTitle: "Curated Indian Gifting Collections" },
  { type: "TRUST_PILLARS", label: "Verified Brand Trust Pillars", defaultTitle: "Why Indian Homes Choose Uphariq" },
  { type: "OCCASION_GIFTS", label: "Shop by Occasion Strip", defaultTitle: "Gifts for Every Celebration" },
  { type: "FAQ_SECTION", label: "AEO Question & Answer Block", defaultTitle: "Common Questions Before You Order" },
];

export function ShopifyVisualCustomizer({
  sections,
  cardClass,
  mutedClass,
  notify,
  onReload,
}: {
  sections: HomepageSectionItem[];
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
  onReload: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(sections[0]?.id || "");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [previewKey, setPreviewKey] = useState(0);
  const [addingBlock, setAddingBlock] = useState(false);
  const [newBlockType, setNewBlockType] = useState(SECTION_TEMPLATES[0].type);
  const [newBlockTitle, setNewBlockTitle] = useState(SECTION_TEMPLATES[0].defaultTitle);
  const [saving, setSaving] = useState(false);

  const selected = sections.find((s) => s.id === selectedId) || sections[0];
  const [draft, setDraft] = useState<{
    id: string;
    title: string;
    subtitle: string;
    ctaText: string;
    ctaHref: string;
    desktopBanner: string;
    status: string;
  } | null>(null);

  const activeDraft =
    draft && selected && draft.id === selected.id
      ? draft
      : selected
      ? {
          id: selected.id,
          title: selected.title,
          subtitle: selected.subtitle || "",
          ctaText: String((selected.config as Record<string, string>)?.ctaText || "Shop Now"),
          ctaHref: String((selected.config as Record<string, string>)?.ctaHref || "/shop"),
          desktopBanner: String((selected.config as Record<string, string>)?.desktopBanner || ""),
          status: selected.status || "PUBLISHED",
        }
      : null;

  const moveSection = async (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    const reorder = copy.map((s, i) => ({ id: s.id, sortOrder: i + 1 }));
    await fetch("/api/admin/homepage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorder }),
    });
    notify("Section order updated live!");
    onReload();
    setPreviewKey((k) => k + 1);
  };

  const toggleVisibility = async (sec: HomepageSectionItem) => {
    await fetch("/api/admin/homepage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sec.id, isVisible: !sec.isVisible }),
    });
    notify(`${sec.type} is now ${!sec.isVisible ? "visible" : "hidden"}`);
    onReload();
    setPreviewKey((k) => k + 1);
  };

  const saveSelected = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !activeDraft) return;
    setSaving(true);
    const res = await fetch("/api/admin/homepage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selected.id,
        title: activeDraft.title,
        subtitle: activeDraft.subtitle,
        status: activeDraft.status,
        config: {
          ...(selected.config || {}),
          ctaText: activeDraft.ctaText,
          ctaHref: activeDraft.ctaHref,
          ...(activeDraft.desktopBanner ? { desktopBanner: activeDraft.desktopBanner } : {}),
        },
      }),
    });
    setSaving(false);
    if (res.ok) {
      notify("Homepage section published & live preview refreshed!");
      onReload();
      setPreviewKey((k) => k + 1);
    }
  };

  const addSection = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/homepage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: newBlockType,
        title: newBlockTitle,
        subtitle: "Editable promotional block managed from Uphariq Visual Customizer.",
        config: { ctaText: "Explore Collection", ctaHref: "/collections" },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setAddingBlock(false);
      if (data.section?.id) setSelectedId(data.section.id);
      notify("New section block added to homepage!");
      onReload();
      setPreviewKey((k) => k + 1);
    }
  };

  const deleteSection = async (id: string) => {
    const res = await fetch(`/api/admin/homepage?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      notify("Section removed from homepage");
      setSelectedId("");
      onReload();
      setPreviewKey((k) => k + 1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Shopify Theme Editor Toolbar */}
      <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardClass}`}>
        <div className="flex items-center gap-2.5">
          <Layers className="w-4 h-4 text-[#8c6239]" />
          <div>
            <h2 className="font-heading text-sm font-semibold">Online Store 2.0 Visual Theme Customizer</h2>
            <p className={`text-[11px] ${mutedClass}`}>
              Reorder sections, toggle visibility, edit banners/CTAs, and preview live on Desktop or Mobile.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-inherit p-0.5">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 ${viewport === "desktop" ? "bg-[#23211f] text-white" : ""}`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 ${viewport === "mobile" ? "bg-[#23211f] text-white" : ""}`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPreviewKey((k) => k + 1)}
            className="px-3 py-1.5 rounded-xl border border-inherit text-xs inline-flex items-center gap-1"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Preview
          </button>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-xl bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1"
          >
            Open Live <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* 3-Column Shopify Customizer Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Section Outline Tree */}
        <div className={`xl:col-span-4 rounded-2xl border p-4 space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8c6239]">
              Homepage Sections ({sections.length})
            </span>
            <button
              type="button"
              onClick={() => setAddingBlock((v) => !v)}
              className="text-xs px-2.5 py-1 rounded-lg bg-[#23211f] text-white font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> Add Section
            </button>
          </div>

          {addingBlock && (
            <form onSubmit={addSection} className="p-3 rounded-xl border border-[#8c6239] space-y-2 text-xs">
              <p className="font-semibold">Add Reusable Section Block</p>
              <select
                value={newBlockType}
                onChange={(e) => {
                  const t = SECTION_TEMPLATES.find((x) => x.type === e.target.value);
                  setNewBlockType(e.target.value);
                  if (t) setNewBlockTitle(t.defaultTitle);
                }}
                className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
              >
                {SECTION_TEMPLATES.map((t) => (
                  <option key={t.type} value={t.type}>{t.label}</option>
                ))}
              </select>
              <input
                required
                value={newBlockTitle}
                onChange={(e) => setNewBlockTitle(e.target.value)}
                placeholder="Section Headline"
                className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
              />
              <div className="flex gap-2">
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold">Add Block</button>
                <button type="button" onClick={() => setAddingBlock(false)} className="px-3 py-1.5 rounded-lg border border-inherit">Cancel</button>
              </div>
            </form>
          )}

          <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                onClick={() => {
                  setSelectedId(sec.id);
                  setDraft(null);
                }}
                className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-2 text-xs transition-colors ${
                  selected?.id === sec.id ? "border-[#8c6239] bg-[#f7f2eb] text-[#23211f]" : "border-inherit"
                }`}
              >
                <div className="min-w-0">
                  <p className="font-semibold truncate">{sec.title}</p>
                  <p className="text-[10px] font-mono opacity-70">{sec.type}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} className="p-1 rounded hover:bg-black/5 disabled:opacity-30" title="Move Up">
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === sections.length - 1} className="p-1 rounded hover:bg-black/5 disabled:opacity-30" title="Move Down">
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button type="button" onClick={() => toggleVisibility(sec)} className="p-1 rounded hover:bg-black/5" title={sec.isVisible ? "Hide Section" : "Show Section"}>
                    {sec.isVisible ? <Eye className="w-3.5 h-3.5 text-[#2c5e3b]" /> : <EyeOff className="w-3.5 h-3.5 opacity-40" />}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Section Inspector Form */}
          {selected && activeDraft && (
            <form onSubmit={saveSelected} className="pt-3 border-t border-inherit space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#8c6239]">Editing: {selected.type}</span>
                {sections.length > 3 && (
                  <button
                    type="button"
                    onClick={() => deleteSection(selected.id)}
                    className="text-[11px] text-red-600 inline-flex items-center gap-1 hover:underline"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>
              <label className="block space-y-1">
                <span className="text-[11px] opacity-75">Heading</span>
                <input
                  required
                  value={activeDraft.title}
                  onChange={(e) => setDraft({ ...activeDraft, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-inherit bg-transparent font-medium"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] opacity-75">Subtitle / Description</span>
                <textarea
                  rows={2}
                  value={activeDraft.subtitle}
                  onChange={(e) => setDraft({ ...activeDraft, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-inherit bg-transparent"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="text-[11px] opacity-75">CTA Label</span>
                  <input
                    value={activeDraft.ctaText}
                    onChange={(e) => setDraft({ ...activeDraft, ctaText: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] opacity-75">CTA Link</span>
                  <input
                    value={activeDraft.ctaHref}
                    onChange={(e) => setDraft({ ...activeDraft, ctaHref: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-[11px] opacity-75">Banner Image URL (optional)</span>
                <input
                  value={activeDraft.desktopBanner}
                  onChange={(e) => setDraft({ ...activeDraft, desktopBanner: e.target.value })}
                  placeholder="/brand/hero-desktop.jpg or https://..."
                  className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
                />
              </label>
              <div className="flex items-center justify-between pt-1">
                <select
                  value={activeDraft.status}
                  onChange={(e) => setDraft({ ...activeDraft, status: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
                >
                  <option value="PUBLISHED">Published Live</option>
                  <option value="DRAFT">Save as Draft</option>
                </select>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Publish Section"}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: Live Split-Screen Storefront Preview */}
        <div className={`xl:col-span-8 rounded-2xl border p-4 ${cardClass}`}>
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold">Live Storefront Preview ({viewport === "mobile" ? "390px Mobile" : "Desktop Full"})</span>
            <span className={`font-mono text-[11px] ${mutedClass}`}>/ (real SSR homepage)</span>
          </div>
          <div className="bg-[#f3efe9] rounded-xl p-3 flex justify-center overflow-hidden border border-inherit">
            <iframe
              key={previewKey}
              src="/"
              title="Live Uphariq Homepage Preview"
              className="bg-white rounded-lg border border-[#d6cbc0] shadow-sm transition-all duration-300"
              style={{
                width: viewport === "mobile" ? "390px" : "100%",
                height: "680px",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
