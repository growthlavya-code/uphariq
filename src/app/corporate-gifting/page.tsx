import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CorporateEnquiryForm } from "@/components/storefront/CorporateEnquiryForm";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getCatalogData } from "@/lib/catalog-queries";
import { buildCorporateServiceJsonLd, buildFaqJsonLd, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corporate Gifting & Bulk Framed Wall Art India",
  description:
    "Order bulk Diwali gifts, employee onboarding desk frames, Vastu office decor, and custom-branded photo frames with GST invoicing from Uphariq.",
  alternates: { canonical: `${getSiteUrl()}/corporate-gifting` },
};

export default async function CorporateGiftingPage() {
  const { products } = await getCatalogData({ collectionSlug: "gifts-for-employees" });
  const faqs = [
    { question: "What is the minimum order quantity (MOQ) for corporate gifting?", answer: "Bulk corporate pricing starts from 10 units, with volume tiers available for 25+, 100+, and 500+ frames." },
    { question: "Do you provide GST tax invoices for B2B purchases?", answer: "Yes. Every corporate order includes a compliant GST tax invoice with HSN 4414 and your company GSTIN." },
    { question: "Can we include our company logo or custom employee greeting card?", answer: "Yes. We can insert custom branded message cards or engraved plaques before protective gift-safe dispatch." },
  ];

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildCorporateServiceJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(faqs)) }} />

      <section className="bg-[#23211f] text-[#faf8f5] py-16 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.22em] text-[#d4b08c] font-semibold">Uphariq B2B · Pan-India Dispatch</p>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight text-white">
              Meaningful Corporate &amp; Festive Gifting That Stays on Desks
            </h1>
            <p className="text-sm sm:text-base text-[#d9cfc3] leading-relaxed">
              Replace disposable corporate swag with 300 GSM matte-laminated motivational frames, Vastu office art, and devotional Diwali gifts — complete with custom logo cards, GST invoicing, and multi-city shipping from Jodhpur.
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-xs">
            {[
              { title: "MOQ from 10 Units", desc: "Tiered B2B pricing for teams & enterprises" },
              { title: "GST Invoicing", desc: "Full IGST / CGST+SGST B2B billing" },
              { title: "Custom Logo Cards", desc: "Branded inserts & recipient name plaques" },
              { title: "Multi-Address Ship", desc: "Direct dispatch to remote Indian employees" },
            ].map((b) => (
              <div key={b.title} className="bg-[#2e2a27] border border-[#433d37] rounded-2xl p-4">
                <p className="font-semibold text-white">{b.title}</p>
                <p className="text-[#c7bdb3] mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Popular Office & Corporate Frames */}
        <section className="space-y-6">
          <h2 className="font-editorial text-3xl font-semibold text-[#23211f]">Popular Corporate &amp; Office Selections</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>

        {/* Quotation Form + FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <CorporateEnquiryForm />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-heading text-xl font-semibold text-[#23211f]">Corporate Ordering Process &amp; FAQs</h2>
            <ol className="bg-white rounded-2xl border border-[#e5ddd3] p-5 space-y-2.5 text-xs text-[#443e38] list-decimal list-inside">
              <li>Submit quantity, themes, and delivery locations via the quotation form.</li>
              <li>Receive a digital mockup &amp; formal GST quotation within 24 business hours.</li>
              <li>Approve sample proof; production &amp; safe dispatch begin from our Jodhpur studio.</li>
            </ol>
            {faqs.map((f, i) => (
              <details key={i} open className="bg-white rounded-2xl border border-[#e5ddd3] p-4">
                <summary className="text-sm font-semibold text-[#23211f] cursor-pointer">{f.question}</summary>
                <p className="text-xs text-[#544c44] mt-2">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </StorefrontShell>
  );
}
