"use client";

import React, { useState } from "react";
import { PackageSearch, Truck, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { formatInr } from "@/lib/commerce";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  grandTotal: string;
  destination: string;
  items: { productTitle: string; variantTitle: string; quantity: number; totalPrice: string }[];
  shipments: { courierName?: string; awbCode?: string; status: string; trackingUrl?: string }[];
  timeline: { status: string; title: string; description?: string; createdAt: string }[];
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("UPH-2026-1001");
  const [contact, setContact] = useState("priya.shah@example.com");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&contact=${encodeURIComponent(contact)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-12 space-y-8">
        <div className="text-center space-y-2">
          <PackageSearch className="w-10 h-10 text-[#8c6239] mx-auto" />
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
            Track Your Uphariq Order
          </h1>
          <p className="text-sm text-[#5b534b]">
            Enter your order number and the email or phone number used at checkout.
          </p>
        </div>

        <form onSubmit={handleTrack} className="bg-white rounded-2xl border border-[#e5ddd3] p-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order # (e.g. UPH-2026-1001)"
            className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
          />
          <input
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or Phone"
            className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-[#23211f] text-white text-sm font-semibold rounded-xl py-2.5 hover:bg-[#3b3530]"
          >
            {loading ? "Checking..." : "Track Order"}
          </button>
        </form>

        {error && <p className="text-center text-sm text-red-700">{error}</p>}

        {order && (
          <div className="bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap justify-between gap-4 border-b border-[#e5ddd3] pb-4">
              <div>
                <h2 className="font-heading text-lg font-semibold text-[#23211f]">
                  Order #{order.orderNumber}
                </h2>
                <p className="text-xs text-[#797068]">Destination: {order.destination}</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#f3efe9] text-[#23211f]">
                  {order.status.replace(/_/g, " ")}
                </span>
                <p className="text-xs text-[#797068] mt-1">{formatInr(order.grandTotal)}</p>
              </div>
            </div>

            {order.shipments.length > 0 && (
              <div className="bg-[#faf8f5] rounded-2xl p-4 border border-[#e5ddd3] flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <Truck className="w-5 h-5 text-[#8c6239]" />
                  <div>
                    <p className="font-semibold text-[#23211f]">
                      {order.shipments[0].courierName || "Courier"} · AWB: {order.shipments[0].awbCode}
                    </p>
                    <p className="text-[#797068]">Shipment Status: {order.shipments[0].status}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#797068]">
                Order Timeline
              </h3>
              <ol className="space-y-3 border-l-2 border-[#e5ddd3] pl-5">
                {order.timeline.map((ev, i) => (
                  <li key={i} className="relative">
                    <CheckCircle2 className="w-4 h-4 text-[#2c5e3b] bg-white absolute -left-[29px] top-0.5" />
                    <p className="text-sm font-medium text-[#23211f]">{ev.title}</p>
                    {ev.description && <p className="text-xs text-[#5b534b]">{ev.description}</p>}
                    <p className="text-[11px] text-[#9c9186]">
                      {new Date(ev.createdAt).toLocaleString("en-IN")}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
