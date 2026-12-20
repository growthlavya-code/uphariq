import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";
import { buildBreadcrumbJsonLd, buildCollectionPageJsonLd, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; subslug: string }>;
}): Promise<Metadata> {
  const { slug, subslug } = await params;
  const sub = await prisma.category.findUnique({ where: { slug: subslug } });
  const title = sub?.seoTitle || `${sub?.name || subslug.replace(/-/g, " ")} | Uphariq`;
  return {
    title,
    description: sub?.seoDescription || sub?.description || `Curated ${subslug.replace(/-/g, " ")} at Uphariq.`,
    alternates: { canonical: `${getSiteUrl()}/categories/${slug}/${subslug}` },
  };
}

export default async function SubcategoryLandingPage({
  params,
}: {
  params: Promise<{ slug: string; subslug: string }>;
}) {
  const { slug, subslug } = await params;
  const [parent, sub] = await Promise.all([
    prisma.category.findUnique({
      where: { slug },
      include: { children: { where: { isPublished: true } } },
    }),
    prisma.category.findUnique({ where: { slug: subslug } }),
  ]);

  if (!parent) notFound();

  const { products: allProducts, categories } = await getCatalogData();
  const terms = subslug.split("-").filter((t) => t.length > 2 && !["frames", "wall", "art"].includes(t));
  const narrowed = allProducts.filter((p) => {
    const hay = `${p.slug} ${p.title} ${p.category?.slug || ""}`.toLowerCase();
    return terms.some((t) => hay.includes(t));
  });
  const displayProducts = narrowed.length ? narrowed : allProducts.filter((p) => p.category?.slug === slug);

  const subTitle = sub?.name || subslug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: parent.name, url: `/categories/${parent.slug}` },
    { name: subTitle, url: `/categories/${parent.slug}/${subslug}` },
  ]);
  const colLd = buildCollectionPageJsonLd({
    name: subTitle,
    description: sub?.description || `Focused ${subTitle} range at Uphariq.`,
    path: `/categories/${parent.slug}/${subslug}`,
    items: displayProducts.map((p) => ({ name: p.title, url: `/products/${p.slug}`, image: p.media[0]?.url })),
  });

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(colLd) }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav aria-label="Breadcrumb" className="text-xs text-[#797068] flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#23211f]">Home</Link>
          <span>/</span>
          <Link href={`/categories/${parent.slug}`} className="hover:text-[#23211f]">{parent.name}</Link>
          <span>/</span>
          <span className="text-[#23211f] font-medium">{subTitle}</span>
        </nav>
      </div>

      <CatalogView
        title={subTitle}
        subtitle={sub?.description || `Focused selection of ${subTitle} crafted by Uphariq.`}
        products={displayProducts}
        categories={categories}
      />

      <section className="bg-white border-t border-[#e5ddd3] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <h2 className="font-heading text-lg font-semibold text-[#23211f]">Selection Guidance for {subTitle}</h2>
            <p className="text-sm text-[#544c44] leading-relaxed">
              This focused subcategory narrows down our {parent.name} catalog specifically to {subTitle.toLowerCase()}. Compare 8×12 vs 12×18 dimensions directly on each product page or use the Compare button to inspect materials side-by-side.
            </p>
            <Link href="/guides" className="inline-block text-xs font-semibold text-[#8c6239] underline pt-1">
              Browse Uphariq Buying Guides →
            </Link>
          </div>
          {parent.children.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-heading text-base font-semibold text-[#23211f]">Related Subcategories</h3>
              <div className="flex flex-wrap gap-2">
                {parent.children
                  .filter((c) => c.slug !== subslug)
                  .map((c) => (
                    <Link
                      key={c.id}
                      href={`/categories/${parent.slug}/${c.slug}`}
                      className="text-xs px-3.5 py-1.5 rounded-full bg-[#faf8f5] border border-[#e5ddd3] hover:border-[#23211f]"
                    >
                      {c.name}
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
