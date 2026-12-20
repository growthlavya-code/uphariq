"use client";

import React, { useEffect, useState } from "react";
import { Clock, Copy, Check } from "lucide-react";

const CYCLE_MS = 30 * 60 * 1000; // 30 minutes
const STORAGE_KEY = "uphariq_offer_timer_end_v1";

function getOrRollEndTime(): number {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw ? Number(raw) : 0;
    if (saved && saved > now && saved - now <= CYCLE_MS) {
      return saved;
    }
    const nextEnd = now + CYCLE_MS;
    localStorage.setItem(STORAGE_KEY, String(nextEnd));
    return nextEnd;
  } catch {
    return now + CYCLE_MS;
  }
}

function getRemainingSeconds(): number {
  const now = Date.now();
  const end = getOrRollEndTime();
  const diff = Math.ceil((end - now) / 1000);
  if (diff <= 0) {
    const freshEnd = now + CYCLE_MS;
    try {
      localStorage.setItem(STORAGE_KEY, String(freshEnd));
    } catch {
      // ignore storage quota errors
    }
    return 30 * 60;
  }
  return Math.min(30 * 60, diff);
}

export function OfferCountdownTimer({
  variant = "bar",
  label = "Offer Ending In",
  couponCode = "WELCOME10",
}: {
  variant?: "bar" | "pdp" | "banner";
  label?: string;
  couponCode?: string;
}) {
  const [secondsLeft, setSecondsLeft] = useState<number>(30 * 60);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sync = () => setSecondsLeft(getRemainingSeconds());
    sync();
    const interval = setInterval(sync, 1000);
    return () => clearInterval(interval);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const copyCode = () => {
    navigator.clipboard?.writeText(couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (variant === "bar") {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full bg-[#36312d] border border-[#524942] px-2.5 py-0.5 text-[11px] font-semibold text-[#f3efe9] tabular-nums"
        aria-live="off"
      >
        <Clock className="w-3 h-3 text-[#d4b08c]" />
        <span className="text-[#d4b08c]">{label}:</span>
        <span className="font-mono tracking-wider text-white min-w-[40px] text-center" suppressHydrationWarning>
          {mins}:{secs}
        </span>
      </span>
    );
  }

  if (variant === "pdp") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f7f2eb] border border-[#e3d6c6] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#23211f] text-[#d4b08c] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#23211f]">
              {label} · Extra 10% Off with <span className="text-[#8c6239]">{couponCode}</span>
            </p>
            <p className="text-[11px] text-[#797068]">Auto-resets every 30 minutes · Plus 15% off on 2+ frames</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 font-mono text-sm font-bold text-[#23211f] tabular-nums" suppressHydrationWarning>
            <span className="bg-white border border-[#e5ddd3] rounded-lg px-2 py-1 min-w-[34px] text-center">{mins}m</span>
            <span className="text-[#8c6239]">:</span>
            <span className="bg-white border border-[#e5ddd3] rounded-lg px-2 py-1 min-w-[34px] text-center">{secs}s</span>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-[#23211f] text-white hover:bg-[#3b3530] inline-flex items-center gap-1"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied" : couponCode}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-[#23211f] text-[#faf8f5] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6 border border-[#3a342f]">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#d4b08c] font-semibold">
          <Clock className="w-3.5 h-3.5" /> Live Offer Window (30-Min Auto Reset)
        </span>
        <h2 className="font-heading text-xl sm:text-2xl font-semibold">
          {label} — Unlock 10% Off + Free Pan-India Shipping
        </h2>
        <p className="text-xs sm:text-sm text-[#cfc5ba]">
          Apply code <strong className="text-white">{couponCode}</strong> at checkout or buy 2+ frames for automatic 15% bundle savings.
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center gap-2 font-mono tabular-nums" suppressHydrationWarning>
          <div className="bg-[#342f2b] border border-[#4c443e] rounded-2xl px-3.5 py-2.5 text-center min-w-[64px]">
            <div className="text-2xl font-bold text-white leading-none">{mins}</div>
            <div className="text-[10px] uppercase tracking-widest text-[#d4b08c] mt-1">Min</div>
          </div>
          <span className="text-xl font-bold text-[#d4b08c]">:</span>
          <div className="bg-[#342f2b] border border-[#4c443e] rounded-2xl px-3.5 py-2.5 text-center min-w-[64px]">
            <div className="text-2xl font-bold text-white leading-none">{secs}</div>
            <div className="text-[10px] uppercase tracking-widest text-[#d4b08c] mt-1">Sec</div>
          </div>
        </div>
        <button
          type="button"
          onClick={copyCode}
          className="px-4 py-3 rounded-2xl bg-[#d4b08c] text-[#23211f] text-xs font-bold hover:bg-[#e2c4a5] inline-flex items-center gap-1.5"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : `Copy ${couponCode}`}
        </button>
      </div>
    </div>
  );
}
