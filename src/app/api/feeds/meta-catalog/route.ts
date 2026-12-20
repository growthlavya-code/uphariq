import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Facebook & Instagram Commerce Catalog Feed (CSV / JSON)
 * Uses exact variant SKUs matching Meta Pixel & Conversions API content_ids.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const format = url.searchParams.get("format") || "csv";
  const siteUrl = getSiteUrl();

  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", noIndex: false },
    include: {
      category: true,
      media: { orderBy: { position: "asc" } },
      variants: { orderBy: { position: "asc" } },
    },
  });

  const rows = products.flatMap((p) =>
    p.variants.map((v) => ({
      id: v.sku,
      item_group_id: p.id,
      title: `${p.title} (${v.title})`.slice(0, 150),
      description: p.shortDescription || p.title,
      availability: v.isAvailable && v.stockQuantity > 0 ? "in stock" : "out of stock",
      condition: "new",
      price: `${Number(v.price).toFixed(2)} INR`,
      link: `${siteUrl}/products/${p.slug}?variant=${v.sku}`,
      image_link: v.imageUrl || p.media[0]?.url || "",
      brand: p.brand,
      google_product_category: p.googleProductCategory || "Home & Garden > Decor > Picture Frames",
      product_type: p.category?.name || "Wall Art & Photo Frames",
    }))
  );

  if (format === "json") {
    return NextResponse.json({ count: rows.length, items: rows });
  }

  const header = "id,item_group_id,title,description,availability,condition,price,link,image_link,brand,google_product_category,product_type\n";
  const csv = rows
    .map((r) =>
      [
        r.id,
        r.item_group_id,
        `"${r.title.replace(/"/g, '""')}"`,
        `"${r.description.replace(/"/g, '""')}"`,
        r.availability,
        r.condition,
        r.price,
        r.link,
        r.image_link,
        `"${r.brand}"`,
        `"${r.google_product_category}"`,
        `"${r.product_type}"`,
      ].join(",")
    )
    .join("\n");

  return new NextResponse(header + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="uphariq-meta-catalog.csv"',
    },
  });
}
