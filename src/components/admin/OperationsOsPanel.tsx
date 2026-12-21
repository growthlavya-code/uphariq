"use client";

import React, { useEffect, useState } from "react";
import { Truck, FileSpreadsheet, Globe2, ArrowRightLeft, CheckCircle2, Plus, RefreshCw } from "lucide-react";
import { formatInr } from "@/lib/commerce";

export function OperationsOsPanel({
  initialSubTab = "po",
  cardClass,
  mutedClass,
  notify,
}: {
  initialSubTab?: "po" | "transfers" | "drafts" | "markets";
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  const [subTab, setSubTab] = useState<"po" | "transfers" | "drafts" | "markets">(initialSubTab);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [proc, setProc] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [drafts, setDrafts] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [mig, setMig] = useState<any>(null);

  const [poForm, setPoForm] = useState({ supplierId: "", warehouseId: "", variantId: "", qty: "25", unitCost: "180", notes: "" });
  const [supForm, setSupForm] = useState({ name: "", company: "", email: "", phone: "", city: "Jodhpur, Rajasthan", gstin: "" });
  const [trForm, setTrForm] = useState({ originWarehouseId: "", destWarehouseId: "", variantId: "", qty: "10", trackingRef: "" });
  const [drfForm, setDrfForm] = useState({ channel: "WHATSAPP", customerName: "", customerEmail: "", customerPhone: "", city: "Mumbai", state: "Maharashtra", postalCode: "400050", variantId: "", quantity: "2", discountAmount: "0", notes: "" });

  const loadAll = async () => {
    const [pRes, dRes, mRes] = await Promise.all([
      fetch("/api/admin/procurement"),
      fetch("/api/admin/draft-orders"),
      fetch("/api/admin/migration"),
    ]);
    if (pRes.ok) {
      const pd = await pRes.json();
      setProc(pd);
      setPoForm((prev) => ({
        ...prev,
        supplierId: prev.supplierId || pd.suppliers?.[0]?.id || "",
        warehouseId: prev.warehouseId || pd.warehouses?.[0]?.id || "",
        variantId: prev.variantId || pd.variants?.[0]?.id || "",
      }));
      setTrForm((prev) => ({
        ...prev,
        originWarehouseId: prev.originWarehouseId || pd.warehouses?.[0]?.id || "",
        destWarehouseId: prev.destWarehouseId || pd.warehouses?.[1]?.id || pd.warehouses?.[0]?.id || "",
        variantId: prev.variantId || pd.variants?.[0]?.id || "",
      }));
      setDrfForm((prev) => ({ ...prev, variantId: prev.variantId || pd.variants?.[0]?.id || "" }));
    }
    if (dRes.ok) setDrafts((await dRes.json()).drafts || []);
    if (mRes.ok) setMig(await mRes.json());
  };

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setSubTab("po")} className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "po" ? "bg-[#23211f] text-white" : "border border-inherit"}`}>
          <Truck className="w-3.5 h-3.5" /> Suppliers &amp; Purchase Orders ({proc?.purchaseOrders?.length || 0})
        </button>
        <button type="button" onClick={() => setSubTab("transfers")} className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "transfers" ? "bg-[#23211f] text-white" : "border border-inherit"}`}>
          <ArrowRightLeft className="w-3.5 h-3.5" /> Inventory Transfers ({proc?.transfers?.length || 0})
        </button>
        <button type="button" onClick={() => setSubTab("drafts")} className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "drafts" ? "bg-[#23211f] text-white" : "border border-inherit"}`}>
          <FileSpreadsheet className="w-3.5 h-3.5" /> Draft Orders ({drafts.length})
        </button>
        <button type="button" onClick={() => setSubTab("markets")} className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "markets" ? "bg-[#23211f] text-white" : "border border-inherit"}`}>
          <Globe2 className="w-3.5 h-3.5" /> Markets, Channels &amp; Shopify Migration
        </button>
      </div>

      {/* 1. SUPPLIERS & PURCHASE ORDERS */}
      {subTab === "po" && proc && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/procurement", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "create_po", ...poForm }),
                });
                const d = await res.json();
                if (!res.ok) notify(d.error || "PO failed");
                else {
                  notify("Purchase Order created! Stock remains Incoming until received.");
                  loadAll();
                }
              }}
              className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}
            >
              <h3 className="font-heading text-sm font-semibold">+ Create Purchase Order (Incoming Inventory)</h3>
              <div className="grid grid-cols-2 gap-2">
                <select value={poForm.supplierId} onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })} className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                  {proc.suppliers.map((s: { id: string; company: string }) => <option key={s.id} value={s.id} className="text-black">{s.company}</option>)}
                </select>
                <select value={poForm.warehouseId} onChange={(e) => setPoForm({ ...poForm, warehouseId: e.target.value })} className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                  {proc.warehouses.map((w: { id: string; name: string }) => <option key={w.id} value={w.id} className="text-black">{w.name}</option>)}
                </select>
              </div>
              <select value={poForm.variantId} onChange={(e) => setPoForm({ ...poForm, variantId: e.target.value })} className="w-full px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                {proc.variants.map((v: { id: string; sku: string; title: string; product: { title: string } }) => (
                  <option key={v.id} value={v.id} className="text-black">{v.product.title.slice(0, 42)} ({v.title}) · {v.sku}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input required type="number" min={1} value={poForm.qty} onChange={(e) => setPoForm({ ...poForm, qty: e.target.value })} placeholder="Ordered Qty" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
                <input required type="number" min={0} value={poForm.unitCost} onChange={(e) => setPoForm({ ...poForm, unitCost: e.target.value })} placeholder="Unit Cost ₹" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Create Purchase Order
              </button>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/admin/procurement", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "create_supplier", ...supForm }),
                });
                if (res.ok) {
                  setSupForm({ name: "", company: "", email: "", phone: "", city: "Jodhpur, Rajasthan", gstin: "" });
                  notify("Supplier added!");
                  loadAll();
                }
              }}
              className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}
            >
              <h3 className="font-heading text-sm font-semibold">+ Add Frame / Paper Supplier ({proc.suppliers.length})</h3>
              <div className="grid grid-cols-2 gap-2">
                <input required value={supForm.company} onChange={(e) => setSupForm({ ...supForm, company: e.target.value })} placeholder="Company Name *" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
                <input required value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} placeholder="Contact Person *" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
                <input value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} placeholder="Phone (+91)" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
                <input value={supForm.gstin} onChange={(e) => setSupForm({ ...supForm, gstin: e.target.value })} placeholder="GSTIN (optional)" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-xl border border-inherit font-semibold">Save Supplier</button>
            </form>
          </div>

          <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
            <table className="w-full text-xs">
              <thead className="border-b border-inherit text-left opacity-75">
                <tr>
                  <th className="p-3">PO Number</th>
                  <th className="p-3">Supplier &amp; Destination</th>
                  <th className="p-3">Items</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Receive Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {proc.purchaseOrders.map((po: { id: string; poNumber: string; supplierName: string; warehouseName: string; status: string; items: { productTitle: string; orderedQty: number; receivedQty: number; unitCost: number }[] }) => (
                  <tr key={po.id}>
                    <td className="p-3 font-mono font-semibold">{po.poNumber}</td>
                    <td className="p-3">
                      <p className="font-medium">{po.supplierName}</p>
                      <p className={mutedClass}>→ {po.warehouseName}</p>
                    </td>
                    <td className="p-3">
                      {po.items.map((it, i) => (
                        <div key={i}>{it.productTitle} · {it.receivedQty}/{it.orderedQty} @ {formatInr(it.unitCost)}</div>
                      ))}
                    </td>
                    <td className="p-3 font-semibold">{po.status}</td>
                    <td className="p-3">
                      {po.status === "ORDERED" ? (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/procurement", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "receive_po", poId: po.id }),
                            });
                            if (res.ok) {
                              notify(`${po.poNumber} received! Physical warehouse stock incremented transactionally.`);
                              loadAll();
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-[#2c5e3b] text-white font-semibold"
                        >
                          Receive Stock
                        </button>
                      ) : (
                        <span className="text-[#2c5e3b] inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Reconciled</span>
                      )}
                    </td>
                  </tr>
                ))}
                {proc.purchaseOrders.length === 0 && (
                  <tr><td colSpan={5} className={`p-6 text-center ${mutedClass}`}>No purchase orders yet. Create one above to track Incoming inventory.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. INVENTORY TRANSFERS */}
      {subTab === "transfers" && proc && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/procurement", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "create_transfer", ...trForm }),
              });
              const d = await res.json();
              if (!res.ok) notify(d.error || "Transfer failed");
              else {
                notify("Inventory transfer dispatched (In Transit)!");
                loadAll();
              }
            }}
            className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}
          >
            <h3 className="font-heading text-sm font-semibold">+ Create Inter-Warehouse Inventory Transfer</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <select value={trForm.originWarehouseId} onChange={(e) => setTrForm({ ...trForm, originWarehouseId: e.target.value })} className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                {proc.warehouses.map((w: { id: string; name: string }) => <option key={w.id} value={w.id} className="text-black">From: {w.name}</option>)}
              </select>
              <select value={trForm.destWarehouseId} onChange={(e) => setTrForm({ ...trForm, destWarehouseId: e.target.value })} className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                {proc.warehouses.map((w: { id: string; name: string }) => <option key={w.id} value={w.id} className="text-black">To: {w.name}</option>)}
              </select>
              <select value={trForm.variantId} onChange={(e) => setTrForm({ ...trForm, variantId: e.target.value })} className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                {proc.variants.map((v: { id: string; sku: string; product: { title: string } }) => <option key={v.id} value={v.id} className="text-black">{v.product.title.slice(0, 32)} ({v.sku})</option>)}
              </select>
              <input type="number" min={1} value={trForm.qty} onChange={(e) => setTrForm({ ...trForm, qty: e.target.value })} placeholder="Qty" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold">Dispatch Transfer</button>
          </form>

          <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
            <table className="w-full text-xs">
              <thead className="border-b border-inherit text-left opacity-75">
                <tr><th className="p-3">Transfer #</th><th className="p-3">Route</th><th className="p-3">Items</th><th className="p-3">Status</th><th className="p-3">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {proc.transfers.map((t: { id: string; transferNumber: string; originWarehouseName: string; destWarehouseName: string; status: string; items: { productTitle: string; qty: number }[] }) => (
                  <tr key={t.id}>
                    <td className="p-3 font-mono font-semibold">{t.transferNumber}</td>
                    <td className="p-3">{t.originWarehouseName} → {t.destWarehouseName}</td>
                    <td className="p-3">{t.items.map((x, i) => <div key={i}>{x.productTitle} × {x.qty}</div>)}</td>
                    <td className="p-3 font-semibold">{t.status}</td>
                    <td className="p-3">
                      {t.status === "IN_TRANSIT" ? (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/procurement", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "receive_transfer", transferId: t.id }),
                            });
                            if (res.ok) {
                              notify(`${t.transferNumber} received at destination warehouse!`);
                              loadAll();
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-[#2c5e3b] text-white font-semibold"
                        >
                          Confirm Receipt
                        </button>
                      ) : (
                        <span className="text-[#2c5e3b]">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
                {proc.transfers.length === 0 && (
                  <tr><td colSpan={5} className={`p-6 text-center ${mutedClass}`}>No inter-warehouse transfers yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DRAFT ORDERS */}
      {subTab === "drafts" && proc && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/draft-orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(drfForm),
              });
              const d = await res.json();
              if (!res.ok) notify(d.error || "Draft creation failed");
              else {
                notify(`Draft ${d.draft?.draftNumber} saved! Ready to share quote or convert to Order.`);
                loadAll();
              }
            }}
            className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}
          >
            <h3 className="font-heading text-sm font-semibold">+ Create Draft Order (WhatsApp / Phone / Corporate B2B Quote)</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <select value={drfForm.channel} onChange={(e) => setDrfForm({ ...drfForm, channel: e.target.value })} className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                <option value="WHATSAPP" className="text-black">WhatsApp Order</option>
                <option value="PHONE" className="text-black">Phone Order</option>
                <option value="CORPORATE_B2B" className="text-black">Corporate B2B Quote</option>
              </select>
              <input required value={drfForm.customerName} onChange={(e) => setDrfForm({ ...drfForm, customerName: e.target.value })} placeholder="Customer Name *" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
              <input required type="email" value={drfForm.customerEmail} onChange={(e) => setDrfForm({ ...drfForm, customerEmail: e.target.value })} placeholder="Customer Email *" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
              <input required value={drfForm.customerPhone} onChange={(e) => setDrfForm({ ...drfForm, customerPhone: e.target.value })} placeholder="Phone (+91) *" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <select value={drfForm.variantId} onChange={(e) => setDrfForm({ ...drfForm, variantId: e.target.value })} className="md:col-span-2 px-2.5 py-2 rounded-lg border border-inherit bg-transparent">
                {proc.variants.map((v: { id: string; sku: string; title: string; price: number | string; product: { title: string } }) => (
                  <option key={v.id} value={v.id} className="text-black">{v.product.title.slice(0, 38)} ({v.title}) · ₹{Number(v.price)}</option>
                ))}
              </select>
              <input required type="number" min={1} value={drfForm.quantity} onChange={(e) => setDrfForm({ ...drfForm, quantity: e.target.value })} placeholder="Qty" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
              <input type="number" min={0} value={drfForm.discountAmount} onChange={(e) => setDrfForm({ ...drfForm, discountAmount: e.target.value })} placeholder="Discount ₹" className="px-2.5 py-2 rounded-lg border border-inherit bg-transparent" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold">Save Draft Order</button>
          </form>

          <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
            <table className="w-full text-xs">
              <thead className="border-b border-inherit text-left opacity-75">
                <tr><th className="p-3">Draft #</th><th className="p-3">Channel &amp; Customer</th><th className="p-3">Item</th><th className="p-3">Total</th><th className="p-3">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {drafts.map((d) => (
                  <tr key={d.id}>
                    <td className="p-3 font-mono font-semibold">{d.draftNumber}</td>
                    <td className="p-3"><strong>{d.customerName}</strong> <span className="opacity-70">({d.channel})</span><div className={mutedClass}>{d.customerEmail}</div></td>
                    <td className="p-3">{d.productTitle} × {d.quantity}</td>
                    <td className="p-3 font-semibold">{formatInr(d.grandTotal)}</td>
                    <td className="p-3">
                      {d.status !== "CONVERTED" ? (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/draft-orders", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "convert", draftId: d.id }),
                            });
                            const data = await res.json();
                            if (!res.ok) notify(data.error || "Conversion failed");
                            else {
                              notify(`Converted to confirmed Order ${data.order?.orderNumber}! Stock committed.`);
                              loadAll();
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-[#2c5e3b] text-white font-semibold"
                        >
                          Convert to Order
                        </button>
                      ) : (
                        <span className="text-[#2c5e3b] font-mono">→ {d.convertedOrderNumber}</span>
                      )}
                    </td>
                  </tr>
                ))}
                {drafts.length === 0 && (
                  <tr><td colSpan={5} className={`p-6 text-center ${mutedClass}`}>No draft orders yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. MARKETS, SALES CHANNELS & SHOPIFY MIGRATION RECONCILIATION */}
      {subTab === "markets" && mig && (
        <div className="space-y-5">
          {/* Shopify Migration Reconciliation */}
          <div className={`rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-sm font-semibold">Shopify → Uphariq Commerce OS Migration Reconciliation</h3>
                <p className={mutedClass}>Read-only audit comparing live PostgreSQL catalog, /blogs/news URL parity, SEO completeness &amp; SKU readiness.</p>
              </div>
              {mig.reconciliation.missingSeoCount > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await fetch("/api/admin/migration", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "autofix_seo" }),
                    });
                    if (res.ok) {
                      notify("Missing product SEO titles & descriptions populated cleanly!");
                      loadAll();
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#23211f] text-white font-semibold inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Auto-Fix Missing SEO ({mig.reconciliation.missingSeoCount})
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl border border-inherit"><p className={mutedClass}>Active / Draft Products</p><p className="text-lg font-bold">{mig.reconciliation.activeProducts} / {mig.reconciliation.draftProducts}</p></div>
              <div className="p-3 rounded-xl border border-inherit"><p className={mutedClass}>Variants Tracked</p><p className="text-lg font-bold">{mig.reconciliation.variantsTotal}</p></div>
              <div className="p-3 rounded-xl border border-inherit"><p className={mutedClass}>Collections</p><p className="text-lg font-bold">{mig.reconciliation.collectionsTotal}</p></div>
              <div className="p-3 rounded-xl border border-inherit"><p className={mutedClass}>Blogs (Pub / Draft)</p><p className="text-lg font-bold">{mig.reconciliation.blogsPublished} / {mig.reconciliation.blogsDraft}</p></div>
              <div className="p-3 rounded-xl border border-inherit"><p className={mutedClass}>/blogs/news/ Redirects</p><p className="text-lg font-bold text-[#2c5e3b]">Active (308)</p></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Markets */}
            <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
              <h3 className="font-heading text-sm font-semibold">Markets &amp; Currency Configuration</h3>
              {mig.markets.map((m: { id: string; name: string; currency: string; active: boolean; shippingNote: string }) => (
                <div key={m.id} className="p-3 rounded-xl border border-inherit flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{m.name} ({m.currency})</p>
                    <p className={`text-[11px] ${mutedClass}`}>{m.shippingNote}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/migration", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "toggle_market", marketId: m.id }),
                      });
                      notify(`Market ${m.name} toggled`);
                      loadAll();
                    }}
                    className={`px-3 py-1 rounded-full text-[10px] font-semibold shrink-0 ${m.active ? "bg-[#2c5e3b] text-white" : "border border-inherit"}`}
                  >
                    {m.active ? "Active" : "Inactive"}
                  </button>
                </div>
              ))}
            </div>

            {/* Sales Channels */}
            <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
              <h3 className="font-heading text-sm font-semibold">Sales Channels Publishing Status</h3>
              {mig.salesChannels.map((ch: { id: string; name: string; status: string; syncEndpoint: string; note: string }) => (
                <div key={ch.id} className="p-3 rounded-xl border border-inherit flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{ch.name}</p>
                    <p className={`text-[11px] ${mutedClass}`}>{ch.note} · <span className="font-mono">{ch.syncEndpoint}</span></p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#f3efe9] text-[#23211f] text-[10px] font-bold shrink-0">
                    {ch.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
