import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Buying Guide Hub — Choosing Wall Frames, Vastu Art & Gifts",
  description:
    "Practical buying guides to help Indian families choose pooja room photo frames, Vastu office wall art, budget gifts, and personalised plaques.",
  alternates: { canonical: `${getSiteUrl()}/guides` },
};

const CURATED_GUIDES = [
  {
    title: "Best Gifting Options by Budget (Under ₹500 to Premium)",
    summary: "Compare 300 GSM unframed matte posters, 8×12 desk frames, and 12×18 statement wall frames across realistic INR tiers.",
    href: "/collections/gifts-under-500",
    cta: "Explore Under ₹500",
  },
  {
    title: "How to Choose a Pooja Room & Vastu Photo Frame",
    summary: "Understand East/North wall placement, non-glare 300 GSM matte prints for diya-lit mandirs, and deity frame dimensions.",
    href: "/blog/hanuman-photo-frame-vastu-direction",
    cta: "Read Vastu Guide",
  },
  {
    title: "Personalised Gift Selection Guide",
    summary: "When to choose a complimentary blessing card vs an engraved +₹99 name & date plaque for weddings and anniversaries.",
    href: "/collections/personalized-gifts",
    cta: "See Personalisation Options",
  },
  {
    title: "Office & Entrepreneur Vastu Wall Decor Guide",
    summary: "Compare seven Vastu-inspired office artworks including Ganesha working on laptop and motivational quote frames.",
    href: "/blog/best-vastu-photo-frame-office-money-guide",
    cta: "Read Office Guide",
  },
  {
    title: "Festival & Diwali Gifting Guide",
    summary: "Select devotional frames and multi-frame family pairs with automatic 15% Buy More Save More savings.",
    href: "/collections/diwali-gifts",
    cta: "Browse Diwali Gifts",
  },
  {
    title: "Corporate & Employee Bulk Gifting Guide",
    summary: "MOQ tiers from 10 units, custom logo cards, GST invoicing, and multi-city remote employee delivery across India.",
    href: "/corporate-gifting",
    cta: "Corporate Gifting Hub",
  },
];

export default async function BuyingGuidesHubPage() {
  const articles = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 6,
  });

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <header className="border-b border-[#e5ddd3] pb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Commercial Research &amp; Advice</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f]">
            Uphariq Buying Guide Hub
          </h1>
          <p className="text-sm sm:text-base text-[#5b534b] max-w-2xl">
            Clear, practical guides connecting real frame specifications, room dimensions, Vastu traditions, and honest INR budgets directly to verified products.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CURATED_GUIDES.map((g) => (
            <Link
              key={g.title}
              href={g.href}
              className="bg-white rounded-2xl border border-[#e5ddd3] p-6 hover:border-[#23211f] transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="font-heading text-lg font-semibold text-[#23211f]">{g.title}</h2>
                <p className="text-xs text-[#544c44] mt-2 leading-relaxed">{g.summary}</p>
              </div>
              <span className="text-xs font-semibold text-[#8c6239]">{g.cta} →</span>
            </Link>
          ))}
        </div>

        <section className="space-y-4">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f]">
            In-Depth Articles From Our Journal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {articles.map((a) => (
              <Link key={a.id} href={`/blog/${a.slug}`} className="bg-white rounded-2xl border border-[#e5ddd3] p-5 hover:border-[#23211f]">
                <p className="text-[11px] text-[#8c6239] font-semibold">{a.category} · {a.readingTimeMin} min read</p>
                <h3 className="font-heading text-sm font-semibold text-[#23211f] mt-1">{a.title}</h3>
                <p className="text-xs text-[#5b534b] mt-1.5 line-clamp-2">{a.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </StorefrontShell>
  );
}
