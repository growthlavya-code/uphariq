"use client";

import React, { useEffect, useState } from "react";
import { Save, Plus, Trash2, Copy, ArrowLeft, Image as ImageIcon, HelpCircle, Zap } from "lucide-react";
import { RichVisualEditor } from "./RichVisualEditor";

interface VariantDraft {
  id?: string;
  title: string;
  sku: string;
  price: string;
  compareAtPrice: string;
  stockQuantity: string;
  imageUrl: string;
}

interface MediaDraft {
  url: string;
  altText: string;
}

interface FaqDraft {
  question: string;
  answer: string;
}

export function ProductEditorPanel({
  productId,
  categories,
  collections,
  cardClass,
  mutedClass,
  onBack,
  onSaved,
}: {
  productId: string;
  categories: { id: string; name: string }[];
  collections: { id: string; title: string; slug: string }[];
  cardClass: string;
  mutedClass: string;
  onBack: () => void;
  onSaved: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    shortDescription: "",
    descriptionHtml: "",
    sku: "",
    barcodeGtin: "",
    categoryId: "",
    regularPrice: "599",
    salePrice: "",
    costPrice: "",
    taxRate: "12",
    material: "",
    color: "",
    sizeSummary: "",
    status: "ACTIVE",
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    personalizationEnabled: true,
    tagsText: "",
    seoTitle: "",
    seoDescription: "",
    canonicalUrl: "",
    noIndex: false,
  });
  const [collectionIds, setCollectionIds] = useState<string[]>([]);
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [media, setMedia] = useState<MediaDraft[]>([]);
  const [faqs, setFaqs] = useState<FaqDraft[]>([]);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [newImgAlt, setNewImgAlt] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${productId}`)
      .then((r) => r.json())
      .then((d) => {
        const p = d.product;
        if (!p) return;
        const pConf = p.personalizationConfig as { enabled?: boolean } | null;
        setForm({
          title: p.title || "",
          slug: p.slug || "",
          shortDescription: p.shortDescription || "",
          descriptionHtml: p.descriptionHtml || "",
          sku: p.sku || "",
          barcodeGtin: p.barcodeGtin || "",
          categoryId: p.categoryId || "",
          regularPrice: String(p.regularPrice ?? 599),
          salePrice: p.salePrice != null ? String(p.salePrice) : "",
          costPrice: p.costPrice != null ? String(p.costPrice) : "",
          taxRate: String(p.taxRate ?? 12),
          material: p.material || "",
          color: p.color || "",
          sizeSummary: p.sizeSummary || "",
          status: p.status || "ACTIVE",
          isFeatured: Boolean(p.isFeatured),
          isBestSeller: Boolean(p.isBestSeller),
          isNewArrival: Boolean(p.isNewArrival),
          personalizationEnabled: Boolean(pConf?.enabled),
          tagsText: (p.tags || []).join(", "),
          seoTitle: p.seoTitle || "",
          seoDescription: p.seoDescription || "",
          canonicalUrl: p.canonicalUrl || "",
          noIndex: Boolean(p.noIndex),
        });
        setCollectionIds((p.collections || []).map((c: { collection: { id: string } }) => c.collection.id));
        setVariants(
          (p.variants || []).map((v: { id: string; title: string; sku: string; price: string | number; compareAtPrice: string | number | null; stockQuantity: number; imageUrl: string | null }) => ({
            id: v.id,
            title: v.title,
            sku: v.sku,
            price: String(v.price),
            compareAtPrice: v.compareAtPrice != null ? String(v.compareAtPrice) : "",
            stockQuantity: String(v.stockQuantity),
            imageUrl: v.imageUrl || "",
          }))
        );
        setMedia(
          (p.media || []).map((m: { url: string; altText: string | null }) => ({
            url: m.url,
            altText: m.altText || p.title,
          }))
        );
        setFaqs(
          (p.faqs || []).map((f: { question: string; answer: string }) => ({
            question: f.question,
            answer: f.answer,
          }))
        );
      })
      .finally(() => setLoading(false));
  }, [productId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          slug: form.slug,
          shortDescription: form.shortDescription,
          descriptionHtml: form.descriptionHtml,
          sku: form.sku,
          barcodeGtin: form.barcodeGtin || null,
          categoryId: form.categoryId || null,
          regularPrice: Number(form.regularPrice),
          salePrice: form.salePrice ? Number(form.salePrice) : null,
          costPrice: form.costPrice ? Number(form.costPrice) : null,
          taxRate: Number(form.taxRate),
          material: form.material,
          color: form.color,
          sizeSummary: form.sizeSummary,
          status: form.status,
          isFeatured: form.isFeatured,
          isBestSeller: form.isBestSeller,
          isNewArrival: form.isNewArrival,
          personalizationConfig: {
            enabled: form.personalizationEnabled,
            fields: form.personalizationEnabled
              ? [
                  { key: "giftMessage", label: "Complimentary Gift Note", extraPrice: 0 },
                  { key: "customName", label: "Custom Name / Date Plaque (+₹99)", extraPrice: 99 },
                ]
              : [],
          },
          tags: form.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
          seoTitle: form.seoTitle,
          seoDescription: form.seoDescription,
          canonicalUrl: form.canonicalUrl || null,
          noIndex: form.noIndex,
          collectionIds,
          variants: variants.map((v) => ({
            id: v.id,
            title: v.title,
            sku: v.sku,
            price: Number(v.price),
            compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
            stockQuantity: Number(v.stockQuantity),
            imageUrl: v.imageUrl || null,
          })),
          media,
          faqs,
        }),
      });
      if (res.ok) {
        onSaved("Product, variants, media, collections & SEO saved live!");
      } else {
        const d = await res.json();
        onSaved(d.error || "Save failed");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDuplicate = async () => {
    const res = await fetch(`/api/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate" }),
    });
    if (res.ok) onSaved("Product duplicated as Draft!");
  };

  if (loading) return <p className="text-xs">Loading full Shopify product editor...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-inherit">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-inherit">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
          </button>
          <h2 className="font-heading text-base font-semibold truncate max-w-lg">{form.title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleDuplicate} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-inherit text-xs font-medium">
            <Copy className="w-3.5 h-3.5" /> Duplicate
          </button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#23211f] text-white text-xs font-semibold">
            <Save className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-5">
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <h3 className="font-semibold text-sm">Title &amp; Description</h3>
            <div>
              <label className={`block mb-1 ${mutedClass}`}>Product Title (H1)</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent text-sm font-medium" />
            </div>
            <div>
              <label className={`block mb-1 ${mutedClass}`}>Short Summary</label>
              <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            </div>
            <div>
              <label className={`block mb-1.5 font-medium ${mutedClass}`}>Description</label>
              <RichVisualEditor
                value={form.descriptionHtml}
                onChange={(html) => setForm({ ...form, descriptionHtml: html })}
                placeholder="Write product story, material details, ideal rooms, and gifting benefits..."
                minHeight={220}
              />
            </div>
          </div>

          {/* Media Gallery */}
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <h3 className="font-semibold text-sm flex items-center gap-1.5"><ImageIcon className="w-4 h-4 text-[#8c6239]" /> Product Media Gallery ({media.length})</h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {media.map((m, idx) => (
                <div key={idx} className="relative rounded-xl border border-inherit overflow-hidden group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.altText} className="w-full aspect-square object-cover" />
                  <button
                    type="button"
                    onClick={() => setMedia((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute top-1 right-1 bg-black/75 text-white p-1 rounded-full"
                    title="Remove image"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                  {idx === 0 && <span className="absolute bottom-1 left-1 bg-black/75 text-white text-[9px] px-1.5 py-0.5 rounded">Primary</span>}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
              <input value={newImgUrl} onChange={(e) => setNewImgUrl(e.target.value)} placeholder="Add Image URL (https://...)" className="sm:col-span-2 px-3 py-2 border border-inherit rounded-lg bg-transparent" />
              <input value={newImgAlt} onChange={(e) => setNewImgAlt(e.target.value)} placeholder="SEO ALT Text" className="sm:col-span-2 px-3 py-2 border border-inherit rounded-lg bg-transparent" />
              <button
                type="button"
                onClick={() => {
                  if (!newImgUrl.trim()) return;
                  setMedia((prev) => [...prev, { url: newImgUrl.trim(), altText: newImgAlt.trim() || form.title }]);
                  setNewImgUrl("");
                  setNewImgAlt("");
                }}
                className="inline-flex items-center justify-center gap-1 bg-[#8c6239] text-white rounded-lg py-2 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Media
              </button>
            </div>
          </div>

          {/* Variants Manager + Shopify Option Matrix Generator */}
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-sm">Variants (Sizes / Finishes / Pricing / Stock)</h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const sizes = ["8×12 inch", "12×18 inch"];
                    const finishes = ["Matte Black", "Teak Wood"];
                    const base = Number(form.salePrice || form.regularPrice || 599);
                    const generated = sizes.flatMap((sz, si) =>
                      finishes.map((fn, fi) => ({
                        title: `${sz} / ${fn}`,
                        sku: `${form.sku || "UPH"}-${si + 1}${fi + 1}`,
                        price: String(base + si * 250 + fi * 50),
                        compareAtPrice: String(base + si * 250 + fi * 50 + 200),
                        stockQuantity: "25",
                        imageUrl: "",
                      }))
                    );
                    setVariants(generated);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#8c6239] text-[#8c6239] font-semibold"
                >
                  <Zap className="w-3.5 h-3.5" /> Auto-Generate Size × Finish Matrix
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      { title: "12x18 inch", sku: `${form.sku || "UPH"}-V${prev.length + 1}`, price: form.regularPrice, compareAtPrice: "", stockQuantity: "25", imageUrl: "" },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Variant
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-xl border border-inherit items-center">
                  <input value={v.title} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))} placeholder="Variant Option" className="sm:col-span-4 px-2.5 py-1.5 border border-inherit rounded bg-transparent" />
                  <input value={v.sku} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, sku: e.target.value } : x)))} placeholder="SKU" className="sm:col-span-3 px-2.5 py-1.5 border border-inherit rounded bg-transparent font-mono" />
                  <input type="number" value={v.price} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, price: e.target.value } : x)))} placeholder="₹ Price" className="sm:col-span-2 px-2.5 py-1.5 border border-inherit rounded bg-transparent" />
                  <input type="number" value={v.stockQuantity} onChange={(e) => setVariants((p) => p.map((x, i) => (i === idx ? { ...x, stockQuantity: e.target.value } : x)))} placeholder="Stock" className="sm:col-span-2 px-2.5 py-1.5 border border-inherit rounded bg-transparent" />
                  <button type="button" onClick={() => setVariants((p) => p.filter((_, i) => i !== idx))} className="sm:col-span-1 text-red-600 flex justify-center" title="Delete variant">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Product FAQs */}
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm flex items-center gap-1.5"><HelpCircle className="w-4 h-4 text-[#8c6239]" /> Product AEO FAQs</h3>
              <button
                type="button"
                onClick={() => setFaqs((p) => [...p, { question: "", answer: "" }])}
                className="px-3 py-1 rounded-lg border border-inherit font-medium"
              >
                + Add FAQ
              </button>
            </div>
            {faqs.map((f, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-inherit space-y-2">
                <div className="flex gap-2">
                  <input value={f.question} onChange={(e) => setFaqs((p) => p.map((x, i) => (i === idx ? { ...x, question: e.target.value } : x)))} placeholder="Question" className="flex-1 px-2.5 py-1.5 border border-inherit rounded bg-transparent font-medium" />
                  <button type="button" onClick={() => setFaqs((p) => p.filter((_, i) => i !== idx))} className="text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
                <textarea rows={2} value={f.answer} onChange={(e) => setFaqs((p) => p.map((x, i) => (i === idx ? { ...x, answer: e.target.value } : x)))} placeholder="Verified Answer" className="w-full px-2.5 py-1.5 border border-inherit rounded bg-transparent" />
              </div>
            ))}
          </div>

          {/* Search Engine Listing */}
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <h3 className="font-semibold text-sm">Search Engine Listing (Google SERP)</h3>
            <div className="p-3 rounded-xl border border-inherit space-y-0.5">
              <p className="text-[11px] text-[#2c5e3b]">https://www.uphariq.com/products/{form.slug}</p>
              <p className="text-sm font-semibold text-[#1a0dab]">{form.seoTitle || form.title}</p>
              <p className={`text-[11px] line-clamp-2 ${mutedClass}`}>{form.seoDescription || form.shortDescription}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="URL Handle (auto-301 on change)" className="px-3 py-2 border border-inherit rounded-lg bg-transparent font-mono" />
              <input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="Meta Title" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            </div>
            <textarea rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} placeholder="Meta Description" className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          </div>
        </div>

        {/* Right Organization Column (Shopify-style) */}
        <div className="lg:col-span-4 space-y-5 text-xs">
          <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
            <h3 className="font-semibold text-sm">Status &amp; Visibility</h3>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent">
              <option value="ACTIVE" className="text-black">Active (Published)</option>
              <option value="DRAFT" className="text-black">Draft (Hidden)</option>
              <option value="SCHEDULED" className="text-black">Scheduled</option>
              <option value="ARCHIVED" className="text-black">Archived</option>
            </select>
            <div className="pt-2 border-t border-inherit space-y-1.5">
              <label className={`block text-[11px] font-semibold ${mutedClass}`}>Storefront Product Template</label>
              <select
                defaultValue="tpl_prod_standard"
                onChange={async (e) => {
                  await fetch("/api/admin/templates", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "assign",
                      resourceKey: `product:${productId}`,
                      templateId: e.target.value,
                    }),
                  });
                }}
                className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent"
              >
                <option value="tpl_prod_standard" className="text-black">Standard Product</option>
                <option value="tpl_prod_religious" className="text-black">Religious &amp; Devotional Wall Art</option>
                <option value="tpl_prod_gaming" className="text-black">Gaming Poster &amp; Wall Art</option>
                <option value="tpl_prod_crossword" className="text-black">Family Crossword Frame</option>
                <option value="tpl_prod_calendar" className="text-black">Birthday Calendar Frame</option>
                <option value="tpl_prod_love" className="text-black">LOVE Photo Collage</option>
                <option value="tpl_prod_corporate" className="text-black">Corporate Bulk Order</option>
              </select>
              <a href="/admin/online-store/templates/products" className="inline-block text-[11px] underline text-[#8c6239]">
                Edit Template in Visual Builder →
              </a>
            </div>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isBestSeller} onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })} /> Best Seller Badge</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Featured on Homepage</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isNewArrival} onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })} /> New Arrival</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.personalizationEnabled} onChange={(e) => setForm({ ...form, personalizationEnabled: e.target.checked })} /> Enable Gift Note &amp; +₹99 Plaque</label>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
            <h3 className="font-semibold text-sm">Pricing, Cost &amp; GST</h3>
            <div className="grid grid-cols-2 gap-2">
              <label>Regular ₹<input type="number" value={form.regularPrice} onChange={(e) => setForm({ ...form, regularPrice: e.target.value })} className="w-full mt-1 px-2.5 py-1.5 border border-inherit rounded bg-transparent" /></label>
              <label>Sale ₹<input type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className="w-full mt-1 px-2.5 py-1.5 border border-inherit rounded bg-transparent" /></label>
              <label>Cost ₹<input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} className="w-full mt-1 px-2.5 py-1.5 border border-inherit rounded bg-transparent" /></label>
              <label>GST %<input type="number" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} className="w-full mt-1 px-2.5 py-1.5 border border-inherit rounded bg-transparent" /></label>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
            <h3 className="font-semibold text-sm">Category, Collections &amp; Tags</h3>
            <div>
              <label className={`block mb-1 ${mutedClass}`}>Primary Category</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent">
                <option value="" className="text-black">None</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="text-black">{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block mb-1 ${mutedClass}`}>Collections ({collectionIds.length} assigned)</label>
              <div className="max-h-44 overflow-y-auto border border-inherit rounded-lg p-2 space-y-1">
                {collections.map((col) => (
                  <label key={col.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={collectionIds.includes(col.id)}
                      onChange={(e) =>
                        setCollectionIds((prev) =>
                          e.target.checked ? [...prev, col.id] : prev.filter((id) => id !== col.id)
                        )
                      }
                    />
                    <span className="truncate">{col.title}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className={`block mb-1 ${mutedClass}`}>Tags (comma separated)</label>
              <textarea rows={2} value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} className="w-full px-2.5 py-1.5 border border-inherit rounded-lg bg-transparent" />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
