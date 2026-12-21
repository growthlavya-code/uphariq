import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { PageHero } from "@/components/storefront/PageHero";
import { getCatalogData } from "@/lib/catalog-queries";
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; sort?: string; category?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const siteUrl = getSiteUrl();
  const hasFilterParams = Boolean(sp.sort || sp.category);
  const pageNum = Math.max(1, parseInt(sp.page || "1", 10));
  const canonical = pageNum > 1 ? `${siteUrl}/shop?page=${pageNum}` : `${siteUrl}/shop`;

  return {
    title: pageNum > 1 ? `Shop All Photo Frames & Gifts — Page ${pageNum}` : "Shop All Photo Frames & Personalised Gifts Online India",
    description:
      "Browse all Uphariq 300 GSM matte-laminated photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings, and custom gifts.",
    alternates: { canonical },
    // Prevent indexing duplicate sort/filter parameter combinations (Section 3)
    robots: hasFilterParams ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || "1", 10));
  const perPage = 16;
  const { products, categories } = await getCatalogData();
  const totalPages = Math.max(1, Math.ceil(products.length / perPage));
  const paginated = products.slice((page - 1) * perPage, page * perPage);

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Shop All Products", url: "/shop" },
  ]);
  const colLd = buildCollectionPageJsonLd({
    name: "Shop All Uphariq Photo Frames & Gifts",
    description: "Complete Uphariq catalog of 300 GSM matte laminated wall frames and personalised gifts.",
    path: "/shop",
    items: paginated.map((p) => ({ name: p.title, url: `/products/${p.slug}`, image: p.media[0]?.url })),
  });

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(colLd) }} />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Shop All Products" }]}
        eyebrow={`Jodhpur Studio Catalog · ${products.length} Designs`}
        title="Shop All Uphariq Photo Frames & Gifts"
        subtitle="Explore our complete Jodhpur studio catalog — 300 GSM matte-laminated art prints in lightweight glassfree black fiber frames."
      />

      {/* Main Collection Shortcuts */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Hindu God Frames", href: "/categories/hindu-god-photo-frames" },
            { label: "Pooja Room Decor", href: "/categories/pooja-room-decor" },
            { label: "Under ₹500", href: "/collections/gifts-under-500" },
            { label: "Under ₹1,000", href: "/collections/gifts-under-1000" },
            { label: "Personalised Gifts", href: "/collections/personalized-gifts" },
            { label: "Gift Finder", href: "/gift-finder" },
          ].map((chip) => (
            <Link
              key={chip.href}
              href={chip.href}
              className="text-xs px-4 py-1.5 rounded-full bg-white border border-[#e5ddd3] text-[#443e38] hover:border-[#96602c] hover:text-[#181c22] transition-colors"
            >
              {chip.label}
            </Link>
          ))}
        </div>
      </div>

      <CatalogView
        title="Shop All Uphariq Photo Frames & Gifts"
        subtitle="Explore our complete Jodhpur studio catalog — 300 GSM matte-laminated art prints in lightweight glassfree black fiber frames."
        products={paginated}
        categories={categories}
      />

      {/* Crawlable HTML Pagination (Section 3) */}
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="max-w-7xl mx-auto px-4 pb-10 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, idx) => {
            const pNum = idx + 1;
            return (
              <Link
                key={pNum}
                href={pNum === 1 ? "/shop" : `/shop?page=${pNum}`}
                className={`px-4 py-2 rounded-full text-xs font-semibold border ${
                  pNum === page
                    ? "bg-[#23211f] text-white border-[#23211f]"
                    : "bg-white text-[#23211f] border-[#dcd2c6] hover:border-[#23211f]"
                }`}
              >
                Page {pNum}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Buying Guidance & Related Categories */}
      <section className="bg-white border-t border-[#e5ddd3] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-heading text-xl font-semibold text-[#23211f]">
              How to Choose the Right Uphariq Frame Size &amp; Finish
            </h2>
            <p className="text-sm text-[#544c44] leading-relaxed">
              Choose <strong>8×12 inch</strong> frames for work desks, compact home mandirs, bedside tables, and gallery pairs. Choose <strong>12×18 inch</strong> frames when anchoring a living room accent wall, office backdrop, or prominent pooja room center. Every framed option uses a matte-laminated glare-free surface so indoor lamps and diyas never create distracting glass reflections.
            </p>
          </div>
          <div className="lg:col-span-5 space-y-3">
            <h3 className="font-heading text-base font-semibold text-[#23211f]">Related Departments</h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/categories/${c.slug}`}
                  className="text-xs px-3 py-1.5 rounded-lg bg-[#faf8f5] border border-[#e5ddd3] hover:border-[#23211f]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
