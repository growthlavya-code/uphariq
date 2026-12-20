import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductDetailClient } from "@/components/storefront/ProductDetailClient";
import {
  buildProductJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  getSiteUrl,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { media: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (!product) return { title: "Product Not Found" };
  const siteUrl = getSiteUrl();
  const canonical = product.canonicalUrl || `${siteUrl}/products/${product.slug}`;
  return {
    title: product.seoTitle || product.title,
    description: product.seoDescription || product.shortDescription || product.title,
    alternates: { canonical },
    robots: product.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: product.seoTitle || product.title,
      description: product.seoDescription || product.shortDescription || product.title,
      url: canonical,
      images: product.media[0]?.url ? [{ url: product.media[0].url, alt: product.title }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      media: { orderBy: { position: "asc" } },
      variants: { orderBy: { position: "asc" } },
      faqs: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!product || product.status === "ARCHIVED") {
    // Check 301 redirect table if product slug was moved
    const rule = await prisma.redirectRule.findUnique({
      where: { sourcePath: `/products/${slug}` },
    });
    if (rule?.isActive && rule.targetPath) {
      redirect(rule.targetPath);
    }
    notFound();
  }

  const relatedRaw = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      id: { not: product.id },
      ...(product.categoryId ? { categoryId: product.categoryId } : {}),
    },
    take: 4,
    include: {
      category: { select: { name: true, slug: true } },
      media: { orderBy: { position: "asc" }, take: 2 },
      variants: { orderBy: { position: "asc" } },
    },
  });

  const serializedProduct = {
    ...product,
    regularPrice: Number(product.regularPrice),
    salePrice: product.salePrice ? Number(product.salePrice) : null,
    ratingAverage: Number(product.ratingAverage),
    specifications: (product.specifications as Record<string, string>) || null,
    personalizationConfig: (product.personalizationConfig as {
      enabled?: boolean;
      fields?: { key: string; label: string; maxLength?: number; extraPrice?: number; placeholder?: string }[];
    }) || null,
    variants: product.variants.map((v) => ({
      ...v,
      price: Number(v.price),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
    })),
    reviews: product.reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  const relatedProducts = relatedRaw.map((p) => ({
    ...p,
    regularPrice: Number(p.regularPrice),
    salePrice: p.salePrice ? Number(p.salePrice) : null,
    ratingAverage: Number(p.ratingAverage),
    variants: p.variants.map((v) => ({ ...v, price: Number(v.price) })),
  }));

  const productJsonLd = buildProductJsonLd(serializedProduct);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: "/" },
    { name: "Shop", url: "/shop" },
    ...(product.category ? [{ name: product.category.name, url: `/category/${product.category.slug}` }] : []),
    { name: product.title, url: `/products/${product.slug}` },
  ]);
  const faqJsonLd = product.faqs.length ? buildFaqJsonLd(product.faqs) : null;

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      )}
      <ProductDetailClient product={serializedProduct} relatedProducts={relatedProducts} />
    </StorefrontShell>
  );
}
