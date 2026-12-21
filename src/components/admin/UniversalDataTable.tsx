"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Search, Download, BookmarkPlus, Trash2, Columns3, ArrowUpDown } from "lucide-react";

export interface TableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  defaultVisible?: boolean;
  render: (row: T) => React.ReactNode;
  csvValue?: (row: T) => string;
}

interface SavedView {
  id: string;
  name: string;
  search: string;
  sortField: string;
  sortDir: "asc" | "desc";
  visibleColumns: string[];
  pageSize: number;
}

export function UniversalDataTable<T extends { id: string }>({
  resource,
  rows,
  columns,
  searchPlaceholder = "Search...",
  searchFields,
  onRowClick,
  emptyText = "No records found.",
}: {
  resource: string;
  rows: T[];
  columns: TableColumn<T>[];
  searchPlaceholder?: string;
  searchFields: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyText?: string;
}) {
  const defaultCols = useMemo(
    () => columns.filter((c) => c.defaultVisible !== false).map((c) => c.key),
    [columns]
  );

  const [savedViews, setSavedViews] = useState<SavedView[]>([]);
  const [activeViewId, setActiveViewId] = useState<string>("__all__");
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(columns[0]?.key || "id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [visibleColumns, setVisibleColumns] = useState<string[]>(defaultCols);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [colMenuOpen, setColMenuOpen] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/saved-views?resource=${encodeURIComponent(resource)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.views) setSavedViews(d.views);
      })
      .catch(() => {});
  }, [resource]);

  const applyView = (view: SavedView | null) => {
    if (!view) {
      setActiveViewId("__all__");
      setSearch("");
      setVisibleColumns(defaultCols);
      return;
    }
    setActiveViewId(view.id);
    setSearch(view.search || "");
    setSortField(view.sortField || columns[0]?.key || "id");
    setSortDir(view.sortDir || "asc");
    setVisibleColumns(view.visibleColumns?.length ? view.visibleColumns : defaultCols);
  };

  const saveCurrentView = async () => {
    const name = window.prompt("Save current filters/columns as view name:");
    if (!name?.trim()) return;
    const res = await fetch("/api/admin/saved-views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resource,
        name: name.trim(),
        search,
        filters: {},
        sortField,
        sortDir,
        visibleColumns,
        pageSize: 25,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSavedViews(data.views || []);
      setActiveViewId(data.view.id);
    }
  };

  const deleteView = async (id: string) => {
    const res = await fetch(`/api/admin/saved-views?resource=${encodeURIComponent(resource)}&id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = await res.json();
      setSavedViews(data.views || []);
      if (activeViewId === id) applyView(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q ? rows.filter((r) => searchFields(r).toLowerCase().includes(q)) : rows;
    return [...list].sort((a, b) => {
      const av = String((a as Record<string, unknown>)[sortField] ?? "");
      const bv = String((b as Record<string, unknown>)[sortField] ?? "");
      return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [rows, search, searchFields, sortField, sortDir]);

  const activeCols = columns.filter((c) => visibleColumns.includes(c.key));

  const exportCsv = () => {
    const target = selected.size > 0 ? filtered.filter((r) => selected.has(r.id)) : filtered;
    const header = activeCols.map((c) => `"${c.label}"`).join(",");
    const body = target
      .map((row) =>
        activeCols
          .map((c) => `"${(c.csvValue ? c.csvValue(row) : String((row as Record<string, unknown>)[c.key] ?? "")).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${resource}-export.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-[8px] border border-[#DEE4EA] bg-white">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#DEE4EA] bg-[#F9FAFB] px-3 py-2">
        <button
          onClick={() => applyView(null)}
          className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium ${
            activeViewId === "__all__" ? "bg-[#176C78] text-white" : "text-[#626E79] hover:bg-[#EBEEF2]"
          }`}
        >
          All ({rows.length})
        </button>
        {savedViews.map((v) => (
          <span key={v.id} className="inline-flex items-center">
            <button
              onClick={() => applyView(v)}
              className={`rounded-l-[6px] px-2.5 py-1 text-[12px] font-medium ${
                activeViewId === v.id ? "bg-[#176C78] text-white" : "bg-white text-[#18212A] border border-[#DEE4EA]"
              }`}
            >
              {v.name}
            </button>
            <button
              title="Delete saved view"
              onClick={() => deleteView(v.id)}
              className="rounded-r-[6px] border border-l-0 border-[#DEE4EA] bg-white px-1.5 py-1 text-[#626E79] hover:text-[#B83838]"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </span>
        ))}
        <button
          onClick={saveCurrentView}
          className="ml-auto inline-flex items-center gap-1 rounded-[6px] border border-[#DEE4EA] bg-white px-2.5 py-1 text-[12px] font-medium text-[#176C78] hover:bg-[#F3F5F7]"
        >
          <BookmarkPlus className="h-3.5 w-3.5" /> Save View
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DEE4EA] px-3 py-2.5">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#626E79]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-[6px] border border-[#DEE4EA] bg-white py-1.5 pl-8 pr-3 text-[13px] text-[#18212A] focus:border-[#176C78] focus:outline-none"
          />
        </div>
        <div className="relative flex items-center gap-2">
          {selected.size > 0 && (
            <span className="rounded bg-[#EBF1FC] px-2 py-1 text-[12px] font-medium text-[#305FBC]">
              {selected.size} selected
            </span>
          )}
          <button
            onClick={() => setColMenuOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[12px] font-medium text-[#18212A] hover:bg-[#F3F5F7]"
          >
            <Columns3 className="h-3.5 w-3.5" /> Columns
          </button>
          {colMenuOpen && (
            <div className="absolute right-20 top-9 z-20 w-48 rounded-[8px] border border-[#DEE4EA] bg-white p-2 shadow-sm">
              {columns.map((c) => (
                <label key={c.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-[12px] hover:bg-[#F3F5F7]">
                  <input
                    type="checkbox"
                    checked={visibleColumns.includes(c.key)}
                    onChange={(e) =>
                      setVisibleColumns((prev) =>
                        e.target.checked ? [...prev, c.key] : prev.filter((k) => k !== c.key)
                      )
                    }
                  />
                  {c.label}
                </label>
              ))}
            </div>
          )}
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1 rounded-[6px] border border-[#DEE4EA] px-2.5 py-1.5 text-[12px] font-medium text-[#18212A] hover:bg-[#F3F5F7]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b border-[#DEE4EA] bg-[#F3F5F7] text-[12px] font-medium text-[#626E79]">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selected.size === filtered.length}
                  onChange={(e) => setSelected(e.target.checked ? new Set(filtered.map((r) => r.id)) : new Set())}
                />
              </th>
              {activeCols.map((c) => (
                <th key={c.key} className="px-3 py-2.5">
                  {c.sortable ? (
                    <button
                      onClick={() => {
                        if (sortField === c.key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                        else {
                          setSortField(c.key);
                          setSortDir("asc");
                        }
                      }}
                      className="inline-flex items-center gap-1 hover:text-[#18212A]"
                    >
                      {c.label}
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DEE4EA]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={activeCols.length + 1} className="px-4 py-8 text-center text-[#626E79]">
                  {emptyText}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  className={`${onRowClick ? "cursor-pointer" : ""} hover:bg-[#F9FAFB]`}
                >
                  <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.has(row.id)}
                      onChange={(e) => {
                        const next = new Set(selected);
                        if (e.target.checked) next.add(row.id);
                        else next.delete(row.id);
                        setSelected(next);
                      }}
                    />
                  </td>
                  {activeCols.map((c) => (
                    <td key={c.key} className="px-3 py-2.5 text-[#18212A]">
                      {c.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
