import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

/**
 * Shopify-Grade Collections & Categories CMS API
 */
export async function GET() {
  try {
    await requireStaff("collections:read");
    const [collections, categories, products] = await Promise.all([
      prisma.collection.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          products: { select: { productId: true, position: true }, orderBy: { position: "asc" } },
        },
      }),
      prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          parent: { select: { id: true, name: true } },
          _count: { select: { products: true, children: true } },
        },
      }),
      prisma.product.findMany({
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          regularPrice: true,
          salePrice: true,
          tags: true,
          isBestSeller: true,
          categoryId: true,
          media: { take: 1, orderBy: { position: "asc" } },
        },
        orderBy: { title: "asc" },
      }),
    ]);

    return NextResponse.json({ collections, categories, products });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("collections:write");
    const body = await request.json();

    if (body.kind === "category") {
      const slug = (body.slug || body.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const category = body.id
        ? await prisma.category.update({
            where: { id: body.id },
            data: {
              name: String(body.name),
              slug,
              description: body.description || null,
              parentId: body.parentId || null,
              isPublished: body.isPublished !== false,
              seoTitle: body.seoTitle || `${body.name} Online India | Uphariq`,
              seoDescription: body.seoDescription || (body.description || body.name).slice(0, 155),
            },
          })
        : await prisma.category.create({
            data: {
              name: String(body.name),
              slug,
              description: body.description || null,
              parentId: body.parentId || null,
              isPublished: body.isPublished !== false,
              seoTitle: body.seoTitle || `${body.name} Online India | Uphariq`,
              seoDescription: body.seoDescription || (body.description || body.name).slice(0, 155),
            },
          });

      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "category.save", entityType: "Category", entityId: category.id });
      revalidatePath("/");
      revalidatePath("/shop");
      revalidatePath("/sitemap.xml");
      return NextResponse.json({ category }, { status: body.id ? 200 : 201 });
    }

    // Collection create/update with product assignment
    const slug = (body.slug || body.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const collection = await prisma.$transaction(async (tx) => {
      const col = body.id
        ? await tx.collection.update({
            where: { id: body.id },
            data: {
              title: String(body.title),
              slug,
              description: body.description || null,
              heroImage: body.heroImage || null,
              collectionType: body.collectionType || "CURATED",
              isFeatured: Boolean(body.isFeatured),
              isPublished: body.isPublished !== false,
              seoTitle: body.seoTitle || `${body.title} | Uphariq`,
              seoDescription: body.seoDescription || (body.description || body.title).slice(0, 155),
            },
          })
        : await tx.collection.create({
            data: {
              title: String(body.title),
              slug,
              description: body.description || null,
              heroImage: body.heroImage || null,
              collectionType: body.collectionType || "CURATED",
              isFeatured: Boolean(body.isFeatured),
              isPublished: body.isPublished !== false,
              seoTitle: body.seoTitle || `${body.title} | Uphariq`,
              seoDescription: body.seoDescription || (body.description || body.title).slice(0, 155),
            },
          });

      if (Array.isArray(body.productIds)) {
        await tx.productCollection.deleteMany({ where: { collectionId: col.id } });
        for (let i = 0; i < body.productIds.length; i++) {
          await tx.productCollection.create({
            data: { collectionId: col.id, productId: body.productIds[i], position: i },
          });
        }
      }

      return col;
    });

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "collection.save", entityType: "Collection", entityId: collection.id });
    revalidatePath("/");
    revalidatePath("/collections");
    revalidatePath(`/collections/${collection.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ collection }, { status: body.id ? 200 : 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaff("collections:delete");
    const url = new URL(request.url);
    const id = url.searchParams.get("id");
    const kind = url.searchParams.get("kind") || "collection";
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    if (kind === "category") {
      await prisma.category.delete({ where: { id } });
    } else {
      await prisma.collection.delete({ where: { id } });
    }

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: `${kind}.delete`, entityType: kind, entityId: id });
    revalidatePath("/collections");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
