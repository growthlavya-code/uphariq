"use client";

import React, { useEffect, useState } from "react";
import { Palette, Copy, RotateCcw, Upload, Download, CheckCircle2, Layers, Sparkles } from "lucide-react";
import { ShopifyVisualCustomizer, HomepageSectionItem } from "./ShopifyVisualCustomizer";

interface GlobalThemeTokens {
  bgColor: string;
  surfaceColor: string;
  inkColor: string;
  accentColor: string;
  goldColor: string;
  headingFont: string;
  bodyFont: string;
  containerWidthPx: number;
  buttonRadiusPx: number;
  cardImageRatio: "square" | "portrait" | "landscape";
  showSaleBadges: boolean;
  showQuickAdd: boolean;
  cartMode: "drawer" | "page";
  offerTimerMode: "REAL_EXPIRY" | "ROLLING_30_MIN" | "HIDDEN";
  offerExpiryIso: string;
}

interface ThemeRecord {
  id: string;
  name: string;
  version: string;
  status: "LIVE" | "DRAFT" | "ARCHIVED";
  tokens: GlobalThemeTokens;
  pageTemplates: { id: string; pageType: string; name: string; assignedTo: string }[];
  history: { versionId: string; note: string; savedAt: string; savedBy: string }[];
  updatedAt: string;
}

