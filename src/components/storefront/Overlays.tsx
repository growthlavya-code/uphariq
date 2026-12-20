"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, ShoppingBag, MessageCircle, Send, Sparkles, Cookie } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";

export function QuickViewModal() {
  const { quickView, setQuickView, addToCart } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (!quickView) return null;
  const variant = quickView.variants[selectedIdx] || quickView.variants[0];

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 no-print">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={() => setQuickView(null)} />
      <div className="relative bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          aria-label="Close quick view"
          onClick={() => setQuickView(null)}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#f5f1eb] aspect-square">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={quickView.media[0]?.url || "/brand/hero-desktop.jpg"}
            alt={quickView.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="font-heading text-lg font-semibold text-[#23211f] leading-snug">
              {quickView.title}
            </h3>
            <p className="text-xl font-semibold text-[#23211f]">
              {variant ? formatInr(variant.price) : formatInr(quickView.regularPrice)}
              <span className="text-xs font-normal text-[#797068] ml-2">Inclusive of GST</span>
            </p>
            <p className="text-sm text-[#5b534b] line-clamp-3">{quickView.shortDescription}</p>

            {quickView.variants.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#797068]">
                  Select Variant
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickView.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                        selectedIdx === idx
                          ? "bg-[#23211f] text-white border-[#23211f]"
                          : "bg-white text-[#23211f] border-[#dcd2c6] hover:border-[#23211f]"
                      }`}
                    >
                      {v.title} · {formatInr(v.price)}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            {variant && (
              <button
                type="button"
                onClick={async () => {
                  await addToCart({ variantId: variant.id, quantity: 1 });
                  setQuickView(null);
                }}
                className="w-full py-3 rounded-xl bg-[#23211f] text-white text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#3b3530]"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Bag
              </button>
            )}
            <Link
              href={`/products/${quickView.slug}`}
              onClick={() => setQuickView(null)}
              className="block text-center text-xs font-medium text-[#797068] hover:text-[#23211f] py-1.5 underline underline-offset-4"
            >
              View Full Product Details & Personalisation →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    {
      role: "assistant" | "user";
      text: string;
      recs?: { id: string; slug: string; title: string; price: number; image: string | null }[];
    }[]
  >([
    {
      role: "assistant",
      text: "Namaste! I'm the Uphariq Gift & Decor Concierge. Ask me for pooja room frames, gifts under ₹600, Vastu office art, or shipping & return details.",
    },
  ]);

  const send = async (textOverride?: string) => {
    const q = (textOverride ?? input).trim();
    if (!q || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.reply || data.error || "Please try asking another question.",
          recs: data.recommendations || [],
        },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Connection interrupted. Please retry." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[65] no-print">
      {open ? (
        <div className="w-[360px] max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-[#e5ddd3] overflow-hidden flex flex-col max-h-[540px]">
          <div className="bg-[#23211f] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#d4b08c]" />
              <div>
                <p className="text-sm font-semibold">Uphariq Shopping Concierge</p>
                <p className="text-[10px] text-[#c7bdb3]">Grounded in live Uphariq catalog & policies</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="p-1 hover:bg-white/10 rounded-full">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#faf8f5]">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#23211f] text-white"
                      : "bg-white border border-[#e5ddd3] text-[#23211f]"
                  }`}
                >
                  {m.text}
                </div>
                {m.recs && m.recs.length > 0 && (
                  <div className="mt-2 grid grid-cols-1 gap-1.5 w-full">
                    {m.recs.map((r) => (
                      <Link
                        key={r.id}
                        href={`/products/${r.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 bg-white p-2 rounded-xl border border-[#e5ddd3] hover:border-[#23211f] transition-colors"
                      >
                        {r.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.image} alt={r.title} className="w-10 h-10 rounded-lg object-cover shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#23211f] truncate">{r.title}</p>
                          <p className="text-[11px] font-semibold text-[#8c6239]">From {formatInr(r.price)}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <p className="text-xs text-[#797068]">Checking live Uphariq catalog...</p>}
          </div>

          <div className="px-3 py-2 bg-white border-t border-[#efe9e1] flex gap-1.5 overflow-x-auto">
            {["Pooja room frames under ₹600", "Office Vastu gifts", "Shipping & returns"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => send(chip)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-[#f3efe9] text-[#443e38] hover:bg-[#e5ddd3]"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="p-3 bg-white border-t border-[#e5ddd3] flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about gifts, frames, sizes, budget..."
              className="flex-1 text-xs px-3 py-2 rounded-full border border-[#dcd2c6] focus:outline-none focus:border-[#23211f]"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message"
              className="w-8 h-8 rounded-full bg-[#23211f] text-white flex items-center justify-center hover:bg-[#3b3530]"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 bg-[#23211f] text-[#faf8f5] px-4 py-3 rounded-full shadow-xl hover:bg-[#3b3530] transition-transform hover:scale-[1.02]"
        >
          <MessageCircle className="w-4 h-4 text-[#d4b08c]" />
          <span className="text-xs font-medium tracking-wide">Gift Concierge</span>
        </button>
      )}
    </div>
  );
}

export function CookieConsentBanner() {
  const { consent, saveConsent, openConsentModal, setOpenConsentModal } = useStore();
  const [analytics, setAnalytics] = useState(consent.analytics);
  const [marketing, setMarketing] = useState(consent.marketing);

  if (consent.decided && !openConsentModal) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-[70] bg-white border border-[#dcd2c6] rounded-2xl p-5 shadow-2xl no-print">
      <div className="flex items-start gap-3">
        <Cookie className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
        <div className="space-y-2.5 text-xs text-[#443e38]">
          <p className="font-semibold text-sm text-[#23211f]">Privacy & Cookie Preferences</p>
          <p className="leading-relaxed">
            Uphariq uses essential cookies for your cart and secure checkout. Optional analytics and marketing tags only run with your permission.
          </p>

          <div className="space-y-1.5 pt-1">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked disabled />
              <span><strong>Essential</strong> (Cart, security, checkout — always active)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
              />
              <span><strong>Analytics</strong> (GA4 / Clarity shopping insights)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
              />
              <span><strong>Marketing</strong> (Meta Pixel & CAPI personalized ads)</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => saveConsent({ essential: true, analytics: true, marketing: true })}
              className="px-4 py-2 rounded-lg bg-[#23211f] text-white font-medium hover:bg-[#3b3530]"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => saveConsent({ essential: true, analytics, marketing })}
              className="px-3.5 py-2 rounded-lg border border-[#23211f] text-[#23211f] font-medium hover:bg-[#f3efe9]"
            >
              Save Choices
            </button>
            <button
              type="button"
              onClick={() => {
                saveConsent({ essential: true, analytics: false, marketing: false });
                setOpenConsentModal(false);
              }}
              className="px-3 py-2 text-[#797068] hover:text-[#23211f]"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
