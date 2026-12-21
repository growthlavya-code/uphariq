"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, AlertTriangle, CheckCircle2, Trash2, BookOpen } from "lucide-react";

interface KnowledgeEntry {
  id: string;
  category: string;
  title: string;
  value: string;
  sourceResource: string;
  status: "DRAFT" | "APPROVED" | "PUBLISHED";
  publicVisible: boolean;
  lastVerifiedAt: string;
  version: number;
}

const CATEGORIES = [
  "ABOUT",
  "BRANDS_PRODUCTS",
  "SHIPPING",
  "GIFTING",
  "CUSTOMER_SUPPORT",
  "RETURNS",
  "POLICIES",
] as const;

export function KnowledgeBasePanel({ notify }: { notify?: (msg: string) => void }) {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [conflicts, setConflicts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState<{
    category: (typeof CATEGORIES)[number];
    title: string;
    value: string;
    sourceResource: string;
    status: "DRAFT" | "APPROVED" | "PUBLISHED";
  }>({
    category: "ABOUT",
    title: "",
    value: "",
    sourceResource: "",
    status: "DRAFT",
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/knowledge-base");
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries || []);
        setConflicts(data.conflicts || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/knowledge-base", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries);
      setConflicts(data.conflicts || []);
      setFormOpen(false);
      setDraft({ category: "ABOUT", title: "", value: "", sourceResource: "", status: "DRAFT" });
      notify?.("Knowledge base fact saved to PostgreSQL.");
    }
  };

  const removeEntry = async (id: string) => {
    const res = await fetch(`/api/admin/knowledge-base?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      const data = await res.json();
      setEntries(data.entries);
      setConflicts(data.conflicts || []);
      notify?.("Knowledge base entry removed.");
    }
  };

  const visible = filterCat === "ALL" ? entries : entries.filter((e) => e.category === filterCat);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212A]">AI Commerce Knowledge Base</h2>
          <p className="text-[13px] text-[#626E79]">
            Verified business facts powering customer support, AI recommendations, and search consistency.
          </p>
        </div>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#176C78] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#125762]"
        >
          <Plus className="h-4 w-4" />
          Add Verified Fact
        </button>
      </div>

      {conflicts.length > 0 && (
        <div className="rounded-[8px] border border-[#F7D9A8] bg-[#FEF3E2] p-3.5 text-[13px] text-[#A26416]">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" />
            Fact Conflict Detected
          </div>
          <ul className="mt-1 list-disc pl-5 text-[12px]">
            {conflicts.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      {formOpen && (
        <form onSubmit={saveEntry} className="space-y-3 rounded-[8px] border border-[#DEE4EA] bg-white p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="block text-[12px] font-medium text-[#18212A]">
              Category
              <select
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value as (typeof CATEGORIES)[number] })}
                className="mt-1 w-full rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[13px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-[12px] font-medium text-[#18212A]">
              Source Resource URL
              <input
                value={draft.sourceResource}
                onChange={(e) => setDraft({ ...draft, sourceResource: e.target.value })}
                placeholder="/shipping-policy"
                className="mt-1 w-full rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[13px]"
              />
            </label>
            <label className="block text-[12px] font-medium text-[#18212A]">
              Review Status
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as "DRAFT" | "APPROVED" | "PUBLISHED" })}
                className="mt-1 w-full rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[13px]"
              >
                <option value="DRAFT">Draft (needs review)</option>
                <option value="APPROVED">Approved</option>
                <option value="PUBLISHED">Published to AI</option>
              </select>
            </label>
          </div>
          <label className="block text-[12px] font-medium text-[#18212A]">
            Fact Title
            <input
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="e.g., Standard dispatch timeframe"
              className="mt-1 w-full rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[13px]"
            />
          </label>
          <label className="block text-[12px] font-medium text-[#18212A]">
            Verified Fact Value
            <textarea
              required
              rows={3}
              value={draft.value}
              onChange={(e) => setDraft({ ...draft, value: e.target.value })}
              placeholder="Enter exact verified policy or product fact..."
              className="mt-1 w-full rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[13px]"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="rounded-[6px] border border-[#DEE4EA] px-3 py-1.5 text-[13px] text-[#626E79]">
              Cancel
            </button>
            <button type="submit" className="rounded-[6px] bg-[#176C78] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#125762]">
              Save Fact
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {["ALL", ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-medium ${
              filterCat === cat
                ? "border-[#176C78] bg-[#176C78] text-white"
                : "border-[#DEE4EA] bg-white text-[#626E79] hover:text-[#18212A]"
            }`}
          >
            {cat.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {loading ? (
          <div className="col-span-2 rounded-[8px] border border-[#DEE4EA] bg-white p-8 text-center text-[13px] text-[#626E79]">
            Loading verified knowledge base...
          </div>
        ) : visible.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center gap-2 rounded-[8px] border border-[#DEE4EA] bg-white p-8 text-center">
            <BookOpen className="h-7 w-7 text-[#626E79]" />
            <div className="text-[14px] font-medium text-[#18212A]">No knowledge entries yet</div>
          </div>
        ) : (
          visible.map((e) => (
            <div key={e.id} className="rounded-[8px] border border-[#DEE4EA] bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded bg-[#F3F5F7] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#626E79]">
                    {e.category.replace("_", " ")}
                  </span>
                  <h3 className="mt-1.5 text-[14px] font-semibold text-[#18212A]">{e.title}</h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                    e.status === "PUBLISHED"
                      ? "bg-[#E6F4EC] text-[#19794E]"
                      : e.status === "APPROVED"
                        ? "bg-[#EBF1FC] text-[#305FBC]"
                        : "bg-[#FEF3E2] text-[#A26416]"
                  }`}
                >
                  {e.status === "PUBLISHED" && <CheckCircle2 className="h-3 w-3" />}
                  {e.status}
                </span>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-[#18212A]">{e.value}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[#F3F5F7] pt-2 text-[11px] text-[#626E79]">
                <span>
                  Source: <strong className="font-medium">{e.sourceResource || "Internal"}</strong> · v{e.version}
                </span>
                <button
                  onClick={() => removeEntry(e.id)}
                  className="inline-flex items-center gap-1 text-[#B83838] hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
