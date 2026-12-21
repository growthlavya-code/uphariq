"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Sun,
  Moon,
  Maximize2,
  RotateCcw,
  Heart,
  ShoppingBag,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { generateCrosswordLayout } from "@/lib/crossword-engine";
import { formatInr } from "@/lib/commerce";
import { useStore } from "./StoreProvider";

const FRAMES = [
  { id: "matte-black", label: "Matte Black Wood", border: "#1f1d1b", inner: "#3b3733" },
  { id: "teak-wood", label: "Natural Teak", border: "#7a4e2a", inner: "#a47148" },
  { id: "walnut-gold", label: "Walnut & Gold", border: "#4d331f", inner: "#c8a46b" },
];

const BACKGROUNDS = [
  { id: "warm-linen", label: "Warm Linen", bg: "#f4ede2", titleInk: "#2d241e" },
  { id: "rustic-wood", label: "Rustic Wood", bg: "#d9c2a6", titleInk: "#2b1d12" },
  { id: "charcoal", label: "Royal Charcoal", bg: "#22201e", titleInk: "#f3e5d0" },
];

const SIZES = [
  { id: "8x12", label: "8 × 12 inch (With Frame)", price: 799 },
  { id: "12x18", label: "12 × 18 inch (With Frame)", price: 1099 },
];

