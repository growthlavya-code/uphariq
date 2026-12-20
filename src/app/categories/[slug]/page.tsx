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

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = await prisma.category.findUnique({ where: { slug } });
  if (!cat) return { title: "Category Not Found" };
  const siteUrl = getSiteUrl();
  return {
    title: cat.seoTitle || `${cat.name} Online in India | Uphariq`,
    description: cat.seoDescription || cat.description || cat.name,
    alternates: { canonical: cat.canonicalUrl || `${siteUrl}/categories/${cat.slug}` },
    robots: cat.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function CategoryLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await prisma.category.findUnique({
    where: { slug },
    include: {
      children: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
    },
  });
  if (!cat || !cat.isPublished) notFound();

  const [{ products, categories }, relatedBlogs] = await Promise.all([
    getCatalogData({ categorySlug: slug }),
    prisma.blogPost.findMany({ where: { status: "PUBLISHED" }, take: 3, orderBy: { publishedAt: "desc" } }),
  ]);

  const prices = products.flatMap((p) => p.variants.map((v) => Number(v.price)));
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;

  const catFaqs = [
    {
      question: `What sizes and formats are available in ${cat.name}?`,
      answer: `Our ${cat.name} range currently spans ${products.length} designs priced from ${formatInr(minPrice)} to ${formatInr(maxPrice)}, available in 8×12 inch and 12×18 inch portrait frames with 300 GSM matte-laminated prints.`,
    },
    {
      question: `Can I personalise items in ${cat.name} for gifting?`,
      answer: "Yes. Eligible framed pieces include a complimentary custom gift note card and an optional engraved name or milestone date plaque (+₹99 transparently added on the product page).",
    },
    {
      question: `How are ${cat.name} packed and shipped across India?`,
      answer: "Every order is dispatched from our Jodhpur, Rajasthan studio within 24–48 business hours in multi-layer corner-protected corrugated packaging, delivering across India in 3–7 business days.",
    },
  ];

  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
    { name: cat.name, url: `/categories/${cat.slug}` },
  ]);
  const collectionLd = buildCollectionPageJsonLd({
    name: cat.name,
    description: cat.description || cat.name,
    path: `/categories/${cat.slug}`,
    items: products.map((p) => ({ name: p.title, url: `/products/${p.slug}`, image: p.media[0]?.url })),
  });
  const faqLd = buildFaqJsonLd(catFaqs);

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

      {/* Breadcrumbs & Subcategory Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-4">
        <nav aria-label="Breadcrumb" className="text-xs text-[#797068] flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#23211f]">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#23211f]">Shop</Link>
          <span>/</span>
          <span className="text-[#23211f] font-medium">{cat.name}</span>
        </nav>

        {cat.children.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#797068]">Subcategories:</span>
            {cat.children.map((sub) => (
              <Link
                key={sub.id}
                href={`/categories/${cat.slug}/${sub.slug}`}
                className="text-xs px-3.5 py-1.5 rounded-full bg-white border border-[#e5ddd3] hover:border-[#23211f]"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Product Grid & Category Filters */}
      <CatalogView
        title={cat.name}
        subtitle={cat.description || undefined}
        products={products}
        categories={categories}
        initialCategory={slug}
      />

      {/* Category-Specific Buying Guide, Product Differences & FAQs (Section 4) */}
      <section className="bg-white border-t border-[#e5ddd3] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-editorial text-3xl font-semibold text-[#23211f]">
                {cat.name} Buying Guide
              </h2>
              <p className="text-sm text-[#544c44] leading-relaxed">
                {cat.description} Prices in this category range from{" "}
                <strong>{formatInr(minPrice)}</strong> to <strong>{formatInr(maxPrice)}</strong>, with free pan-India shipping automatically unlocked above ₹499 and automatic 15% multi-frame savings when ordering 2 or more pieces.
              </p>

              {/* Product Types & Differences Table */}
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-xs border border-[#e5ddd3] rounded-xl overflow-hidden">
                  <thead className="bg-[#f3efe9] text-left">
                    <tr>
                      <th className="p-3">Format Option</th>
                      <th className="p-3">Best Placed In</th>
                      <th className="p-3">Finish &amp; Mounting</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#efe9e1]">
                    <tr>
                      <td className="p-3 font-semibold">8×12 Inch Framed</td>
                      <td className="p-3">Pooja shelf, office desk, bedside wall</td>
                      <td className="p-3">300 GSM matte print, black fiber frame, ready-to-hang hook</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">12×18 Inch Framed</td>
                      <td className="p-3">Living room focal wall, home mandir centerpiece</td>
                      <td className="p-3">Large-format glare-free matte print, lightweight fiber frame</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold">Unframed Matte Poster (where listed)</td>
                      <td className="p-3">Custom framing or minimalist wall taping</td>
                      <td className="p-3">300 GSM thick art paper shipped flat/protected</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h3 className="font-heading text-lg font-semibold text-[#23211f]">
                {cat.name} — Frequently Asked Questions
              </h3>
              <div className="space-y-2.5">
                {catFaqs.map((f, idx) => (
                  <details key={idx} open={idx === 0} className="bg-[#faf8f5] rounded-2xl border border-[#e5ddd3] p-4">
                    <summary className="text-sm font-semibold text-[#23211f] cursor-pointer">{f.question}</summary>
                    <p className="text-xs text-[#544c44] mt-2 leading-relaxed">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Related Articles & Related Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#efe9e1] pt-8">
            <div className="lg:col-span-7 space-y-3">
              <h3 className="font-heading text-base font-semibold text-[#23211f]">Related Journal Guides</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {relatedBlogs.map((b) => (
                  <Link key={b.id} href={`/blog/${b.slug}`} className="p-3.5 rounded-xl bg-[#faf8f5] border border-[#e5ddd3] hover:border-[#23211f]">
                    <p className="text-xs font-semibold text-[#23211f] line-clamp-2">{b.title}</p>
                    <span className="text-[11px] text-[#8c6239] mt-1 inline-block">Read →</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 space-y-3">
              <h3 className="font-heading text-base font-semibold text-[#23211f]">Related Categories</h3>
              <div className="flex flex-wrap gap-2">
                {categories
                  .filter((c) => c.slug !== slug)
                  .map((c) => (
                    <Link key={c.slug} href={`/categories/${c.slug}`} className="text-xs px-3 py-1.5 rounded-lg bg-[#faf8f5] border border-[#e5ddd3] hover:border-[#23211f]">
                      {c.name}
                    </Link>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
