import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission, writeAuditLog } from "@/lib/auth";
import { calculateServerPricing } from "@/lib/commerce";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const q = url.searchParams.get("q")?.trim();

  // Strict authorization: Staff sees filtered store orders; customers ONLY see their own orders
  if (user.accountType === "STAFF" && hasPermission(user, "orders:read")) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {};
    if (status && status !== "ALL") where.status = status;
    if (q) {
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { guestEmail: { contains: q, mode: "insensitive" } },
        { guestPhone: { contains: q, mode: "insensitive" } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        items: true,
        payments: true,
        shipments: true,
        returns: true,
        refunds: true,
        timeline: { orderBy: { createdAt: "desc" } },
        customer: { select: { id: true, firstName: true, lastName: true, email: true, segment: true } },
      },
    });
    return NextResponse.json({ orders });
  }

  // Customer-scoped query (prevents IDOR)
  const orders = await prisma.order.findMany({
    where: {
      OR: [
        ...(user.customerId ? [{ customerId: user.customerId }] : []),
        { guestEmail: user.email },
      ],
    },
    orderBy: { createdAt: "desc" },
    include: {
      items: true,
      shipments: true,
      timeline: { orderBy: { createdAt: "desc" } },
    },
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "orders:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const pricing = await calculateServerPricing({
      items: body.items || [],
      discountCode: body.discountCode,
      pincode: body.shippingAddress?.postalCode,
      shippingState: body.shippingAddress?.state,
      paymentMethod: body.paymentMethod || "COD",
    });

    if (pricing.stockErrors.length > 0) {
      return NextResponse.json({ error: pricing.stockErrors[0] }, { status: 409 });
    }

    const orderNum = `UPH-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = await prisma.order.create({
      data: {
        orderNumber: orderNum,
        invoiceNumber: `INV-${orderNum}`,
        guestEmail: String(body.email || "manual@uphariq.com").toLowerCase(),
        guestPhone: body.phone || null,
        status: "CONFIRMED",
        paymentStatus: body.paymentStatus || "PENDING",
        paymentMethod: body.paymentMethod || "COD",
        subtotal: pricing.subtotal,
        discountTotal: pricing.discountTotal,
        shippingTotal: pricing.shippingTotal,
        taxTotal: pricing.taxTotal,
        grandTotal: pricing.grandTotal,
        isInterstateGst: pricing.isInterstateGst,
        shippingAddress: body.shippingAddress || { fullName: "Manual Order", city: "Jodhpur", state: "Rajasthan", postalCode: "342005", line1: "Studio Pickup" },
        source: "ADMIN_MANUAL",
        internalNotes: body.internalNotes || "Created manually via Admin Panel",
        items: {
          create: pricing.items.map((item) => ({
            variantId: item.variantId,
            productTitle: item.productTitle,
            variantTitle: item.variantTitle,
            sku: item.sku,
            imageUrl: item.imageUrl,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            totalPrice: item.lineSubtotal,
          })),
        },
        timeline: {
          create: [{ status: "CONFIRMED", title: "Manual order created by staff", actor: user.email }],
        },
      },
      include: { items: true },
    });

    await writeAuditLog({
      userId: user.id,
      actorEmail: user.email,
      action: "order.manual_create",
      entityType: "Order",
      entityId: order.id,
      details: { orderNumber: order.orderNumber, grandTotal: Number(order.grandTotal) },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Manual order error:", err);
    return NextResponse.json({ error: "Could not create manual order." }, { status: 500 });
  }
}
