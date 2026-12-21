import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaff("products:write");
    const body = await request.json();
    const updates = Array.isArray(body.updates) ? body.updates : [];

    if (updates.length === 0) {
      return NextResponse.json({ error: "No bulk edits supplied." }, { status: 400 });
    }

    let updatedCount = 0;
    let redirectsCreated = 0;

    await prisma.$transaction(async (tx) => {
      for (const row of updates) {
        if (!row.id) continue;
        const existing = await tx.product.findUnique({
          where: { id: String(row.id) },
          include: { variants: { orderBy: { createdAt: "asc" } } },
        });
        if (!existing) continue;

        const nextSlug = row.slug
          ? String(row.slug).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "")
          : existing.slug;

        if (nextSlug && nextSlug !== existing.slug) {
          await tx.redirectRule.upsert({
            where: { sourcePath: `/products/${existing.slug}` },
            update: { targetPath: `/products/${nextSlug}`, statusCode: 301, isActive: true },
            create: {
              sourcePath: `/products/${existing.slug}`,
              targetPath: `/products/${nextSlug}`,
              statusCode: 301,
              note: "Auto-created from Shopify Bulk Editor handle edit",
            },
          });
          redirectsCreated += 1;
        }

        const regularPrice = row.regularPrice !== undefined ? Number(row.regularPrice) : Number(existing.regularPrice);
        const salePrice =
          row.salePrice !== undefined && row.salePrice !== "" && row.salePrice !== null
            ? Number(row.salePrice)
            : existing.salePrice !== null
            ? Number(existing.salePrice)
            : null;

        await tx.product.update({
          where: { id: existing.id },
          data: {
            ...(row.title !== undefined && { title: String(row.title).trim() }),
            slug: nextSlug,
            regularPrice,
            salePrice,
            ...(row.status !== undefined && { status: row.status }),
            ...(row.isBestSeller !== undefined && { isBestSeller: Boolean(row.isBestSeller) }),
          },
        });

        // Sync first variant price/stock if provided in bulk spreadsheet
        if (existing.variants[0] && (row.stockQuantity !== undefined || row.salePrice !== undefined || row.regularPrice !== undefined)) {
          await tx.productVariant.update({
            where: { id: existing.variants[0].id },
            data: {
              ...(row.stockQuantity !== undefined && { stockQuantity: Math.max(0, Number(row.stockQuantity)) }),
              ...(salePrice !== null ? { price: salePrice } : { price: regularPrice }),
            },
          });
        }
        updatedCount += 1;
      }
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "products.bulk_spreadsheet_edit",
      entityType: "Product",
      entityId: "bulk",
      details: { updatedCount, redirectsCreated },
    });

    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/products");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, updatedCount, redirectsCreated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
