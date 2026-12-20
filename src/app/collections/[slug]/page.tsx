import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, buildFaqJsonLd, getSiteUrl } from "@/lib/seo";
import { formatInr } from "@/lib/commerce";

export const dynamic = "force-dynamic";

const BUDGET_CAPS: Record<string, { max?: number; min?: number }> = {
  "gifts-under-500": { max: 500 },
  "gifts-under-1000": { max: 1000 },
  "gifts-under-2000": { max: 2000 },
  "premium-gifts": { min: 700 },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const col = await prisma.collection.findUnique({ where: { slug } });
  if (!col) return { title: "Collection Not Found" };
  const siteUrl = getSiteUrl();
  return {
    title: col.seoTitle || `${col.title} Online in India | Uphariq`,
    description: col.seoDescription || col.description || col.title,
    alternates: { canonical: col.canonicalUrl || `${siteUrl}/collections/${col.slug}` },
    robots: col.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function CollectionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const col = await prisma.collection.findUnique({ where: { slug } });
  if (!col || !col.isPublished) notFound();

  // Dynamic live price enforcement for price-based collections (Section 9)
  const budgetRule = BUDGET_CAPS[slug];
  const [{ products: rawProducts, categories }, relatedCollections, relatedBlogs] = await Promise.all([
    budgetRule ? getCatalogData() : getCatalogData({ collectionSlug: slug }),
    prisma.collection.findMany({
      where: { isPublished: true, slug: { not: slug } },
      take: 6,
      orderBy: { sortOrder: "asc" },
    }),
    prisma.blogPost.findMany({ where: { status: "PUBLISHED" }, take: 3, orderBy: { publishedAt: "desc" } }),
  ]);

  const products = budgetRule
    ? rawProducts.filter((p) => {
        const prices = p.variants.map((v) => Number(v.price));
        const minP = prices.length ? Math.min(...prices) : Number(p.salePrice || p.regularPrice);
        const maxP = prices.length ? Math.max(...prices) : Number(p.regularPrice);
        if (budgetRule.max !== undefined) return minP <= budgetRule.max;
        if (budgetRule.min !== undefined) return maxP >= budgetRule.min;
        return true;
      })
    : rawProducts;

  const isPersonalized = slug === "personalized-gifts";
  const isOccasion = col.collectionType === "OCCASION";

  const colFaqs = isPersonalized
    ? [
        {
          question: "How does Uphariq personalisation work and what does it cost?",
          answer:
            "Complimentary gift message cards are free on eligible frames. Adding a custom engraved name or milestone date plaque costs +₹99 and is clearly previewed and itemised on the product page before checkout.",
        },
        {
          question: "What is the production and shipping timeline for personalised frames?",
          answer:
            "Custom frames are prepared at our Jodhpur studio within 24–48 business hours and delivered pan-India in 3–7 working days.",
        },
        {
          question: "Are personalised photo frames returnable?",
          answer:
            "Custom-engraved pieces cannot be cancelled once printing/assembly starts, but any damaged or incorrect delivery is covered by our 7-day replacement guarantee.",
        },
      ]
    : [
        {
          question: `What products are included in Uphariq's ${col.title} collection?`,
          answer: `This curated collection currently features ${products.length} verified in-stock frames and art prints matching ${col.title.toLowerCase()}, starting from ${products.length ? formatInr(Math.min(...products.flatMap((p) => p.variants.map((v) => Number(v.price))))) : "₹159"}.`,
        },
        {
          question: "Can I send an order from this collection directly as a gift?",
          answer:
            "Yes. Enter the recipient's Indian delivery address at checkout and add a complimentary blessing or birthday note on the product page.",
        },
      ];

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Collections", url: "/collections" },
    { name: col.title, url: `/collections/${col.slug}` },
  ]);
  // Section 6: CollectionPage + ItemList (never single Product markup for a collection)
  const collectionLd = buildCollectionPageJsonLd({
    name: col.title,
    description: col.description || col.title,
    path: `/collections/${col.slug}`,
    items: products.map((p) => ({ name: p.title, url: `/products/${p.slug}`, image: p.media[0]?.url })),
  });
  const faqLd = buildFaqJsonLd(colFaqs);

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* Breadcrumbs + Shortcut Pills */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-4">
        <nav aria-label="Breadcrumb" className="text-xs text-[#797068] flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#23211f]">Home</Link>
          <span>/</span>
          <Link href="/collections" className="hover:text-[#23211f]">Collections</Link>
          <span>/</span>
          <span className="text-[#23211f] font-medium">{col.title}</span>
        </nav>

        {(isOccasion || Boolean(budgetRule)) && (
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Under ₹500", href: "/collections/gifts-under-500" },
              { label: "Under ₹1,000", href: "/collections/gifts-under-1000" },
              { label: "For Parents", href: "/collections/gifts-for-parents" },
              { label: "For Couples", href: "/collections/gifts-for-couples" },
              { label: "For Him", href: "/collections/gifts-for-him" },
              { label: "For Her", href: "/collections/gifts-for-her" },
            ].map((s) => (
              <Link key={s.href} href={s.href} className="text-xs px-3 py-1 rounded-full bg-white border border-[#e5ddd3] hover:border-[#23211f]">
                {s.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Main Product Grid (above longer educational content per Section 6) */}
      <CatalogView
        title={col.title}
        subtitle={col.description || undefined}
        products={products}
        categories={categories}
      />

      {/* Rich Post-Grid Buying Guide, Personalisation Workflow & FAQs */}
      <section className="bg-white border-t border-[#e5ddd3] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {isPersonalized && (
            <div className="bg-[#f7f3ed] border border-[#e5ddd3] rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f]">
                How Uphariq Personalisation Works (Transparent Pricing &amp; Timeline)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs text-[#443e38]">
                <div className="bg-white rounded-xl p-4 border border-[#e5ddd3]">
                  <p className="font-semibold text-sm text-[#23211f]">1. Choose Frame &amp; Size</p>
                  <p className="mt-1">Select 8×12 or 12×18 inch glassfree black fiber frame on any eligible product.</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-[#e5ddd3]">
                  <p className="font-semibold text-sm text-[#23211f]">2. Enter Text &amp; Preview</p>
                  <p className="mt-1">Add a free gift message card or optional engraved name/date plaque (+₹99) with instant live preview.</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-[#e5ddd3]">
                  <p className="font-semibold text-sm text-[#23211f]">3. Crafted in Jodhpur</p>
                  <p className="mt-1">Printed on 300 GSM matte laminate, inspected, and dispatched within 24–48 business hours.</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-[#e5ddd3]">
                  <p className="font-semibold text-sm text-[#23211f]">4. Safe Pan-India Delivery</p>
                  <p className="mt-1">Multi-layer corner protection; 7-day replacement for any transit damage.</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f]">
                Choosing From {col.title}
              </h2>
              <p className="text-sm text-[#544c44] leading-relaxed">
                {col.description} Every piece listed above is dynamically synced with our live Jodhpur studio inventory and pricing. Need tailored help picking between sizes or themes? Use our{" "}
                <Link href="/gift-finder" className="underline text-[#8c6239] font-medium">
                  Interactive Gift Finder
                </Link>{" "}
                or compare up to 3 frames side-by-side.
              </p>

              <div className="pt-4">
                <h3 className="font-heading text-sm font-semibold text-[#23211f] mb-2.5">Related Collections</h3>
                <div className="flex flex-wrap gap-2">
                  {relatedCollections.map((rc) => (
                    <Link key={rc.id} href={`/collections/${rc.slug}`} className="text-xs px-3 py-1.5 rounded-lg bg-[#faf8f5] border border-[#e5ddd3] hover:border-[#23211f]">
                      {rc.title}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-heading text-base font-semibold text-[#23211f]">Questions &amp; Answers</h3>
              {colFaqs.map((f, i) => (
                <details key={i} open={i === 0} className="bg-[#faf8f5] border border-[#e5ddd3] rounded-2xl p-4">
                  <summary className="text-sm font-semibold text-[#23211f] cursor-pointer">{f.question}</summary>
                  <p className="text-xs text-[#544c44] mt-2 leading-relaxed">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>

          {/* Relevant Blog Articles */}
          {relatedBlogs.length > 0 && (
            <div className="border-t border-[#efe9e1] pt-8">
              <h3 className="font-heading text-base font-semibold text-[#23211f] mb-4">Related Uphariq Guides</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedBlogs.map((b) => (
                  <Link key={b.id} href={`/blog/${b.slug}`} className="p-4 rounded-xl bg-[#faf8f5] border border-[#e5ddd3] hover:border-[#23211f]">
                    <p className="text-xs font-semibold text-[#23211f] line-clamp-2">{b.title}</p>
                    <p className="text-[11px] text-[#797068] mt-1">{b.readingTimeMin} min read</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </StorefrontShell>
  );
}
