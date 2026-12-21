"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Plus, Minus, ShoppingBag, Truck, Tag, ArrowRight } from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";
import { OfferCountdownTimer } from "./OfferCountdownTimer";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQty, applyCartCode } = useStore();
  const [coupon, setCoupon] = useState("");

  if (!cartOpen) return null;

  const freeShipRemaining = Math.max(0, 499 - (cart.subtotal - cart.discountTotal));

  return (
    <div className="fixed inset-0 z-[75] flex justify-end no-print">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px]" onClick={() => setCartOpen(false)} />
      <aside className="relative w-full max-w-md bg-[#faf8f5] h-full flex flex-col shadow-2xl border-l border-[#e5ddd3]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#1c2228] text-white border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#ffc669]" />
            <h2 className="font-heading font-semibold text-base text-white">
              Your Bag ({cart.totalQuantity})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-md hover:bg-white/10 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-5 py-3 bg-[#f3efe9] border-b border-[#e5ddd3] text-xs text-[#443e38]">
          <div className="flex items-center gap-2 mb-1.5">
            <Truck className="w-4 h-4 text-[#96602c]" />
            {freeShipRemaining === 0 && cart.totalQuantity > 0 ? (
              <span className="font-medium text-[#2c5e3b]">
                You unlocked FREE pan-India shipping!
              </span>
            ) : (
              <span>
                Add <strong>{formatInr(freeShipRemaining)}</strong> more for FREE shipping across India
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#e2d8cc] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#96602c] transition-all duration-300"
              style={{ width: `${Math.min(100, ((cart.subtotal - cart.discountTotal) / 499) * 100)}%` }}
            />
          </div>
        </div>

        {/* Highlighted Offer Ending Strip */}
        <div className="px-4 py-2.5 border-b border-[#e5ddd3] bg-white">
          <OfferCountdownTimer variant="pdp" label="Limited Offer" couponCode="WELCOME10" />
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#b7aca2] mx-auto" />
              <p className="text-sm text-[#797068]">Your Uphariq shopping bag is empty.</p>
              <Link
                href="/shop"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center gap-2 bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-sm font-semibold px-5 py-2.5 rounded-md hover:bg-[#7b4d21]"
              >
                Explore Wall Art & Gifts
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.cartItemId}
                className="bg-white rounded-xl p-3 border border-[#e9e2d9] flex gap-3"
              >
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.productTitle}
                    className="w-20 h-20 rounded-lg object-cover bg-[#f3efe9] shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={() => setCartOpen(false)}
                    className="text-sm font-medium text-[#23211f] line-clamp-2 hover:underline"
                  >
                    {item.productTitle}
                  </Link>
                  <p className="text-xs text-[#797068] mt-0.5">{item.variantTitle}</p>
                  {item.personalization?.customName && (
                    <p className="text-[11px] text-[#96602c] mt-0.5">
                      Custom plaque: &ldquo;{item.personalization.customName}&rdquo; (+₹99)
                    </p>
                  )}
                  {item.personalization?.giftMessage && (
                    <p className="text-[11px] text-[#797068] italic truncate">
                      Note: &ldquo;{item.personalization.giftMessage}&rdquo;
                    </p>
                  )}
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#dcd2c6] rounded-md">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(item.cartItemId, item.quantity - 1)}
                        className="p-1.5 text-[#443e38] hover:text-[#23211f]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(item.cartItemId, item.quantity + 1)}
                        className="p-1.5 text-[#443e38] hover:text-[#23211f]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#23211f]">
                      {formatInr(item.lineSubtotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {cart.items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#e5ddd3] space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (coupon.trim()) {
                  applyCartCode({ discountCode: coupon.trim() });
                  setCoupon("");
                }
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#797068] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Coupon (e.g. WELCOME10)"
                  className="w-full pl-8 pr-3 py-2 text-xs border border-[#dcd2c6] rounded-md focus:outline-none focus:border-[#96602c]"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 text-xs font-semibold bg-white border-[1.5px] border-[#96602c] text-[#96602c] rounded-md hover:bg-[#96602c] hover:text-white transition-colors"
              >
                Apply
              </button>
            </form>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5b534b]">
                <span>Subtotal</span>
                <span>{formatInr(cart.subtotal)}</span>
              </div>
              {cart.discountTotal > 0 && (
                <div className="flex justify-between text-[#2c5e3b]">
                  <span>Discount ({cart.appliedDiscountCode})</span>
                  <span>-{formatInr(cart.discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5b534b]">
                <span>Shipping</span>
                <span>{cart.shippingTotal === 0 ? "FREE" : formatInr(cart.shippingTotal)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base text-[#23211f] pt-2 border-t border-[#efe9e1]">
                <span>Total (incl. GST)</span>
                <span>{formatInr(cart.grandTotal)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="text-center py-2.5 rounded-md bg-white border-[1.5px] border-[#96602c] text-[#96602c] text-sm font-semibold hover:bg-[#96602c] hover:text-white transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-sm font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] transition-colors"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
