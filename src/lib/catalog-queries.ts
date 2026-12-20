import { prisma } from "./prisma";
import type { ProductCardData } from "@/components/storefront/ProductCard";

export async function getCatalogData(opts?: {
  categorySlug?: string;
  collectionSlug?: string;
  onlyBestSellers?: boolean;
  onlyNewArrivals?: boolean;
  onlyOffers?: boolean;
}): Promise<{ products: ProductCardData[]; categories: { slug: string; name: string }[] }> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = { status: "ACTIVE" };
  if (opts?.categorySlug) where.category = { slug: opts.categorySlug };
  if (opts?.collectionSlug) where.collections = { some: { collection: { slug: opts.collectionSlug } } };
  if (opts?.onlyBestSellers) where.isBestSeller = true;
  if (opts?.onlyNewArrivals) where.isNewArrival = true;
  if (opts?.onlyOffers) where.salePrice = { not: null };

  const [rows, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        category: { select: { name: true, slug: true } },
        media: { orderBy: { position: "asc" }, take: 2 },
        variants: { orderBy: { position: "asc" } },
      },
    }),
    prisma.category.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, name: true },
    }),
  ]);

  const products: ProductCardData[] = rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    shortDescription: p.shortDescription,
    regularPrice: Number(p.regularPrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    sizeSummary: p.sizeSummary,
    category: p.category,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    ratingAverage: Number(p.ratingAverage),
    reviewCount: p.reviewCount,
    media: p.media,
    variants: p.variants.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku,
      price: Number(v.price),
      stockQuantity: v.stockQuantity,
      isAvailable: v.isAvailable,
    })),
  }));

  return { products, categories };
}
