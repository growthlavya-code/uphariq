import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    const staff = await requireStaff("products:export");
    const variants = await prisma.productVariant.findMany({
      include: { product: { include: { category: true } } },
      orderBy: { sku: "asc" },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "products.export_csv",
      entityType: "Product",
      details: { rows: variants.length },
    });

    const header = "SKU,ProductSlug,ProductTitle,VariantTitle,Category,PriceINR,CompareAtPriceINR,StockQuantity,Status\n";
    const rows = variants
      .map(
        (v) =>
          `"${v.sku}","${v.product.slug}","${v.product.title.replace(/"/g, '""')}","${v.title.replace(/"/g, '""')}","${v.product.category?.name || ""}",${Number(v.price)},${v.compareAtPrice ? Number(v.compareAtPrice) : ""},${v.stockQuantity},"${v.product.status}"`
      )
      .join("\n");

    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="uphariq-catalog.csv"',
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("products:write");
    const { rows } = (await request.json()) as {
      rows: { sku: string; price?: number; stockQuantity?: number }[];
    };

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: "Provide an array of { sku, price, stockQuantity } rows." }, { status: 400 });
    }

    let updated = 0;
    for (const row of rows) {
      if (!row.sku) continue;
      const res = await prisma.productVariant.updateMany({
        where: { sku: row.sku.trim() },
        data: {
          ...(row.price !== undefined && !isNaN(Number(row.price)) && { price: Number(row.price) }),
          ...(row.stockQuantity !== undefined && !isNaN(Number(row.stockQuantity)) && {
            stockQuantity: Math.max(0, Math.floor(Number(row.stockQuantity))),
          }),
        },
      });
      updated += res.count;
    }

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "products.bulk_csv_update",
      entityType: "ProductVariant",
      details: { submitted: rows.length, updated },
    });

    return NextResponse.json({ ok: true, updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
