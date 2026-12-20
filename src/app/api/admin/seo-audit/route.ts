import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("seo:read");
    const [products, categories, collections, blogs, pages, redirects, keywords] = await Promise.all([
      prisma.product.findMany({ include: { media: true, variants: true, faqs: true } }),
      prisma.category.findMany(),
      prisma.collection.findMany(),
      prisma.blogPost.findMany(),
      prisma.contentPage.findMany(),
      prisma.redirectRule.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.keywordEntry.findMany({ orderBy: { priority: "asc" } }),
    ]);

    const findings: {
      severity: "HIGH" | "MEDIUM" | "INFO";
      category: string;
      url: string;
      issue: string;
      recommendation: string;
    }[] = [];

    const titleMap = new Map<string, string[]>();

    for (const p of products) {
      if (p.status !== "ACTIVE") continue;
      const url = `/products/${p.slug}`;
      if (!p.seoTitle || p.seoTitle.length < 15) {
        findings.push({ severity: "HIGH", category: "Metadata", url, issue: "Missing or short meta title", recommendation: "Write a descriptive 45–60 character title including primary keyword." });
      }
      if (!p.seoDescription || p.seoDescription.length < 50) {
        findings.push({ severity: "MEDIUM", category: "Metadata", url, issue: "Missing or short meta description", recommendation: "Add a 120–155 character meta description highlighting material, size, and gifting appeal." });
      }
      if (p.noIndex) {
        findings.push({ severity: "HIGH", category: "Indexing", url, issue: "Active product marked noindex", recommendation: "Remove noindex unless intentionally excluded from Google Search." });
      }
      const missingAlt = p.media.filter((m) => !m.altText || m.altText.trim().length < 5);
      if (missingAlt.length > 0) {
        findings.push({ severity: "MEDIUM", category: "Visual SEO", url, issue: `${missingAlt.length} product image(s) missing descriptive ALT text`, recommendation: "Add descriptive ALT attributes for Image Search & Google Lens." });
      }
      if (p.seoTitle) {
        titleMap.set(p.seoTitle, [...(titleMap.get(p.seoTitle) || []), url]);
      }
    }

    for (const b of blogs) {
      if (b.status !== "PUBLISHED") continue;
      const url = `/blog/${b.slug}`;
      if (!b.featuredImage) {
        findings.push({ severity: "MEDIUM", category: "Rich Results", url, issue: "Blog post missing featured image", recommendation: "Add a 1200x630 featured image for Article JSON-LD and Open Graph sharing." });
      }
      if (!b.seoDescription) {
        findings.push({ severity: "MEDIUM", category: "Metadata", url, issue: "Missing blog meta description", recommendation: "Add a concise search snippet description." });
      }
    }

    // Duplicate title detection
    for (const [title, urls] of titleMap.entries()) {
      if (urls.length > 1) {
        findings.push({
          severity: "HIGH",
          category: "Duplicate Metadata",
          url: urls.join(", "),
          issue: `Duplicate SEO title: "${title}"`,
          recommendation: "Make each product meta title unique to avoid keyword cannibalization.",
        });
      }
    }

    // Redirect loop detection
    const sourceSet = new Set(redirects.filter((r) => r.isActive).map((r) => r.sourcePath));
    for (const r of redirects) {
      if (r.isActive && (r.sourcePath === r.targetPath || sourceSet.has(r.targetPath))) {
        findings.push({
          severity: "HIGH",
          category: "Redirects",
          url: r.sourcePath,
          issue: `Potential redirect chain or loop to ${r.targetPath}`,
          recommendation: "Point redirect directly to the final canonical destination URL.",
        });
      }
    }

    const indexableCount =
      products.filter((p) => p.status === "ACTIVE" && !p.noIndex).length +
      categories.filter((c) => c.isPublished && !c.noIndex).length +
      collections.filter((c) => c.isPublished && !c.noIndex).length +
      blogs.filter((b) => b.status === "PUBLISHED" && !b.noIndex).length +
      pages.filter((p) => p.isPublished && !p.noIndex).length;

    const highCount = findings.filter((f) => f.severity === "HIGH").length;
    const medCount = findings.filter((f) => f.severity === "MEDIUM").length;
    const healthScore = Math.max(0, 100 - highCount * 8 - medCount * 2);

    return NextResponse.json({
      healthScore,
      summary: {
        indexableUrls: indexableCount,
        activeProducts: products.filter((p) => p.status === "ACTIVE").length,
        publishedBlogs: blogs.filter((b) => b.status === "PUBLISHED").length,
        activeRedirects: redirects.filter((r) => r.isActive).length,
        trackedKeywords: keywords.length,
        highIssues: highCount,
        mediumIssues: medCount,
        merchantFeedReadyProducts: products.filter(
          (p) => p.status === "ACTIVE" && p.media.length > 0 && p.variants.length > 0
        ).length,
      },
      findings,
      redirects,
      keywords,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    await requireStaff("seo:write");
    const body = await request.json();

    if (body.kind === "redirect") {
      const rule = await prisma.redirectRule.upsert({
        where: { sourcePath: String(body.sourcePath).trim() },
        update: { targetPath: String(body.targetPath).trim(), statusCode: Number(body.statusCode || 301), isActive: true },
        create: {
          sourcePath: String(body.sourcePath).trim(),
          targetPath: String(body.targetPath).trim(),
          statusCode: Number(body.statusCode || 301),
          note: body.note || null,
        },
      });
      return NextResponse.json({ redirect: rule }, { status: 201 });
    }

    if (body.kind === "keyword") {
      const kw = await prisma.keywordEntry.upsert({
        where: { keyword: String(body.keyword).trim().toLowerCase() },
        update: { cluster: body.cluster || "PRODUCT", targetUrl: body.targetUrl || null, city: body.city || null },
        create: {
          keyword: String(body.keyword).trim().toLowerCase(),
          cluster: body.cluster || "PRODUCT",
          intent: body.intent || "COMMERCIAL",
          targetUrl: body.targetUrl || null,
          city: body.city || null,
          priority: Number(body.priority || 2),
        },
      });
      return NextResponse.json({ keyword: kw }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid SEO action" }, { status: 400 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
