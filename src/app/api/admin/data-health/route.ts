import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export interface DataHealthIssue {
  id: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "INFO";
  category: string;
  resourceType: "product" | "variant" | "blog" | "page" | "integration" | "collection";
  resourceId: string;
  resourceName: string;
  description: string;
  suggestedFix: string;
  targetTab: string;
}

export async function GET(req: NextRequest) {
  await requireStaff();

  const [products, blogs, pages, integrations, collections] = await Promise.all([
    prisma.product.findMany({
      include: { variants: true, media: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.blogPost.findMany({ select: { id: true, title: true, slug: true, status: true, seoTitle: true, seoDescription: true, excerpt: true } }),
    prisma.contentPage.findMany({ select: { id: true, title: true, slug: true, contentHtml: true, isPublished: true, seoTitle: true } }),
    prisma.integrationConfig.findMany({ select: { id: true, key: true, name: true, isConnected: true, mode: true } }),
    prisma.collection.findMany({ select: { id: true, title: true, slug: true, seoTitle: true, seoDescription: true } }),
  ]);

  const issues: DataHealthIssue[] = [];
  const skuMap = new Map<string, string[]>();

  for (const p of products) {
    if (!p.seoTitle || p.seoTitle.trim().length < 10) {
      issues.push({
        id: `seo_title_${p.id}`,
        severity: "MEDIUM",
        category: "SEO Metadata",
        resourceType: "product",
        resourceId: p.id,
        resourceName: p.title,
        description: "Missing or very short SEO meta title.",
        suggestedFix: `Add a descriptive title such as "${p.title} | Uphariq".`,
        targetTab: "products",
      });
    }
    if (!p.seoDescription || p.seoDescription.trim().length < 30) {
      issues.push({
        id: `seo_desc_${p.id}`,
        severity: "MEDIUM",
        category: "SEO Metadata",
        resourceType: "product",
        resourceId: p.id,
        resourceName: p.title,
        description: "Missing or incomplete SEO meta description.",
        suggestedFix: "Add a clear 120–160 character summary covering material, size, and gifting use case.",
        targetTab: "products",
      });
    }
    if (!p.weightGrams || p.weightGrams <= 0) {
      issues.push({
        id: `weight_${p.id}`,
        severity: "HIGH",
        category: "Shipping Data",
        resourceType: "product",
        resourceId: p.id,
        resourceName: p.title,
        description: "Missing product weight required for accurate courier rate calculation.",
        suggestedFix: "Set packed weight in grams inside the product Shipping section.",
        targetTab: "products",
      });
    }
    if (p.media.length === 0) {
      issues.push({
        id: `media_${p.id}`,
        severity: "CRITICAL",
        category: "Media",
        resourceType: "product",
        resourceId: p.id,
        resourceName: p.title,
        description: "Product has no images uploaded.",
        suggestedFix: "Upload at least one high-resolution product photo before publishing.",
        targetTab: "products",
      });
    }
    const missingAlt = p.media.filter((m) => !m.altText || m.altText.trim().length < 3);
    if (missingAlt.length > 0) {
      issues.push({
        id: `alt_${p.id}`,
        severity: "INFO",
        category: "Accessibility & Image SEO",
        resourceType: "product",
        resourceId: p.id,
        resourceName: p.title,
        description: `${missingAlt.length} product image(s) missing descriptive ALT text.`,
        suggestedFix: "Add concise ALT descriptions identifying the artwork, frame finish, and size.",
        targetTab: "products",
      });
    }
    for (const v of p.variants) {
      if (!v.sku || !v.sku.trim()) {
        issues.push({
          id: `sku_missing_${v.id}`,
          severity: "HIGH",
          category: "Identifiers",
          resourceType: "variant",
          resourceId: p.id,
          resourceName: `${p.title} (${v.title})`,
          description: "Variant is missing an internal SKU.",
          suggestedFix: "Generate and approve a unique SKU inside the Variant Workspace.",
          targetTab: "products",
        });
      } else {
        const key = v.sku.trim().toUpperCase();
        skuMap.set(key, [...(skuMap.get(key) || []), `${p.title} (${v.title})`]);
      }
      if (v.compareAtPrice && Number(v.compareAtPrice) > 0 && Number(v.compareAtPrice) <= Number(v.price)) {
        issues.push({
          id: `price_mismatch_${v.id}`,
          severity: "MEDIUM",
          category: "Pricing",
          resourceType: "variant",
          resourceId: p.id,
          resourceName: `${p.title} (${v.title})`,
          description: "Compare-at price is less than or equal to current selling price.",
          suggestedFix: "Remove compare-at price or correct the original MRP.",
          targetTab: "products",
        });
      }
    }
  }

  for (const [sku, owners] of skuMap.entries()) {
    if (owners.length > 1) {
      issues.push({
        id: `sku_dup_${sku}`,
        severity: "CRITICAL",
        category: "Identifiers",
        resourceType: "variant",
        resourceId: sku,
        resourceName: `Duplicate SKU: ${sku}`,
        description: `Used by ${owners.length} variants: ${owners.slice(0, 3).join(", ")}${owners.length > 3 ? "…" : ""}`,
        suggestedFix: "Assign unique SKUs to each variant so inventory and Merchant feeds stay synchronized.",
        targetTab: "products",
      });
    }
  }

  for (const b of blogs) {
    if (!b.seoDescription || b.seoDescription.trim().length < 25) {
      issues.push({
        id: `blog_seo_${b.id}`,
        severity: "MEDIUM",
        category: "Blog SEO",
        resourceType: "blog",
        resourceId: b.id,
        resourceName: b.title,
        description: "Blog article missing SEO meta description.",
        suggestedFix: "Add a unique meta description in the article editor Search Engine Listing panel.",
        targetTab: "blogs",
      });
    }
    if (!b.excerpt || b.excerpt.trim().length < 15) {
      issues.push({
        id: `blog_excerpt_${b.id}`,
        severity: "INFO",
        category: "Content Quality",
        resourceType: "blog",
        resourceId: b.id,
        resourceName: b.title,
        description: "Independent excerpt is missing or too short for listing cards.",
        suggestedFix: "Add a 1–2 sentence excerpt separate from the main article body.",
        targetTab: "blogs",
      });
    }
  }

  for (const pg of pages) {
    if (pg.isPublished && (!pg.contentHtml || pg.contentHtml.trim().length < 30)) {
      issues.push({
        id: `page_empty_${pg.id}`,
        severity: "INFO",
        category: "Pages & Templates",
        resourceType: "page",
        resourceId: pg.id,
        resourceName: pg.title,
        description: "Published page has little/no body text (may rely on assigned visual template sections).",
        suggestedFix: "Verify the assigned page template renders all required sections on the storefront.",
        targetTab: "pages",
      });
    }
  }

  for (const c of collections) {
    if (!c.seoDescription || c.seoDescription.trim().length < 20) {
      issues.push({
        id: `col_seo_${c.id}`,
        severity: "MEDIUM",
        category: "Collection SEO",
        resourceType: "collection",
        resourceId: c.id,
        resourceName: c.title,
        description: "Collection is missing a meta description.",
        suggestedFix: "Add a concise, category-specific summary for search snippets.",
        targetTab: "collections",
      });
    }
  }

  const disabledIntegrations = integrations.filter((i) => !i.isConnected);
  for (const i of disabledIntegrations) {
    issues.push({
      id: `int_${i.id}`,
      severity: "INFO",
      category: "Integrations",
      resourceType: "integration",
      resourceId: i.id,
      resourceName: i.name || i.key,
      description: `Integration "${i.key}" is not yet enabled/connected.`,
      suggestedFix: "Open Apps & Integrations to configure valid credentials and test connection.",
      targetTab: "integrations",
    });
  }

  const summary = {
    total: issues.length,
    critical: issues.filter((i) => i.severity === "CRITICAL").length,
    high: issues.filter((i) => i.severity === "HIGH").length,
    medium: issues.filter((i) => i.severity === "MEDIUM").length,
    info: issues.filter((i) => i.severity === "INFO").length,
    checkedAt: new Date().toISOString(),
  };

  return NextResponse.json({ summary, issues });
}
