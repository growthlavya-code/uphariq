"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2 } from "lucide-react";

export function CorporateEnquiryForm() {
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    city: "",
    occasion: "Diwali & Festive Gifting",
    estimatedQuantity: "50",
    budgetPerUnit: "₹400 – ₹800",
    customBranding: true,
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/corporate-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          estimatedQuantity: parseInt(form.estimatedQuantity, 10) || 10,
        }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Please check your details.");
      else setRefId(data.referenceId);
    } finally {
      setLoading(false);
    }
  };

  if (refId) {
    return (
      <div className="bg-[#eef6f0] border border-[#c5e0cc] rounded-2xl p-6 text-center space-y-2">
        <CheckCircle2 className="w-8 h-8 text-[#2c5e3b] mx-auto" />
        <p className="font-heading font-semibold text-base text-[#23211f]">
          Corporate Quotation Request Logged ({refId})
        </p>
        <p className="text-xs text-[#443e38]">
          Your enquiry has been captured directly in Uphariq&apos;s CRM. Our B2B team in Jodhpur will share a GST-compliant quotation within 24 business hours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-8 space-y-4">
      <div className="flex items-center gap-2">
        <Building2 className="w-5 h-5 text-[#8c6239]" />
        <h2 className="font-heading text-lg font-semibold text-[#23211f]">Request a Corporate Quotation</h2>
      </div>
      {error && <p className="text-xs text-red-700 bg-red-50 p-3 rounded-xl">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} placeholder="Company / Organization Name *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
        <input required value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} placeholder="Your Full Name *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
        <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Work Email *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
        <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone / WhatsApp (+91) *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
        <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Delivery City *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
        <select value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })} className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl">
          <option>Diwali &amp; Festive Gifting</option>
          <option>Employee Onboarding Kits</option>
          <option>Client Appreciation Gifts</option>
          <option>Office Wall &amp; Vastu Decor</option>
          <option>Conference / Event Keepsakes</option>
        </select>
        <input required type="number" min={10} value={form.estimatedQuantity} onChange={(e) => setForm({ ...form, estimatedQuantity: e.target.value })} placeholder="Quantity (Min 10) *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
        <input value={form.budgetPerUnit} onChange={(e) => setForm({ ...form, budgetPerUnit: e.target.value })} placeholder="Target Budget per Unit" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
      </div>
      <label className="flex items-center gap-2 text-xs text-[#443e38]">
        <input type="checkbox" checked={form.customBranding} onChange={(e) => setForm({ ...form, customBranding: e.target.checked })} />
        Include custom company logo card or engraved recipient name plaque
      </label>
      <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Share preferred artwork themes, delivery timeline, or multi-address dispatch requirements..." className="w-full text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
      <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530]">
        {loading ? "Submitting to CRM..." : "Request Bulk GST Quotation"}
      </button>
    </form>
  );
}
