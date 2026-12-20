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
      faqs: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
      collections: { include: { collection: true } },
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

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Automatic 301 redirect creation when published product URL handle changes (Section 30)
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

    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: String(body.title) }),
        ...(body.slug !== undefined && { slug: String(body.slug) }),
        ...(body.shortDescription !== undefined && { shortDescription: String(body.shortDescription) }),
        ...(body.descriptionHtml !== undefined && { descriptionHtml: String(body.descriptionHtml) }),
        ...(body.regularPrice !== undefined && { regularPrice: Number(body.regularPrice) }),
        ...(body.salePrice !== undefined && { salePrice: body.salePrice === null ? null : Number(body.salePrice) }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.isFeatured !== undefined && { isFeatured: Boolean(body.isFeatured) }),
        ...(body.isBestSeller !== undefined && { isBestSeller: Boolean(body.isBestSeller) }),
        ...(body.seoTitle !== undefined && { seoTitle: String(body.seoTitle) }),
        ...(body.seoDescription !== undefined && { seoDescription: String(body.seoDescription) }),
        ...(body.noIndex !== undefined && { noIndex: Boolean(body.noIndex) }),
        ...(body.tags !== undefined && { tags: body.tags }),
      },
      include: { variants: true, media: true },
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
    revalidatePath(`/products/${updated.slug}`);
    revalidatePath("/shop");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ product: updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500 });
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
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500 });
  }
}
