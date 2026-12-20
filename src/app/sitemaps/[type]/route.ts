import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ type: string }> }
) {
  const { type } = await context.params;
  const siteUrl = getSiteUrl();

  if (type === "products.xml") {
    const products = await prisma.product.findMany({
      where: { status: "ACTIVE", noIndex: false },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${products
  .map(
    (p) => `  <url>
    <loc>${siteUrl}/products/${escXml(p.slug)}</loc>
    <lastmod>${p.updatedAt.toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  if (type === "categories.xml") {
    const categories = await prisma.category.findMany({
      where: { isPublished: true, noIndex: false },
      select: { slug: true, updatedAt: true, parent: { select: { slug: true } } },
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${categories
  .map(
    (c) => `  <url>
    <loc>${siteUrl}/categories/${c.parent ? `${escXml(c.parent.slug)}/` : ""}${escXml(c.slug)}</loc>
    <lastmod>${c.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  if (type === "collections.xml") {
    const collections = await prisma.collection.findMany({
      where: { isPublished: true, noIndex: false },
      select: { slug: true, updatedAt: true },
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${collections
  .map(
    (c) => `  <url>
    <loc>${siteUrl}/collections/${escXml(c.slug)}</loc>
    <lastmod>${c.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  if (type === "blogs.xml") {
    const blogs = await prisma.blogPost.findMany({
      where: { status: "PUBLISHED", noIndex: false },
      select: { slug: true, updatedAt: true },
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/blog</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <priority>0.7</priority>
  </url>
${blogs
  .map(
    (b) => `  <url>
    <loc>${siteUrl}/blog/${escXml(b.slug)}</loc>
    <lastmod>${b.updatedAt.toISOString()}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  if (type === "pages.xml") {
    const pages = await prisma.contentPage.findMany({
      where: { isPublished: true, noIndex: false },
      select: { slug: true, updatedAt: true },
    });
    const staticPublic = ["", "/shop", "/products", "/collections", "/new-arrivals", "/best-sellers", "/offers", "/guides", "/gift-finder", "/corporate-gifting", "/help-center", "/cities", "/international-gifting", "/faqs", "/contact-us"];
    const now = new Date().toISOString();
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPublic
  .map(
    (p) => `  <url>
    <loc>${siteUrl}${p}</loc>
    <lastmod>${now}</lastmod>
    <priority>${p === "" ? "1.0" : "0.7"}</priority>
  </url>`
  )
  .join("\n")}
${pages
  .map(
    (p) => `  <url>
    <loc>${siteUrl}/${escXml(p.slug)}</loc>
    <lastmod>${p.updatedAt.toISOString()}</lastmod>
    <priority>0.5</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  if (type === "images.xml") {
    const products = await prisma.product.findMany({
      where: { status: "ACTIVE", noIndex: false },
      select: { slug: true, title: true, media: { select: { url: true, altText: true } } },
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${products
  .map(
    (p) => `  <url>
    <loc>${siteUrl}/products/${escXml(p.slug)}</loc>
${p.media
  .map(
    (m) => `    <image:image>
      <image:loc>${escXml(m.url)}</image:loc>
      <image:title>${escXml(m.altText || p.title)}</image:title>
    </image:image>`
  )
  .join("\n")}
  </url>`
  )
  .join("\n")}
</urlset>`;
    return new NextResponse(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
  }

  return NextResponse.json({ error: "Unknown sitemap type" }, { status: 404 });
}