export function ThemeLibraryPanel({
  sections,
  cardClass,
  mutedClass,
  notify,
  onReloadSections,
}: {
  sections: HomepageSectionItem[];
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
  onReloadSections: () => void;
}) {
  const [subTab, setSubTab] = useState<"editor" | "tokens" | "library">("editor");
  const [themes, setThemes] = useState<ThemeRecord[]>([]);
  const [selectedThemeId, setSelectedThemeId] = useState<string>("");
  const [tokensDraft, setTokensDraft] = useState<GlobalThemeTokens | null>(null);
  const [undoStack, setUndoStack] = useState<GlobalThemeTokens[]>([]);
  const [redoStack, setRedoStack] = useState<GlobalThemeTokens[]>([]);
  const [versionNote, setVersionNote] = useState("");
  const [importJson, setImportJson] = useState("");

  const loadThemes = async () => {
    const res = await fetch("/api/admin/themes");
    if (res.ok) {
      const d = await res.json();
      const list: ThemeRecord[] = d.themes || [];
      setThemes(list);
      const target = list.find((t) => t.id === selectedThemeId) || list.find((t) => t.status === "LIVE") || list[0];
      if (target) {
        setSelectedThemeId(target.id);
        setTokensDraft(target.tokens);
      }
    }
  };

  useEffect(() => {
    loadThemes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeTheme = themes.find((t) => t.id === selectedThemeId) || themes[0];

  const patchToken = (patch: Partial<GlobalThemeTokens>) => {
    if (!tokensDraft) return;
    setUndoStack((u) => [tokensDraft, ...u].slice(0, 20));
    setRedoStack([]);
    setTokensDraft({ ...tokensDraft, ...patch });
  };

  const handleUndo = () => {
    if (!tokensDraft || undoStack.length === 0) return;
    const [prev, ...rest] = undoStack;
    setRedoStack((r) => [tokensDraft, ...r]);
    setUndoStack(rest);
    setTokensDraft(prev);
  };

  const handleRedo = () => {
    if (!tokensDraft || redoStack.length === 0) return;
    const [next, ...rest] = redoStack;
    setUndoStack((u) => [tokensDraft, ...u]);
    setRedoStack(rest);
    setTokensDraft(next);
  };

  const postAction = async (payload: Record<string, unknown>, successMsg: string) => {
    const res = await fetch("/api/admin/themes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    if (!res.ok) {
      notify(d.error || "Theme action failed");
      return;
    }
    setThemes(d.themes || []);
    notify(successMsg);
  };

  const exportTheme = (t: ThemeRecord) => {
    const blob = new Blob([JSON.stringify(t, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${t.id}.theme.json`;
    a.click();
    notify("Theme configuration exported as JSON!");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("editor")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "editor" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <Layers className="w-3.5 h-3.5" /> Visual Section Editor
          </button>
          <button
            type="button"
            onClick={() => setSubTab("tokens")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "tokens" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <Palette className="w-3.5 h-3.5" /> Global Theme Design Tokens
          </button>
          <button
            type="button"
            onClick={() => setSubTab("library")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "library" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Theme Library &amp; Versions ({themes.length})
          </button>
        </div>
        {activeTheme && (
          <select
            value={activeTheme.id}
            onChange={(e) => {
              const t = themes.find((x) => x.id === e.target.value);
              if (t) {
                setSelectedThemeId(t.id);
                setTokensDraft(t.tokens);
                setUndoStack([]);
                setRedoStack([]);
              }
            }}
            className="text-xs px-3 py-2 rounded-xl border border-inherit bg-transparent font-semibold"
          >
            {themes.map((t) => (
              <option key={t.id} value={t.id} className="text-black">
                {t.name} [{t.status}]
              </option>
            ))}
          </select>
        )}
      </div>

      {subTab === "editor" && (
        <ShopifyVisualCustomizer
          sections={sections}
          cardClass={cardClass}
          mutedClass={mutedClass}
          notify={notify}
          onReload={onReloadSections}
        />
      )}

      {subTab === "tokens" && activeTheme && tokensDraft && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-sm font-semibold">Global Theme Design System — {activeTheme.name}</h3>
                <p className={mutedClass}>Changes save as a versioned snapshot with full Undo/Redo &amp; Rollback.</p>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={handleUndo} disabled={undoStack.length === 0} className="px-2.5 py-1 rounded border border-inherit disabled:opacity-30">
                  Undo ({undoStack.length})
                </button>
                <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} className="px-2.5 py-1 rounded border border-inherit disabled:opacity-30">
                  Redo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                [
                  ["bgColor", "Background"],
                  ["surfaceColor", "Surface"],
                  ["inkColor", "Primary Ink"],
                  ["accentColor", "Brand Accent"],
                  ["goldColor", "Gold Highlight"],
                ] as const
              ).map(([k, label]) => (
                <label key={k} className="space-y-1">
                  <span className="text-[11px] opacity-80 block">{label}</span>
                  <input type="color" value={tokensDraft[k]} onChange={(e) => patchToken({ [k]: e.target.value })} className="w-full h-9 rounded-lg border border-inherit" />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span>Heading Font</span>
                <select value={tokensDraft.headingFont} onChange={(e) => patchToken({ headingFont: e.target.value })} className="w-full px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                  <option className="text-black">Cormorant Garamond</option>
                  <option className="text-black">DM Sans</option>
                  <option className="text-black">Playfair Display</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Container Width ({tokensDraft.containerWidthPx}px)</span>
                <input type="range" min={1140} max={1440} step={20} value={tokensDraft.containerWidthPx} onChange={(e) => patchToken({ containerWidthPx: Number(e.target.value) })} className="w-full mt-2" />
              </label>
              <label className="space-y-1">
                <span>Button Radius ({tokensDraft.buttonRadiusPx}px)</span>
                <input type="range" min={0} max={999} step={4} value={tokensDraft.buttonRadiusPx} onChange={(e) => patchToken({ buttonRadiusPx: Number(e.target.value) })} className="w-full mt-2" />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span>Offer Countdown Policy</span>
                <select
                  value={tokensDraft.offerTimerMode}
                  onChange={(e) => patchToken({ offerTimerMode: e.target.value as GlobalThemeTokens["offerTimerMode"] })}
                  className="w-full px-2.5 py-2 rounded-lg border border-inherit bg-transparent"
                >
                  <option value="REAL_EXPIRY" className="text-black">Actual Offer Expiry Date</option>
                  <option value="ROLLING_30_MIN" className="text-black">Rolling 30-Min Window</option>
                  <option value="HIDDEN" className="text-black">Hide Timer</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Product Card Ratio</span>
                <select
                  value={tokensDraft.cardImageRatio}
                  onChange={(e) => patchToken({ cardImageRatio: e.target.value as GlobalThemeTokens["cardImageRatio"] })}
                  className="w-full px-2.5 py-2 rounded-lg border border-inherit bg-transparent"
                >
                  <option value="square" className="text-black">1:1 Square</option>
                  <option value="portrait" className="text-black">3:4 Portrait</option>
                  <option value="landscape" className="text-black">4:3 Landscape</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Cart Style</span>
                <select
                  value={tokensDraft.cartMode}
                  onChange={(e) => patchToken({ cartMode: e.target.value as "drawer" | "page" })}
                  className="w-full px-2.5 py-2 rounded-lg border border-inherit bg-transparent"
                >
                  <option value="drawer" className="text-black">Slide-Out Cart Drawer</option>
                  <option value="page" className="text-black">Dedicated Cart Page</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={tokensDraft.showSaleBadges} onChange={(e) => patchToken({ showSaleBadges: e.target.checked })} />
                Show Sale Badges on Product Cards
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={tokensDraft.showQuickAdd} onChange={(e) => patchToken({ showQuickAdd: e.target.checked })} />
                Enable 1-Click Quick Add
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-3 border-t border-inherit">
              <input
                value={versionNote}
                onChange={(e) => setVersionNote(e.target.value)}
                placeholder="Version note (e.g. Diwali gold palette tweak)"
                className="flex-1 px-3 py-2 rounded-xl border border-inherit bg-transparent"
              />
              <button
                type="button"
                onClick={() => {
                  postAction(
                    { action: "save_tokens", themeId: activeTheme.id, tokens: tokensDraft, note: versionNote || "Saved design tokens" },
                    "Theme design tokens & version snapshot saved!"
                  );
                  setVersionNote("");
                }}
                className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold"
              >
                Save Version Snapshot
              </button>
            </div>
          </div>

          {/* Live Token Swatch & Page Template Map */}
          <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}>
            <h3 className="font-heading text-sm font-semibold">Live Component Preview &amp; Page Templates</h3>
            <div className="rounded-2xl p-5 border" style={{ backgroundColor: tokensDraft.bgColor, color: tokensDraft.inkColor }}>
              <p className="text-[10px] uppercase tracking-widest font-bold" style={{ color: tokensDraft.accentColor }}>
                Uphariq Heritage Design Token Preview
              </p>
              <p className="text-xl font-semibold mt-1" style={{ fontFamily: tokensDraft.headingFont }}>
                Handcrafted Wall Art &amp; Personalised Gifts
              </p>
              <button
                type="button"
                className="mt-3 px-5 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: tokensDraft.inkColor, borderRadius: `${Math.min(32, tokensDraft.buttonRadiusPx)}px` }}
              >
                Explore Collection
              </button>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-[11px] uppercase tracking-wider text-[#8c6239]">Assigned Page Templates ({activeTheme.pageTemplates.length})</p>
              {activeTheme.pageTemplates.map((pt) => (
                <div key={pt.id} className="flex items-center justify-between py-1.5 border-b border-inherit">
                  <span><strong>{pt.pageType}:</strong> {pt.name}</span>
                  <span className="font-mono text-[10px] opacity-70">{pt.assignedTo}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === "library" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {themes.map((t) => (
              <div key={t.id} className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className={`inline-block text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${t.status === "LIVE" ? "bg-[#2c5e3b] text-white" : "bg-[#f3efe9] text-[#5b534b]"}`}>
                      {t.status} · v{t.version}
                    </span>
                    <h3 className="font-heading text-base font-semibold mt-1">{t.name}</h3>
                    <p className={mutedClass}>Updated {new Date(t.updatedAt).toLocaleString("en-IN")}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => exportTheme(t)} className="p-2 rounded-lg border border-inherit" title="Export JSON">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => postAction({ action: "duplicate", themeId: t.id }, "Theme duplicated as new draft!")} className="p-2 rounded-lg border border-inherit" title="Duplicate">
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedThemeId(t.id);
                      setTokensDraft(t.tokens);
                      setSubTab("tokens");
                    }}
                    className="px-3 py-1.5 rounded-lg border border-inherit font-semibold"
                  >
                    Customize Tokens
                  </button>
                  {t.status !== "LIVE" && (
                    <button
                      type="button"
                      onClick={() => postAction({ action: "publish", themeId: t.id }, `${t.name} published as Live Theme!`)}
                      className="px-3 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Publish Live
                    </button>
                  )}
                </div>

                {t.history.length > 0 && (
                  <div className="pt-2 border-t border-inherit space-y-1.5">
                    <p className="text-[11px] font-semibold opacity-75">Version History &amp; Rollback</p>
                    {t.history.slice(0, 4).map((h) => (
                      <div key={h.versionId} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate">{h.note} ({new Date(h.savedAt).toLocaleDateString("en-IN")})</span>
                        <button
                          type="button"
                          onClick={() => postAction({ action: "rollback", themeId: t.id, versionId: h.versionId }, `Rolled back to "${h.note}"!`)}
                          className="text-[#8c6239] underline inline-flex items-center gap-1 shrink-0"
                        >
                          <RotateCcw className="w-3 h-3" /> Rollback
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className={`rounded-2xl border p-5 space-y-2.5 text-xs ${cardClass}`}>
            <h3 className="font-heading text-sm font-semibold inline-flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-[#8c6239]" /> Import Compatible Theme JSON Configuration
            </h3>
            <textarea
              rows={3}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='Paste exported Uphariq theme JSON ({ "name": "...", "tokens": { ... } })'
              className="w-full px-3 py-2 rounded-xl border border-inherit bg-transparent font-mono text-[11px]"
            />
            <button
              type="button"
              onClick={() => {
                try {
                  const parsed = JSON.parse(importJson);
                  postAction({ action: "import_json", config: parsed }, "Theme imported as new Draft!");
                  setImportJson("");
                } catch {
                  notify("Invalid JSON format.");
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold"
            >
              Validate &amp; Import as Draft Theme
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
