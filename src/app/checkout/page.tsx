"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Lock, Truck, CreditCard, Wallet, Banknote } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { useStore } from "@/components/storefront/StoreProvider";
import { formatInr } from "@/lib/commerce";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, refreshCart, trackEvent, showToast } = useStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pinInfo, setPinInfo] = useState<{ serviceable: boolean; city: string; state: string; estimatedDaysMin: number; estimatedDaysMax: number } | null>(null);

  const [form, setForm] = useState({
    email: "",
    phone: "",
    fullName: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "",
    state: "",
    postalCode: "",
    paymentMethod: "UPI" as "UPI" | "RAZORPAY" | "CASHFREE" | "STRIPE" | "COD",
    gstin: "",
    customerNote: "",
    acceptsMarketing: true,
  });

  useEffect(() => {
    // Prefill if customer is logged in
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          const defAddr = d.customer?.addresses?.[0];
          setForm((prev) => ({
            ...prev,
            email: d.user.email || prev.email,
            fullName: defAddr?.fullName || d.user.name || prev.fullName,
            phone: defAddr?.phone || d.customer?.phone || prev.phone,
            line1: defAddr?.line1 || prev.line1,
            city: defAddr?.city || prev.city,
            state: defAddr?.state || prev.state,
            postalCode: defAddr?.postalCode || prev.postalCode,
          }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (/^[1-9][0-9]{5}$/.test(form.postalCode)) {
      fetch(`/api/pincode?pincode=${form.postalCode}`)
        .then((r) => r.json())
        .then((res) => {
          setPinInfo(res);
          if (res.serviceable && !form.state) {
            setForm((p) => ({ ...p, state: res.state }));
          }
        })
        .catch(() => {});
    } else {
      setPinInfo(null);
    }
  }, [form.postalCode, form.state]);

  const codExtra = form.paymentMethod === "COD" ? 49 : 0;
  const payableTotal = cart.grandTotal + codExtra;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    trackEvent("InitiateCheckout", { value: payableTotal });

    try {
      const idempotencyKey = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          phone: form.phone,
          shippingAddress: {
            fullName: form.fullName,
            phone: form.phone,
            line1: form.line1,
            line2: form.line2 || undefined,
            landmark: form.landmark || undefined,
            city: form.city,
            state: form.state,
            postalCode: form.postalCode,
            country: "India",
          },
          paymentMethod: form.paymentMethod,
          discountCode: cart.appliedDiscountCode,
          giftCardCode: cart.appliedGiftCardCode,
          gstin: form.gstin || undefined,
          customerNote: form.customerNote || undefined,
          acceptsMarketing: form.acceptsMarketing,
          idempotencyKey,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Checkout could not be completed.");
        return;
      }

      trackEvent("Purchase", {
        value: Number(data.order.grandTotal),
        orderNumber: data.order.orderNumber,
        email: form.email,
      });

      await refreshCart();
      showToast(`Order ${data.order.orderNumber} placed!`);
      router.push(`/order-confirmation/${data.order.orderNumber}`);
    } catch {
      setError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8 border-b border-[#e5ddd3] pb-4">
          <h1 className="font-editorial text-3xl font-semibold text-[#23211f]">Secure Checkout</h1>
          <span className="text-xs text-[#797068] inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#2c5e3b]" /> TLS Encrypted · Server-Validated Totals
          </span>
        </div>

        {cart.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e5ddd3] p-12 text-center space-y-4">
            <p className="text-sm text-[#5b534b]">Your bag is empty.</p>
            <Link href="/shop" className="inline-block bg-[#23211f] text-white text-sm px-6 py-2.5 rounded-full">
              Return to Shop
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              {error && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                  {error}
                </div>
              )}

              {/* Contact */}
              <section className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-heading font-semibold text-base text-[#23211f]">1. Contact Details (Guest or Registered)</h2>
                  <Link href="/login" className="text-xs underline text-[#8c6239]">Sign in</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email address for order & invoice *"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Mobile number (+91) *"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[#5b534b]">
                  <input
                    type="checkbox"
                    checked={form.acceptsMarketing}
                    onChange={(e) => setForm({ ...form, acceptsMarketing: e.target.checked })}
                  />
                  Keep me updated on order tracking and Uphariq festive offers (opt out anytime)
                </label>
              </section>

              {/* Delivery Address */}
              <section className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-4">
                <h2 className="font-heading font-semibold text-base text-[#23211f]">2. Delivery Address</h2>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Recipient Full Name *"
                  className="w-full text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                />
                <input
                  required
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  placeholder="House / Flat / Building / Street *"
                  className="w-full text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={form.line2}
                    onChange={(e) => setForm({ ...form, line2: e.target.value })}
                    placeholder="Area / Colony (Optional)"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                  <input
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    placeholder="Nearby Landmark (Optional)"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    maxLength={6}
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value.replace(/\D/g, "") })}
                    placeholder="6-Digit PIN *"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="City *"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                  <input
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="State *"
                    className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                </div>

                {pinInfo && (
                  <p className={`text-xs flex items-center gap-1.5 ${pinInfo.serviceable ? "text-[#2c5e3b]" : "text-red-700"}`}>
                    <Truck className="w-4 h-4" />
                    {pinInfo.serviceable
                      ? `Serviceable (${pinInfo.city}) · Estimated delivery ${pinInfo.estimatedDaysMin}–${pinInfo.estimatedDaysMax} business days`
                      : "PIN code not serviceable."}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <input
                    value={form.gstin}
                    onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                    placeholder="Business GSTIN (Optional for B2B Invoice)"
                    className="text-xs px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                  <input
                    value={form.customerNote}
                    onChange={(e) => setForm({ ...form, customerNote: e.target.value })}
                    placeholder="Delivery / gift wrapping note (Optional)"
                    className="text-xs px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
                  />
                </div>
              </section>

              {/* Payment Selection */}
              <section className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-3">
                <h2 className="font-heading font-semibold text-base text-[#23211f]">3. Payment Method</h2>
                <p className="text-xs text-[#797068]">
                  Hosted tokenized checkout — Uphariq never stores credit/debit card numbers or CVVs.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    { id: "UPI", label: "UPI (GPay / PhonePe / Paytm)", sub: "Instant · Zero extra fee", icon: Wallet },
                    { id: "RAZORPAY", label: "Razorpay (Cards / NetBanking)", sub: "Visa, Mastercard, RuPay", icon: CreditCard },
                    { id: "CASHFREE", label: "Cashfree Payments", sub: "Indian Cards & UPI Intent", icon: CreditCard },
                    { id: "COD", label: "Cash on Delivery (COD)", sub: "+₹49 COD handling fee", icon: Banknote },
                  ].map((pm) => {
                    const Icon = pm.icon;
                    return (
                      <label
                        key={pm.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          form.paymentMethod === pm.id
                            ? "border-[#23211f] bg-[#faf8f5]"
                            : "border-[#e5ddd3] hover:border-[#b7aca2]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={pm.id}
                          checked={form.paymentMethod === pm.id}
                          onChange={() => setForm({ ...form, paymentMethod: pm.id as typeof form.paymentMethod })}
                          className="mt-1 accent-[#23211f]"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#23211f] flex items-center gap-1.5">
                            <Icon className="w-4 h-4 text-[#8c6239]" /> {pm.label}
                          </p>
                          <p className="text-[11px] text-[#797068]">{pm.sub}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Order Summary Column */}
            <aside className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-[#e5ddd3] p-6 sticky top-24 space-y-4">
                <h2 className="font-heading text-base font-semibold text-[#23211f]">
                  Order Summary ({cart.totalQuantity} items)
                </h2>
                <div className="divide-y divide-[#f0eae2] max-h-64 overflow-y-auto">
                  {cart.items.map((item) => (
                    <div key={item.cartItemId} className="py-2.5 flex items-center gap-3 text-xs">
                      {item.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.imageUrl} alt={item.productTitle} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-[#23211f] truncate">{item.productTitle}</p>
                        <p className="text-[#797068]">{item.variantTitle} × {item.quantity}</p>
                      </div>
                      <span className="font-semibold">{formatInr(item.lineSubtotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5 text-sm border-t border-[#e5ddd3] pt-3">
                  <div className="flex justify-between text-[#5b534b]">
                    <span>Subtotal</span>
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
                  {codExtra > 0 && (
                    <div className="flex justify-between text-[#5b534b]">
                      <span>COD Handling Fee</span>
                      <span>{formatInr(codExtra)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-[#797068]">
                    <span>GST Included (12%)</span>
                    <span>{formatInr(cart.taxTotal)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg text-[#23211f] pt-3 border-t border-[#e5ddd3]">
                    <span>Total Payable</span>
                    <span>{formatInr(payableTotal)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530] disabled:opacity-60 transition-colors"
                >
                  {submitting ? "Placing Secure Order..." : `Place Order · ${formatInr(payableTotal)}`}
                </button>

                <p className="text-[11px] text-[#797068] flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#8c6239]" />
                  Transactional stock protection & instant GST invoice
                </p>
              </div>
            </aside>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
