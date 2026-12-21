"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Boxes, Table2 } from "lucide-react";

interface MetaobjectTypeDef {
  key: string;
  name: string;
  description: string;
  fieldSchema: { key: string; label: string; type: "text" | "textarea" | "url" }[];
}

interface MetaobjectEntry {
  id: string;
  typeKey: string;
  handle: string;
  title: string;
  fields: Record<string, string>;
  status: "ACTIVE" | "DRAFT";
  updatedAt: string;
}

interface BulkProductRow {
  id: string;
  title: string;
  slug: string;
  regularPrice: number | string;
  salePrice: number | string | null;
  status: string;
  isBestSeller: boolean;
  variants: { stockQuantity: number }[];
}

export function MetaobjectsCmsPanel({
  products,
  cardClass,
  mutedClass,
  notify,
  onProductsUpdated,
}: {
  products: BulkProductRow[];
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
  onProductsUpdated: () => void;
}) {
  const [subTab, setSubTab] = useState<"metaobjects" | "bulk">("metaobjects");
  const [types, setTypes] = useState<MetaobjectTypeDef[]>([]);
  const [entries, setEntries] = useState<MetaobjectEntry[]>([]);
  const [selectedType, setSelectedType] = useState<string>("care_guide");
  const [editingEntry, setEditingEntry] = useState<Partial<MetaobjectEntry> | null>(null);
  const [creatingType, setCreatingType] = useState(false);
  const [newTypeForm, setNewTypeForm] = useState({ name: "", description: "", fieldsCsv: "headline:Headline, detail:Detail" });

  // Bulk spreadsheet state
  const [bulkEdits, setBulkEdits] = useState<
    Record<string, { title: string; slug: string; salePrice: string; regularPrice: string; stockQuantity: number; status: string; isBestSeller: boolean }>
  >({});
  const [savingBulk, setSavingBulk] = useState(false);

  const loadMetaobjects = async () => {
    const res = await fetch("/api/admin/metaobjects");
    if (res.ok) {
      const d = await res.json();
      setTypes(d.types || []);
      setEntries(d.entries || []);
      if (d.types?.length && !d.types.some((t: MetaobjectTypeDef) => t.key === selectedType)) {
        setSelectedType(d.types[0].key);
      }
    }
  };

  useEffect(() => {
    loadMetaobjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentTypeDef = types.find((t) => t.key === selectedType) || types[0];
  const visibleEntries = entries.filter((e) => e.typeKey === (currentTypeDef?.key || selectedType));

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry?.title || !currentTypeDef) return;
    const res = await fetch("/api/admin/metaobjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingEntry.id,
        typeKey: currentTypeDef.key,
        title: editingEntry.title,
        handle: editingEntry.handle,
        status: editingEntry.status || "ACTIVE",
        fields: editingEntry.fields || {},
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setTypes(d.types || []);
      setEntries(d.entries || []);
      setEditingEntry(null);
      notify("Metaobject entry saved to PostgreSQL!");
    }
  };

  const deleteEntry = async (id: string) => {
    const res = await fetch(`/api/admin/metaobjects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      const d = await res.json();
      setEntries(d.entries || []);
      notify("Metaobject entry deleted");
    }
  };

  const createMetaobjectType = async (e: React.FormEvent) => {
    e.preventDefault();
    const fieldSchema = newTypeForm.fieldsCsv
      .split(",")
      .map((pair) => {
        const [k, label] = pair.split(":").map((s) => s.trim());
        return { key: (k || "field").toLowerCase().replace(/[^a-z0-9_]/g, "_"), label: label || k || "Field", type: "text" as const };
      })
      .filter((f) => f.key);
    const res = await fetch("/api/admin/metaobjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "type", name: newTypeForm.name, description: newTypeForm.description, fieldSchema }),
    });
    if (res.ok) {
      const d = await res.json();
      setTypes(d.types || []);
      setCreatingType(false);
      setNewTypeForm({ name: "", description: "", fieldsCsv: "headline:Headline, detail:Detail" });
      notify("New Metaobject definition created!");
    }
  };

  const getRow = (p: BulkProductRow) =>
    bulkEdits[p.id] || {
      title: p.title,
      slug: p.slug,
      salePrice: p.salePrice !== null ? String(Number(p.salePrice)) : "",
      regularPrice: String(Number(p.regularPrice)),
      stockQuantity: p.variants[0]?.stockQuantity ?? 0,
      status: p.status,
      isBestSeller: p.isBestSeller,
    };

  const updateRow = (p: BulkProductRow, patch: Partial<ReturnType<typeof getRow>>) => {
    setBulkEdits((prev) => ({
      ...prev,
      [p.id]: { ...getRow(p), ...patch },
    }));
  };

  const saveAllBulk = async () => {
    const ids = Object.keys(bulkEdits);
    if (ids.length === 0) {
      notify("No cells modified yet.");
      return;
    }
    setSavingBulk(true);
    const updates = ids.map((id) => ({ id, ...bulkEdits[id] }));
    const res = await fetch("/api/admin/bulk-edit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });
    setSavingBulk(false);
    if (res.ok) {
      const data = await res.json();
      setBulkEdits({});
      notify(
        `Saved ${data.updatedCount} products in bulk!${data.redirectsCreated ? ` (${data.redirectsCreated} automatic 301 redirects created)` : ""}`
      );
      onProductsUpdated();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("metaobjects")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
              subTab === "metaobjects" ? "bg-[#23211f] text-white" : "border border-inherit"
            }`}
          >
            <Boxes className="w-3.5 h-3.5" /> Metaobjects &amp; Reusable Blocks ({entries.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("bulk")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
              subTab === "bulk" ? "bg-[#23211f] text-white" : "border border-inherit"
            }`}
          >
            <Table2 className="w-3.5 h-3.5" /> Bulk Product Spreadsheet Editor ({products.length})
          </button>
        </div>
      </div>

      {subTab === "metaobjects" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Metaobject Definitions */}
          <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-3 ${cardClass}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xs font-semibold uppercase tracking-wider text-[#8c6239]">
                Metaobject Definitions
              </h3>
              <button
                type="button"
                onClick={() => setCreatingType((v) => !v)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-[#23211f] text-white font-semibold"
              >
                + New Type
              </button>
            </div>

            {creatingType && (
              <form onSubmit={createMetaobjectType} className="p-3 rounded-xl border border-[#8c6239] space-y-2 text-xs">
                <input required value={newTypeForm.name} onChange={(e) => setNewTypeForm({ ...newTypeForm, name: e.target.value })} placeholder="Type Name (e.g. Gift Wrapping Option)" className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent" />
                <input value={newTypeForm.description} onChange={(e) => setNewTypeForm({ ...newTypeForm, description: e.target.value })} placeholder="Short description" className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent" />
                <input value={newTypeForm.fieldsCsv} onChange={(e) => setNewTypeForm({ ...newTypeForm, fieldsCsv: e.target.value })} placeholder="key:Label, key2:Label 2" className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent font-mono text-[11px]" />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold">Create Definition</button>
              </form>
            )}

            <div className="space-y-1.5">
              {types.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setSelectedType(t.key);
                    setEditingEntry(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-colors ${
                    currentTypeDef?.key === t.key ? "border-[#8c6239] bg-[#f7f2eb] text-[#23211f]" : "border-inherit"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{t.name}</span>
                    <span className="text-[10px] font-mono opacity-65">
                      {entries.filter((e) => e.typeKey === t.key).length}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-70 mt-0.5 line-clamp-2">{t.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Right Entries & Editor */}
          <div className="lg:col-span-8 space-y-4">
            {currentTypeDef && (
              <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-sm font-semibold">{currentTypeDef.name}</h3>
                    <p className={`text-xs ${mutedClass}`}>{currentTypeDef.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingEntry({ typeKey: currentTypeDef.key, title: "", handle: "", status: "ACTIVE", fields: {} })}
                    className="px-3.5 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Entry
                  </button>
                </div>

                {editingEntry && (
                  <form onSubmit={saveEntry} className="p-4 rounded-xl border border-[#8c6239] space-y-3 text-xs">
                    <p className="font-semibold">{editingEntry.id ? "Edit Metaobject Entry" : `New ${currentTypeDef.name} Entry`}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <input
                        required
                        value={editingEntry.title || ""}
                        onChange={(e) => setEditingEntry({ ...editingEntry, title: e.target.value })}
                        placeholder="Entry Title *"
                        className="px-3 py-2 rounded-lg border border-inherit bg-transparent"
                      />
                      <input
                        value={editingEntry.handle || ""}
                        onChange={(e) => setEditingEntry({ ...editingEntry, handle: e.target.value })}
                        placeholder="Handle (auto-generated)"
                        className="px-3 py-2 rounded-lg border border-inherit bg-transparent font-mono"
                      />
                    </div>
                    {currentTypeDef.fieldSchema.map((f) => (
                      <label key={f.key} className="block space-y-1">
                        <span className="text-[11px] font-semibold opacity-80">{f.label}</span>
                        {f.type === "textarea" ? (
                          <textarea
                            rows={2}
                            value={editingEntry.fields?.[f.key] || ""}
                            onChange={(e) =>
                              setEditingEntry({
                                ...editingEntry,
                                fields: { ...(editingEntry.fields || {}), [f.key]: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-inherit bg-transparent"
                          />
                        ) : (
                          <input
                            value={editingEntry.fields?.[f.key] || ""}
                            onChange={(e) =>
                              setEditingEntry({
                                ...editingEntry,
                                fields: { ...(editingEntry.fields || {}), [f.key]: e.target.value },
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-inherit bg-transparent"
                          />
                        )}
                      </label>
                    ))}
                    <div className="flex gap-2">
                      <button type="submit" className="px-4 py-2 rounded-lg bg-[#23211f] text-white font-semibold inline-flex items-center gap-1">
                        <Save className="w-3.5 h-3.5" /> Save Entry
                      </button>
                      <button type="button" onClick={() => setEditingEntry(null)} className="px-3 py-2 rounded-lg border border-inherit">
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-inherit">
                  {visibleEntries.map((entry) => (
                    <div key={entry.id} className="py-3.5 flex items-start justify-between gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{entry.title}</span>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#f3efe9] text-[#5b534b]">{entry.handle}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pt-1">
                          {Object.entries(entry.fields || {}).map(([k, v]) => (
                            <p key={k} className={`text-[11px] ${mutedClass}`}>
                              <strong className="opacity-90">{k}:</strong> {v}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" onClick={() => setEditingEntry(entry)} className="px-2.5 py-1 rounded border border-inherit">
                          Edit
                        </button>
                        <button type="button" onClick={() => deleteEntry(entry.id)} className="p-1.5 text-red-600">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {visibleEntries.length === 0 && (
                    <p className={`py-6 text-center text-xs ${mutedClass}`}>No entries yet for {currentTypeDef.name}.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === "bulk" && (
        <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-heading text-sm font-semibold">Shopify Bulk Product Spreadsheet Editor</h3>
              <p className={`text-xs ${mutedClass}`}>
                Edit titles, URL handles (auto-creates 301 SEO redirects), prices, MRPs, stock, and status across all products in one grid.
              </p>
            </div>
            <button
              type="button"
              onClick={saveAllBulk}
              disabled={savingBulk || Object.keys(bulkEdits).length === 0}
              className="px-4 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
            >
              <Save className="w-3.5 h-3.5" />
              {savingBulk ? "Saving..." : `Save Modified Rows (${Object.keys(bulkEdits).length})`}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="border-b border-inherit text-left opacity-75">
                <tr>
                  <th className="p-2">Product Title</th>
                  <th className="p-2">URL Handle</th>
                  <th className="p-2">Sale ₹</th>
                  <th className="p-2">MRP ₹</th>
                  <th className="p-2">Stock</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Best Seller</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {products.map((p) => {
                  const row = getRow(p);
                  const dirty = Boolean(bulkEdits[p.id]);
                  return (
                    <tr key={p.id} className={dirty ? "bg-[#f7f2eb]/70" : ""}>
                      <td className="p-1.5 min-w-[220px]">
                        <input value={row.title} onChange={(e) => updateRow(p, { title: e.target.value })} className="w-full px-2 py-1.5 rounded border border-inherit bg-transparent font-medium" />
                      </td>
                      <td className="p-1.5 min-w-[160px]">
                        <input value={row.slug} onChange={(e) => updateRow(p, { slug: e.target.value })} className="w-full px-2 py-1.5 rounded border border-inherit bg-transparent font-mono text-[11px]" />
                      </td>
                      <td className="p-1.5 w-24">
                        <input type="number" value={row.salePrice} onChange={(e) => updateRow(p, { salePrice: e.target.value })} className="w-full px-2 py-1.5 rounded border border-inherit bg-transparent" />
                      </td>
                      <td className="p-1.5 w-24">
                        <input type="number" value={row.regularPrice} onChange={(e) => updateRow(p, { regularPrice: e.target.value })} className="w-full px-2 py-1.5 rounded border border-inherit bg-transparent" />
                      </td>
                      <td className="p-1.5 w-20">
                        <input type="number" value={row.stockQuantity} onChange={(e) => updateRow(p, { stockQuantity: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded border border-inherit bg-transparent" />
                      </td>
                      <td className="p-1.5 w-28">
                        <select value={row.status} onChange={(e) => updateRow(p, { status: e.target.value })} className="w-full px-2 py-1.5 rounded border border-inherit bg-transparent">
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="DRAFT">DRAFT</option>
                          <option value="ARCHIVED">ARCHIVED</option>
                        </select>
                      </td>
                      <td className="p-1.5 text-center">
                        <input type="checkbox" checked={row.isBestSeller} onChange={(e) => updateRow(p, { isBestSeller: e.target.checked })} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
