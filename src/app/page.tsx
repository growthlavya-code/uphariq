import React from "react";
import Link from "next/link";
import { ArrowRight, Star, CheckCircle2, Calendar, Sparkles, Gift, Compass } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { MotionHero } from "@/components/storefront/MotionHero";
import { ProductCard } from "@/components/storefront/ProductCard";
import { buildFaqJsonLd, buildWebPageJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [sections, categories, collections, bestSellers, newArrivals, blogs, globalFaqs, reviews] =
    await Promise.all([
      prisma.homepageSection.findMany({
        where: { isVisible: true, status: "PUBLISHED" },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.category.findMany({
        where: { isPublished: true, parentId: null },
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: true } } },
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
        where: { status: "ACTIVE", isBestSeller: true },
        take: 4,
        include: {
          category: { select: { name: true, slug: true } },
          media: { orderBy: { position: "asc" }, take: 2 },
          variants: { orderBy: { position: "asc" } },
        },
      }),
      prisma.product.findMany({
        where: { status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        take: 4,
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

  const serialize = (list: typeof bestSellers) =>
    list.map((p) => ({
      ...p,
      regularPrice: Number(p.regularPrice),
      salePrice: p.salePrice ? Number(p.salePrice) : null,
      ratingAverage: Number(p.ratingAverage),
      variants: p.variants.map((v) => ({ ...v, price: Number(v.price) })),
    }));

  const bestSellerCards = serialize(bestSellers);
  const newArrivalCards = serialize(newArrivals);
  const faqJsonLd = globalFaqs.length ? buildFaqJsonLd(globalFaqs) : null;
  const webPageJsonLd = buildWebPageJsonLd({
    name: "Uphariq — Personalised Photo Frames, Divine Wall Art & Gifts Online India",
    description:
      "Shop 300 GSM matte-laminated photo frames, Hindu devotional art, pooja room decor, and personalised gifts dispatched from Jodhpur across India.",
    path: "/",
  });

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}

      {/* 1 & 2. Hero Banner + Clear Brand Positioning + Main Shopping CTA */}
      {hero && (
        <MotionHero
          title={hero.title}
          subtitle={hero.subtitle || ""}
          desktopBanner={heroCfg.desktopBanner || "/brand/hero-desktop.jpg"}
          ctaText={heroCfg.ctaText || "Shop Personalised Gifts"}
          ctaHref={heroCfg.ctaHref || "/shop"}
          secondaryCtaText="Try Gift Finder"
          secondaryCtaHref="/gift-finder"
        />
      )}

      {/* 3. Shop by Category — Highlighted Frosted Glass Island */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <section className="rounded-[32px] bg-white/80 backdrop-blur-xl border border-white/95 shadow-[0_20px_52px_-20px_rgba(24,28,34,0.09)] p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8c6239]">Browse Departments</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#181c22] mt-1">
                Shop by Category
              </h2>
            </div>
            <Link href="/shop" className="text-xs font-semibold text-[#784a1e] bg-white/80 border border-[#96602c]/35 px-4 py-2 rounded-full hover:bg-[#96602c] hover:text-white inline-flex items-center gap-1.5 transition-all">
              All Products <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group bg-white/85 backdrop-blur-md rounded-2xl border border-[#ece4d9] p-5 hover:-translate-y-1 hover:shadow-md hover:border-[#96602c]/40 transition-all flex flex-col justify-between gap-2"
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#8c6239] font-semibold">
                    {cat._count.products} Designs
                  </p>
                  <h3 className="font-heading font-semibold text-base text-[#181c22] mt-1 group-hover:text-[#8c6239]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5b534b] mt-1 line-clamp-2">{cat.description}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#784a1e] pt-1">Explore <ArrowRight className="w-3 h-3" /></span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Shop by Occasion — Highlighted Champagne Glass Island */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <section className="rounded-[32px] bg-gradient-to-br from-[#fbf7f0] to-[#f0e5d6] border border-white/90 shadow-[0_20px_50px_-22px_rgba(120,74,30,0.14)] p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8c6239]">Meaningful Celebrations</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#181c22] mt-1">
                Shop by Occasion
              </h2>
            </div>
            <Link href="/gift-finder" className="inline-flex items-center gap-1.5 text-xs font-semibold bg-gradient-to-r from-[#a66d35] to-[#83501f] text-white px-5 py-2.5 rounded-full shadow-sm hover:-translate-y-0.5 transition-all">
              <Compass className="w-3.5 h-3.5" /> Interactive Gift Finder
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { title: "Birthday Gifts", href: "/collections/birthday-gifts" },
              { title: "Anniversary Gifts", href: "/collections/anniversary-gifts" },
              { title: "Wedding Gifts", href: "/collections/wedding-gifts" },
              { title: "Housewarming", href: "/collections/housewarming-gifts" },
              { title: "Diwali Gifts", href: "/collections/diwali-gifts" },
              { title: "Raksha Bandhan", href: "/collections/raksha-bandhan-gifts" },
            ].map((occ) => (
              <Link
                key={occ.href}
                href={occ.href}
                className="bg-white/75 backdrop-blur-md rounded-2xl p-4 border border-white/90 hover:bg-white hover:-translate-y-1 text-center transition-all shadow-xs"
              >
                <p className="font-heading font-semibold text-sm text-[#181c22]">{occ.title}</p>
                <p className="text-[11px] text-[#8c6239] font-medium mt-1">View Ideas →</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* 5. Best Sellers — Clean Airy Gallery Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8c6239]">Curated Favorites</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#181c22] mt-1">
              Best Sellers
            </h2>
          </div>
          <Link href="/best-sellers" className="text-xs font-semibold text-[#784a1e] bg-white/80 border border-[#96602c]/35 px-4 py-2 rounded-full hover:bg-[#96602c] hover:text-white inline-flex items-center gap-1.5 transition-all">
            All Best Sellers <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellerCards.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 6. Featured Collections — Obsidian Smoked-Glass Spotlight Island */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <section className="rounded-[32px] bg-gradient-to-br from-[#171c23] to-[#0f1318] text-white border border-white/10 shadow-[0_28px_64px_-20px_rgba(12,16,22,0.45)] p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0cb85]">Curated Galleries</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-white mt-1">
                Featured Collections
              </h2>
            </div>
            <Link href="/collections" className="text-xs font-semibold text-white bg-white/12 backdrop-blur-md border border-white/25 px-4 py-2 rounded-full hover:bg-white hover:text-[#181c22] inline-flex items-center gap-1.5 transition-all">
              All Collections <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((c) => {
              const cover = c.heroImage || c.products[0]?.product.media[0]?.url || "/brand/hero-desktop.jpg";
              return (
                <Link
                  key={c.id}
                  href={`/collections/${c.slug}`}
                  className="group relative rounded-3xl overflow-hidden bg-[#23211f] aspect-[4/3] flex items-end p-4 border border-white/15 shadow-md hover:-translate-y-1.5 transition-all"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cover}
                    alt={c.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <div className="relative z-10 w-full bg-[#161b22]/60 backdrop-blur-xl border border-white/20 rounded-2xl px-4 py-3 text-white flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10.5px] uppercase tracking-widest text-[#f0cb85]">{c._count.products} Designs</p>
                      <h3 className="font-heading text-base font-semibold mt-0.5">{c.title}</h3>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-[#181c22] transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* 7. Shop by Budget */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-xl mx-auto mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Transparent INR Tiers</p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
            Shop by Budget
          </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Gifts Under ₹500", sub: "300 GSM matte posters & prints", href: "/collections/gifts-under-500" },
            { label: "Gifts Under ₹1,000", sub: "8×12 & 12×18 ready-to-hang frames", href: "/collections/gifts-under-1000" },
            { label: "Gifts Under ₹2,000", sub: "Curated frames & pair bundles", href: "/collections/gifts-under-2000" },
            { label: "Premium Framed Gifts", sub: "Large 12×18 prints & custom plaques", href: "/collections/premium-gifts" },
          ].map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className="bg-white rounded-2xl border border-[#e5ddd3] p-5 hover:border-[#23211f] transition-colors"
            >
              <p className="font-heading font-semibold text-base text-[#23211f]">{b.label}</p>
              <p className="text-xs text-[#5b534b] mt-1">{b.sub}</p>
              <span className="inline-block text-xs font-semibold text-[#8c6239] mt-3">Browse Tier →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. New Arrivals */}
      <section className="bg-white border-y border-[#e5ddd3] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Latest Releases</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
                New Arrivals
              </h2>
            </div>
            <Link href="/new-arrivals" className="text-sm font-medium text-[#23211f] hover:text-[#8c6239] inline-flex items-center gap-1">
              View All New <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivalCards.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 9. Shop by Recipient */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Thoughtful Matching</p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
            Shop by Recipient
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "For Parents", href: "/collections/gifts-for-parents" },
            { label: "For Couples", href: "/collections/gifts-for-couples" },
            { label: "For Him", href: "/collections/gifts-for-him" },
            { label: "For Her", href: "/collections/gifts-for-her" },
            { label: "For Friends", href: "/collections/gifts-for-friends" },
            { label: "For Employees", href: "/collections/gifts-for-employees" },
          ].map((r) => (
            <Link
              key={r.href}
              href={r.href}
              className="bg-white rounded-2xl p-4 border border-[#e5ddd3] hover:border-[#23211f] text-center"
            >
              <p className="font-heading font-semibold text-sm text-[#23211f]">{r.label}</p>
              <p className="text-[11px] text-[#797068] mt-1">Curated Picks →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 10 & 11. Personalized Products Spotlight + Promotional Campaign */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#f3efe9] border border-[#e5ddd3] rounded-3xl p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239] inline-flex items-center gap-1.5">
              <Gift className="w-4 h-4" /> Personalised Frames
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#23211f]">
              Add a Blessing Note or Custom Engraved Plaque
            </h2>
            <p className="text-sm text-[#544c44] leading-relaxed">
              Every eligible Uphariq frame includes a complimentary printed gift message card, plus an optional engraved name &amp; milestone date plaque (+₹99 clearly shown before checkout).
            </p>
          </div>
          <div>
            <Link href="/collections/personalized-gifts" className="inline-flex items-center gap-2 bg-[#23211f] text-white px-6 py-3 rounded-full text-xs font-semibold">
              Explore Personalised Gifts <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-[#23211f] text-[#faf8f5] rounded-3xl p-8 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4b08c] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" /> Active Store Offer
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-white">
              Buy 2+ Frames &amp; Save 15% Automatically
            </h2>
            <p className="text-sm text-[#d9cfc3] leading-relaxed">
              Building a gallery wall or gifting for a family milestone? Automatic 15% multi-frame savings apply in your bag alongside free pan-India shipping above ₹499.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/offers" className="inline-flex items-center gap-2 bg-[#d4b08c] text-[#23211f] px-6 py-3 rounded-full text-xs font-semibold">
              View Active Offers
            </Link>
            <Link href="/corporate-gifting" className="inline-flex items-center gap-2 border border-[#5a5149] text-white px-5 py-3 rounded-full text-xs font-semibold">
              Bulk / Corporate Quotes
            </Link>
          </div>
        </div>
      </section>

      {/* 12. Verified Brand Advantages */}
      {trustItems.length > 0 && (
        <section className="bg-white border-y border-[#e5ddd3] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
                Why Customers Trust Uphariq
              </h2>
              <p className="text-sm text-[#5b534b] mt-2">Real materials, transparent pricing, and careful Jodhpur dispatch.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {trustItems.map((item, i) => (
                <div key={i} className="bg-[#faf8f5] rounded-2xl p-5 border border-[#e9e2d9] flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-heading font-semibold text-sm text-[#23211f]">{item.title}</h3>
                    <p className="text-xs text-[#5b534b] mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 13. Genuine Customer Reviews */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Verified Stories</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
              Genuine Customer Reviews
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <blockquote key={r.id} className="bg-white rounded-2xl p-6 border border-[#e5ddd3] flex flex-col justify-between gap-4">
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

      {/* 14. Featured Buying Guides & Journal */}
      {blogs.length > 0 && (
        <section className="bg-white border-y border-[#e5ddd3] py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Buying Research &amp; Vastu</p>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mt-1">
                  Featured Buying Guides
                </h2>
              </div>
              <Link href="/guides" className="text-sm font-medium text-[#23211f] hover:text-[#8c6239] inline-flex items-center gap-1">
                Buying Guide Hub <ArrowRight className="w-4 h-4" />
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
                      <img src={b.featuredImage} alt={b.featuredImageAlt || b.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-[#8c6239] font-medium flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" /> {b.category} · {b.readingTimeMin} min read
                      </p>
                      <h3 className="font-heading font-semibold text-base text-[#23211f] mt-1 line-clamp-2 group-hover:text-[#8c6239]">
                        {b.title}
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-[#23211f]">Read Guide →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 15. Short Explanation of Uphariq (GEO Brand Entity Block) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">About Uphariq</p>
        <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
          {story?.title || "More Than Gifts, Pieces With Meaning"}
        </h2>
        <p className="text-sm sm:text-base text-[#544c44] leading-relaxed max-w-3xl mx-auto">
          {storyCfg.body ||
            "Uphariq Enterprises (Jodhpur, Rajasthan) designs and dispatches 300 GSM matte-laminated devotional wall art, botanical framed paintings, motivational quote frames, and personalised photo gifts for Indian families across every major city."}
        </p>
        <div className="pt-2 flex justify-center gap-4 text-xs font-semibold">
          <Link href="/about-us" className="underline underline-offset-4 text-[#23211f]">Read Our Story</Link>
          <Link href="/cities" className="underline underline-offset-4 text-[#8c6239]">Pan-India Delivery Guide</Link>
        </div>
      </section>

      {/* 16. Relevant FAQs */}
      {globalFaqs.length > 0 && (
        <section className="bg-white border-t border-[#e5ddd3] py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-editorial text-3xl font-semibold text-[#23211f] text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="space-y-3">
              {globalFaqs.map((faq) => (
                <details key={faq.id} className="group bg-[#faf8f5] border border-[#e5ddd3] rounded-2xl p-5">
                  <summary className="cursor-pointer list-none font-heading font-medium text-sm sm:text-base text-[#23211f] flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="text-[#8c6239] text-lg group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="mt-3 text-sm text-[#544c44] leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
            <p className="text-center mt-6 text-xs text-[#797068]">
              Have more questions? Visit the{" "}
              <Link href="/help-center" className="underline text-[#23211f] font-semibold">
                Uphariq Help Center
              </Link>
              .
            </p>
          </div>
        </section>
      )}
    </StorefrontShell>
  );
}
