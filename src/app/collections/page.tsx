import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Collections — Devotional, Home Decor & Gifting",
  description: "Explore curated Uphariq art and gifting collections for Indian pooja rooms, living spaces, offices, and occasions.",
};

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
    include: {
      products: {
        take: 1,
        include: { product: { include: { media: { orderBy: { position: "asc" }, take: 1 } } } },
      },
      _count: { select: { products: true } },
    },
  });

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 border-b border-[#e5ddd3] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Curated Galleries</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] mt-1">
            Uphariq Collections
          </h1>
          <p className="text-sm sm:text-base text-[#5b534b] mt-2 max-w-2xl">
            From sacred Hindu deity frames to botanical wall art, gaming posters, and occasion gifts across India.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((c) => {
            const img = c.heroImage || c.products[0]?.product.media[0]?.url || "/brand/hero-desktop.jpg";
            return (
              <Link
                key={c.id}
                href={`/collections/${c.slug}`}
                className="group bg-white rounded-2xl border border-[#e5ddd3] overflow-hidden hover:shadow-lg transition-all flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#f3efe9] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={c.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#8c6239] font-semibold">
                      {c.collectionType} · {c._count.products} items
                    </span>
                    <h2 className="font-heading text-lg font-semibold text-[#23211f] mt-1 group-hover:text-[#8c6239]">
                      {c.title}
                    </h2>
                    {c.description && (
                      <p className="text-xs text-[#5b534b] mt-1.5 line-clamp-2">{c.description}</p>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-[#23211f] pt-2">Explore Collection →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </StorefrontShell>
  );
}
