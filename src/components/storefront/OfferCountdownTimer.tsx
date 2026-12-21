"use client";

import React, { useEffect, useState } from "react";
import { Clock, Copy, Check, Flame, Zap } from "lucide-react";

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
      <span className="inline-flex items-center flex-wrap justify-center gap-2 tabular-nums" aria-live="off">
        <span className="inline-flex items-center gap-1 rounded-md bg-[#ffc669] text-[#111111] px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider animate-pulse">
          <Flame className="w-3 h-3" /> OFFER ENDING
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-white">
          <Zap className="w-3 h-3 text-[#ffc669]" /> Extra 10% OFF:
        </span>
        <span className="inline-flex items-center rounded bg-[#fff1f2] text-[#9f1239] border-[1.5px] border-dashed border-[#fb7185] px-2 py-0.5 text-[11px] font-extrabold tracking-wider">
          {couponCode}
        </span>
        <span className="hidden md:inline text-[#ffe4e6] text-[11.5px]">· Buy 2+ frames = 15% auto-discount</span>
        <span className="inline-flex items-center gap-1 font-mono font-extrabold text-xs" suppressHydrationWarning>
          <span className="bg-[#111827] text-[#ffc669] border-[1.5px] border-[#ffc669] rounded px-1.5 py-0.5 min-w-[34px] text-center">
            {mins}m
          </span>
          <span className="text-[#ffc669]">:</span>
          <span className="bg-[#111827] text-[#ffc669] border-[1.5px] border-[#ffc669] rounded px-1.5 py-0.5 min-w-[34px] text-center">
            {secs}s
          </span>
        </span>
        <button
          type="button"
          onClick={copyCode}
          className="px-2.5 py-1 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-[11.5px] font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] inline-flex items-center gap-1 transition-colors"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy Code"}
        </button>
      </span>
    );
  }

  if (variant === "pdp") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gradient-to-br from-[#fff1f2] to-[#ffe4e6] border-2 border-[#e11d48] shadow-[0_6px_18px_rgba(225,29,72,0.14)] px-4 py-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#881337]">
            <span className="inline-flex items-center gap-1 rounded bg-[#e11d48] text-white px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider animate-pulse">
              <Flame className="w-3 h-3" /> OFFER ENDING
            </span>
            <span>
              {label} · Extra 10% OFF:{" "}
              <strong className="bg-white text-[#be123c] border border-dashed border-[#e11d48] px-1.5 py-0.5 rounded">
                {couponCode}
              </strong>
            </span>
          </div>
          <p className="text-[11.5px] text-[#4c0519]">Auto-resets every 30 minutes · Plus 15% auto-off on 2+ frames</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 font-mono text-sm font-extrabold text-white tabular-nums" suppressHydrationWarning>
            <span className="bg-[#be123c] border border-[#9f1239] rounded-md px-2.5 py-1 min-w-[40px] text-center shadow-sm">
              {mins}m
            </span>
            <span className="text-[#be123c] text-base">:</span>
            <span className="bg-[#be123c] border border-[#9f1239] rounded-md px-2.5 py-1 min-w-[40px] text-center shadow-sm">
              {secs}s
            </span>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="text-xs font-semibold px-3 py-1.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white hover:bg-[#7b4d21] hover:border-[#7b4d21] inline-flex items-center gap-1 transition-colors"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied" : "Copy Code"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-gradient-to-br from-[#7f1d1d] via-[#991b1b] to-[#1c2228] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6 border-2 border-[#ffc669] shadow-[0_10px_28px_rgba(153,27,27,0.25)]">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-[#ffc669] text-[#111111] px-2.5 py-1 text-[11px] uppercase tracking-wider font-extrabold animate-pulse">
          <Flame className="w-3.5 h-3.5" /> OFFER ENDING SOON
        </span>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
          {label} — Unlock 10% Off + Free Pan-India Shipping
        </h2>
        <p className="text-xs sm:text-sm text-[#ffe4e6]">
          Apply code <strong className="text-[#ffc669]">{couponCode}</strong> at checkout or buy 2+ frames for automatic 15% bundle savings.
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0 flex-wrap">
        <div className="flex items-center gap-2 font-mono tabular-nums" suppressHydrationWarning>
          <div className="bg-[#111827] border-[1.5px] border-[#ffc669] rounded-lg px-3.5 py-2.5 text-center min-w-[64px] shadow-[0_0_14px_rgba(255,198,105,0.3)]">
            <div className="text-2xl font-bold text-[#ffc669] leading-none">{mins}</div>
            <div className="text-[10px] uppercase tracking-widest text-white mt-1">Min</div>
          </div>
          <span className="text-xl font-bold text-[#ffc669]">:</span>
          <div className="bg-[#111827] border-[1.5px] border-[#ffc669] rounded-lg px-3.5 py-2.5 text-center min-w-[64px] shadow-[0_0_14px_rgba(255,198,105,0.3)]">
            <div className="text-2xl font-bold text-[#ffc669] leading-none">{secs}</div>
            <div className="text-[10px] uppercase tracking-widest text-white mt-1">Sec</div>
          </div>
        </div>
        <button
          type="button"
          onClick={copyCode}
          className="px-5 py-3 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-xs font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] inline-flex items-center gap-1.5 transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : `Copy ${couponCode}`}
        </button>
      </div>
    </div>
  );
}
