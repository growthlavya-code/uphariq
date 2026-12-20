"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Trash2, ArrowRight, Tag, Gift, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { AiAssistantWidget } from "@/components/storefront/Overlays";
import { useStore } from "@/components/storefront/StoreProvider";
import { formatInr } from "@/lib/commerce";

export default function CartPage() {
  const { cart, updateCartQty, applyCartCode } = useStore();
  const [coupon, setCoupon] = useState("");
  const [giftCard, setGiftCard] = useState("");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mb-8">
          Shopping Cart
        </h1>

        {cart.items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#e5ddd3] p-16 text-center space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#b7aca2] mx-auto" />
            <p className="text-base font-medium text-[#23211f]">Your shopping cart is currently empty.</p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#23211f] text-white px-7 py-3 rounded-full text-sm font-medium"
            >
              Browse Wall Frames & Gifts
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white rounded-2xl border border-[#e5ddd3] p-4 sm:p-5 flex gap-4 items-start"
                >
                  {item.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.productTitle}
                      className="w-24 h-24 rounded-xl object-cover bg-[#f3efe9] shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      className="font-heading text-base font-semibold text-[#23211f] hover:text-[#8c6239]"
                    >
                      {item.productTitle}
                    </Link>
                    <p className="text-xs text-[#797068]">
                      {item.variantTitle} · SKU: {item.sku}
                    </p>
                    {item.personalization?.customName && (
                      <p className="text-xs text-[#8c6239]">
                        Custom Plaque: {item.personalization.customName} (+₹99)
                      </p>
                    )}
                    {item.personalization?.giftMessage && (
                      <p className="text-xs text-[#5b534b] italic">
                        Gift Note: &ldquo;{item.personalization.giftMessage}&rdquo;
                      </p>
                    )}

                    <div className="pt-3 flex flex-wrap items-center justify-between gap-4">
                      <div className="inline-flex items-center border border-[#dcd2c6] rounded-full">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, item.quantity - 1)}
                          className="px-3 py-1 text-sm"
                        >
                          −
                        </button>
                        <span className="px-2 text-sm font-medium">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartItemId, item.quantity + 1)}
                          className="px-3 py-1 text-sm"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-semibold text-base text-[#23211f]">
                          {formatInr(item.lineSubtotal)}
                        </span>
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => updateCartQty(item.cartItemId, 0)}
                          className="text-[#9c9186] hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold text-[#23211f]">Order Summary</h2>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyCartCode({ discountCode: coupon.trim() || null });
                    setCoupon("");
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#797068] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value)}
                      placeholder="Coupon code (WELCOME10)"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-[#dcd2c6] rounded-lg"
                    />
                  </div>
                  <button type="submit" className="px-3.5 py-2 text-xs font-semibold bg-[#f3efe9] rounded-lg">
                    Apply
                  </button>
                </form>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyCartCode({ giftCardCode: giftCard.trim() || null });
                    setGiftCard("");
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Gift className="w-3.5 h-3.5 text-[#797068] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      value={giftCard}
                      onChange={(e) => setGiftCard(e.target.value)}
                      placeholder="Gift card (UPH-GIFT-500)"
                      className="w-full pl-8 pr-3 py-2 text-xs border border-[#dcd2c6] rounded-lg"
                    />
                  </div>
                  <button type="submit" className="px-3.5 py-2 text-xs font-semibold bg-[#f3efe9] rounded-lg">
                    Redeem
                  </button>
                </form>

                <div className="space-y-2 text-sm pt-2 border-t border-[#f0eae2]">
                  <div className="flex justify-between text-[#5b534b]">
                    <span>Subtotal ({cart.totalQuantity} items)</span>
                    <span>{formatInr(cart.subtotal)}</span>
                  </div>
                  {cart.discountTotal > 0 && (
                    <div className="flex justify-between text-[#2c5e3b]">
                      <span>Discount ({cart.appliedDiscountCode})</span>
                      <span>−{formatInr(cart.discountTotal)}</span>
                    </div>
                  )}
                  {cart.giftCardTotal > 0 && (
                    <div className="flex justify-between text-[#2c5e3b]">
                      <span>Gift Card ({cart.appliedGiftCardCode})</span>
                      <span>−{formatInr(cart.giftCardTotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5b534b]">
                    <span>Shipping</span>
                    <span>{cart.shippingTotal === 0 ? "FREE" : formatInr(cart.shippingTotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#797068]">
                    <span>Included GST (12%)</span>
                    <span>{formatInr(cart.taxTotal)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base text-[#23211f] pt-3 border-t border-[#e5ddd3]">
                    <span>Estimated Total</span>
                    <span>{formatInr(cart.grandTotal)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full py-3.5 rounded-xl bg-[#23211f] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#3b3530]"
                >
                  Proceed to Secure Checkout <ArrowRight className="w-4 h-4" />
                </Link>

                <p className="text-[11px] text-[#797068] flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8c6239]" />
                  Server-verified prices & stock · Never stores card/CVV data
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>
      <Footer />
      <CartDrawer />
      <AiAssistantWidget />
    </div>
  );
}
