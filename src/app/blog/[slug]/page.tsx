import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildBlogPostingJsonLd, buildBreadcrumbJsonLd, getSiteUrl } from "@/lib/seo";
import { Calendar, Clock, User } from "lucide-react";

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

  const recommended = await prisma.product.findMany({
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
  });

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

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <nav className="text-xs text-[#797068] mb-5 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#23211f]">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[#23211f]">Journal</Link>
          <span>/</span>
          <span className="text-[#23211f] truncate">{post.title}</span>
        </nav>

        <header className="space-y-4 mb-8">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-[#8c6239]">
            {post.category}
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] leading-tight">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#797068]">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> {post.authorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {post.readingTimeMin} min read
            </span>
          </div>
        </header>

        {post.featuredImage && (
          <div className="rounded-3xl overflow-hidden border border-[#e5ddd3] mb-10 bg-[#f3efe9]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.featuredImage} alt={post.featuredImageAlt || post.title} className="w-full h-auto object-cover" />
          </div>
        )}

        <div
          className="uphariq-prose bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-10"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />

        {post.authorBio && (
          <div className="mt-8 bg-[#f3efe9] rounded-2xl p-5 border border-[#e5ddd3] text-xs text-[#443e38]">
            <p className="font-semibold text-sm text-[#23211f] mb-1">About {post.authorName}</p>
            <p>{post.authorBio}</p>
          </div>
        )}
      </article>

      {recCards.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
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
    </StorefrontShell>
  );
}
