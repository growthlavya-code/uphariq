import React from "react";
import Link from "next/link";
import { ArrowRight, Star, CheckCircle2, Calendar } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { MotionHero } from "@/components/storefront/MotionHero";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildFaqJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sections, collections, featuredProducts, blogs, globalFaqs, reviews] = await Promise.all([
    prisma.homepageSection.findMany({
      where: { isVisible: true, status: "PUBLISHED" },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.collection.findMany({
      where: { isPublished: true, isFeatured: true },
      orderBy: { sortOrder: "asc" },
      take: 6,
      include: {
        products: {
          take: 1,
          include: { product: { include: { media: { orderBy: { position: "asc" }, take: 1 } } } },
        },
        _count: { select: { products: true } },
      },
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      orderBy: [{ isBestSeller: "desc" }, { isFeatured: "desc" }],
      take: 8,
      include: {
        category: { select: { name: true, slug: true } },
        media: { orderBy: { position: "asc" }, take: 2 },
        variants: { orderBy: { position: "asc" } },
      },
    }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    prisma.productFaq.findMany({
      where: { scope: "GLOBAL", isPublished: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.review.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const byKey = new Map(sections.map((s) => [s.key, s]));
  const hero = byKey.get("hero-banner");
  const heroCfg = (hero?.config as Record<string, string>) || {};
  const trust = byKey.get("trust-pillars");
  const trustItems = ((trust?.config as { items?: { title: string; desc: string }[] })?.items) || [];
  const story = byKey.get("brand-story");
  const storyCfg = (story?.config as Record<string, string>) || {};
  const spaces = byKey.get("space-guide");
  const spaceItems = ((spaces?.config as { spaces?: { title: string; desc: string; href: string; image: string }[] })?.spaces) || [];
  const occasions = byKey.get("occasion-gifts");
  const occasionItems = ((occasions?.config as { occasions?: { title: string; desc: string; href: string }[] })?.occasions) || [];

  const serializedProducts = featuredProducts.map((p) => ({
    ...p,
    regularPrice: Number(p.regularPrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    ratingAverage: Number(p.ratingAverage),
    variants: p.variants.map((v) => ({ ...v, price: Number(v.price) })),
  }));

  const faqJsonLd = globalFaqs.length ? buildFaqJsonLd(globalFaqs) : null;

  return (
    <StorefrontShell>
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* 1. CMS Hero Banner */}
      {hero && (
        <MotionHero
          title={hero.title}
          subtitle={hero.subtitle || ""}
          desktopBanner={heroCfg.desktopBanner || "/brand/hero-desktop.jpg"}
          ctaText={heroCfg.ctaText || "Shop Personalised Gifts"}
          ctaHref={heroCfg.ctaHref || "/shop"}
          secondaryCtaText={heroCfg.secondaryCtaText || "Explore Collections"}
          secondaryCtaHref={heroCfg.secondaryCtaHref || "/collections"}
        />
      )}

      {/* 2. Featured Art & Gift Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
              Curated Categories
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
              Explore Uphariq Art & Gift Collections
            </h2>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#23211f] hover:text-[#8c6239]"
          >
            View All Collections <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((c) => {
            const cover =
              c.heroImage || c.products[0]?.product.media[0]?.url || "/brand/hero-desktop.jpg";
            return (
              <Link
                key={c.id}
                href={`/collections/${c.slug}`}
                className="group relative rounded-2xl overflow-hidden bg-[#23211f] aspect-[4/3] flex items-end p-6 shadow-sm hover:shadow-xl transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover}
                  alt={c.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="relative z-10 text-white">
                  <p className="text-[11px] uppercase tracking-widest text-[#e1c3a5]">
                    {c._count.products} Designs
                  </p>
                  <h3 className="font-heading text-xl font-semibold mt-0.5">{c.title}</h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Best-Selling Frames */}
      <section className="bg-white border-y border-[#e5ddd3] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
                Most Loved Across India
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
                Spiritual & Personalised Wall Frames
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#23211f] hover:text-[#8c6239]"
            >
              Browse All 24 Designs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {serializedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Why Customers Trust Uphariq */}
      {trustItems.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
              {trust?.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5b534b] mt-2">{trust?.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {trustItems.map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 border border-[#e9e2d9] flex items-start gap-3.5"
              >
                <CheckCircle2 className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-heading font-semibold text-base text-[#23211f]">{item.title}</h3>
                  <p className="text-sm text-[#5b534b] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Brand Story */}
      {story && (
        <section className="bg-[#23211f] text-[#f3efe9] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.22em] text-[#d4b08c]">Our Philosophy</p>
              <h2 className="font-editorial text-3xl sm:text-5xl font-semibold leading-tight text-white">
                {story.title}
              </h2>
              <p className="text-base text-[#d9cfc3] leading-relaxed">{storyCfg.body}</p>
              <p className="font-editorial italic text-xl text-[#e1c3a5]">{story.subtitle}</p>
              <Link
                href={storyCfg.ctaHref || "/about-us"}
                className="inline-flex items-center gap-2 bg-[#faf8f5] text-[#23211f] px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#e7dfd5]"
              >
                {storyCfg.ctaText || "About Uphariq"} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-[#3d3731] aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={storyCfg.image || "/brand/hero-desktop.jpg"}
                  alt="Uphariq Framed Wall Art in an Indian Living Room"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Perfect For Every Space */}
      {spaceItems.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
              Shop By Room
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
              {spaces?.title}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {spaceItems.map((sp, i) => (
              <Link
                key={i}
                href={sp.href}
                className="group bg-white rounded-2xl border border-[#e9e2d9] overflow-hidden hover:shadow-md transition-all"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#f3efe9]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sp.image}
                    alt={sp.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-heading font-semibold text-base text-[#23211f] group-hover:text-[#8c6239]">
                    {sp.title}
                  </h3>
                  <p className="text-xs text-[#5b534b] mt-1 leading-relaxed">{sp.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 7. Occasion Gifting */}
      {occasionItems.length > 0 && (
        <section className="bg-[#f3efe9] border-y border-[#e5ddd3] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
                {occasions?.title}
              </h2>
              <p className="text-sm text-[#5b534b] mt-2">{occasions?.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {occasionItems.map((occ, i) => (
                <Link
                  key={i}
                  href={occ.href}
                  className="bg-white rounded-2xl p-6 border border-[#e5ddd3] hover:border-[#23211f] transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-heading font-semibold text-base text-[#23211f]">{occ.title}</h3>
                    <p className="text-xs text-[#5b534b] mt-2 leading-relaxed">{occ.desc}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#8c6239] inline-flex items-center gap-1">
                    Explore Gifts <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Authentic Customer Stories */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
              Verified Customer Stories
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
              What Our Customers Say
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <blockquote
                key={r.id}
                className="bg-white rounded-2xl p-6 border border-[#e5ddd3] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex text-[#c48b3b]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#443e38] leading-relaxed">&ldquo;{r.body}&rdquo;</p>
                </div>
                <footer className="pt-3 border-t border-[#f0eae2]">
                  <p className="text-sm font-semibold text-[#23211f]">{r.authorName}</p>
                  <p className="text-xs text-[#797068]">{r.authorCity || "India"}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* 9. Latest From the Uphariq Blog */}
      {blogs.length > 0 && (
        <section className="bg-white border-t border-[#e5ddd3] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
                  Guides & Inspiration
                </p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
                  Latest From the Uphariq Journal
                </h2>
              </div>
              <Link href="/blog" className="text-sm font-medium text-[#23211f] hover:text-[#8c6239] inline-flex items-center gap-1">
                All Articles <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map((b) => (
                <Link
                  key={b.id}
                  href={`/blog/${b.slug}`}
                  className="group rounded-2xl border border-[#e9e2d9] overflow-hidden bg-[#faf8f5] hover:shadow-md transition-all flex flex-col"
                >
                  {b.featuredImage && (
                    <div className="aspect-[16/10] overflow-hidden bg-[#f3efe9]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.featuredImage}
                        alt={b.featuredImageAlt || b.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#8c6239] font-medium flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {b.category} · {b.readingTimeMin} min read
                      </p>
                      <h3 className="font-heading font-semibold text-base text-[#23211f] mt-1.5 line-clamp-2 group-hover:text-[#8c6239]">
                        {b.title}
                      </h3>
                      <p className="text-xs text-[#5b534b] mt-2 line-clamp-2">{b.excerpt}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#23211f]">Read Guide →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. Global FAQs */}
      {globalFaqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-10">
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {globalFaqs.map((faq) => (
              <details
                key={faq.id}
                className="group bg-white border border-[#e5ddd3] rounded-2xl p-5 open:shadow-sm"
              >
                <summary className="cursor-pointer list-none font-heading font-medium text-sm sm:text-base text-[#23211f] flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-[#8c6239] text-lg group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 text-sm text-[#544c44] leading-relaxed">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </StorefrontShell>
  );
}
