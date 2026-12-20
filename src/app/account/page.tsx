"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, MapPin, Shield, LogOut, Download } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { formatInr } from "@/lib/commerce";
import { useStore } from "@/components/storefront/StoreProvider";

interface AccountData {
  user: { id: string; email: string; name: string; accountType: string } | null;
  customer: {
    id: string;
    firstName: string;
    lastName: string | null;
    phone: string | null;
    segment: string;
    totalSpent: string;
    ordersCount: number;
    acceptsEmailMkt: boolean;
    acceptsSmsMkt: boolean;
    acceptsWhatsappMkt: boolean;
    addresses: { id: string; label: string; fullName: string; phone: string; line1: string; city: string; state: string; postalCode: string; isDefault: boolean }[];
    orders: { id: string; orderNumber: string; status: string; grandTotal: string; createdAt: string; items: { productTitle: string; quantity: number }[] }[];
  } | null;
}

export default function AccountPage() {
  const router = useRouter();
  const { showToast } = useStore();
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [addrForm, setAddrForm] = useState({ label: "Home", fullName: "", phone: "", line1: "", city: "", state: "", postalCode: "" });

  const load = async () => {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (res.ok) setData(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  const addAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_address", address: addrForm }),
    });
    if (res.ok) {
      setAddrForm({ label: "Home", fullName: "", phone: "", line1: "", city: "", state: "", postalCode: "" });
      showToast("Address saved");
      load();
    }
  };

  const exportData = async () => {
    const res = await fetch("/api/account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "request_data_export" }),
    });
    if (res.ok) {
      const json = await res.json();
      const blob = new Blob([JSON.stringify(json.exportedData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "uphariq-my-data.json";
      a.click();
      showToast("Personal data export downloaded");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <p className="text-sm text-[#797068]">Loading account...</p>
        ) : !data?.user ? (
          <div className="bg-white rounded-3xl border border-[#e5ddd3] p-14 text-center space-y-4">
            <h1 className="font-editorial text-3xl font-semibold text-[#23211f]">My Uphariq Account</h1>
            <p className="text-sm text-[#5b534b]">Sign in to view order history, saved addresses, and privacy settings.</p>
            <div className="flex justify-center gap-3">
              <Link href="/login" className="px-6 py-2.5 rounded-full bg-[#23211f] text-white text-sm font-medium">
                Sign In
              </Link>
              <Link href="/register" className="px-6 py-2.5 rounded-full border border-[#23211f] text-sm font-medium">
                Register
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5ddd3] pb-5">
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
                  Welcome, {data.user.name}
                </h1>
                <p className="text-xs text-[#797068]">{data.user.email}</p>
              </div>
              <div className="flex items-center gap-3">
                {data.user.accountType === "STAFF" && (
                  <Link href="/admin" className="px-4 py-2 rounded-full bg-[#23211f] text-white text-xs font-semibold">
                    Open Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#dcd2c6] text-xs font-medium hover:bg-[#f3efe9]"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Order History */}
              <section className="lg:col-span-7 bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-4">
                <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#8c6239]" /> Order History ({data.customer?.orders.length || 0})
                </h2>
                {!data.customer?.orders.length ? (
                  <p className="text-sm text-[#797068]">No orders placed yet.</p>
                ) : (
                  <div className="divide-y divide-[#f0eae2]">
                    {data.customer.orders.map((o) => (
                      <div key={o.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <Link
                            href={`/order-confirmation/${o.orderNumber}`}
                            className="font-semibold text-sm text-[#23211f] hover:underline"
                          >
                            #{o.orderNumber}
                          </Link>
                          <p className="text-xs text-[#797068]">
                            {new Date(o.createdAt).toLocaleDateString("en-IN")} · {o.items.length} item(s)
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#f3efe9]">
                            {o.status.replace(/_/g, " ")}
                          </span>
                          <p className="text-sm font-semibold mt-1">{formatInr(o.grandTotal)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Saved Addresses & Privacy */}
              <section className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-4">
                  <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#8c6239]" /> Saved Addresses
                  </h2>
                  <div className="space-y-2.5">
                    {data.customer?.addresses.map((a) => (
                      <div key={a.id} className="p-3 rounded-xl bg-[#faf8f5] border border-[#e5ddd3] text-xs space-y-0.5">
                        <p className="font-semibold text-[#23211f]">
                          {a.label} — {a.fullName}
                        </p>
                        <p className="text-[#5b534b]">{a.line1}</p>
                        <p className="text-[#5b534b]">
                          {a.city}, {a.state} {a.postalCode} · {a.phone}
                        </p>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={addAddress} className="space-y-2 pt-3 border-t border-[#f0eae2]">
                    <p className="text-xs font-semibold text-[#23211f]">Add New Address</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input required value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} placeholder="Full Name" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                      <input required value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} placeholder="Phone" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                    </div>
                    <input required value={addrForm.line1} onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })} placeholder="Street / Flat" className="w-full text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                    <div className="grid grid-cols-3 gap-2">
                      <input required value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} placeholder="City" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                      <input required value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} placeholder="State" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                      <input required value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} placeholder="PIN" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                    </div>
                    <button type="submit" className="w-full py-2 rounded-lg bg-[#23211f] text-white text-xs font-semibold">
                      Save Address
                    </button>
                  </form>
                </div>

                {/* Return / Exchange Request & Privacy Controls */}
                {data.customer && (
                  <div className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-4">
                    <h2 className="font-heading text-base font-semibold flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#8c6239]" /> Returns, Support &amp; Privacy
                    </h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const fd = new FormData(e.currentTarget);
                        const res = await fetch("/api/returns", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            orderNumber: fd.get("orderNumber"),
                            type: fd.get("type"),
                            reason: fd.get("reason"),
                          }),
                        });
                        const out = await res.json();
                        showToast(res.ok ? "Return/Exchange request submitted!" : out.error || "Check order number");
                        if (res.ok) {
                          e.currentTarget.reset();
                          load();
                        }
                      }}
                      className="space-y-2 pb-3 border-b border-[#f0eae2]"
                    >
                      <p className="text-xs font-semibold text-[#23211f]">Request Return or Replacement</p>
                      <div className="grid grid-cols-2 gap-2">
                        <input name="orderNumber" required placeholder="Order # (UPH-...)" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                        <select name="type" className="text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg">
                          <option value="RETURN">Return / Refund</option>
                          <option value="EXCHANGE">Replacement</option>
                        </select>
                      </div>
                      <input name="reason" required placeholder="Reason (e.g. transit frame damage)" className="w-full text-xs px-3 py-2 border border-[#dcd2c6] rounded-lg" />
                      <button type="submit" className="w-full py-2 rounded-lg bg-[#8c6239] text-white text-xs font-semibold">
                        Submit Return Request
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={exportData}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[#dcd2c6] text-xs font-semibold hover:bg-[#faf8f5]"
                    >
                      <Download className="w-3.5 h-3.5" /> Download My Personal Data (JSON)
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
