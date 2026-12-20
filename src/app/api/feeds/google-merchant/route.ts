import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Live Google Merchant Center Product Feed (RSS 2.0 XML or CSV)
 * Synced directly with live DB variants, prices, availability, and real GTIN/MPN (never fabricated).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const format = url.searchParams.get("format") || "xml";
  const siteUrl = getSiteUrl();

  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", noIndex: false },
    include: {
      category: true,
      media: { orderBy: { position: "asc" } },
      variants: { orderBy: { position: "asc" } },
    },
  });

  if (format === "csv") {
    const header =
      "id,item_group_id,title,description,link,image_link,availability,price,sale_price,condition,brand,mpn,gtin,identifier_exists,google_product_category,product_type,size,color,shipping_weight\n";
    const rows: string[] = [];
    for (const p of products) {
      const primaryImg = p.media[0]?.url || "";
      for (const v of p.variants) {
        const inStock = v.isAvailable && v.stockQuantity > 0;
        const price = v.compareAtPrice && Number(v.compareAtPrice) > Number(v.price) ? Number(v.compareAtPrice) : Number(v.price);
        const salePrice = v.compareAtPrice && Number(v.compareAtPrice) > Number(v.price) ? `${Number(v.price).toFixed(2)} INR` : "";
        const gtin = v.barcodeGtin || p.barcodeGtin || "";
        rows.push(
          [
            v.sku,
            p.id,
            `"${`${p.title} - ${v.title}`.replace(/"/g, '""').slice(0, 150)}"`,
            `"${(p.shortDescription || p.title).replace(/"/g, '""')}"`,
            `${siteUrl}/products/${p.slug}?variant=${v.sku}`,
            v.imageUrl || primaryImg,
            inStock ? "in_stock" : "out_of_stock",
            `${price.toFixed(2)} INR`,
            salePrice,
            "new",
            `"${p.brand}"`,
            v.sku,
            gtin,
            gtin ? "yes" : "no",
            `"${p.googleProductCategory || "Home & Garden > Decor > Picture Frames"}"`,
            `"${p.category?.name || p.productType || "Photo Frames"}"`,
            `"${v.option1Value || ""}"`,
            `"${p.color || "Black"}"`,
            `${v.weightGrams || p.weightGrams} g`,
          ].join(",")
        );
      }
    }
    return new NextResponse(header + rows.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'inline; filename="uphariq-google-merchant-feed.csv"',
      },
    });
  }

  const itemsXml: string[] = [];
  for (const p of products) {
    const primaryImg = p.media[0]?.url || "";
    const additionalImgs = p.media.slice(1, 6).map((m) => m.url);

    for (const v of p.variants) {
      const inStock = v.isAvailable && v.stockQuantity > 0;
      const compareNum = v.compareAtPrice ? Number(v.compareAtPrice) : 0;
      const priceNum = Number(v.price);
      const listPrice = compareNum > priceNum ? compareNum : priceNum;
      const hasSale = compareNum > priceNum;
      const gtin = v.barcodeGtin || p.barcodeGtin || "";

      itemsXml.push(`    <item>
      <g:id>${esc(v.sku)}</g:id>
      <g:item_group_id>${esc(p.id)}</g:item_group_id>
      <g:title>${esc(`${p.title} (${v.title})`.slice(0, 150))}</g:title>
      <g:description>${esc(p.shortDescription || p.title)}</g:description>
      <g:link>${esc(`${siteUrl}/products/${p.slug}?variant=${v.sku}`)}</g:link>
      <g:image_link>${esc(v.imageUrl || primaryImg)}</g:image_link>
${additionalImgs.map((im) => `      <g:additional_image_link>${esc(im)}</g:additional_image_link>`).join("\n")}
      <g:availability>${inStock ? "in_stock" : "out_of_stock"}</g:availability>
      <g:price>${listPrice.toFixed(2)} INR</g:price>
${hasSale ? `      <g:sale_price>${priceNum.toFixed(2)} INR</g:sale_price>` : ""}
      <g:condition>new</g:condition>
      <g:brand>${esc(p.brand)}</g:brand>
      <g:mpn>${esc(v.sku)}</g:mpn>
${gtin ? `      <g:gtin>${esc(gtin)}</g:gtin>` : `      <g:identifier_exists>no</g:identifier_exists>`}
      <g:google_product_category>${esc(p.googleProductCategory || "Home & Garden > Decor > Picture Frames")}</g:google_product_category>
      <g:product_type>${esc(p.category?.name || p.productType || "Photo Frames")}</g:product_type>
${v.option1Value ? `      <g:size>${esc(v.option1Value)}</g:size>` : ""}
      <g:color>${esc(p.color || "Black")}</g:color>
      <g:shipping_weight>${v.weightGrams || p.weightGrams} g</g:shipping_weight>
      <g:shipping>
        <g:country>IN</g:country>
        <g:service>Standard Pan-India Delivery</g:service>
        <g:price>${priceNum >= 499 ? "0.00 INR" : "69.00 INR"}</g:price>
      </g:shipping>
    </item>`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Uphariq Product Catalog Feed</title>
    <link>${esc(siteUrl)}</link>
    <description>Live Google Merchant Center product feed for Uphariq India</description>
${itemsXml.join("\n")}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
