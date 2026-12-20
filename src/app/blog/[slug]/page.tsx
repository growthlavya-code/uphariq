import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildBlogPostingJsonLd, buildBreadcrumbJsonLd, getSiteUrl } from "@/lib/seo";
import { Calendar, Clock, User, ListTree } from "lucide-react";

export const dynamic = "force-dynamic";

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

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <nav className="text-xs text-[#797068] flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#23211f]">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[#23211f]">Journal</Link>
          <span>/</span>
          <span className="text-[#23211f] truncate">{post.title}</span>
        </nav>

        <header className="space-y-4">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-[#8c6239]">
            {post.category}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] leading-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#797068]">
            <span className="inline-flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {post.authorName}</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Published {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""}
            </span>
            <span>Updated {new Date(post.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {post.readingTimeMin} min read</span>
          </div>
        </header>

        {/* Direct Answer Summary (AEO Section 21) */}
        {post.excerpt && (
          <div className="bg-[#f7f3ed] border-l-4 border-[#8c6239] rounded-r-2xl p-5 text-sm text-[#443e38]">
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
            <img src={post.featuredImage} alt={post.featuredImageAlt || post.title} className="w-full h-auto object-cover" />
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
          <Link href="/collections/hindu-god-photo-frames" className="px-3 py-1 rounded-full bg-white border border-[#e5ddd3]">Hindu God Frames</Link>
          <Link href="/collections/pooja-room-decor" className="px-3 py-1 rounded-full bg-white border border-[#e5ddd3]">Pooja Room Decor</Link>
          <Link href="/collections/gifts-under-1000" className="px-3 py-1 rounded-full bg-white border border-[#e5ddd3]">Gifts Under ₹1,000</Link>
          <Link href="/guides" className="px-3 py-1 rounded-full bg-white border border-[#e5ddd3]">All Buying Guides</Link>
        </div>
      </article>

      {recCards.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f] mb-6">
            Featured Frames Mentioned in This Guide
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {recCards.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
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
