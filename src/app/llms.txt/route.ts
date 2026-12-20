import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const [products, collections, blogs] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE", noIndex: false },
      select: { title: true, slug: true, regularPrice: true, salePrice: true, sizeSummary: true },
      orderBy: { isBestSeller: "desc" },
      take: 30,
    }),
    prisma.collection.findMany({
      where: { isPublished: true, noIndex: false },
      select: { title: true, slug: true, description: true },
    }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED", noIndex: false },
      select: { title: true, slug: true },
      take: 15,
    }),
  ]);

  const md = [
    "# Uphariq",
    "> Uphariq Enterprises (Jodhpur, Rajasthan, India) crafts personalised photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings, and meaningful Indian gifts.",
    "",
    "## Store Facts",
    `- Website: ${siteUrl}`,
    "- Support: Uphariq@gmail.com | +91 9166279396",
    "- Dispatch Origin: Jodhpur, Rajasthan 342005, India",
    "- Shipping: Pan-India delivery in 3–7 business days; free shipping on orders above ₹499.",
    "- Returns: 7-day return or replacement for damaged or incorrect deliveries.",
    "",
    "## Key Collections",
    ...collections.map((c) => `- [${c.title}](${siteUrl}/collections/${c.slug}): ${c.description || c.title}`),
    "",
    "## Live Catalog Products",
    ...products.map(
      (p) =>
        `- [${p.title}](${siteUrl}/products/${p.slug}) — Starting ₹${Number(p.salePrice || p.regularPrice)} (${p.sizeSummary || "8x12 & 12x18 inch"})`
    ),
    "",
    "## Buying & Spiritual Guides",
    ...blogs.map((b) => `- [${b.title}](${siteUrl}/blog/${b.slug})`),
    "",
    "## Policies",
    `- [Shipping Policy](${siteUrl}/shipping-policy)`,
    `- [Return & Refund Policy](${siteUrl}/return-and-refund-policy)`,
    `- [Privacy Policy](${siteUrl}/privacy-policy)`,
    `- [Terms & Conditions](${siteUrl}/terms-and-conditions)`,
  ].join("\n");

  return new NextResponse(md, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
