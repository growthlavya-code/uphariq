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
        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#ffd37a] to-[#f5b642] text-[#181c22] px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
          <Flame className="w-3 h-3" /> OFFER ENDING
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-white">
          <Zap className="w-3 h-3 text-[#ffd37a]" /> Extra 10% OFF:
        </span>
        <span className="inline-flex items-center rounded-full bg-white/15 backdrop-blur-md text-[#fff6e5] border border-[#ffd37a]/55 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider">
          {couponCode}
        </span>
        <span className="hidden md:inline text-white/80 text-[11.5px]">· Buy 2+ frames = 15% auto-discount</span>
        <span className="inline-flex items-center gap-1 font-mono font-extrabold text-xs" suppressHydrationWarning>
          <span className="bg-[#0f141c]/75 backdrop-blur-md text-[#ffd37a] border border-[#ffd37a]/50 rounded-full px-2.5 py-0.5 min-w-[38px] text-center">
            {mins}m
          </span>
          <span className="text-[#ffd37a]">:</span>
          <span className="bg-[#0f141c]/75 backdrop-blur-md text-[#ffd37a] border border-[#ffd37a]/50 rounded-full px-2.5 py-0.5 min-w-[38px] text-center">
            {secs}s
          </span>
        </span>
        <button
          type="button"
          onClick={copyCode}
          className="px-3.5 py-1 rounded-full bg-gradient-to-r from-[#a66d35] to-[#83501f] border border-white/25 text-white text-[11px] font-semibold hover:brightness-110 inline-flex items-center gap-1 transition-all shadow-sm"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy Code"}
        </button>
      </span>
    );
  }

  if (variant === "pdp") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-br from-[#fff1f2]/90 to-[#ffe4e6]/85 backdrop-blur-md border border-[#e11d48]/30 shadow-[0_10px_26px_-10px_rgba(225,29,72,0.2)] px-4 py-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#881337]">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e11d48] text-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
              <Flame className="w-3 h-3" /> OFFER ENDING
            </span>
            <span>
              {label} · Extra 10% OFF:{" "}
              <strong className="bg-white/90 text-[#be123c] border border-[#e11d48]/40 px-2.5 py-0.5 rounded-full">
                {couponCode}
              </strong>
            </span>
          </div>
          <p className="text-[11.5px] text-[#4c0519]">Auto-resets every 30 minutes · Plus 15% auto-off on 2+ frames</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 font-mono text-xs font-extrabold text-white tabular-nums" suppressHydrationWarning>
            <span className="bg-[#be123c] rounded-full px-3 py-1 min-w-[42px] text-center shadow-sm">
              {mins}m
            </span>
            <span className="text-[#be123c] text-base">:</span>
            <span className="bg-[#be123c] rounded-full px-3 py-1 min-w-[42px] text-center shadow-sm">
              {secs}s
            </span>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="text-xs font-semibold px-4 py-1.5 rounded-full bg-gradient-to-r from-[#a66d35] to-[#83501f] border border-white/25 text-white hover:brightness-110 inline-flex items-center gap-1 transition-all shadow-sm"
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? "Copied" : "Copy Code"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] bg-gradient-to-br from-[#6d1820] via-[#8f1d28] to-[#181c22] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6 border border-[#ffd37a]/45 shadow-[0_20px_44px_-14px_rgba(120,22,32,0.34)]">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#ffd37a] to-[#f5b642] text-[#181c22] px-3 py-1 text-[10.5px] uppercase tracking-wider font-extrabold">
          <Flame className="w-3.5 h-3.5" /> OFFER ENDING SOON
        </span>
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
          {label} — Unlock 10% Off + Free Pan-India Shipping
        </h2>
        <p className="text-xs sm:text-sm text-[#ffe4e6]">
          Apply code <strong className="text-[#ffd37a]">{couponCode}</strong> at checkout or buy 2+ frames for automatic 15% bundle savings.
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0 flex-wrap">
        <div className="flex items-center gap-2 font-mono tabular-nums" suppressHydrationWarning>
          <div className="bg-[#111827]/75 backdrop-blur-md border border-[#ffd37a]/55 rounded-2xl px-4 py-2.5 text-center min-w-[66px]">
            <div className="text-2xl font-bold text-[#ffd37a] leading-none">{mins}</div>
            <div className="text-[10px] uppercase tracking-widest text-white mt-1">Min</div>
          </div>
          <span className="text-xl font-bold text-[#ffd37a]">:</span>
          <div className="bg-[#111827]/75 backdrop-blur-md border border-[#ffd37a]/55 rounded-2xl px-4 py-2.5 text-center min-w-[66px]">
            <div className="text-2xl font-bold text-[#ffd37a] leading-none">{secs}</div>
            <div className="text-[10px] uppercase tracking-widest text-white mt-1">Sec</div>
          </div>
        </div>
        <button
          type="button"
          onClick={copyCode}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-[#a66d35] to-[#83501f] border border-white/25 text-white text-xs font-semibold hover:brightness-110 hover:-translate-y-0.5 inline-flex items-center gap-1.5 transition-all shadow-md"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : `Copy ${couponCode}`}
        </button>
      </div>
    </div>
  );
}
