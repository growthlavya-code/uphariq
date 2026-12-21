import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Help Center & Support Topics",
  description: "Topic-organized answers covering ordering, UPI/card/COD payments, shipping timelines, personalisation, returns, refunds, accounts, and corporate bulk orders.",
};

const HELP_TOPICS = [
  {
    topic: "Ordering & Product Information",
    items: [
      { question: "What materials are Uphariq photo frames made of?", answer: "Framed pieces use 300 GSM high-definition matte-laminated prints mounted inside lightweight, glare-free black fiber frames with pre-installed wall hooks." },
      { question: "What sizes can I order?", answer: "Most designs are available in 8×12 inch and 12×18 inch portrait dimensions; select designs also offer unframed 300 GSM matte poster sheets." },
    ],
  },
  {
    topic: "Payments & GST Billing",
    items: [
      { question: "Which payment methods are accepted?", answer: "We support UPI (GPay, PhonePe, Paytm), Indian Credit/Debit Cards, NetBanking via authorized gateways, and Cash on Delivery (+₹49 COD handling fee)." },
      { question: "Do I get a GST invoice?", answer: "Yes. Every order generates a printable Tax Invoice showing CGST+SGST (Rajasthan) or IGST (other Indian states) with HSN 4414." },
    ],
  },
  {
    topic: "Shipping & Delivery",
    items: [
      { question: "How long does delivery take across India?", answer: "Orders dispatch from Jodhpur within 24–48 business hours and arrive in 3–7 business days depending on your Indian PIN code." },
      { question: "When is shipping free?", answer: "Orders above ₹499 automatically qualify for FREE pan-India standard shipping." },
    ],
  },
  {
    topic: "Personalisation",
    items: [
      { question: "How do I add a custom gift message or name plaque?", answer: "Enter your complimentary gift note or optional engraved name/date plaque (+₹99) directly on the product page before clicking Add to Bag." },
    ],
  },
  {
    topic: "Returns, Cancellations & Refunds",
    items: [
      { question: "What if my frame arrives damaged?", answer: "Share unboxing photos within 7 days of delivery via My Account or Uphariq@gmail.com for a prompt replacement or refund." },
      { question: "How long do prepaid refunds take?", answer: "Approved refunds are credited back to the original payment method within 5–7 business days." },
    ],
  },
  {
    topic: "Accounts & Corporate Orders",
    items: [
      { question: "Can I order without creating an account?", answer: "Yes, guest checkout is supported. Creating an account lets you save addresses, request returns, and view full order history." },
      { question: "How do I request a corporate bulk quote?", answer: "Submit quantities (10+ units) on our Corporate Gifting page to receive a formal GST quotation within 24 business hours." },
    ],
  },
];

export default function HelpCenterPage() {
  const flatFaqs = HELP_TOPICS.flatMap((t) => t.items);
  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd(flatFaqs)) }} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <header className="border-b border-[#e5ddd3] pb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Customer Support</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f]">
            Uphariq Help Center
          </h1>
          <p className="text-sm text-[#5b534b]">
            Quick answers organized by topic. Still need help? Call +91 9166279396 or email Uphariq@gmail.com.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {HELP_TOPICS.map((group) => (
            <section key={group.topic} className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-3">
              <h2 className="font-heading text-base font-semibold text-[#23211f]">{group.topic}</h2>
              <div className="divide-y divide-[#f0eae2]">
                {group.items.map((item) => (
                  <details key={item.question} className="py-2.5">
                    <summary className="text-xs font-semibold text-[#23211f] cursor-pointer">{item.question}</summary>
                    <p className="text-xs text-[#544c44] mt-1.5 leading-relaxed">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 justify-center pt-2 text-xs font-semibold">
          <Link href="/track-order" className="px-5 py-2.5 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white hover:bg-[#7b4d21]">Track Your Order</Link>
          <Link href="/contact-us" className="px-5 py-2.5 rounded-md bg-white border-[1.5px] border-[#96602c] text-[#96602c] hover:bg-[#96602c] hover:text-white">Contact Support Desk</Link>
          <Link href="/account" className="px-5 py-2.5 rounded-md bg-white border-[1.5px] border-[#96602c] text-[#96602c] hover:bg-[#96602c] hover:text-white">Submit Return Request</Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
