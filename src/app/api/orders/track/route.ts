import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const orderNumber = url.searchParams.get("orderNumber")?.trim().toUpperCase();
  const contact = url.searchParams.get("contact")?.trim().toLowerCase();

  if (!orderNumber || !contact) {
    return NextResponse.json(
      { error: "Provide both your Order Number and Email or Phone." },
      { status: 400 }
    );
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: { select: { productTitle: true, variantTitle: true, quantity: true, imageUrl: true, totalPrice: true } },
      shipments: { select: { provider: true, courierName: true, awbCode: true, trackingUrl: true, status: true, estimatedDelivery: true, dispatchedAt: true, deliveredAt: true } },
      timeline: { orderBy: { createdAt: "asc" }, select: { status: true, title: true, description: true, createdAt: true } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "No matching order found." }, { status: 404 });
  }

  const emailMatch = order.guestEmail.toLowerCase() === contact;
  const phoneDigits = (order.guestPhone || "").replace(/\D/g, "");
  const contactDigits = contact.replace(/\D/g, "");
  const phoneMatch = contactDigits.length >= 8 && phoneDigits.endsWith(contactDigits.slice(-10));

  if (!emailMatch && !phoneMatch) {
    return NextResponse.json({ error: "Order details do not match our records." }, { status: 403 });
  }

  // Return privacy-safe order tracking snapshot (never leak full address or internal notes)
  const addr = order.shippingAddress as { city?: string; state?: string; postalCode?: string };
  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      grandTotal: order.grandTotal,
      createdAt: order.createdAt,
      destination: `${addr?.city || ""}, ${addr?.state || ""} (${addr?.postalCode || ""})`,
      items: order.items,
      shipments: order.shipments,
      timeline: order.timeline,
    },
  });
}
