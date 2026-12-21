"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, FolderKanban, Zap, Check } from "lucide-react";

interface CollectionItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  heroImage: string | null;
  collectionType: string;
  isFeatured: boolean;
  isPublished: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  products: { productId: string }[];
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  isPublished: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  parent?: { name: string } | null;
  _count: { products: number; children: number };
}

interface ProductPick {
  id: string;
  title: string;
  slug: string;
  status: string;
  regularPrice?: number | string;
  salePrice?: number | string | null;
  tags?: string[];
  isBestSeller?: boolean;
  categoryId?: string | null;
}

export function CollectionsCmsPanel({
  cardClass,
  mutedClass,
  notify,
}: {
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  const [subTab, setSubTab] = useState<"collections" | "categories">("collections");
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductPick[]>([]);
  const [smartRule, setSmartRule] = useState({ maxPrice: "", tagContains: "", onlyBestSellers: false, categoryId: "" });
  const [editingCol, setEditingCol] = useState<{
    id?: string;
    title: string;
    slug: string;
    description: string;
    heroImage: string;
    collectionType: string;
    isFeatured: boolean;
    isPublished: boolean;
    seoTitle: string;
    seoDescription: string;
    productIds: string[];
  } | null>(null);
  const [editingCat, setEditingCat] = useState<{
    id?: string;
    name: string;
    slug: string;
    description: string;
    parentId: string;
    seoTitle: string;
    seoDescription: string;
  } | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/collections");
    if (res.ok) {
      const d = await res.json();
      setCollections(d.collections || []);
      setCategories(d.categories || []);
      setProducts(d.products || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setSubTab("collections"); setEditingCat(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${subTab === "collections" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            Collections ({collections.length})
          </button>
          <button
            type="button"
            onClick={() => { setSubTab("categories"); setEditingCol(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${subTab === "categories" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            Categories &amp; Subcategories ({categories.length})
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            if (subTab === "collections") {
              setEditingCol({
                title: "",
                slug: "",
                description: "",
                heroImage: "",
                collectionType: "CURATED",
                isFeatured: false,
                isPublished: true,
                seoTitle: "",
                seoDescription: "",
                productIds: [],
              });
            } else {
              setEditingCat({ name: "", slug: "", description: "", parentId: "", seoTitle: "", seoDescription: "" });
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8c6239] text-white text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> New {subTab === "collections" ? "Collection" : "Category"}
        </button>
      </div>

      {/* Collection Editor */}
      {subTab === "collections" && editingCol && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/collections", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(editingCol),
            });
            if (res.ok) {
              notify("Collection & assigned products saved live!");
              setEditingCol(null);
              load();
            }
          }}
          className={`rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}
        >
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">{editingCol.id ? "Edit Collection" : "Create Collection"}</h3>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditingCol(null)} className="px-3 py-1.5 rounded-lg border border-inherit">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold"><Save className="w-3.5 h-3.5" /> Save Collection</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input required value={editingCol.title} onChange={(e) => setEditingCol({ ...editingCol, title: e.target.value })} placeholder="Collection Title *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            <input value={editingCol.slug} onChange={(e) => setEditingCol({ ...editingCol, slug: e.target.value })} placeholder="URL Slug (auto-generated if blank)" className="px-3 py-2 border border-inherit rounded-lg bg-transparent font-mono" />
            <select value={editingCol.collectionType} onChange={(e) => setEditingCol({ ...editingCol, collectionType: e.target.value })} className="px-3 py-2 border border-inherit rounded-lg bg-transparent">
              {["CURATED", "OCCASION", "RECIPIENT", "BUDGET", "PERSONALIZED"].map((t) => (
                <option key={t} value={t} className="text-black">{t}</option>
              ))}
            </select>
          </div>
          <textarea rows={2} value={editingCol.description} onChange={(e) => setEditingCol({ ...editingCol, description: e.target.value })} placeholder="Collection Description" className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input value={editingCol.heroImage} onChange={(e) => setEditingCol({ ...editingCol, heroImage: e.target.value })} placeholder="Hero Image URL" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            <input value={editingCol.seoTitle} onChange={(e) => setEditingCol({ ...editingCol, seoTitle: e.target.value })} placeholder="SEO Meta Title" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            <input value={editingCol.seoDescription} onChange={(e) => setEditingCol({ ...editingCol, seoDescription: e.target.value })} placeholder="SEO Meta Description" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2"><input type="checkbox" checked={editingCol.isFeatured} onChange={(e) => setEditingCol({ ...editingCol, isFeatured: e.target.checked })} /> Featured on Homepage</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={editingCol.isPublished} onChange={(e) => setEditingCol({ ...editingCol, isPublished: e.target.checked })} /> Published</label>
          </div>
          <div className="p-3.5 rounded-xl bg-[#f7f2eb] border border-[#e3d6c6] space-y-2.5 text-[#23211f]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold inline-flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-[#8c6239]" /> Shopify Smart Collection Auto-Rules (Optional)</p>
              <button
                type="button"
                onClick={() => {
                  const maxP = Number(smartRule.maxPrice || 0);
                  const tagQ = smartRule.tagContains.trim().toLowerCase();
                  const matched = products.filter((p) => {
                    const effPrice = Number(p.salePrice ?? p.regularPrice ?? 0);
                    if (maxP > 0 && effPrice > maxP) return false;
                    if (smartRule.onlyBestSellers && !p.isBestSeller) return false;
                    if (smartRule.categoryId && p.categoryId !== smartRule.categoryId) return false;
                    if (tagQ) {
                      const hay = `${p.title} ${(p.tags || []).join(" ")}`.toLowerCase();
                      if (!hay.includes(tagQ)) return false;
                    }
                    return true;
                  });
                  setEditingCol({ ...editingCol, productIds: matched.map((m) => m.id) });
                  notify(`Smart Rule matched & selected ${matched.length} products!`);
                }}
                className="px-3 py-1 rounded-lg bg-[#23211f] text-white font-semibold"
              >
                Apply Smart Rule
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="number"
                value={smartRule.maxPrice}
                onChange={(e) => setSmartRule({ ...smartRule, maxPrice: e.target.value })}
                placeholder="Max Price ₹ (e.g. 500)"
                className="px-2.5 py-1.5 rounded-lg border border-[#d6cbc0] bg-white"
              />
              <input
                value={smartRule.tagContains}
                onChange={(e) => setSmartRule({ ...smartRule, tagContains: e.target.value })}
                placeholder="Tag/Title contains (e.g. pooja)"
                className="px-2.5 py-1.5 rounded-lg border border-[#d6cbc0] bg-white"
              />
              <select
                value={smartRule.categoryId}
                onChange={(e) => setSmartRule({ ...smartRule, categoryId: e.target.value })}
                className="px-2.5 py-1.5 rounded-lg border border-[#d6cbc0] bg-white"
              >
                <option value="">Any Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <label className="flex items-center gap-1.5 px-2">
                <input
                  type="checkbox"
                  checked={smartRule.onlyBestSellers}
                  onChange={(e) => setSmartRule({ ...smartRule, onlyBestSellers: e.target.checked })}
                />
                Best Sellers only
              </label>
            </div>
          </div>

          <div>
            <p className="font-semibold mb-2">Assign Products to Collection ({editingCol.productIds.length} selected)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto border border-inherit rounded-xl p-3">
              {products.map((p) => (
                <label key={p.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingCol.productIds.includes(p.id)}
                    onChange={(e) =>
                      setEditingCol({
                        ...editingCol,
                        productIds: e.target.checked
                          ? [...editingCol.productIds, p.id]
                          : editingCol.productIds.filter((x) => x !== p.id),
                      })
                    }
                  />
                  <span className="truncate">{p.title}</span>
                </label>
              ))}
            </div>
          </div>
        </form>
      )}

      {/* Category Editor */}
      {subTab === "categories" && editingCat && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/collections", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ kind: "category", ...editingCat }),
            });
            if (res.ok) {
              notify("Category saved live!");
              setEditingCat(null);
              load();
            }
          }}
          className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}
        >
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">{editingCat.id ? "Edit Category" : "Create Category / Subcategory"}</h3>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditingCat(null)} className="px-3 py-1.5 rounded-lg border border-inherit">Cancel</button>
              <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold">Save Category</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input required value={editingCat.name} onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })} placeholder="Category Name *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            <input value={editingCat.slug} onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })} placeholder="URL Slug" className="px-3 py-2 border border-inherit rounded-lg bg-transparent font-mono" />
            <select value={editingCat.parentId} onChange={(e) => setEditingCat({ ...editingCat, parentId: e.target.value })} className="px-3 py-2 border border-inherit rounded-lg bg-transparent">
              <option value="" className="text-black">Top-Level Category</option>
              {categories.filter((c) => !c.parentId && c.id !== editingCat.id).map((c) => (
                <option key={c.id} value={c.id} className="text-black">Subcategory of: {c.name}</option>
              ))}
            </select>
          </div>
          <textarea rows={2} value={editingCat.description} onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })} placeholder="Category Description" className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent" />
        </form>
      )}

      {/* Tables */}
      {subTab === "collections" ? (
        <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
          <table className="w-full text-xs">
            <thead className="border-b border-inherit text-left opacity-75">
              <tr>
                <th className="p-3.5">Collection</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Products</th>
                <th className="p-3.5">Homepage</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-inherit">
              {collections.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5">
                    <p className="font-semibold flex items-center gap-1.5"><FolderKanban className="w-3.5 h-3.5 text-[#8c6239]" /> {c.title}</p>
                    <p className={`text-[11px] font-mono ${mutedClass}`}>/collections/{c.slug}</p>
                  </td>
                  <td className="p-3.5">{c.collectionType}</td>
                  <td className="p-3.5 font-semibold">{c.products.length}</td>
                  <td className="p-3.5">
                    {c.isFeatured ? (
                      <span className="inline-flex items-center gap-1">Featured <Check className="w-3.5 h-3.5 text-[#2c5e3b]" /></span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-3.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCol({
                          id: c.id,
                          title: c.title,
                          slug: c.slug,
                          description: c.description || "",
                          heroImage: c.heroImage || "",
                          collectionType: c.collectionType,
                          isFeatured: c.isFeatured,
                          isPublished: c.isPublished,
                          seoTitle: c.seoTitle || "",
                          seoDescription: c.seoDescription || "",
                          productIds: c.products.map((p) => p.productId),
                        })
                      }
                      className="underline text-[#8c6239] font-medium"
                    >
                      Edit &amp; Assign Products
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`Delete collection "${c.title}"?`)) return;
                        await fetch(`/api/admin/collections?id=${c.id}&kind=collection`, { method: "DELETE" });
                        notify("Collection deleted");
                        load();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
          <table className="w-full text-xs">
            <thead className="border-b border-inherit text-left opacity-75">
              <tr>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Parent</th>
                <th className="p-3.5">Products</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-inherit">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5">
                    <p className="font-semibold">{c.name}</p>
                    <p className={`text-[11px] font-mono ${mutedClass}`}>/categories/{c.slug}</p>
                  </td>
                  <td className="p-3.5">{c.parent?.name || "Top-level"}</td>
                  <td className="p-3.5">{c._count.products}</td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingCat({
                          id: c.id,
                          name: c.name,
                          slug: c.slug,
                          description: c.description || "",
                          parentId: c.parentId || "",
                          seoTitle: c.seoTitle || "",
                          seoDescription: c.seoDescription || "",
                        })
                      }
                      className="underline text-[#8c6239] font-medium"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
