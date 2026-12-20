import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("discounts:read");
    const [discounts, giftCards] = await Promise.all([
      prisma.discount.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.giftCard.findMany({ orderBy: { createdAt: "desc" }, include: { transactions: true } }),
    ]);
    return NextResponse.json({ discounts, giftCards });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("discounts:write");
    const body = await request.json();

    if (body.kind === "gift_card") {
      const code = (body.code || `UPH-GIFT-${Math.floor(1000 + Math.random() * 9000)}`).toUpperCase();
      const amount = Number(body.initialBalance || 500);
      const gc = await prisma.giftCard.create({
        data: {
          code,
          initialBalance: amount,
          currentBalance: amount,
          recipientName: body.recipientName || null,
          recipientEmail: body.recipientEmail || null,
          message: body.message || null,
        },
      });
      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "gift_card.create", entityType: "GiftCard", entityId: gc.id });
      return NextResponse.json({ giftCard: gc }, { status: 201 });
    }

    const discount = await prisma.discount.create({
      data: {
        code: String(body.code).trim().toUpperCase(),
        title: String(body.title || body.code),
        description: body.description || null,
        type: body.type || "PERCENTAGE",
        value: Number(body.value || 10),
        minOrderAmount: body.minOrderAmount ? Number(body.minOrderAmount) : null,
        maxDiscountAmount: body.maxDiscountAmount ? Number(body.maxDiscountAmount) : null,
        isAutomatic: Boolean(body.isAutomatic),
        isActive: body.isActive !== false,
      },
    });
    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "discount.create", entityType: "Discount", entityId: discount.id });
    return NextResponse.json({ discount }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    await requireStaff("discounts:write");
    const { id, isActive } = await request.json();
    const updated = await prisma.discount.update({
      where: { id },
      data: { isActive: Boolean(isActive) },
    });
    return NextResponse.json({ discount: updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
