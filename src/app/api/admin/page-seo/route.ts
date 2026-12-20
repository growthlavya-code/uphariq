import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

/**
 * Central Page SEO & AI Search Management API (Section 31)
 * Manages metadata, H1, canonical URLs, noIndex, and validation across
 * Products, Categories, Collections, Blogs, and Content Pages.
 */
export async function GET() {
  try {
    await requireStaff("seo:read");
    const [products, categories, collections, blogs, pages] = await Promise.all([
      prisma.product.findMany({
        select: { id: true, title: true, slug: true, seoTitle: true, seoDescription: true, canonicalUrl: true, noIndex: true, updatedAt: true, status: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.category.findMany({
        select: { id: true, name: true, slug: true, seoTitle: true, seoDescription: true, canonicalUrl: true, noIndex: true, updatedAt: true, isPublished: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.collection.findMany({
        select: { id: true, title: true, slug: true, seoTitle: true, seoDescription: true, canonicalUrl: true, noIndex: true, updatedAt: true, isPublished: true, collectionType: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.blogPost.findMany({
        select: { id: true, title: true, slug: true, seoTitle: true, seoDescription: true, canonicalUrl: true, noIndex: true, updatedAt: true, status: true, primaryKeyword: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.contentPage.findMany({
        select: { id: true, title: true, slug: true, seoTitle: true, seoDescription: true, canonicalUrl: true, noIndex: true, updatedAt: true, isPublished: true },
        orderBy: { slug: "asc" },
      }),
    ]);

    const entries = [
      ...collections.map((c) => ({
        entityType: "COLLECTION",
        id: c.id,
        name: c.title,
        path: `/collections/${c.slug}`,
        slug: c.slug,
        seoTitle: c.seoTitle || "",
        seoDescription: c.seoDescription || "",
        canonicalUrl: c.canonicalUrl || "",
        noIndex: c.noIndex,
        intent: c.collectionType,
        updatedAt: c.updatedAt,
      })),
      ...categories.map((c) => ({
        entityType: "CATEGORY",
        id: c.id,
        name: c.name,
        path: `/categories/${c.slug}`,
        slug: c.slug,
        seoTitle: c.seoTitle || "",
        seoDescription: c.seoDescription || "",
        canonicalUrl: c.canonicalUrl || "",
        noIndex: c.noIndex,
        intent: "CATEGORY",
        updatedAt: c.updatedAt,
      })),
      ...products.map((p) => ({
        entityType: "PRODUCT",
        id: p.id,
        name: p.title,
        path: `/products/${p.slug}`,
        slug: p.slug,
        seoTitle: p.seoTitle || "",
        seoDescription: p.seoDescription || "",
        canonicalUrl: p.canonicalUrl || "",
        noIndex: p.noIndex,
        intent: "TRANSACTIONAL",
        updatedAt: p.updatedAt,
      })),
      ...blogs.map((b) => ({
        entityType: "BLOG",
        id: b.id,
        name: b.title,
        path: `/blog/${b.slug}`,
        slug: b.slug,
        seoTitle: b.seoTitle || "",
        seoDescription: b.seoDescription || "",
        canonicalUrl: b.canonicalUrl || "",
        noIndex: b.noIndex,
        intent: b.primaryKeyword || "INFORMATIONAL",
        updatedAt: b.updatedAt,
      })),
      ...pages.map((pg) => ({
        entityType: "PAGE",
        id: pg.id,
        name: pg.title,
        path: `/${pg.slug}`,
        slug: pg.slug,
        seoTitle: pg.seoTitle || "",
        seoDescription: pg.seoDescription || "",
        canonicalUrl: pg.canonicalUrl || "",
        noIndex: pg.noIndex,
        intent: "BRAND_POLICY",
        updatedAt: pg.updatedAt,
      })),
    ];

    return NextResponse.json({ entries });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaff("seo:write");
    const body = (await request.json()) as {
      entityType: "PRODUCT" | "CATEGORY" | "COLLECTION" | "BLOG" | "PAGE";
      id: string;
      seoTitle: string;
      seoDescription: string;
      canonicalUrl?: string;
      noIndex?: boolean;
    };

    if (!body.seoTitle || body.seoTitle.trim().length < 10) {
      return NextResponse.json(
        { error: "Validation failed: Meta Title must be at least 10 characters." },
        { status: 400 }
      );
    }
    if (!body.seoDescription || body.seoDescription.trim().length < 40) {
      return NextResponse.json(
        { error: "Validation failed: Meta Description must be at least 40 characters." },
        { status: 400 }
      );
    }

    const data = {
      seoTitle: body.seoTitle.trim(),
      seoDescription: body.seoDescription.trim(),
      canonicalUrl: body.canonicalUrl?.trim() || null,
      noIndex: Boolean(body.noIndex),
    };

    if (body.entityType === "PRODUCT") {
      await prisma.product.update({ where: { id: body.id }, data });
    } else if (body.entityType === "CATEGORY") {
      await prisma.category.update({ where: { id: body.id }, data });
    } else if (body.entityType === "COLLECTION") {
      await prisma.collection.update({ where: { id: body.id }, data });
    } else if (body.entityType === "BLOG") {
      await prisma.blogPost.update({ where: { id: body.id }, data });
    } else if (body.entityType === "PAGE") {
      await prisma.contentPage.update({ where: { id: body.id }, data });
    } else {
      return NextResponse.json({ error: "Unknown entityType" }, { status: 400 });
    }

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "seo.page_update",
      entityType: body.entityType,
      entityId: body.id,
      details: data,
    });

    revalidatePath("/sitemap.xml");
    revalidatePath("/");

    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
