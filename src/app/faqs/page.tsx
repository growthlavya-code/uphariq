import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { buildFaqJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Frequently Asked Questions — Uphariq",
  description: "Answers about Uphariq personalised photo frames, 300 GSM matte prints, delivery timelines across India, and 7-day replacements.",
};

export default async function FaqsPage() {
  const faqs = await prisma.productFaq.findMany({
    where: { scope: "GLOBAL", isPublished: true },
    orderBy: { sortOrder: "asc" },
  });

  const faqJsonLd = buildFaqJsonLd(faqs);

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <header className="border-b border-[#e5ddd3] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Help & Answers</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] mt-1">
            Frequently Asked Questions
          </h1>
        </header>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.id} open className="bg-white rounded-2xl border border-[#e5ddd3] p-5">
              <summary className="font-heading font-semibold text-base text-[#23211f] cursor-pointer">
                {f.question}
              </summary>
              <p className="text-sm text-[#544c44] mt-2.5 leading-relaxed">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
