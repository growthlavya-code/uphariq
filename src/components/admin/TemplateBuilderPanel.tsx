"use client";

import React, { useEffect, useState } from "react";
import {
  LayoutTemplate,
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Save,
  Monitor,
  Smartphone,
  AlertTriangle,
} from "lucide-react";

interface SectionBlock {
  id: string;
  type: string;
  label: string;
  enabled: boolean;
  settings: {
    width?: "contained" | "full";
    paddingY?: number;
    align?: "left" | "center";
    desktopVisible?: boolean;
    mobileVisible?: boolean;
    dataSource?: string;
  };
}

interface TemplateRecord {
  id: string;
  name: string;
  slug: string;
  type: "PRODUCT" | "COLLECTION" | "BLOG" | "PAGE";
  description: string;
  status: "PUBLISHED" | "DRAFT";
  isDefault: boolean;
  version: number;
  assignedCount?: number;
  sections: SectionBlock[];
  updatedAt: string;
}

const SECTION_LIBRARY: Record<string, { type: string; label: string }[]> = {
  PRODUCT: [
    { type: "product_hero", label: "Product Gallery, Price & Variants" },
    { type: "pincode_checker", label: "PIN Code Delivery & COD Checker" },
    { type: "spec_table", label: "Material & Dimensions Specification Table" },
    { type: "size_guide", label: "8×12 vs 12×18 Size Guide" },
    { type: "care_guide", label: "Care & Cleaning Instructions" },
    { type: "vastu_note", label: "Pooja Room & Vastu Placement Note" },
    { type: "customizer_crossword", label: "Family Crossword Live Customizer" },
    { type: "customizer_calendar", label: "Birthday Calendar Live Customizer" },
    { type: "customizer_love", label: "LOVE 4-Photo Collage Customizer" },
    { type: "faqs", label: "Product AEO FAQs Accordion" },
    { type: "reviews", label: "Genuine Verified Customer Reviews" },
    { type: "related_products", label: "Related Products & Bundle Savings" },
  ],
  COLLECTION: [
    { type: "hero_banner", label: "Collection Hero Banner" },
    { type: "breadcrumbs", label: "Breadcrumbs & Collection H1" },
    { type: "subcategories", label: "Subcategory Navigation Shortcuts" },
    { type: "sidebar_filters", label: "Collection Sidebar Pro Filters" },
    { type: "product_grid", label: "Crawlable Paginated Product Grid" },
    { type: "buying_guide", label: "Collection Buying Guide" },
    { type: "faqs", label: "Collection FAQs Accordion" },
    { type: "related_collections", label: "Related Collections" },
  ],
  BLOG: [
    { type: "article_header", label: "Article Header, Author & Reading Time" },
    { type: "key_takeaways", label: "Key Takeaways / Direct Answer Box" },
    { type: "toc_sidebar", label: "Sticky Table of Contents Sidebar" },
    { type: "article_body", label: "Rich Text Body + Embedded Products" },
    { type: "comparison_table", label: "Comparison Table Block" },
    { type: "faqs", label: "Article FAQs Block" },
    { type: "related_products", label: "Recommended Uphariq Frames" },
  ],
  PAGE: [
    { type: "page_header", label: "Page H1 & Breadcrumbs" },
    { type: "rich_text", label: "Structured Content Section" },
    { type: "b2b_enquiry", label: "Corporate Enquiry Form" },
    { type: "faqs", label: "Help Center FAQ Accordion" },
  ],
};

