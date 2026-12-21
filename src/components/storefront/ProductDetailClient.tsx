"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  CheckCircle2,
  ZoomIn,
  ChevronDown,
  Gift,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";
import { ProductCard, ProductCardData } from "./ProductCard";
import { OfferCountdownTimer } from "./OfferCountdownTimer";

interface ProductDetailProps {
  product: {
    id: string;
    slug: string;
    title: string;
    shortDescription?: string | null;
    descriptionHtml: string;
    brand: string;
    sku?: string | null;
    regularPrice: number | string;
    salePrice?: number | string | null;
    material?: string | null;
    color?: string | null;
    sizeSummary?: string | null;
    shippingInfo?: string | null;
    careInstructions?: string | null;
    usageInstructions?: string | null;
    returnWindowDays: number;
    ratingAverage: number | string;
    reviewCount: number;
    specifications?: Record<string, string> | null;
    personalizationConfig?: {
      enabled?: boolean;
      fields?: { key: string; label: string; maxLength?: number; extraPrice?: number; placeholder?: string }[];
    } | null;
    category?: { name: string; slug: string } | null;
    media: { id: string; url: string; altText?: string | null }[];
    variants: {
      id: string;
      title: string;
      sku: string;
      price: number | string;
      compareAtPrice?: number | string | null;
      stockQuantity: number;
      isAvailable: boolean;
      imageUrl?: string | null;
    }[];
    faqs: { id: string; question: string; answer: string }[];
    reviews: {
      id: string;
      authorName: string;
      authorCity?: string | null;
      rating: number;
      title?: string | null;
      body: string;
      verifiedPurchase: boolean;
      createdAt: string;
    }[];
  };
  relatedProducts: ProductCardData[];
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailProps) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist, recordViewed, trackEvent, showToast } = useStore();
  const [activeImage, setActiveImage] = useState(product.media[0]?.url || "/brand/hero-desktop.jpg");
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [quantity, setQuantity] = useState(1);

  // Personalization state
  const [giftMessage, setGiftMessage] = useState("");
  const [customName, setCustomName] = useState("");

  // PIN code serviceability state
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState<{
    serviceable: boolean;
    city?: string;
    state?: string;
    estimatedDaysMin?: number;
    estimatedDaysMax?: number;
    codAvailable?: boolean;
  } | null>(null);

  // Sticky ATC visibility
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState(product.reviews);
  const [reviewForm, setReviewForm] = useState({ authorName: "", authorCity: "", rating: 5, title: "", body: "" });
  const [submittingReview, setSubmittingReview] = useState(false);

  // FAQ accordion (closed by default)
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  useEffect(() => {
    recordViewed(product.slug);
    trackEvent("ViewContent", {
      value: Number(selectedVariant?.price || product.regularPrice),
      contentIds: [selectedVariant?.sku || product.id],
    });
  }, [product.slug, product.id, product.regularPrice, recordViewed, selectedVariant?.price, selectedVariant?.sku, trackEvent]);

  useEffect(() => {
    const onScroll = () => setShowStickyBar(window.scrollY > 520);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const extraPersonalization = customName.trim() ? 99 : 0;
  const unitPrice = Number(selectedVariant?.price || product.regularPrice) + extraPersonalization;
  const compareAt = selectedVariant?.compareAtPrice ? Number(selectedVariant.compareAtPrice) : Number(product.regularPrice);
  const inStock = selectedVariant ? selectedVariant.isAvailable && selectedVariant.stockQuantity > 0 : false;
  const isWishlisted = wishlistIds.has(product.id);

  const checkPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    const res = await fetch(`/api/pincode?pincode=${encodeURIComponent(pincode.trim())}`);
    if (res.ok) setPinResult(await res.json());
  };

  const handleAdd = async () => {
    if (!selectedVariant) return;
    await addToCart({
      variantId: selectedVariant.id,
      quantity,
      personalization:
        giftMessage.trim() || customName.trim()
          ? { giftMessage: giftMessage.trim() || undefined, customName: customName.trim() || undefined }
          : null,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, ...reviewForm }),
      });
      if (res.ok) {
        const data = await res.json();
        setReviews((prev) => [data.review, ...prev]);
        setReviewForm({ authorName: "", authorCity: "", rating: 5, title: "", body: "" });
        showToast("Thank you for sharing your review!");
      } else {
        const err = await res.json();
        showToast(err.error || "Please complete all review fields");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#797068] mb-6 flex flex-wrap items-center gap-1.5">
        <Link href="/" className="hover:text-[#23211f]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#23211f]">Shop</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/category/${product.category.slug}`} className="hover:text-[#23211f]">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#23211f] truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery with Interactive Zoom */}
        <div className="lg:col-span-6 space-y-3">
          <div
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setZoomPos({
                x: ((e.clientX - rect.left) / rect.width) * 100,
                y: ((e.clientY - rect.top) / rect.height) * 100,
              });
            }}
            className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-[#e5ddd3] cursor-zoom-in"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage}
              alt={product.title}
              style={
                zoomed
                  ? { transform: "scale(1.85)", transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` }
                  : undefined
              }
              className="w-full h-full object-cover transition-transform duration-200"
            />
            <span className="absolute bottom-3 right-3 bg-white/90 text-[#23211f] text-[11px] px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
              <ZoomIn className="w-3.5 h-3.5" /> Hover to zoom
            </span>
          </div>

          {product.media.length > 1 && (
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
              {product.media.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveImage(m.url)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === m.url ? "border-[#23211f]" : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.altText || product.title} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.18em] text-[#8c6239] font-semibold">
                {product.brand} · {product.category?.name || "Wall Art"}
              </span>
              {selectedVariant && (
                <span className="text-xs text-[#797068]">SKU: {selectedVariant.sku}</span>
              )}
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-[#23211f] leading-snug">
              {product.title}
            </h1>
            {reviews.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-[#5b534b]">
                <div className="flex text-[#c48b3b]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span>
                  {Number(product.ratingAverage || 5).toFixed(1)} ({reviews.length} verified review{reviews.length > 1 ? "s" : ""})
                </span>
              </div>
            )}
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pb-4 border-b border-[#e5ddd3]">
            <span className="text-3xl font-semibold text-[#23211f]">{formatInr(unitPrice)}</span>
            {compareAt > Number(selectedVariant?.price || 0) && (
              <span className="text-base text-[#9c9186] line-through">{formatInr(compareAt)}</span>
            )}
            <span className="text-xs text-[#797068]">Inclusive of GST · Buy 2+ for 15% auto-off</span>
          </div>

          {/* 30-Minute Auto-Reset Offer Timer */}
          <OfferCountdownTimer variant="pdp" label="Offer Ending In" couponCode="WELCOME10" />

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5b534b]">
                Select Size / Finish ({selectedVariant?.title})
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariant(v);
                      if (v.imageUrl) setActiveImage(v.imageUrl);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                      selectedVariant?.id === v.id
                        ? "bg-[#23211f] text-white border-[#23211f]"
                        : "bg-white text-[#23211f] border-[#dcd2c6] hover:border-[#23211f]"
                    }`}
                  >
                    {v.title} · {formatInr(v.price)}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#5b534b]">
                Availability:{" "}
                {inStock ? (
                  <span className="text-[#2c5e3b] font-medium">
                    In Stock ({selectedVariant.stockQuantity} ready to ship from Jodhpur)
                  </span>
                ) : (
                  <span className="text-red-700 font-medium">Currently Out of Stock</span>
                )}
              </p>
            </div>
          )}

          {/* Personalization Options (Section 25) */}
          {product.personalizationConfig?.enabled && (
            <div className="bg-[#f7f3ed] border border-[#e5ddd3] rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#23211f]">
                <Gift className="w-4 h-4 text-[#8c6239]" />
                Optional Personalisation & Gift Note
              </div>
              <div>
                <label className="block text-xs text-[#5b534b] mb-1">
                  Complimentary Gift Message Card (Free)
                </label>
                <input
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  maxLength={120}
                  placeholder="e.g., Wishing peace and prosperity for your new home"
                  className="w-full px-3 py-2 text-xs bg-white border border-[#dcd2c6] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5b534b] mb-1">
                  Custom Engraved Name / Date Plaque (+₹99)
                </label>
                <input
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  maxLength={40}
                  placeholder="Optional: e.g., Aarav & Meera · 14 Nov 2026"
                  className="w-full px-3 py-2 text-xs bg-white border border-[#dcd2c6] rounded-lg"
                />
              </div>
              {(giftMessage || customName) && (
                <div className="bg-white border border-dashed border-[#c8b9a6] rounded-xl p-3 text-xs text-[#443e38]">
                  <p className="text-[10px] uppercase tracking-wider text-[#8c6239] font-semibold mb-1">
                    Personalisation Preview
                  </p>
                  {customName && <p className="font-editorial text-base font-semibold text-[#23211f]">{customName}</p>}
                  {giftMessage && <p className="italic text-[#5b534b]">&ldquo;{giftMessage}&rdquo;</p>}
                </div>
              )}
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="inline-flex items-center justify-between border border-[#dcd2c6] bg-white rounded-md px-3 py-2 sm:w-32">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-2 text-lg">
                −
              </button>
              <span className="text-sm font-semibold">{quantity}</span>
              <button type="button" onClick={() => setQuantity((q) => Math.min(20, q + 1))} className="px-2 text-lg">
                +
              </button>
            </div>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAdd}
              className="flex-1 py-3.5 px-5 rounded-md bg-white border-[1.5px] border-[#96602c] text-[#96602c] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#96602c] hover:text-white disabled:opacity-50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {inStock ? `Add to Bag · ${formatInr(unitPrice * quantity)}` : "Out of Stock"}
            </button>
            <button
              type="button"
              disabled={!inStock}
              onClick={async () => {
                const ok = await addToCart({
                  variantId: selectedVariant.id,
                  quantity,
                  personalization:
                    giftMessage.trim() || customName.trim()
                      ? { giftMessage: giftMessage.trim() || undefined, customName: customName.trim() || undefined }
                      : null,
                });
                if (ok) router.push("/checkout");
              }}
              className="px-6 py-3.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-sm font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] disabled:opacity-50 transition-colors"
            >
              Buy Now
            </button>
            <button
              type="button"
              aria-label="Save to wishlist"
              onClick={() => toggleWishlist(product.id)}
              className={`px-4 py-3.5 rounded-md border-[1.5px] flex items-center justify-center transition-colors ${
                isWishlisted
                  ? "bg-[#96602c] text-white border-[#96602c]"
                  : "bg-white text-[#96602c] border-[#96602c] hover:bg-[#96602c] hover:text-white"
              }`}
            >
              <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Delivery PIN Code Checker */}
          <div className="bg-white border border-[#e5ddd3] rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#23211f] flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-[#96602c]" />
              Check Delivery & COD Eligibility
            </p>
            <form onSubmit={checkPin} className="flex gap-2">
              <input
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                maxLength={6}
                placeholder="Enter 6-digit Indian PIN code (e.g. 400050)"
                className="flex-1 text-xs px-3 py-2 border border-[#dcd2c6] rounded-md"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold bg-white border-[1.5px] border-[#96602c] text-[#96602c] rounded-md hover:bg-[#96602c] hover:text-white transition-colors"
              >
                Check
              </button>
            </form>
            {pinResult && (
              <div className="text-xs pt-1">
                {pinResult.serviceable ? (
                  <p className="text-[#2c5e3b] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Delivers to <strong>{pinResult.city}</strong> in{" "}
                    <strong>{pinResult.estimatedDaysMin}–{pinResult.estimatedDaysMax} business days</strong> ·{" "}
                    {pinResult.codAvailable ? "UPI & COD Available" : "Prepaid Available"}
                  </p>
                ) : (
                  <p className="text-red-700">Please enter a valid 6-digit Indian PIN code.</p>
                )}
              </div>
            )}
          </div>

          {/* Trust Bar */}
          <div className="grid grid-cols-3 gap-3 text-center text-[11px] text-[#5b534b]">
            <div className="bg-white border border-[#ece5dc] rounded-xl p-3">
              <Truck className="w-4 h-4 mx-auto mb-1 text-[#96602c]" />
              Free Ship ₹499+
            </div>
            <div className="bg-white border border-[#ece5dc] rounded-xl p-3">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1 text-[#96602c]" />
              Safe Corner Packing
            </div>
            <div className="bg-white border border-[#ece5dc] rounded-xl p-3">
              <RotateCcw className="w-4 h-4 mx-auto mb-1 text-[#96602c]" />
              {product.returnWindowDays}-Day Replacement
            </div>
          </div>

          {/* Description Dropdown (Closed by Default) */}
          <details className="group bg-white border border-[#e5ddd3] rounded-xl px-5 py-4">
            <summary className="list-none flex items-center justify-between cursor-pointer font-heading text-sm font-semibold text-[#23211f]">
              <span>Description</span>
              <ChevronDown className="w-4 h-4 text-[#96602c] transition-transform group-open:rotate-180" />
            </summary>
            <div
              className="uphariq-prose text-sm pt-3 mt-3 border-t border-[#f0eae2]"
              dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
            />
          </details>
        </div>
      </div>

      {/* Details, Specifications & Care */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#e5ddd3] pt-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-white rounded-2xl border border-[#e5ddd3] p-4 space-y-1.5">
              <h3 className="font-heading font-semibold text-sm text-[#23211f]">What&apos;s in the Box</h3>
              <ul className="list-disc list-inside text-[#544c44] space-y-1">
                <li>1× 300 GSM Matte Laminated Art Print</li>
                <li>Lightweight Glassfree Black Fiber Frame (on framed variants)</li>
                <li>Pre-installed Wall Hanging Hook</li>
                <li>Protective Corner Guards &amp; Gift-Safe Corrugated Box</li>
              </ul>
            </div>
            <div className="bg-white rounded-2xl border border-[#e5ddd3] p-4 space-y-2">
              <h3 className="font-heading font-semibold text-sm text-[#23211f]">Suitable Occasions &amp; Guides</h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "Housewarming", href: "/collections/housewarming-gifts" },
                  { label: "Diwali Gifts", href: "/collections/diwali-gifts" },
                  { label: "Anniversary", href: "/collections/anniversary-gifts" },
                  { label: "For Parents", href: "/collections/gifts-for-parents" },
                ].map((o) => (
                  <Link key={o.href} href={o.href} className="px-2.5 py-1 rounded-md bg-[#f3efe9] text-[#443e38] hover:bg-[#e5ddd3]">
                    {o.label}
                  </Link>
                ))}
              </div>
              <Link href="/guides" className="inline-block text-[#96602c] font-semibold underline pt-1">
                Read Frame Sizing &amp; Vastu Buying Guides →
              </Link>
            </div>
          </div>

          {relatedProducts[0]?.variants[0] && selectedVariant && (
            <div className="bg-[#f7f3ed] rounded-2xl border border-[#e5ddd3] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#96602c]">
                  Frequently Bought Together · Auto 15% Off (2+ Frames)
                </p>
                <p className="text-sm font-semibold text-[#23211f]">
                  Pair with {relatedProducts[0].title.split("|")[0].trim()}
                </p>
                <p className="text-xs text-[#544c44]">
                  Combined pair total before 15% bundle savings: {formatInr(Number(selectedVariant.price) + Number(relatedProducts[0].variants[0].price))}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await addToCart({ variantId: selectedVariant.id, quantity: 1 });
                  await addToCart({ variantId: relatedProducts[0].variants[0].id, quantity: 1 });
                }}
                className="shrink-0 px-4 py-2.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-xs font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] transition-colors"
              >
                Add Pair to Bag
              </button>
            </div>
          )}

          {product.careInstructions && (
            <div className="bg-[#f7f3ed] rounded-2xl p-5 space-y-2 text-sm text-[#443e38]">
              <h3 className="font-heading font-semibold text-[#23211f]">Care & Hanging Instructions</h3>
              <p>{product.usageInstructions}</p>
              <p>{product.careInstructions}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {product.specifications && (
            <div className="bg-white border border-[#e5ddd3] rounded-2xl p-6">
              <h2 className="font-heading text-lg font-semibold text-[#23211f] mb-4">
                Specifications
              </h2>
              <dl className="divide-y divide-[#f0eae2] text-sm">
                {Object.entries(product.specifications).map(([k, v]) => (
                  <div key={k} className="py-2.5 grid grid-cols-3 gap-2">
                    <dt className="text-[#797068] font-medium">{k}</dt>
                    <dd className="col-span-2 text-[#23211f]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Product-Specific AEO FAQs */}
          {product.faqs.length > 0 && (
            <div className="bg-white border border-[#e5ddd3] rounded-2xl p-6 space-y-3">
              <h2 className="font-heading text-lg font-semibold text-[#23211f]">
                Product Questions & Answers
              </h2>
              <div className="divide-y divide-[#f0eae2]">
                {product.faqs.map((faq) => (
                  <div key={faq.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                      className="w-full flex items-center justify-between text-left text-sm font-medium text-[#23211f] gap-2"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          openFaq === faq.id ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openFaq === faq.id && (
                      <p className="mt-2 text-xs text-[#5b534b] leading-relaxed">{faq.answer}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Authentic Reviews Section */}
      <section className="mt-14 border-t border-[#e5ddd3] pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-heading text-xl font-semibold text-[#23211f]">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#797068]">
              No reviews yet for this piece. Share your honest experience after receiving your frame.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <article key={r.id} className="bg-white border border-[#e5ddd3] rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#23211f]">{r.authorName}</p>
                      <p className="text-xs text-[#797068]">
                        {r.authorCity || "India"} {r.verifiedPurchase ? "· Verified Buyer" : ""}
                      </p>
                    </div>
                    <div className="flex text-[#c48b3b]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  {r.title && <p className="text-sm font-medium text-[#23211f]">{r.title}</p>}
                  <p className="text-sm text-[#544c44] leading-relaxed">{r.body}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white border border-[#e5ddd3] rounded-2xl p-6 space-y-3"
          >
            <h3 className="font-heading text-base font-semibold text-[#23211f]">Write a Review</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                value={reviewForm.authorName}
                onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
                placeholder="Your Name"
                className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-md"
              />
              <input
                value={reviewForm.authorCity}
                onChange={(e) => setReviewForm({ ...reviewForm, authorCity: e.target.value })}
                placeholder="City (e.g. Jaipur)"
                className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-md"
              />
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span>Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                  className={`px-2 py-1 rounded ${reviewForm.rating >= n ? "text-[#c48b3b]" : "text-[#ccc]"}`}
                >
                  ★
                </button>
              ))}
            </div>
            <input
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              placeholder="Headline (optional)"
              className="w-full text-xs px-3 py-2 border border-[#dcd2c6] rounded-md"
            />
            <textarea
              required
              minLength={10}
              rows={3}
              value={reviewForm.body}
              onChange={(e) => setReviewForm({ ...reviewForm, body: e.target.value })}
              placeholder="Share print quality, frame finish, and delivery experience..."
              className="w-full text-xs px-3 py-2 border border-[#dcd2c6] rounded-md"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-xs font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] transition-colors"
            >
              {submittingReview ? "Submitting..." : "Publish Honest Review"}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#e5ddd3] pt-10">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f] mb-6">
            You May Also Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Add-to-Cart Bar */}
      {showStickyBar && selectedVariant && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#e5ddd3] py-3 px-4 shadow-2xl no-print">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage}
                alt={product.title}
                className="w-11 h-11 rounded-lg object-cover shrink-0 hidden sm:block"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#23211f] truncate">{product.title}</p>
                <p className="text-xs text-[#797068]">
                  {selectedVariant.title} · <strong>{formatInr(unitPrice)}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAdd}
              className="shrink-0 px-6 py-2.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-xs font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] transition-colors"
            >
              Add to Bag
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
