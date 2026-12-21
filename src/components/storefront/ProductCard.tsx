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

function optCardImg(url: string, width = 560): string {
  if (!url || !url.includes("cdn.shopify.com")) return url;
  if (/[?&]width=\d+/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, wishlistIds, toggleWishlist, setQuickView, compareSlugs, toggleCompare } =
    useStore();

  const rawPrimary = product.media[0]?.url || "/brand/hero-desktop.jpg";
  const primaryImg = optCardImg(rawPrimary, 560);
  const hoverImg = optCardImg(product.media[1]?.url || rawPrimary, 560);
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
    <article className="group bg-white/95 rounded-[22px] border border-white/95 shadow-[0_10px_28px_-12px_rgba(24,28,34,0.09)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_44px_-14px_rgba(24,28,34,0.16)] hover:border-[#96602c]/30">
      <div className="relative aspect-square overflow-hidden bg-[#efeae2] m-2 mb-0 rounded-2xl">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={primaryImg}
            alt={product.media[0]?.altText || product.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {hoverImg !== primaryImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={hoverImg}
              alt={`${product.title} alternate view`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Single uncluttered frosted glass badge */}
        <div className="absolute top-2.5 left-2.5">
          {hasSavings && savingsPct >= 10 ? (
            <span className="bg-[#c82838]/85 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full border border-white/30">
              −{savingsPct}% OFF
            </span>
          ) : product.isBestSeller ? (
            <span className="bg-[#161b22]/75 backdrop-blur-md text-white text-[10px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full border border-white/25">
              Bestseller
            </span>
          ) : null}
        </div>

        {/* Frosted glass circular action pills */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            onClick={() => toggleWishlist(product.id)}
            className={`w-8 h-8 rounded-full backdrop-blur-md border border-white/75 flex items-center justify-center shadow-sm transition-all ${
              isWishlisted
                ? "bg-[#e11d48] text-white"
                : "bg-white/80 text-[#181c22] hover:bg-white hover:scale-110"
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            aria-label="Quick view"
            onClick={() => setQuickView(product)}
            className="w-8 h-8 rounded-full bg-white/80 backdrop-blur-md border border-white/75 text-[#181c22] hover:bg-white hover:scale-110 flex items-center justify-center shadow-sm transition-all"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Compare frame"
            onClick={() => toggleCompare(product.slug)}
            className={`w-8 h-8 rounded-full backdrop-blur-md border border-white/75 flex items-center justify-center shadow-sm transition-all ${
              isCompared
                ? "bg-[#96602c] text-white"
                : "bg-white/80 text-[#181c22] hover:bg-white hover:scale-110"
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Full-pill glassmorphic Quick Add bar */}
        {firstVariant && (
          <button
            type="button"
            onClick={() => addToCart({ variantId: firstVariant.id, quantity: 1 })}
            className="absolute bottom-2.5 inset-x-2.5 py-2.5 rounded-full bg-gradient-to-r from-[#a66d35] to-[#83501f] border border-white/25 text-white text-xs font-semibold tracking-wide flex items-center justify-center gap-1.5 opacity-95 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300 shadow-lg hover:brightness-110"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Quick Add · {formatInr(firstVariant.price)}
          </button>
        )}
      </div>

      <div className="p-4 pt-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          {product.category && (
            <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#847a70] mb-1">
              {product.category.name}
            </p>
          )}
          <Link
            href={`/products/${product.slug}`}
            className="text-[15px] font-semibold text-[#1d2024] leading-snug line-clamp-2 group-hover:text-[#784a1e] transition-colors"
          >
            {product.title}
          </Link>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-[#14171a]">
              {product.variants.length > 1 ? `From ${formatInr(minPrice)}` : formatInr(minPrice)}
            </span>
            {hasSavings && (
              <span className="text-xs text-[#968e85] line-through">{formatInr(comparePrice)}</span>
            )}
          </div>
          {product.variants.length > 1 && (
            <span className="text-[11px] font-medium text-[#797068] bg-[#f4efe7] px-2.5 py-0.5 rounded-full">
              {product.variants.length} options
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