export function TemplateBuilderPanel({
  initialType = "PRODUCT",
  cardClass,
  mutedClass,
  notify,
}: {
  initialType?: "PRODUCT" | "COLLECTION" | "BLOG" | "PAGE";
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  const [typeFilter, setTypeFilter] = useState<"PRODUCT" | "COLLECTION" | "BLOG" | "PAGE">(initialType);
  const [templates, setTemplates] = useState<TemplateRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [draft, setDraft] = useState<TemplateRecord | null>(null);
  const [addSecType, setAddSecType] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const load = async (t: string) => {
    const res = await fetch(`/api/admin/templates?type=${t}`);
    if (res.ok) {
      const d = await res.json();
      const list: TemplateRecord[] = d.templates || [];
      setTemplates(list);
      const target = list.find((x) => x.id === selectedId) || list[0] || null;
      if (target) {
        setSelectedId(target.id);
        setDraft(JSON.parse(JSON.stringify(target)));
      } else {
        setDraft(null);
      }
    }
  };

  useEffect(() => {
    load(typeFilter);
    setAddSecType(SECTION_LIBRARY[typeFilter]?.[0]?.type || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter]);

  const moveSection = (idx: number, delta: number) => {
    if (!draft) return;
    const target = idx + delta;
    if (target < 0 || target >= draft.sections.length) return;
    const next = [...draft.sections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setDraft({ ...draft, sections: next });
  };

  const addSection = () => {
    if (!draft || !addSecType) return;
    const def = (SECTION_LIBRARY[draft.type] || []).find((x) => x.type === addSecType);
    const block: SectionBlock = {
      id: `sec_${Date.now().toString(36)}`,
      type: addSecType,
      label: def?.label || addSecType,
      enabled: true,
      settings: { desktopVisible: true, mobileVisible: true, width: "contained" },
    };
    setDraft({ ...draft, sections: [...draft.sections, block] });
    notify(`Added "${block.label}" block — click Publish Template to apply.`);
  };

  const saveTemplate = async (statusOverride?: "PUBLISHED" | "DRAFT") => {
    if (!draft) return;
    setSaving(true);
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save",
        template: { ...draft, status: statusOverride || draft.status },
      }),
    });
    const d = await res.json();
    setSaving(false);
    if (!res.ok) notify(d.error || "Failed to save template");
    else {
      notify(statusOverride === "PUBLISHED" ? `Template "${draft.name}" published (v${draft.version + 1})!` : "Template draft saved!");
      load(typeFilter);
    }
  };

  const duplicateTemplate = async (id: string) => {
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", templateId: id }),
    });
    if (res.ok) {
      notify("Template duplicated as new Draft!");
      load(typeFilter);
    }
  };

  const deleteTemplate = async (id: string) => {
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", templateId: id }),
    });
    const d = await res.json();
    if (!res.ok) notify(d.error || "Cannot delete template");
    else {
      notify("Template deleted.");
      setSelectedId("");
      load(typeFilter);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["PRODUCT", "COLLECTION", "BLOG", "PAGE"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTypeFilter(t);
                setSelectedId("");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                typeFilter === t ? "bg-[#23211f] text-white" : "border border-inherit"
              }`}
            >
              <LayoutTemplate className="w-3.5 h-3.5" /> {t} Templates
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            const fresh: TemplateRecord = {
              id: "",
              name: `New ${typeFilter} Template`,
              slug: `new-${typeFilter.toLowerCase()}-${Date.now().toString().slice(-3)}`,
              type: typeFilter,
              description: "Custom reusable storefront template.",
              status: "DRAFT",
              isDefault: false,
              version: 1,
              sections: (SECTION_LIBRARY[typeFilter] || []).slice(0, 3).map((s, i) => ({
                id: `n_${i}`,
                type: s.type,
                label: s.label,
                enabled: true,
                settings: { desktopVisible: true, mobileVisible: true },
              })),
              updatedAt: new Date().toISOString(),
            };
            setDraft(fresh);
          }}
          className="px-4 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Create {typeFilter} Template
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Template Registry List */}
        <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-2 ${cardClass}`}>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8c6239] px-1">
            {typeFilter} Template Library ({templates.length})
          </p>
          {templates.map((t) => (
            <div
              key={t.id}
              onClick={() => {
                setSelectedId(t.id);
                setDraft(JSON.parse(JSON.stringify(t)));
              }}
              className={`p-3 rounded-xl border cursor-pointer text-xs space-y-1 transition-colors ${
                draft?.id === t.id ? "border-[#8c6239] bg-[#f7f2eb] text-[#23211f]" : "border-inherit"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate">{t.name}</strong>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${t.status === "PUBLISHED" ? "bg-[#2c5e3b] text-white" : "bg-[#f3efe9] text-[#5b534b]"}`}>
                  v{t.version}
                </span>
              </div>
              <p className="text-[11px] opacity-75 line-clamp-2">{t.description}</p>
              <div className="flex items-center justify-between text-[10px] pt-1 opacity-70">
                <span>{t.sections.length} sections · {t.isDefault ? "Default" : `${t.assignedCount || 0} assigned`}</span>
                <span className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => duplicateTemplate(t.id)} title="Duplicate"><Copy className="w-3 h-3" /></button>
                  {!t.isDefault && <button type="button" onClick={() => deleteTemplate(t.id)} className="text-red-600" title="Delete"><Trash2 className="w-3 h-3" /></button>}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Visual Section Builder */}
        <div className="lg:col-span-8">
          {draft ? (
            <div className={`rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-inherit">
                <div className="flex-1 min-w-[220px] space-y-2">
                  <input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="w-full font-heading text-base font-semibold px-3 py-1.5 rounded-lg border border-inherit bg-transparent"
                  />
                  <input
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    placeholder="Template description"
                    className="w-full text-xs px-3 py-1.5 rounded-lg border border-inherit bg-transparent"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveTemplate("DRAFT")}
                    className="px-3.5 py-2 rounded-xl border border-inherit font-semibold"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveTemplate("PUBLISHED")}
                    className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" /> Publish Template
                  </button>
                </div>
              </div>

              {(draft.assignedCount || 0) > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-2 text-[11px]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Publishing updates will automatically apply to all <strong>{draft.assignedCount}</strong> assigned {draft.type.toLowerCase()} resource(s) without erasing their content.
                </div>
              )}

              {/* Add Section Bar */}
              <div className="flex flex-wrap gap-2 items-center p-3 rounded-xl bg-[#f7f2eb] border border-[#e3d6c6] text-[#23211f]">
                <select
                  value={addSecType}
                  onChange={(e) => setAddSecType(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-[#d6cbc0] bg-white"
                >
                  {(SECTION_LIBRARY[draft.type] || []).map((s) => (
                    <option key={s.type} value={s.type}>{s.label}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addSection}
                  className="px-4 py-2 rounded-lg bg-[#23211f] text-white font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section
                </button>
              </div>

              {/* Section Stack */}
              <div className="space-y-2">
                {draft.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                      sec.enabled ? "border-inherit" : "border-dashed opacity-55"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{idx + 1}. {sec.label}</p>
                      <p className={`text-[10px] font-mono ${mutedClass}`}>{sec.type}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            sections: draft.sections.map((x, i) =>
                              i === idx ? { ...x, settings: { ...x.settings, desktopVisible: x.settings.desktopVisible === false } } : x
                            ),
                          })
                        }
                        title="Toggle Desktop Visibility"
                        className={`p-1.5 rounded border ${sec.settings.desktopVisible !== false ? "border-[#2c5e3b] text-[#2c5e3b]" : "opacity-40 border-inherit"}`}
                      >
                        <Monitor className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            sections: draft.sections.map((x, i) =>
                              i === idx ? { ...x, settings: { ...x.settings, mobileVisible: x.settings.mobileVisible === false } } : x
                            ),
                          })
                        }
                        title="Toggle Mobile Visibility"
                        className={`p-1.5 rounded border ${sec.settings.mobileVisible !== false ? "border-[#2c5e3b] text-[#2c5e3b]" : "opacity-40 border-inherit"}`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} className="p-1.5 rounded border border-inherit disabled:opacity-30"><ArrowUp className="w-3 h-3" /></button>
                      <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === draft.sections.length - 1} className="p-1.5 rounded border border-inherit disabled:opacity-30"><ArrowDown className="w-3 h-3" /></button>
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, sections: draft.sections.map((x, i) => (i === idx ? { ...x, enabled: !x.enabled } : x)) })}
                        className="p-1.5 rounded border border-inherit"
                        title={sec.enabled ? "Hide Section" : "Show Section"}
                      >
                        {sec.enabled ? <Eye className="w-3.5 h-3.5 text-[#2c5e3b]" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, sections: draft.sections.filter((_, i) => i !== idx) })}
                        className="p-1.5 rounded border border-inherit text-red-600"
                        title="Remove Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className={`rounded-2xl border p-10 text-center text-xs ${cardClass} ${mutedClass}`}>
              Select a template from the left library to customize its sections.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
