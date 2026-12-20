import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";
import { cacheDel } from "@/lib/redis";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await prisma.product.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      category: true,
      media: { orderBy: { position: "asc" } },
      variants: { orderBy: { position: "asc" } },
      faqs: { orderBy: { sortOrder: "asc" } },
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
      collections: { include: { collection: { select: { id: true, slug: true, title: true } } } },
    },
  });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const staff = await requireStaff("products:write");
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.product.findUnique({
      where: { id },
      include: { variants: true, media: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // 1-Click Product Duplicate (Shopify-style)
    if (body.action === "duplicate") {
      const suffix = Date.now().toString(36).slice(-4);
      const copy = await prisma.product.create({
        data: {
          title: `${existing.title} (Copy)`,
          slug: `${existing.slug}-copy-${suffix}`,
          shortDescription: existing.shortDescription,
          descriptionHtml: existing.descriptionHtml,
          brand: existing.brand,
          productType: existing.productType,
          sku: `${existing.sku || "UPH"}-C${suffix.toUpperCase()}`,
          categoryId: existing.categoryId,
          regularPrice: existing.regularPrice,
          salePrice: existing.salePrice,
          costPrice: existing.costPrice,
          taxRate: existing.taxRate,
          hsnCode: existing.hsnCode,
          material: existing.material,
          color: existing.color,
          sizeSummary: existing.sizeSummary,
          specifications: existing.specifications ?? undefined,
          personalizationConfig: existing.personalizationConfig ?? undefined,
          status: "DRAFT",
          tags: existing.tags,
          seoTitle: existing.seoTitle,
          seoDescription: existing.seoDescription,
          media: {
            create: existing.media.map((m, idx) => ({
              url: m.url,
              altText: m.altText,
              position: idx + 1,
              isPrimary: idx === 0,
            })),
          },
          variants: {
            create: existing.variants.map((v, idx) => ({
              title: v.title,
              sku: `${v.sku}-C${suffix.toUpperCase()}${idx}`,
              option1Name: v.option1Name,
              option1Value: v.option1Value,
              option2Name: v.option2Name,
              option2Value: v.option2Value,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stockQuantity: v.stockQuantity,
              imageUrl: v.imageUrl,
              position: idx + 1,
            })),
          },
        },
        include: { variants: true, media: true },
      });

      await writeAuditLog({
        userId: staff.id,
        actorEmail: staff.email,
        action: "product.duplicate",
        entityType: "Product",
        entityId: copy.id,
        details: { sourceId: id },
      });
      return NextResponse.json({ product: copy }, { status: 201 });
    }

    // Automatic 301 redirect creation when published product URL handle changes
    if (body.slug && body.slug !== existing.slug && existing.status === "ACTIVE") {
      await prisma.redirectRule.upsert({
        where: { sourcePath: `/products/${existing.slug}` },
        update: { targetPath: `/products/${body.slug}`, statusCode: 301, isActive: true },
        create: {
          sourcePath: `/products/${existing.slug}`,
          targetPath: `/products/${body.slug}`,
          statusCode: 301,
          note: `Auto-generated redirect on product slug update by ${staff.email}`,
        },
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          ...(body.title !== undefined && { title: String(body.title) }),
          ...(body.slug !== undefined && { slug: String(body.slug).trim().toLowerCase() }),
          ...(body.shortDescription !== undefined && { shortDescription: String(body.shortDescription) }),
          ...(body.descriptionHtml !== undefined && { descriptionHtml: String(body.descriptionHtml) }),
          ...(body.sku !== undefined && { sku: String(body.sku) }),
          ...(body.barcodeGtin !== undefined && { barcodeGtin: body.barcodeGtin || null }),
          ...(body.categoryId !== undefined && { categoryId: body.categoryId || null }),
          ...(body.regularPrice !== undefined && { regularPrice: Number(body.regularPrice) }),
          ...(body.salePrice !== undefined && { salePrice: body.salePrice === null || body.salePrice === "" ? null : Number(body.salePrice) }),
          ...(body.costPrice !== undefined && { costPrice: body.costPrice === null || body.costPrice === "" ? null : Number(body.costPrice) }),
          ...(body.taxRate !== undefined && { taxRate: Number(body.taxRate) }),
          ...(body.material !== undefined && { material: String(body.material) }),
          ...(body.color !== undefined && { color: String(body.color) }),
          ...(body.sizeSummary !== undefined && { sizeSummary: String(body.sizeSummary) }),
          ...(body.status !== undefined && { status: body.status }),
          ...(body.isFeatured !== undefined && { isFeatured: Boolean(body.isFeatured) }),
          ...(body.isBestSeller !== undefined && { isBestSeller: Boolean(body.isBestSeller) }),
          ...(body.isNewArrival !== undefined && { isNewArrival: Boolean(body.isNewArrival) }),
          ...(body.personalizationConfig !== undefined && { personalizationConfig: body.personalizationConfig }),
          ...(body.seoTitle !== undefined && { seoTitle: String(body.seoTitle) }),
          ...(body.seoDescription !== undefined && { seoDescription: String(body.seoDescription) }),
          ...(body.canonicalUrl !== undefined && { canonicalUrl: body.canonicalUrl || null }),
          ...(body.noIndex !== undefined && { noIndex: Boolean(body.noIndex) }),
          ...(body.tags !== undefined && { tags: body.tags }),
        },
      });

      // Sync collection memberships if supplied
      if (Array.isArray(body.collectionIds)) {
        await tx.productCollection.deleteMany({ where: { productId: id } });
        for (let i = 0; i < body.collectionIds.length; i++) {
          await tx.productCollection.create({
            data: { productId: id, collectionId: body.collectionIds[i], position: i },
          });
        }
      }

      // Sync variants if supplied (upsert existing + create new)
      if (Array.isArray(body.variants)) {
        const keepIds: string[] = [];
        for (let i = 0; i < body.variants.length; i++) {
          const v = body.variants[i];
          if (v.id) {
            keepIds.push(v.id);
            await tx.productVariant.update({
              where: { id: v.id },
              data: {
                title: String(v.title),
                sku: String(v.sku),
                price: Number(v.price),
                compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
                stockQuantity: Math.max(0, parseInt(String(v.stockQuantity ?? 0), 10)),
                imageUrl: v.imageUrl || null,
                isAvailable: v.isAvailable !== false,
                position: i + 1,
              },
            });
          } else {
            const createdVar = await tx.productVariant.create({
              data: {
                productId: id,
                title: String(v.title || "Standard"),
                sku: String(v.sku || `UPH-VAR-${Date.now().toString(36).toUpperCase()}-${i}`),
                option1Name: "Size",
                option1Value: String(v.title || "Standard"),
                price: Number(v.price || existing.regularPrice),
                compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
                stockQuantity: Math.max(0, parseInt(String(v.stockQuantity ?? 20), 10)),
                imageUrl: v.imageUrl || null,
                position: i + 1,
              },
            });
            keepIds.push(createdVar.id);
          }
        }
        if (keepIds.length > 0) {
          await tx.productVariant.deleteMany({
            where: { productId: id, id: { notIn: keepIds } },
          });
        }
      }

      // Sync media gallery if supplied
      if (Array.isArray(body.media)) {
        await tx.productMedia.deleteMany({ where: { productId: id } });
        for (let i = 0; i < body.media.length; i++) {
          const m = body.media[i];
          if (!m.url) continue;
          await tx.productMedia.create({
            data: {
              productId: id,
              url: String(m.url).trim(),
              altText: m.altText ? String(m.altText) : existing.title,
              position: i + 1,
              isPrimary: i === 0,
            },
          });
        }
      }

      // Sync product FAQs if supplied
      if (Array.isArray(body.faqs)) {
        await tx.productFaq.deleteMany({ where: { productId: id } });
        for (let i = 0; i < body.faqs.length; i++) {
          const f = body.faqs[i];
          if (!f.question || !f.answer) continue;
          await tx.productFaq.create({
            data: {
              productId: id,
              scope: "PRODUCT",
              question: String(f.question).trim(),
              answer: String(f.answer).trim(),
              sortOrder: i + 1,
              isPublished: true,
            },
          });
        }
      }
    });

    const refreshed = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: { orderBy: { position: "asc" } },
        media: { orderBy: { position: "asc" } },
        faqs: { orderBy: { sortOrder: "asc" } },
        collections: { include: { collection: { select: { id: true, slug: true, title: true } } } },
      },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "product.update",
      entityType: "Product",
      entityId: id,
      details: { updatedFields: Object.keys(body) },
    });

    await cacheDel("uphariq:*");
    revalidatePath(`/products/${refreshed?.slug || existing.slug}`);
    revalidatePath("/shop");
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ product: refreshed });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json(
      { error: msg },
      { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const staff = await requireStaff("products:delete");
    const { id } = await context.params;
    const archived = await prisma.product.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });
    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "product.archive",
      entityType: "Product",
      entityId: id,
    });
    await cacheDel("uphariq:*");
    revalidatePath("/shop");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ product: archived });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json(
      { error: msg },
      { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500 }
    );
  }
}
