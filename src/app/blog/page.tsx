import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { Calendar, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Uphariq Journal — Vastu, Devotional & Gifting Guides",
  description:
    "Read verified Uphariq guides on Hanuman Chalisa meanings, Neem Karoli Baba temples, Vastu office photo frames, and gifting inspiration.",
};

export default async function BlogIndexPage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 border-b border-[#e5ddd3] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Editorial & Guides</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] mt-1">
            The Uphariq Journal
          </h1>
          <p className="text-sm sm:text-base text-[#5b534b] mt-2 max-w-2xl">
            In-depth spiritual meanings, Vastu room placement advice, desk styling ideas, and meaningful gifting guides.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group bg-white rounded-2xl border border-[#e5ddd3] overflow-hidden hover:shadow-md transition-all flex flex-col"
            >
              {post.featuredImage && (
                <Link href={`/blog/${post.slug}`} className="block aspect-[16/10] bg-[#f3efe9] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 text-[11px] text-[#8c6239] font-medium">
                    <span>{post.category}</span>
                    <span className="inline-flex items-center gap-1 text-[#797068]">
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
                  <Link href={`/blog/${post.slug}`} className="font-semibold text-[#23211f]">
                    Read →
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