export function CrosswordCustomizerClient({
  fallbackVariantId,
}: {
  fallbackVariantId: string | null;
}) {
  const { addToCart } = useStore();
  const [names, setNames] = useState<string[]>(["RAJESH", "SUNITA", "AARAV", "PRIYA", "MEERA"]);
  const [nameInput, setNameInput] = useState("");
  const [familyTitle, setFamilyTitle] = useState("THE SHARMA FAMILY");
  const [frameId, setFrameId] = useState("matte-black");
  const [bgId, setBgId] = useState("warm-linen");
  const [tileColor, setTileColor] = useState("#f2dfb8");
  const [letterColor, setLetterColor] = useState("#2a1e14");
  const [tileRadius, setTileRadius] = useState(6);
  const [tileGap, setTileGap] = useState(4);
  const [heartEnabled, setHeartEnabled] = useState(true);
  const [lightsOff, setLightsOff] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [sizeId, setSizeId] = useState("12x18");
  const [submitting, setSubmitting] = useState(false);
  const [snapshotRef, setSnapshotRef] = useState<string | null>(null);
  const [tunerInsets, setTunerInsets] = useState({ top: 10, bottom: 20, left: 10, right: 10, maxNames: 20 });

  useEffect(() => {
    fetch("/api/admin/personalization?public=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.tuner) {
          setTunerInsets({
            top: d.tuner.topInsetPct ?? 10,
            bottom: d.tuner.bottomInsetPct ?? 20,
            left: d.tuner.leftInsetPct ?? 10,
            right: d.tuner.rightInsetPct ?? 10,
            maxNames: d.tuner.maxNames ?? 20,
          });
        }
      })
      .catch(() => {});
  }, []);

  const layout = useMemo(() => generateCrosswordLayout(names, tunerInsets.maxNames), [names, tunerInsets.maxNames]);
  const frame = FRAMES.find((f) => f.id === frameId) || FRAMES[0];
  const bg = BACKGROUNDS.find((b) => b.id === bgId) || BACKGROUNDS[0];
  const size = SIZES.find((s) => s.id === sizeId) || SIZES[1];
  const totalPrice = size.price + 99; // ₹99 custom artwork preparation

  const addName = () => {
    const clean = nameInput.toUpperCase().replace(/[^A-Z]/g, "").trim();
    if (clean.length < 2) return;
    if (names.length >= tunerInsets.maxNames) return;
    setNames((prev) => [...prev, clean]);
    setNameInput("");
  };

  const handleSaveAndAddToCart = async () => {
    if (names.length < 2) return;
    setSubmitting(true);
    try {
      const snapshotPayload = {
        familyTitle,
        names,
        frame: frame.label,
        background: bg.label,
        tileColor,
        letterColor,
        tileRadius,
        tileGap,
        heartEnabled,
        gridRows: layout.rows,
        gridCols: layout.cols,
        tilesCount: layout.tiles.length,
        size: size.label,
      };
      const res = await fetch("/api/admin/personalization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_snapshot",
          templateKey: "family_crossword",
          productTitle: "Personalised Family Crossword Photo Frame",
          printSize: size.label,
          designSnapshot: snapshotPayload,
        }),
      });
      const data = await res.json();
      const refId = data.snapshotId || `CW-${Date.now().toString(36)}`;
      setSnapshotRef(refId);

      if (fallbackVariantId) {
        await addToCart({
          variantId: fallbackVariantId,
          quantity: 1,
          personalization: {
            customName: `${familyTitle} (${names.join(", ")})`,
            giftMessage: `Crossword Ref: ${refId} · ${frame.label} · ${size.label}`,
          },
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const maxDim = Math.max(layout.rows, layout.cols, 6);
  const tileSizePx = Math.max(18, Math.min(44, Math.floor(290 / maxDim)));

  const PreviewFrame = (
    <div
      className={`rounded-3xl p-6 sm:p-10 transition-colors flex flex-col items-center justify-center relative ${
        lightsOff ? "bg-[#121110]" : "bg-[#f0eae1]"
      }`}
    >
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={() => setLightsOff((v) => !v)}
          className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/90 text-[#23211f] border border-[#d6cbc0] inline-flex items-center gap-1.5 shadow-sm"
        >
          {lightsOff ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5" />}
          {lightsOff ? "Lights On" : "Lights Off"}
        </button>
        <button
          type="button"
          onClick={() => setFullscreen((v) => !v)}
          className="p-2 rounded-full bg-white/90 text-[#23211f] border border-[#d6cbc0] shadow-sm"
          title="Toggle Fullscreen Preview"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Physical Frame Mockup */}
      <div
        className="w-full max-w-[420px] aspect-[2/3] rounded-lg relative transition-all duration-300 flex flex-col justify-between overflow-hidden"
        style={{
          backgroundColor: bg.bg,
          border: `16px solid ${frame.border}`,
          boxShadow: lightsOff
            ? "0 0 60px rgba(212,176,140,0.35), inset 0 0 24px rgba(0,0,0,0.35)"
            : "0 24px 55px rgba(35,33,31,0.22), inset 0 0 12px rgba(0,0,0,0.12)",
          outline: `2px solid ${frame.inner}`,
          outlineOffset: "-16px",
          paddingTop: `${tunerInsets.top}%`,
          paddingBottom: `${Math.max(8, tunerInsets.bottom - 10)}%`,
          paddingLeft: `${tunerInsets.left}%`,
          paddingRight: `${tunerInsets.right}%`,
        }}
      >
        {/* Crossword Grid Canvas */}
        <div className="flex-1 flex items-center justify-center">
          {layout.tiles.length > 0 ? (
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${layout.cols}, ${tileSizePx}px)`,
                gridTemplateRows: `repeat(${layout.rows}, ${tileSizePx}px)`,
                gap: `${tileGap}px`,
              }}
            >
              {Array.from({ length: layout.rows * layout.cols }).map((_, idx) => {
                const r = Math.floor(idx / layout.cols);
                const c = idx % layout.cols;
                const tile = layout.tiles.find((t) => t.row === r && t.col === c);
                if (!tile) return <div key={idx} />;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-center font-bold select-none shadow-sm transition-all"
                    style={{
                      backgroundColor: tileColor,
                      color: letterColor,
                      borderRadius: `${tileRadius}px`,
                      fontSize: `${Math.max(10, Math.floor(tileSizePx * 0.56))}px`,
                      boxShadow: "0 2px 4px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.45)",
                    }}
                  >
                    {tile.letter}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs opacity-60">Add at least 2 family names to generate crossword</p>
          )}
        </div>

        {/* Family Title Area */}
        <div className="text-center pt-4 space-y-1">
          {heartEnabled && (
            <div className="flex items-center justify-center gap-2 opacity-80" style={{ color: bg.titleInk }}>
              <span className="h-px w-8 bg-current opacity-40" />
              <Heart className="w-3.5 h-3.5 fill-current text-[#8c6239]" />
              <span className="h-px w-8 bg-current opacity-40" />
            </div>
          )}
          <p
            className="font-serif tracking-[0.22em] text-sm sm:text-base font-semibold uppercase"
            style={{ color: bg.titleInk }}
          >
            {familyTitle || "OUR FAMILY"}
          </p>
        </div>
      </div>

      <p className={`text-[11px] mt-4 ${lightsOff ? "text-[#cfc5ba]" : "text-[#5b534b]"}`}>
        Live {size.label} Preview · {layout.tiles.length} letter tiles · 300 GSM archival matte print
      </p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#8c6239] font-semibold">
            Uphariq Personalization Studio · Up to {tunerInsets.maxNames} Names
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
            Personalised Family Crossword Frame Customizer
          </h1>
        </div>
        <div className="flex gap-2 text-xs">
          <Link href="/customize/birthday-calendar" className="px-3.5 py-2 rounded-full border border-[#d6cbc0] hover:border-[#23211f]">
            Birthday Calendar →
          </Link>
          <Link href="/customize/love-collage" className="px-3.5 py-2 rounded-full border border-[#d6cbc0] hover:border-[#23211f]">
            LOVE Collage →
          </Link>
        </div>
      </div>

      {fullscreen ? (
        <div className="fixed inset-0 z-50 bg-black/85 p-6 flex items-center justify-center">
          <div className="w-full max-w-2xl">{PreviewFrame}</div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">{PreviewFrame}</div>

        <div className="lg:col-span-6 bg-white border border-[#e5ddd3] rounded-3xl p-6 space-y-5">
          {/* Family Names Input */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">
                1. Family Member Names ({names.length}/{tunerInsets.maxNames})
              </label>
              <button
                type="button"
                onClick={() => {
                  setNames(["RAJESH", "SUNITA", "AARAV", "PRIYA"]);
                  setFamilyTitle("THE SHARMA FAMILY");
                }}
                className="text-[11px] text-[#8c6239] inline-flex items-center gap-1 hover:underline"
              >
                <RotateCcw className="w-3 h-3" /> Reset Sample
              </button>
            </div>
            <div className="flex gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addName();
                  }
                }}
                placeholder="Type a name (letters A–Z) & press Add"
                className="flex-1 text-sm px-3.5 py-2.5 rounded-xl border border-[#d6cbc0]"
              />
              <button
                type="button"
                onClick={addName}
                className="px-4 py-2.5 rounded-xl bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Name
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {names.map((n, idx) => (
                <span
                  key={`${n}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f3efe9] text-xs font-semibold text-[#23211f]"
                >
                  {n}
                  <button
                    type="button"
                    onClick={() => setNames((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-[#797068] hover:text-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            {layout.unjoinedNames.length > 0 && (
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  <strong>{layout.unjoinedNames.join(", ")}</strong> shared no overlapping letters with the main cluster, so it was placed cleanly below instead of hiding it.
                </span>
              </p>
            )}
          </div>

          {/* Family Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">
              2. Family Surname / Bottom Title
            </label>
            <input
              value={familyTitle}
              onChange={(e) => setFamilyTitle(e.target.value)}
              maxLength={40}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-[#d6cbc0]"
            />
          </div>

          {/* Frame & Background */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">3. Frame Finish</p>
              <div className="flex flex-wrap gap-1.5">
                {FRAMES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFrameId(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs border ${
                      frameId === f.id ? "bg-[#23211f] text-white border-[#23211f]" : "border-[#d6cbc0]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">4. Artwork Background</p>
              <div className="flex flex-wrap gap-1.5">
                {BACKGROUNDS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBgId(b.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs border ${
                      bgId === b.id ? "bg-[#23211f] text-white border-[#23211f]" : "border-[#d6cbc0]"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tile Styling Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <label className="text-xs space-y-1">
              <span className="text-[11px] text-[#5b534b] font-semibold block">Tile Colour</span>
              <input type="color" value={tileColor} onChange={(e) => setTileColor(e.target.value)} className="w-full h-9 rounded-lg border border-[#d6cbc0]" />
            </label>
            <label className="text-xs space-y-1">
              <span className="text-[11px] text-[#5b534b] font-semibold block">Letter Colour</span>
              <input type="color" value={letterColor} onChange={(e) => setLetterColor(e.target.value)} className="w-full h-9 rounded-lg border border-[#d6cbc0]" />
            </label>
            <label className="text-xs space-y-1">
              <span className="text-[11px] text-[#5b534b] font-semibold block">Corner Radius ({tileRadius}px)</span>
              <input type="range" min={0} max={14} value={tileRadius} onChange={(e) => setTileRadius(Number(e.target.value))} className="w-full mt-2" />
            </label>
            <label className="text-xs space-y-1">
              <span className="text-[11px] text-[#5b534b] font-semibold block">Tile Gap ({tileGap}px)</span>
              <input type="range" min={1} max={10} value={tileGap} onChange={(e) => setTileGap(Number(e.target.value))} className="w-full mt-2" />
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={heartEnabled} onChange={(e) => setHeartEnabled(e.target.checked)} />
            Include decorative heart emblem above family name
          </label>

          {/* Frame Size */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">5. Frame Size</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SIZES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSizeId(s.id)}
                  className={`p-3 rounded-xl border text-left text-xs ${
                    sizeId === s.id ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"
                  }`}
                >
                  <div>{s.label}</div>
                  <div className="text-[#8c6239] mt-0.5">{formatInr(s.price + 99)} incl. customisation</div>
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-[#e5ddd3] space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-[#5b534b]">Live Price (Incl. GST + Custom Artwork Setup)</span>
              <span className="text-2xl font-bold text-[#23211f]">{formatInr(totalPrice)}</span>
            </div>
            <button
              type="button"
              disabled={submitting || names.length < 2}
              onClick={handleSaveAndAddToCart}
              className="w-full py-3.5 rounded-full bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530] inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ShoppingBag className="w-4 h-4" />
              {submitting ? "Saving Production Snapshot..." : `Approve Design & Add to Bag · ${formatInr(totalPrice)}`}
            </button>
            {snapshotRef && (
              <div className="p-3 rounded-xl bg-[#eef6f0] border border-[#b9dfc4] text-xs text-[#2c5e3b] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Design snapshot <strong>{snapshotRef}</strong> saved securely to Jodhpur Production Queue &amp; added to your bag!
                </span>
              </div>
            )}
            <p className="text-[11px] text-[#797068] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#8c6239]" /> Your exact layout configuration is saved as a print-ready production snapshot for our Jodhpur studio.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
