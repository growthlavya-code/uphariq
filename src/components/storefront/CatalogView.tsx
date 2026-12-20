"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { SlidersHorizontal, Search, X, Scale } from "lucide-react";
import { ProductCard, ProductCardData } from "./ProductCard";
import { useStore } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";

interface CategoryOption {
  slug: string;
  name: string;
}

export function CatalogView({
  title,
  subtitle,
  products,
  categories,
  initialSearch = "",
  initialCategory = "",
}: {
  title: string;
  subtitle?: string;
  products: ProductCardData[];
  categories: CategoryOption[];
  initialSearch?: string;
  initialCategory?: string;
}) {
  const { compareSlugs, toggleCompare } = useStore();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [sort, setSort] = useState<"featured" | "price_asc" | "price_desc" | "bestsellers">("featured");
  const [showCompareModal, setShowCompareModal] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category && p.category?.slug !== category) return false;
      const minP = p.variants.length
        ? Math.min(...p.variants.map((v) => Number(v.price)))
        : Number(p.salePrice || p.regularPrice);
      if (minP > maxPrice) return false;
      if (q) {
        const hay = `${p.title} ${p.shortDescription || ""} ${p.category?.name || ""}`.toLowerCase();
        return q.split(/\s+/).every((tok) => hay.includes(tok));
      }
      return true;
    });

    if (sort === "price_asc") {
      return [...list].sort((a, b) => Number(a.salePrice || a.regularPrice) - Number(b.salePrice || b.regularPrice));
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => Number(b.salePrice || b.regularPrice) - Number(a.salePrice || a.regularPrice));
    }
    if (sort === "bestsellers") {
      return [...list].sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
    }
    return list;
  }, [products, search, category, maxPrice, sort]);

  const comparedProducts = useMemo(
    () => products.filter((p) => compareSlugs.includes(p.slug)),
    [products, compareSlugs]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8 space-y-2 border-b border-[#e5ddd3] pb-6">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">{title}</h1>
        {subtitle && <p className="text-sm sm:text-base text-[#5b534b] max-w-2xl">{subtitle}</p>}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl border border-[#e5ddd3] p-4 mb-8 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#797068] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter frames, deities, quotes..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[#dcd2c6] bg-[#faf8f5] focus:outline-none focus:border-[#23211f]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="text-sm px-3.5 py-2 rounded-xl border border-[#dcd2c6] bg-[#faf8f5] text-[#23211f]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 text-xs text-[#5b534b] bg-[#faf8f5] px-3 py-2 rounded-xl border border-[#dcd2c6]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Up to {formatInr(maxPrice)}</span>
            <input
              type="range"
              min={200}
              max={2000}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 accent-[#23211f]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3">
          <span className="text-xs text-[#797068]">{filtered.length} product(s)</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort products"
            className="text-sm px-3.5 py-2 rounded-xl border border-[#dcd2c6] bg-white text-[#23211f]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestsellers">Sort: Best Sellers</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-[#e5ddd3] space-y-3">
          <p className="text-base font-medium text-[#23211f]">No frames matched your filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("");
              setMaxPrice(2000);
            }}
            className="text-sm px-5 py-2 rounded-full bg-[#23211f] text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Product Comparison Bar */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-5 left-5 z-[60] bg-[#23211f] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <Scale className="w-4 h-4 text-[#d4b08c]" />
          <span className="text-xs font-medium">
            {comparedProducts.length} frame{comparedProducts.length > 1 ? "s" : ""} selected
          </span>
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="text-xs font-semibold bg-[#d4b08c] text-[#23211f] px-3 py-1.5 rounded-full"
          >
            Compare
          </button>
        </div>
      )}

      {/* Comparison Modal */}
      {showCompareModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCompareModal(false)} />
          <div className="relative bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#e5ddd3]">
              <h2 className="font-heading text-lg font-semibold">Frame Side-by-Side Comparison</h2>
              <button type="button" onClick={() => setShowCompareModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {comparedProducts.map((p) => (
                <div key={p.id} className="border border-[#e5ddd3] rounded-xl p-4 space-y-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.media[0]?.url || "/brand/hero-desktop.jpg"}
                    alt={p.title}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <Link href={`/products/${p.slug}`} className="block font-medium text-sm hover:underline">
                    {p.title}
                  </Link>
                  <p className="text-sm font-semibold text-[#8c6239]">
                    From {formatInr(p.salePrice || p.regularPrice)}
                  </p>
                  <p className="text-xs text-[#5b534b]">Sizes: {p.sizeSummary || "8×12, 12×18 inch"}</p>
                  <p className="text-xs text-[#5b534b]">Variants: {p.variants.length}</p>
                  <button
                    type="button"
                    onClick={() => toggleCompare(p.slug)}
                    className="text-xs text-red-700 underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
