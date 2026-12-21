"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Scale, ShoppingBag, Star } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { useStore } from "@/components/storefront/StoreProvider";
import { formatInr } from "@/lib/commerce";

interface CompProduct {
  id: string;
  slug: string;
  title: string;
  material?: string;
  sizeSummary?: string;
  returnWindowDays: number;
  ratingAverage: string;
  reviewCount: number;
  media: { url: string }[];
  variants: { id: string; title: string; price: string; stockQuantity: number }[];
}

export default function ComparePage() {
  const { compareSlugs, toggleCompare, addToCart } = useStore();
  const [products, setProducts] = useState<CompProduct[]>([]);

  useEffect(() => {
    fetch("/api/products?limit=40")
      .then((r) => r.json())
      .then((d) => {
        const all = (d.products || []) as CompProduct[];
        if (compareSlugs.length > 0) {
          setProducts(all.filter((p) => compareSlugs.includes(p.slug)));
        } else {
          setProducts(all.slice(0, 3));
        }
      });
  }, [compareSlugs]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5ddd3] pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239] inline-flex items-center gap-1.5">
              <Scale className="w-4 h-4" /> Side-by-Side Specs
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
              Compare Uphariq Frames
            </h1>
          </div>
          <Link href="/shop" className="text-xs font-semibold underline text-[#8c6239]">
            Add More Frames to Compare →
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-[#e5ddd3] overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5ddd3]">
                <th className="p-4 text-left w-44 text-[#797068]">Attribute</th>
                {products.map((p) => (
                  <th key={p.id} className="p-4 text-left align-top min-w-[220px]">
                    {p.media[0]?.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.media[0].url} alt={p.title} className="w-full aspect-square object-cover rounded-xl mb-3" />
                    )}
                    <Link href={`/products/${p.slug}`} className="text-sm font-semibold text-[#23211f] hover:underline block">
                      {p.title}
                    </Link>
                    {compareSlugs.includes(p.slug) && (
                      <button type="button" onClick={() => toggleCompare(p.slug)} className="text-[11px] text-red-700 underline mt-1">
                        Remove
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0eae2]">
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Starting Price</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 text-base font-semibold text-[#23211f]">
                    {formatInr(p.variants[0]?.price || 599)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Material &amp; Finish</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">{p.material || "300 GSM Matte Print · Glassfree Black Fiber Frame"}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Available Sizes</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">{p.sizeSummary || "8×12 inch, 12×18 inch"}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Package Contents</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">1× Framed Art Print with Pre-installed Wall Hook + Protective Corner Box</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Personalisation</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">Free Gift Note Card · Optional Engraved Plaque (+₹99)</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Delivery &amp; Returns</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">3–7 days Pan-India · {p.returnWindowDays}-day damage replacement</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Verified Rating</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.reviewCount > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        {Number(p.ratingAverage).toFixed(1)}
                        <Star className="w-3.5 h-3.5 text-[#c48b3b] fill-[#c48b3b]" />
                        <span>({p.reviewCount})</span>
                      </span>
                    ) : (
                      "No reviews yet"
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-[#5b534b]">Action</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    {p.variants[0] && (
                      <button
                        type="button"
                        onClick={() => addToCart({ variantId: p.variants[0].id, quantity: 1 })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </div>
  );
}
