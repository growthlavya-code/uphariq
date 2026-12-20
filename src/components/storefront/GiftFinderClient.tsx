"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Sparkles } from "lucide-react";
import { ProductCard, ProductCardData } from "./ProductCard";

export function GiftFinderClient({ products }: { products: ProductCardData[] }) {
  const [occasion, setOccasion] = useState("all");
  const [recipient, setRecipient] = useState("all");
  const [budget, setBudget] = useState<number>(1000);
  const [style, setStyle] = useState("all");
  const [wantPersonalised, setWantPersonalised] = useState(false);

  const matches = useMemo(() => {
    return products
      .map((p) => {
        const minP = p.variants.length
          ? Math.min(...p.variants.map((v) => Number(v.price)))
          : Number(p.salePrice || p.regularPrice);
        if (minP > budget) return null;

        const hay = `${p.title} ${p.shortDescription || ""} ${p.category?.name || ""}`.toLowerCase();
        const reasons: string[] = [];
        let score = 0;

        if (minP <= budget) reasons.push(`Within your ₹${budget} budget (from ₹${minP})`);
        if (occasion !== "all") {
          if (occasion === "housewarming" && /(ganesh|gita|krishna|peacock|botanical)/.test(hay)) {
            score += 5;
            reasons.push("Auspicious & welcoming theme for new homes");
          } else if (occasion === "anniversary" && /(radha|flamingo|peacock|flower)/.test(hay)) {
            score += 5;
            reasons.push("Romantic & harmonious artwork for couples");
          } else if (occasion === "diwali" && /(krishna|hanuman|neem|ganesh|gita)/.test(hay)) {
            score += 5;
            reasons.push("Sacred devotional frame suited for festive gifting");
          } else if (occasion === "birthday" && /(believe|books|gta|ocean|peacock|botanical)/.test(hay)) {
            score += 4;
            reasons.push("Memorable decor piece for bedrooms & desks");
          }
        }
        if (recipient !== "all") {
          if (recipient === "parents" && /(neem|krishna|hanuman|gita)/.test(hay)) {
            score += 5;
            reasons.push("Deeply meaningful pooja room art for parents");
          } else if (recipient === "office" && /(ganesh|believe|motivational|ocean|japanese)/.test(hay)) {
            score += 5;
            reasons.push("Clean, calming Vastu & focus frame for workspaces");
          } else if (recipient === "him" && /(gta|believe|hanuman|japanese|ocean)/.test(hay)) {
            score += 4;
            reasons.push("Popular choice for gaming setups, studies & offices");
          } else if (recipient === "her" && /(botanical|flower|books|peacock|flamingo|radha)/.test(hay)) {
            score += 4;
            reasons.push("Artistic floral, botanical & serene home accent");
          }
        }
        if (style !== "all") {
          if (style === "devotional" && /(krishna|hanuman|neem|gita|ganesh)/.test(hay)) score += 6;
          if (style === "modern" && /(botanical|ocean|japanese|flower|books)/.test(hay)) score += 6;
          if (style === "motivational" && /(believe|motivational|ganesh)/.test(hay)) score += 6;
          if (style === "gaming" && /(gta|gaming)/.test(hay)) score += 8;
        }
        if (wantPersonalised) {
          reasons.push("Eligible for free gift message card & optional +₹99 custom plaque");
        }
        if (p.isBestSeller) score += 1;

        return { product: p, score, reasons };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [products, occasion, recipient, budget, style, wantPersonalised]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <header className="text-center max-w-2xl mx-auto space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8c6239] inline-flex items-center gap-1.5">
          <Compass className="w-4 h-4" /> Guided Product Discovery
        </p>
        <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f]">
          Uphariq Gift &amp; Frame Finder
        </h1>
        <p className="text-sm text-[#5b534b]">
          Select your occasion, recipient, budget, and room aesthetic to match verified in-stock Uphariq designs.
        </p>
      </header>

      <div className="bg-white rounded-3xl border border-[#e5ddd3] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#5b534b] mb-1.5">Occasion</label>
          <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="w-full text-sm px-3 py-2.5 rounded-xl border border-[#dcd2c6]">
            <option value="all">Any Occasion</option>
            <option value="birthday">Birthday</option>
            <option value="anniversary">Anniversary / Wedding</option>
            <option value="housewarming">Housewarming / Griha Pravesh</option>
            <option value="diwali">Diwali / Festival</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5b534b] mb-1.5">Recipient</label>
          <select value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full text-sm px-3 py-2.5 rounded-xl border border-[#dcd2c6]">
            <option value="all">Anyone</option>
            <option value="parents">Parents / Elders</option>
            <option value="him">For Him</option>
            <option value="her">For Her</option>
            <option value="office">Colleague / Office</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5b534b] mb-1.5">Style / Space</label>
          <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full text-sm px-3 py-2.5 rounded-xl border border-[#dcd2c6]">
            <option value="all">All Styles</option>
            <option value="devotional">Devotional &amp; Pooja Room</option>
            <option value="modern">Modern Botanical &amp; Nature</option>
            <option value="motivational">Motivational &amp; Vastu Office</option>
            <option value="gaming">Gaming Desk Setup</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5b534b] mb-1.5">Max Budget: ₹{budget}</label>
          <input type="range" min={200} max={1500} step={100} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full mt-2 accent-[#23211f]" />
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-2 text-xs text-[#23211f] bg-[#faf8f5] border border-[#e5ddd3] rounded-xl px-3.5 py-2.5 w-full cursor-pointer">
            <input type="checkbox" checked={wantPersonalised} onChange={(e) => setWantPersonalised(e.target.checked)} />
            <span>Need Gift Note / Plaque</span>
          </label>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-[#23211f] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8c6239]" /> {matches.length} Recommended Uphariq Picks
          </h2>
          <Link href="/shop" className="text-xs font-semibold underline text-[#8c6239]">Browse Full Catalog</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {matches.map(({ product, reasons }) => (
            <div key={product.id} className="space-y-2">
              <ProductCard product={product} />
              <div className="bg-[#f7f3ed] border border-[#e5ddd3] rounded-xl p-3 text-[11px] text-[#544c44] space-y-1">
                <p className="font-semibold text-[#23211f]">Why this fits:</p>
                {reasons.slice(0, 2).map((r, i) => (
                  <p key={i}>• {r}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
