import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("inventory:read");
    const [warehouses, variants, movements] = await Promise.all([
      prisma.warehouse.findMany({ orderBy: { isPrimary: "desc" } }),
      prisma.productVariant.findMany({
        include: {
          product: { select: { title: true, slug: true, status: true } },
          inventoryLevels: { include: { warehouse: true } },
        },
        orderBy: { stockQuantity: "asc" },
      }),
      prisma.inventoryMovement.findMany({
        orderBy: { createdAt: "desc" },
        take: 40,
        include: {
          warehouse: { select: { code: true, name: true } },
          variant: { select: { sku: true, title: true, product: { select: { title: true } } } },
        },
      }),
    ]);

    return NextResponse.json({ warehouses, variants, movements });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("inventory:write");
    const { variantId, warehouseId, delta, reason, note } = await request.json();
    const qtyDelta = parseInt(String(delta), 10);
    if (!variantId || isNaN(qtyDelta) || qtyDelta === 0) {
      return NextResponse.json({ error: "Provide variantId and a non-zero delta." }, { status: 400 });
    }

    const wh = warehouseId
      ? await prisma.warehouse.findUnique({ where: { id: warehouseId } })
      : await prisma.warehouse.findFirst({ where: { isPrimary: true } });

    if (!wh) return NextResponse.json({ error: "Warehouse not found." }, { status: 404 });

    const updated = await prisma.$transaction(async (tx) => {
      const v = await tx.productVariant.findUnique({ where: { id: variantId } });
      if (!v) throw new Error("Variant not found");
      const nextStock = Math.max(0, v.stockQuantity + qtyDelta);

      const variant = await tx.productVariant.update({
        where: { id: variantId },
        data: { stockQuantity: nextStock },
      });

      await tx.inventoryLevel.upsert({
        where: { warehouseId_variantId: { warehouseId: wh.id, variantId } },
        update: { available: nextStock },
        create: { warehouseId: wh.id, variantId, available: nextStock },
      });

      await tx.inventoryMovement.create({
        data: {
          warehouseId: wh.id,
          variantId,
          delta: qtyDelta,
          reason: reason || (qtyDelta > 0 ? "RESTOCK" : "ADJUSTMENT"),
          note: note || null,
          performedBy: staff.email,
        },
      });

      return variant;
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "inventory.adjust",
      entityType: "ProductVariant",
      entityId: variantId,
      details: { delta: qtyDelta, reason, newStock: updated.stockQuantity },
    });

    return NextResponse.json({ variant: updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
