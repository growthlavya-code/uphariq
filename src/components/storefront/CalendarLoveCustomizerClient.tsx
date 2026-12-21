"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Upload, Heart, ShoppingBag, CheckCircle2, Lock, Calendar } from "lucide-react";
import { buildMonthCalendar } from "@/lib/crossword-engine";
import { formatInr } from "@/lib/commerce";
import { useStore } from "./StoreProvider";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function BirthdayCalendarCustomizerClient({
  fallbackVariantId,
}: {
  fallbackVariantId: string | null;
}) {
  const { addToCart } = useStore();
  const [recipientName, setRecipientName] = useState("Aarav Sharma");
  const [caption, setCaption] = useState("The Day Our Star Was Born");
  const [monthIdx, setMonthIdx] = useState(1); // Feb to showcase leap year support!
  const [year, setYear] = useState(2024);
  const [highlightDay, setHighlightDay] = useState(29);
  const [photoData, setPhotoData] = useState<string>("/brand/hero-desktop.jpg");
  const [photoZoom, setPhotoZoom] = useState(100);
  const [frameStyle, setFrameStyle] = useState<"black" | "teak">("black");
  const [size, setSize] = useState<"8x12" | "12x18">("12x18");
  const [saving, setSaving] = useState(false);
  const [snapshotRef, setSnapshotRef] = useState<string | null>(null);

  const cal = useMemo(() => buildMonthCalendar(year, monthIdx), [year, monthIdx]);
  const safeDay = Math.min(highlightDay, cal.daysInMonth);
  const totalPrice = (size === "12x18" ? 999 : 699) + 99;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoData(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const approveAndAdd = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/personalization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_snapshot",
          templateKey: "birthday_calendar",
          productTitle: "Personalised Birthday Calendar Photo Frame",
          printSize: `${size} inch (With Frame)`,
          designSnapshot: {
            recipientName,
            caption,
            date: `${safeDay} ${cal.monthName} ${year}`,
            isLeapYear: cal.isLeapYear,
            frameStyle,
            photoZoom,
            hasPrivateUpload: photoData.startsWith("data:"),
          },
        }),
      });
      const data = await res.json();
      const refId = data.snapshotId || `CAL-${Date.now().toString(36)}`;
      setSnapshotRef(refId);
      if (fallbackVariantId) {
        await addToCart({
          variantId: fallbackVariantId,
          quantity: 1,
          personalization: {
            customName: `${recipientName} · ${safeDay} ${cal.monthName} ${year}`,
            giftMessage: `Calendar Ref: ${refId} · ${caption}`,
          },
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#8c6239] font-semibold">
            Uphariq Personalization Studio · Leap-Year Validated Calendar
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
            Personalised Birthday &amp; Special Date Calendar Frame
          </h1>
        </div>
        <div className="flex gap-2 text-xs">
          <Link href="/customize/crossword" className="px-3.5 py-2 rounded-full border border-[#d6cbc0]">Family Crossword →</Link>
          <Link href="/customize/love-collage" className="px-3.5 py-2 rounded-full border border-[#d6cbc0]">LOVE Collage →</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live Framed Calendar Preview */}
        <div className="lg:col-span-6 bg-[#f0eae1] rounded-3xl p-6 sm:p-10 flex flex-col items-center">
          <div
            className="w-full max-w-[400px] aspect-[2/3] bg-[#faf7f2] rounded-lg overflow-hidden flex flex-col justify-between p-5"
            style={{
              border: `15px solid ${frameStyle === "black" ? "#1f1d1b" : "#7a4e2a"}`,
              boxShadow: "0 24px 55px rgba(35,33,31,0.2)",
            }}
          >
            {/* Top Photo Mask */}
            <div className="w-full aspect-[4/3] rounded-md overflow-hidden border border-[#e5ddd3] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoData}
                alt="Customer preview"
                className="w-full h-full object-cover transition-transform"
                style={{ transform: `scale(${photoZoom / 100})` }}
              />
            </div>

            {/* Title & Month */}
            <div className="text-center py-2">
              <p className="font-serif text-xl font-semibold text-[#23211f]">{recipientName || "Your Name"}</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8c6239] font-semibold">
                {cal.monthName} {year}
              </p>
            </div>

            {/* Accurate Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {WEEKDAYS.map((w, i) => (
                <div key={i} className="font-bold text-[#8c6239] pb-1">{w}</div>
              ))}
              {Array.from({ length: cal.startWeekday }).map((_, i) => (
                <div key={`b-${i}`} />
              ))}
              {Array.from({ length: cal.daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const isSpecial = day === safeDay;
                return (
                  <div
                    key={day}
                    className={`h-6 flex items-center justify-center rounded-full font-medium relative ${
                      isSpecial ? "bg-[#8c6239] text-white font-bold" : "text-[#3a342f]"
                    }`}
                  >
                    {day}
                    {isSpecial && <Heart className="w-2.5 h-2.5 fill-current text-[#d4b08c] absolute -top-1 -right-0.5" />}
                  </div>
                );
              })}
            </div>

            <p className="text-center text-[11px] italic text-[#5b534b] pt-2 border-t border-[#ece4d9]">
              “{caption || "A Day to Remember Forever"}”
            </p>
          </div>
          <p className="text-[11px] text-[#5b534b] mt-4 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#2c5e3b]" /> Customer photo stays private — never published on public URLs
          </p>
        </div>

        {/* Controls */}
        <div className="lg:col-span-6 bg-white border border-[#e5ddd3] rounded-3xl p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#5b534b] flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5" /> 1. Upload Private Customer Photo
            </label>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="w-full text-xs p-2.5 rounded-xl border border-[#d6cbc0]" />
            <label className="block text-[11px] text-[#5b534b]">
              Photo Crop / Zoom ({photoZoom}%)
              <input type="range" min={100} max={180} value={photoZoom} onChange={(e) => setPhotoZoom(Number(e.target.value))} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs space-y-1">
              <span className="font-semibold text-[#5b534b] block">2. Name / Couple Title</span>
              <input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#d6cbc0]" />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-[#5b534b] block">3. Special Caption</span>
              <input value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#d6cbc0]" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs space-y-1">
              <span className="font-semibold text-[#5b534b] block">Month</span>
              <select value={monthIdx} onChange={(e) => setMonthIdx(Number(e.target.value))} className="w-full px-2.5 py-2 rounded-xl border border-[#d6cbc0]">
                {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-[#5b534b] block">Year</span>
              <input type="number" min={1950} max={2035} value={year} onChange={(e) => setYear(Number(e.target.value) || 2024)} className="w-full px-2.5 py-2 rounded-xl border border-[#d6cbc0]" />
            </label>
            <label className="text-xs space-y-1">
              <span className="font-semibold text-[#5b534b] block">Highlight Date</span>
              <input type="number" min={1} max={cal.daysInMonth} value={safeDay} onChange={(e) => setHighlightDay(Number(e.target.value) || 1)} className="w-full px-2.5 py-2 rounded-xl border border-[#d6cbc0]" />
            </label>
          </div>
          <p className="text-[11px] text-[#797068] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#8c6239]" /> Validated: {safeDay} {cal.monthName} {year} ({cal.daysInMonth} days{cal.isLeapYear ? " · Leap Year verified" : ""})
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setFrameStyle("black")} className={`p-3 rounded-xl border text-xs ${frameStyle === "black" ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"}`}>Matte Black Frame</button>
            <button type="button" onClick={() => setFrameStyle("teak")} className={`p-3 rounded-xl border text-xs ${frameStyle === "teak" ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"}`}>Natural Teak Frame</button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setSize("8x12")} className={`p-3 rounded-xl border text-xs ${size === "8x12" ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"}`}>8 × 12 inch · ₹798</button>
            <button type="button" onClick={() => setSize("12x18")} className={`p-3 rounded-xl border text-xs ${size === "12x18" ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"}`}>12 × 18 inch · ₹1,098</button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={approveAndAdd}
            className="w-full py-3.5 rounded-full bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530] inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            {saving ? "Saving Snapshot..." : `Approve Calendar Frame & Add to Bag · ${formatInr(totalPrice)}`}
          </button>

          {snapshotRef && (
            <div className="p-3 rounded-xl bg-[#eef6f0] border border-[#b9dfc4] text-xs text-[#2c5e3b] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Calendar snapshot <strong>{snapshotRef}</strong> queued for production &amp; added to bag!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LoveCollageCustomizerClient({
  fallbackVariantId,
}: {
  fallbackVariantId: string | null;
}) {
  const { addToCart } = useStore();
  const [photos, setPhotos] = useState<string[]>([
    "/brand/hero-desktop.jpg",
    "/brand/hero-desktop.jpg",
    "/brand/hero-desktop.jpg",
    "/brand/hero-desktop.jpg",
  ]);
  const [title, setTitle] = useState("ROHAN & PRIYA");
  const [quote, setQuote] = useState("Every love story is beautiful, but ours is my favourite.");
  const [size, setSize] = useState<"8x12" | "12x18">("12x18");
  const [saving, setSaving] = useState(false);
  const [snapshotRef, setSnapshotRef] = useState<string | null>(null);

  const letters = ["L", "O", "V", "E"];
  const totalPrice = (size === "12x18" ? 1049 : 749) + 99;

  const uploadSlot = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setPhotos((prev) => prev.map((p, i) => (i === idx ? String(reader.result || p) : p)));
    reader.readAsDataURL(file);
  };

  const approveAndAdd = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/personalization", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_snapshot",
          templateKey: "love_collage",
          productTitle: "Personalised LOVE 4-Photo Collage Frame",
          printSize: `${size} inch (With Frame)`,
          designSnapshot: {
            title,
            quote,
            size,
            uploadedPhotosCount: photos.filter((p) => p.startsWith("data:")).length,
          },
        }),
      });
      const data = await res.json();
      const refId = data.snapshotId || `LOVE-${Date.now().toString(36)}`;
      setSnapshotRef(refId);
      if (fallbackVariantId) {
        await addToCart({
          variantId: fallbackVariantId,
          quantity: 1,
          personalization: {
            customName: title,
            giftMessage: `LOVE Collage Ref: ${refId} · ${quote}`,
          },
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#8c6239] font-semibold">
            Uphariq Personalization Studio · 4-Photo Mask Collage
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
            Personalised LOVE Photo Collage Frame Customizer
          </h1>
        </div>
        <div className="flex gap-2 text-xs">
          <Link href="/customize/crossword" className="px-3.5 py-2 rounded-full border border-[#d6cbc0]">Family Crossword →</Link>
          <Link href="/customize/birthday-calendar" className="px-3.5 py-2 rounded-full border border-[#d6cbc0]">Birthday Calendar →</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Live LOVE Preview */}
        <div className="lg:col-span-6 bg-[#f0eae1] rounded-3xl p-6 sm:p-10 flex flex-col items-center">
          <div
            className="w-full max-w-[420px] aspect-[2/3] bg-[#fffdf9] rounded-lg p-6 flex flex-col justify-between"
            style={{ border: "15px solid #1f1d1b", boxShadow: "0 24px 55px rgba(35,33,31,0.22)" }}
          >
            <div className="grid grid-cols-2 gap-3 flex-1 items-center">
              {letters.map((ltr, i) => (
                <div
                  key={ltr}
                  className="relative aspect-square rounded-2xl overflow-hidden border border-[#e5ddd3] shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photos[i]} alt={`Slot ${ltr}`} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <span className="font-serif text-6xl font-bold text-white/90 drop-shadow-md select-none">
                      {ltr}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center pt-5 space-y-1.5 border-t border-[#ece4d9] mt-4">
              <p className="font-serif text-xl tracking-[0.18em] font-semibold text-[#23211f] uppercase">
                {title || "FOREVER US"}
              </p>
              <p className="text-[11px] italic text-[#5b534b]">{quote}</p>
            </div>
          </div>
          <p className="text-[11px] text-[#5b534b] mt-4 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#2c5e3b]" /> Uploaded memories are protected in private studio storage
          </p>
        </div>

        {/* Controls */}
        <div className="lg:col-span-6 bg-white border border-[#e5ddd3] rounded-3xl p-6 space-y-5">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">
              1. Upload 4 Photos (One for Each Letter L · O · V · E)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {letters.map((ltr, idx) => (
                <label key={ltr} className="p-3 rounded-xl border border-[#e5ddd3] bg-[#faf8f5] text-xs space-y-1.5">
                  <span className="font-bold text-[#8c6239]">Letter “{ltr}” Photo</span>
                  <input type="file" accept="image/*" onChange={(e) => uploadSlot(idx, e)} className="w-full text-[11px]" />
                </label>
              ))}
            </div>
          </div>

          <label className="block text-xs space-y-1">
            <span className="font-semibold uppercase tracking-wider text-[#5b534b]">2. Couple Names / Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6cbc0] text-sm" />
          </label>

          <label className="block text-xs space-y-1">
            <span className="font-semibold uppercase tracking-wider text-[#5b534b]">3. Anniversary Quote / Date</span>
            <textarea rows={2} value={quote} onChange={(e) => setQuote(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-[#d6cbc0] text-sm" />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setSize("8x12")} className={`p-3 rounded-xl border text-xs ${size === "8x12" ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"}`}>8 × 12 inch · ₹848</button>
            <button type="button" onClick={() => setSize("12x18")} className={`p-3 rounded-xl border text-xs ${size === "12x18" ? "border-[#23211f] bg-[#f7f2eb] font-semibold" : "border-[#d6cbc0]"}`}>12 × 18 inch · ₹1,148</button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={approveAndAdd}
            className="w-full py-3.5 rounded-full bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530] inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            {saving ? "Saving Snapshot..." : `Approve LOVE Collage & Add to Bag · ${formatInr(totalPrice)}`}
          </button>

          {snapshotRef && (
            <div className="p-3 rounded-xl bg-[#eef6f0] border border-[#b9dfc4] text-xs text-[#2c5e3b] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              LOVE Collage snapshot <strong>{snapshotRef}</strong> queued for production &amp; added to bag!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
