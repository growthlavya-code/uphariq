"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Plus, UserCheck, ShoppingCart, Send, MessageSquarePlus, X } from "lucide-react";
import { formatInr } from "@/lib/commerce";

interface CustomerRow {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string;
  phone: string | null;
  segment: string;
  tags: string[];
  ordersCount: number;
  totalSpent: string;
  acceptsEmailMkt: boolean;
  acceptsSmsMkt: boolean;
  acceptsWhatsappMkt: boolean;
}

export function CustomerCrmPanel({
  cardClass,
  mutedClass,
  notify,
}: {
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  const [view, setView] = useState<"customers" | "abandoned">("customers");
  const [segment, setSegment] = useState("ALL");
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [abandoned, setAbandoned] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selected, setSelected] = useState<any>(null);
  const [newCustomer, setNewCustomer] = useState({ firstName: "", lastName: "", email: "", phone: "", segment: "NEW" });
  const [showAdd, setShowAdd] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteCategory, setNoteCategory] = useState("SUPPORT");
  const [tagsInput, setTagsInput] = useState("");

  const loadCustomers = useCallback(async () => {
    const res = await fetch(`/api/admin/customers?segment=${segment}&q=${encodeURIComponent(search)}`);
    if (res.ok) setCustomers((await res.json()).customers || []);
  }, [segment, search]);

  const loadAbandoned = useCallback(async () => {
    const res = await fetch("/api/admin/abandoned-carts");
    if (res.ok) setAbandoned((await res.json()).carts || []);
  }, []);

  const openProfile = async (id: string) => {
    const res = await fetch(`/api/admin/customers/${id}`);
    if (res.ok) {
      const d = await res.json();
      setSelected(d.customer);
      setTagsInput((d.customer.tags || []).join(", "));
    }
  };

  useEffect(() => {
    if (view === "customers") loadCustomers();
    else loadAbandoned();
  }, [view, loadCustomers, loadAbandoned]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView("customers")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${view === "customers" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <UserCheck className="w-3.5 h-3.5" /> Customer Directory ({customers.length})
          </button>
          <button
            type="button"
            onClick={() => setView("abandoned")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${view === "abandoned" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Abandoned Carts Recovery
          </button>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8c6239] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Customer
          </button>
          <a
            href="/api/admin/customers?format=csv"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/customers", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(newCustomer),
            });
            if (res.ok) {
              setNewCustomer({ firstName: "", lastName: "", email: "", phone: "", segment: "NEW" });
              setShowAdd(false);
              notify("Customer created in CRM!");
              loadCustomers();
            }
          }}
          className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-5 gap-2 text-xs ${cardClass}`}
        >
          <input required value={newCustomer.firstName} onChange={(e) => setNewCustomer({ ...newCustomer, firstName: e.target.value })} placeholder="First Name *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <input value={newCustomer.lastName} onChange={(e) => setNewCustomer({ ...newCustomer, lastName: e.target.value })} placeholder="Last Name" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <input required type="email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} placeholder="Email *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <input value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} placeholder="Phone (+91)" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <button type="submit" className="bg-[#23211f] text-white rounded-lg py-2 font-semibold">Save Customer</button>
        </form>
      )}

      {view === "customers" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Customer List */}
          <div className={`${selected ? "lg:col-span-7" : "lg:col-span-12"} space-y-3`}>
            <div className="flex flex-wrap gap-2 items-center justify-between">
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "NEW", "REPEAT", "HIGH_VALUE", "VIP", "INACTIVE"].map((seg) => (
                  <button
                    key={seg}
                    type="button"
                    onClick={() => setSegment(seg)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${segment === seg ? "bg-[#23211f] text-white" : "border border-inherit"}`}
                  >
                    {seg}
                  </button>
                ))}
              </div>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="text-xs px-3 py-1.5 border border-inherit rounded-lg bg-transparent w-56"
              />
            </div>

            <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
              <table className="w-full text-xs">
                <thead className="border-b border-inherit text-left opacity-75">
                  <tr>
                    <th className="p-3.5">Customer</th>
                    <th className="p-3.5">Segment</th>
                    <th className="p-3.5">Orders</th>
                    <th className="p-3.5">LTV</th>
                    <th className="p-3.5">360° CRM</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-inherit">
                  {customers.map((c) => (
                    <tr key={c.id} className={selected?.id === c.id ? "bg-[#f3efe9]/60" : ""}>
                      <td className="p-3.5">
                        <p className="font-semibold">{c.firstName} {c.lastName}</p>
                        <p className={mutedClass}>{c.email} · {c.phone || "—"}</p>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f3efe9] text-[#23211f]">{c.segment}</span>
                      </td>
                      <td className="p-3.5">{c.ordersCount}</td>
                      <td className="p-3.5 font-semibold">{formatInr(c.totalSpent)}</td>
                      <td className="p-3.5">
                        <button type="button" onClick={() => openProfile(c.id)} className="underline text-[#8c6239] font-medium">
                          Open Profile
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Shopify-Style Customer 360° Drawer */}
          {selected && (
            <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}>
              <div className="flex items-start justify-between border-b border-inherit pb-3">
                <div>
                  <h3 className="font-heading text-base font-semibold">
                    {selected.firstName} {selected.lastName}
                  </h3>
                  <p className={mutedClass}>{selected.email} · {selected.phone || "No phone"}</p>
                </div>
                <button type="button" onClick={() => setSelected(null)}><X className="w-4 h-4" /></button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl border border-inherit">
                  <p className={mutedClass}>LTV</p>
                  <p className="font-bold text-sm">{formatInr(selected.totalSpent)}</p>
                </div>
                <div className="p-2.5 rounded-xl border border-inherit">
                  <p className={mutedClass}>Orders</p>
                  <p className="font-bold text-sm">{selected.ordersCount}</p>
                </div>
                <div className="p-2.5 rounded-xl border border-inherit">
                  <p className={mutedClass}>AOV</p>
                  <p className="font-bold text-sm">{formatInr(selected.averageOrderValue)}</p>
                </div>
              </div>

              {/* Segment, Tags & Consent Editor */}
              <div className="space-y-2 border-b border-inherit pb-4">
                <label className="block font-semibold">CRM Segment</label>
                <select
                  value={selected.segment}
                  onChange={async (e) => {
                    await fetch(`/api/admin/customers/${selected.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ segment: e.target.value }),
                    });
                    notify("Customer segment updated");
                    openProfile(selected.id);
                    loadCustomers();
                  }}
                  className="w-full px-3 py-1.5 border border-inherit rounded-lg bg-transparent"
                >
                  {["NEW", "REPEAT", "HIGH_VALUE", "VIP", "INACTIVE", "ABANDONED_CART", "FREQUENT"].map((s) => (
                    <option key={s} value={s} className="text-black">{s}</option>
                  ))}
                </select>

                <label className="block font-semibold pt-1">Customer Tags</label>
                <div className="flex gap-2">
                  <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} className="flex-1 px-2.5 py-1.5 border border-inherit rounded-lg bg-transparent" />
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/customers/${selected.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ tags: tagsInput.split(",").map((t) => t.trim()).filter(Boolean) }),
                      });
                      notify("CRM tags saved");
                      openProfile(selected.id);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold"
                  >
                    Save
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  {[
                    ["acceptsEmailMkt", "Email Opt-in"],
                    ["acceptsWhatsappMkt", "WhatsApp Opt-in"],
                    ["acceptsSmsMkt", "SMS Opt-in"],
                  ].map(([field, label]) => (
                    <label key={field} className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(selected[field])}
                        onChange={async (e) => {
                          await fetch(`/api/admin/customers/${selected.id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ [field]: e.target.checked }),
                          });
                          notify(`${label} updated`);
                          openProfile(selected.id);
                        }}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Order History */}
              <div className="space-y-1.5 border-b border-inherit pb-4">
                <p className="font-semibold">Order History ({selected.orders?.length || 0})</p>
                {selected.orders?.length ? (
                  selected.orders.map((o: { id: string; orderNumber: string; grandTotal: string; status: string }) => (
                    <div key={o.id} className="flex justify-between py-1">
                      <Link href={`/order-confirmation/${o.orderNumber}`} target="_blank" className="underline font-medium">
                        {o.orderNumber}
                      </Link>
                      <span>{o.status} · <strong>{formatInr(o.grandTotal)}</strong></span>
                    </div>
                  ))
                ) : (
                  <p className={mutedClass}>No orders yet.</p>
                )}
              </div>

              {/* Support & Activity Notes */}
              <div className="space-y-2">
                <p className="font-semibold flex items-center gap-1.5"><MessageSquarePlus className="w-3.5 h-3.5 text-[#8c6239]" /> Support &amp; CRM Timeline Notes</p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!noteText.trim()) return;
                    await fetch("/api/admin/customers", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "add_note", customerId: selected.id, content: noteText, category: noteCategory }),
                    });
                    setNoteText("");
                    notify("CRM note logged");
                    openProfile(selected.id);
                  }}
                  className="space-y-2"
                >
                  <div className="flex gap-2">
                    <select value={noteCategory} onChange={(e) => setNoteCategory(e.target.value)} className="px-2 py-1.5 border border-inherit rounded-lg bg-transparent">
                      <option value="SUPPORT" className="text-black">Support</option>
                      <option value="VIP" className="text-black">VIP / B2B</option>
                      <option value="ORDER" className="text-black">Order</option>
                      <option value="GENERAL" className="text-black">General</option>
                    </select>
                    <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Log call, WhatsApp chat, or custom request..." className="flex-1 px-2.5 py-1.5 border border-inherit rounded-lg bg-transparent" />
                    <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#8c6239] text-white font-semibold">Add</button>
                  </div>
                </form>
                <div className="space-y-2 max-h-40 overflow-y-auto pt-1">
                  {(selected.notes || []).map((n: { id: string; category: string; content: string; authorName: string; createdAt: string }) => (
                    <div key={n.id} className="p-2.5 rounded-xl border border-inherit">
                      <p className="font-semibold text-[10px] uppercase text-[#8c6239]">{n.category} · {n.authorName}</p>
                      <p className="mt-0.5">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Abandoned Carts Recovery */
        <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
          <table className="w-full text-xs">
            <thead className="border-b border-inherit text-left opacity-75">
              <tr>
                <th className="p-3.5">Customer / Session</th>
                <th className="p-3.5">Items in Cart</th>
                <th className="p-3.5">Cart Value</th>
                <th className="p-3.5">Recovery Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-inherit">
              {abandoned.length === 0 ? (
                <tr><td colSpan={4} className={`p-6 text-center ${mutedClass}`}>No active abandoned carts right now.</td></tr>
              ) : (
                abandoned.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3.5">
                      <p className="font-semibold">{c.customerName}</p>
                      <p className={mutedClass}>{c.email}</p>
                    </td>
                    <td className="p-3.5">
                      {c.items.map((it: { title: string; quantity: number }, idx: number) => (
                        <p key={idx} className="truncate max-w-xs">{it.title} × {it.quantity}</p>
                      ))}
                    </td>
                    <td className="p-3.5 font-semibold">{formatInr(c.cartValue)}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/admin/abandoned-carts", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ cartId: c.id }),
                          });
                          const d = await res.json();
                          notify(res.ok ? `Recovery email queued for ${d.recipient}` : d.error || "Cannot send reminder");
                          loadAbandoned();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold"
                      >
                        <Send className="w-3 h-3" /> {c.abandonedNotifiedAt ? "Resend Reminder" : "Send Recovery"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
