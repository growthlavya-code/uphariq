import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/storefront/ProductCard";
import { PageHero } from "@/components/storefront/PageHero";
import { buildBlogPostingJsonLd, buildBreadcrumbJsonLd, getSiteUrl } from "@/lib/seo";
import { ListTree } from "lucide-react";

export const dynamic = "force-dynamic";

function optArticleImg(url: string | null, width = 1100): string {
  if (!url || !url.includes("cdn.shopify.com") || /[?&]width=\d+/.test(url)) return url || "";
  return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Article Not Found" };
  const siteUrl = getSiteUrl();
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || post.title,
    alternates: { canonical: post.canonicalUrl || `${siteUrl}/blog/${post.slug}` },
    robots: post.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt || post.title,
      images: post.featuredImage ? [{ url: post.featuredImage }] : [],
    },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || post.status !== "PUBLISHED") {
    const rule = await prisma.redirectRule.findUnique({ where: { sourcePath: `/blog/${slug}` } });
    if (rule?.isActive && rule.targetPath) redirect(rule.targetPath);
    notFound();
  }

  // Extract H2 headings for Table of Contents (Section 21)
  const toc: { id: string; text: string }[] = [];
  const enhancedHtml = post.contentHtml.replace(/<h2([^>]*)>(.*?)<\/h2>/gi, (_match, attrs, inner) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    const id = plain.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    if (plain.length > 2) toc.push({ id, text: plain });
    return `<h2${attrs} id="${id}">${inner}</h2>`;
  });

  const [recommended, relatedArticles] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(post.recommendedSlugs.length ? { slug: { in: post.recommendedSlugs } } : {}),
      },
      take: 3,
      include: {
        category: { select: { name: true, slug: true } },
        media: { orderBy: { position: "asc" }, take: 2 },
        variants: { orderBy: { position: "asc" } },
      },
    }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED", slug: { not: post.slug } },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
  ]);

  const recCards = recommended.map((p) => ({
    ...p,
    regularPrice: Number(p.regularPrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    ratingAverage: Number(p.ratingAverage),
    variants: p.variants.map((v) => ({ ...v, price: Number(v.price) })),
  }));

  const articleLd = buildBlogPostingJsonLd(post);
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Journal", url: "/blog" },
    { name: post.title, url: `/blog/${post.slug}` },
  ]);

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Journal", href: "/blog" },
          { label: post.title },
        ]}
        eyebrow={`${post.category} · ${post.readingTimeMin} min read · By ${post.authorName}`}
        title={post.title}
        subtitle={post.excerpt}
        bgImage={post.featuredImage || "/brand/hero-desktop.jpg"}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Direct Answer Summary (AEO Section 21) */}
        {post.excerpt && (
          <div className="bg-[#f7f3ed] border-l-4 border-[#96602c] rounded-r-2xl p-5 text-sm text-[#443e38]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8c6239] mb-1">Key Takeaway</p>
            <p>{post.excerpt}</p>
          </div>
        )}

        {/* Table of Contents */}
        {toc.length >= 2 && (
          <nav aria-label="Table of Contents" className="bg-white rounded-2xl border border-[#e5ddd3] p-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#797068] flex items-center gap-1.5">
              <ListTree className="w-4 h-4 text-[#8c6239]" /> In This Guide
            </p>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#443e38] list-decimal list-inside">
              {toc.slice(0, 10).map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="hover:text-[#8c6239] underline-offset-2 hover:underline">
                    {item.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {post.featuredImage && (
          <div className="rounded-3xl overflow-hidden border border-[#e5ddd3] bg-[#f3efe9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={optArticleImg(post.featuredImage, 1100)} alt={post.featuredImageAlt || post.title} loading="lazy" decoding="async" className="w-full h-auto object-cover" />
          </div>
        )}

        <div className="uphariq-prose bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-10" dangerouslySetInnerHTML={{ __html: enhancedHtml }} />

        {post.authorBio && (
          <div className="bg-[#f3efe9] rounded-2xl p-5 border border-[#e5ddd3] text-xs text-[#443e38]">
            <p className="font-semibold text-sm text-[#23211f] mb-1">About {post.authorName}</p>
            <p>{post.authorBio}</p>
          </div>
        )}

        {/* Related Collections */}
        <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
          <span className="font-semibold text-[#797068]">Explore Related Collections:</span>
          <Link href="/collections/hindu-god-photo-frames" className="px-3.5 py-1.5 rounded-full bg-white border border-[#e5ddd3] hover:border-[#96602c]">Hindu God Frames</Link>
          <Link href="/collections/pooja-room-decor" className="px-3.5 py-1.5 rounded-full bg-white border border-[#e5ddd3] hover:border-[#96602c]">Pooja Room Decor</Link>
          <Link href="/collections/gifts-under-1000" className="px-3.5 py-1.5 rounded-full bg-white border border-[#e5ddd3] hover:border-[#96602c]">Gifts Under ₹1,000</Link>
          <Link href="/guides" className="px-3.5 py-1.5 rounded-full bg-white border border-[#e5ddd3] hover:border-[#96602c]">All Buying Guides</Link>
        </div>
      </article>

      {recCards.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 overflow-visible">
          <div className="rounded-[28px] bg-[#faf7f2] border border-[#e6ded3] p-6 sm:p-9 overflow-visible">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f] mb-6">
              Shop This Story — Recommended Frames
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 overflow-visible">
              {recCards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedArticles.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <h2 className="font-editorial text-2xl font-semibold text-[#23211f] mb-5">Related Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedArticles.map((ra) => (
              <Link key={ra.id} href={`/blog/${ra.slug}`} className="bg-white rounded-2xl border border-[#e5ddd3] p-5 hover:border-[#23211f]">
                <p className="text-[11px] text-[#8c6239] font-semibold">{ra.category}</p>
                <p className="text-sm font-semibold text-[#23211f] mt-1">{ra.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </StorefrontShell>
  );
}
