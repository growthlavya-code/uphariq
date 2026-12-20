import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";
import { cacheDel } from "@/lib/redis";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q")?.trim() || "";
  const category = url.searchParams.get("category") || "";
  const collection = url.searchParams.get("collection") || "";
  const minPrice = url.searchParams.get("minPrice");
  const maxPrice = url.searchParams.get("maxPrice");
  const sort = url.searchParams.get("sort") || "featured";
  const status = url.searchParams.get("status") || "ACTIVE";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "24", 10)));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const where: Record<string, any> = {};
  if (status !== "ALL") {
    where.status = status;
  }
  if (category) {
    where.category = { slug: category };
  }
  if (collection) {
    where.collections = { some: { collection: { slug: collection } } };
  }
  if (minPrice || maxPrice) {
    where.regularPrice = {};
    if (minPrice) where.regularPrice.gte = parseFloat(minPrice);
    if (maxPrice) where.regularPrice.lte = parseFloat(maxPrice);
  }

  if (q) {
    // Typo-tolerant token matching across title, description, tags, brand, productType
    const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
    where.AND = tokens.map((tok) => ({
      OR: [
        { title: { contains: tok, mode: "insensitive" } },
        { shortDescription: { contains: tok, mode: "insensitive" } },
        { descriptionHtml: { contains: tok, mode: "insensitive" } },
        { productType: { contains: tok, mode: "insensitive" } },
        { tags: { hasSome: [tok, tok.toLowerCase()] } },
      ],
    }));
  }

  const orderBy =
    sort === "price_asc"
      ? { regularPrice: "asc" as const }
      : sort === "price_desc"
        ? { regularPrice: "desc" as const }
        : sort === "newest"
          ? { createdAt: "desc" as const }
          : sort === "bestsellers"
            ? [{ isBestSeller: "desc" as const }, { reviewCount: "desc" as const }]
            : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        media: { orderBy: { position: "asc" } },
        variants: { orderBy: { position: "asc" } },
        collections: { include: { collection: { select: { slug: true, title: true } } } },
      },
    }),
  ]);

  return NextResponse.json({
    products,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

const createProductSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z.string().min(2).max(200).optional(),
  shortDescription: z.string().max(400).optional(),
  descriptionHtml: z.string().min(5),
  sku: z.string().min(2).max(60).optional(),
  barcodeGtin: z.string().max(40).optional().nullable(),
  brand: z.string().default("Uphariq"),
  productType: z.string().optional(),
  categoryId: z.string().optional().nullable(),
  regularPrice: z.number().positive(),
  salePrice: z.number().positive().optional().nullable(),
  costPrice: z.number().nonnegative().optional().nullable(),
  taxRate: z.number().min(0).max(28).default(12),
  stockQuantity: z.number().int().min(0).default(25),
  status: z.enum(["DRAFT", "ACTIVE", "SCHEDULED", "ARCHIVED"]).default("ACTIVE"),
  material: z.string().optional(),
  color: z.string().optional(),
  sizeSummary: z.string().optional(),
  tags: z.array(z.string()).default([]),
  imageUrl: z.string().url().optional(),
  seoTitle: z.string().max(120).optional(),
  seoDescription: z.string().max(320).optional(),
});

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("products:write");
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product data", issues: parsed.error.flatten() }, { status: 400 });
    }
    const d = parsed.data;
    const slug =
      (d.slug || d.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      (await prisma.product.findUnique({ where: { slug: d.slug || d.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") } })
        ? `-${Date.now().toString(36)}`
        : "");
    const sku = d.sku || `UPH-${Date.now().toString(36).toUpperCase()}`;

    const product = await prisma.product.create({
      data: {
        title: d.title,
        slug,
        shortDescription: d.shortDescription || d.title,
        descriptionHtml: d.descriptionHtml,
        brand: d.brand,
        productType: d.productType || "Framed Wall Art",
        sku,
        barcodeGtin: d.barcodeGtin || null,
        categoryId: d.categoryId || null,
        regularPrice: d.regularPrice,
        salePrice: d.salePrice || null,
        costPrice: d.costPrice || null,
        taxRate: d.taxRate,
        status: d.status,
        publishedAt: d.status === "ACTIVE" ? new Date() : null,
        material: d.material,
        color: d.color,
        sizeSummary: d.sizeSummary || "8x12 inch, 12x18 inch",
        tags: d.tags,
        seoTitle: d.seoTitle || `${d.title.slice(0, 52)} | Uphariq`,
        seoDescription: d.seoDescription || (d.shortDescription || d.title).slice(0, 155),
        variants: {
          create: [
            {
              title: "8x12 inch",
              sku: `${sku}-8X12`,
              option1Name: "Size",
              option1Value: "8x12 inch",
              price: d.salePrice || d.regularPrice,
              compareAtPrice: d.salePrice ? d.regularPrice : null,
              stockQuantity: d.stockQuantity,
              imageUrl: d.imageUrl || null,
            },
          ],
        },
        ...(d.imageUrl
          ? {
              media: {
                create: [{ url: d.imageUrl, altText: d.title, isPrimary: true, position: 1 }],
              },
            }
          : {}),
      },
      include: { variants: true, media: true },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "product.create",
      entityType: "Product",
      entityId: product.id,
      details: { slug: product.slug, title: product.title },
    });

    await cacheDel("uphariq:*");
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ product }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500 });
  }
}
