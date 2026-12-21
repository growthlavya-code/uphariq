import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { PageHero } from "@/components/storefront/PageHero";
import { Calendar, Clock, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Uphariq Journal — Vastu, Devotional & Gifting Guides",
  description:
    "Read verified Uphariq guides on Hanuman Chalisa meanings, Neem Karoli Baba temples, Vastu office photo frames, and gifting inspiration.",
};

function optBlogImg(url: string | null, width = 640): string {
  if (!url) return "";
  if (!url.includes("cdn.shopify.com") || /[?&]width=\d+/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
}

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <StorefrontShell>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Journal" }]}
        eyebrow="Editorial, Vastu & Framing Guides"
        title="The Uphariq Journal"
        subtitle="In-depth spiritual meanings, Vastu room placement advice, desk styling ideas, and meaningful gifting guides."
        bgImage={posts[0]?.featuredImage || "/brand/hero-desktop.jpg"}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group bg-white rounded-[22px] border border-[#e5ddd3] overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col"
            >
              {post.featuredImage && (
                <Link href={`/blog/${post.slug}`} className="block aspect-[16/10] bg-[#f3efe9] overflow-hidden m-2 mb-0 rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={optBlogImg(post.featuredImage, 640)}
                    alt={post.featuredImageAlt || post.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-[11px] text-[#8c6239] font-semibold uppercase tracking-wider">
                    <span>{post.category}</span>
                    <span className="inline-flex items-center gap-1 text-[#797068] normal-case font-medium">
                      <Clock className="w-3 h-3" /> {post.readingTimeMin} min read
                    </span>
                  </div>
                  <Link href={`/blog/${post.slug}`}>
                    <h2 className="font-heading text-lg font-semibold text-[#23211f] mt-2 group-hover:text-[#8c6239] leading-snug">
                      {post.title}
                    </h2>
                  </Link>
                  <p className="text-xs text-[#5b534b] mt-2 line-clamp-3 leading-relaxed">{post.excerpt}</p>
                </div>

                <div className="pt-3 border-t border-[#f0eae2] flex items-center justify-between text-xs text-[#797068]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Editorial"}
                  </span>
                  <Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1 font-semibold text-[#96602c]">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
