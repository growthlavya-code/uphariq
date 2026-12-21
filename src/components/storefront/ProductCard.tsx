"use client";

import React from "react";
import Link from "next/link";
import { Heart, Eye, ShoppingBag, Scale } from "lucide-react";
import { useStore, QuickViewProduct } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";

export interface ProductCardData extends QuickViewProduct {
  category?: { name: string; slug: string } | null;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  ratingAverage?: number | string;
  reviewCount?: number;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, wishlistIds, toggleWishlist, setQuickView, compareSlugs, toggleCompare } =
    useStore();

  const primaryImg = product.media[0]?.url || "/brand/hero-desktop.jpg";
  const hoverImg = product.media[1]?.url || primaryImg;
  const firstVariant = product.variants[0];
  const minPrice = product.variants.length
    ? Math.min(...product.variants.map((v) => Number(v.price)))
    : Number(product.salePrice || product.regularPrice);
  const comparePrice = Number(product.regularPrice);
  const hasSavings = comparePrice > minPrice;
  const savingsPct = hasSavings ? Math.round(((comparePrice - minPrice) / comparePrice) * 100) : 0;
  const isWishlisted = wishlistIds.has(product.id);
  const isCompared = compareSlugs.includes(product.slug);

  return (
    <article className="group bg-white rounded-2xl border border-[#ece5dc] overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg hover:border-[#d5c9bc]">
      <div className="relative aspect-square overflow-hidden bg-[#f5f1eb]">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={primaryImg}
            alt={product.media[0]?.altText || product.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {hoverImg !== primaryImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hoverImg}
              alt={`${product.title} alternate view`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Subtle status badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isBestSeller && (
            <span className="bg-[#23211f] text-[#faf8f5] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full">
              Best Seller
            </span>
          )}
          {hasSavings && savingsPct >= 10 && (
            <span className="bg-[#f3efe9]/95 text-[#79532f] text-[10px] font-semibold px-2.5 py-1 rounded-full border border-[#e3d7c9]">
              Save {savingsPct}%
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            onClick={() => toggleWishlist(product.id)}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${
              isWishlisted
                ? "bg-[#23211f] text-white"
                : "bg-white/90 text-[#23211f] hover:bg-[#23211f] hover:text-white"
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            aria-label="Quick view"
            onClick={() => setQuickView(product)}
            className="w-8 h-8 rounded-full bg-white/90 text-[#23211f] hover:bg-[#23211f] hover:text-white flex items-center justify-center shadow-sm transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Compare frame"
            onClick={() => toggleCompare(product.slug)}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors ${
              isCompared
                ? "bg-[#a67c52] text-white"
                : "bg-white/90 text-[#23211f] hover:bg-[#23211f] hover:text-white"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick add bar */}
        {firstVariant && (
          <button
            type="button"
            onClick={() => addToCart({ variantId: firstVariant.id, quantity: 1 })}
            className="absolute bottom-3 inset-x-3 py-2.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 opacity-95 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-200 hover:bg-[#7b4d21] hover:border-[#7b4d21]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Add · {formatInr(firstVariant.price)}
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div>
          {product.category && (
            <p className="text-[11px] uppercase tracking-wider text-[#8b7f74] mb-1">
              {product.category.name}
            </p>
          )}
          <Link
            href={`/products/${product.slug}`}
            className="text-sm font-medium text-[#23211f] leading-snug line-clamp-2 hover:text-[#8c6239] transition-colors"
          >
            {product.title}
          </Link>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-[#23211f]">
              {product.variants.length > 1 ? `From ${formatInr(minPrice)}` : formatInr(minPrice)}
            </span>
            {hasSavings && (
              <span className="text-xs text-[#9c9186] line-through">{formatInr(comparePrice)}</span>
            )}
          </div>
          {product.variants.length > 1 && (
            <span className="text-[11px] text-[#797068]">{product.variants.length} options</span>
          )}
        </div>
      </div>
    </article>
  );
}
