import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasPermission, writeAuditLog } from "@/lib/auth";
import { OrderStatus } from "@prisma/client";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: { OR: [{ id }, { orderNumber: id }] },
    include: {
      items: true,
      payments: true,
      shipments: true,
      returns: true,
      refunds: true,
      timeline: { orderBy: { createdAt: "desc" } },
      customer: true,
    },
  });

  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const isStaff = user.accountType === "STAFF" && hasPermission(user, "orders:read");
  const isOwner =
    (user.customerId && order.customerId === user.customerId) ||
    order.guestEmail.toLowerCase() === user.email.toLowerCase();

  if (!isStaff && !isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user, "orders:write")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  try {
    // Status transition & automatic restock on cancellation
    if (body.status) {
      const nextStatus = body.status as OrderStatus;
      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id },
          data: {
            status: nextStatus,
            ...(body.internalNotes !== undefined && { internalNotes: String(body.internalNotes) }),
            ...(body.cancelledReason && { cancelledReason: String(body.cancelledReason) }),
          },
        });

        await tx.orderTimelineEvent.create({
          data: {
            orderId: id,
            status: nextStatus,
            title: `Order status updated to ${nextStatus.replace(/_/g, " ")}`,
            description: body.note || body.cancelledReason || null,
            actor: user.email,
          },
        });

        if (nextStatus === "CANCELLED" && order.status !== "CANCELLED") {
          for (const item of order.items) {
            if (item.variantId) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stockQuantity: { increment: item.quantity } },
              });
            }
          }
        }
      });
    }

    // Dispatch shipment / assign AWB
    if (body.shipment) {
      const s = body.shipment;
      const awb = s.awbCode || `UPH-AWB-${Date.now().toString(36).toUpperCase()}`;
      await prisma.shipment.create({
        data: {
          orderId: id,
          provider: s.provider || "SHIPROCKET",
          courierName: s.courierName || "Delhivery Surface",
          awbCode: awb,
          trackingUrl: s.trackingUrl || `https://www.delhivery.com/track/package/${awb}`,
          status: "PICKED_UP",
          dispatchedAt: new Date(),
        },
      });
      await prisma.order.update({ where: { id }, data: { status: "SHIPPED" } });
      await prisma.orderTimelineEvent.create({
        data: {
          orderId: id,
          status: "SHIPPED",
          title: `Dispatched via ${s.courierName || s.provider || "Courier"}`,
          description: `AWB: ${awb}`,
          actor: user.email,
        },
      });
    }

    // Refund / partial refund
    if (body.refund) {
      const r = body.refund;
      const amount = Number(r.amount);
      if (amount > 0 && amount <= Number(order.grandTotal)) {
        const isPartial = amount < Number(order.grandTotal);
        await prisma.refund.create({
          data: {
            orderId: id,
            amount,
            reason: r.reason || "Customer requested refund",
            status: "PROCESSED",
            isPartial,
            processedBy: user.email,
            processedAt: new Date(),
          },
        });
        await prisma.order.update({
          where: { id },
          data: {
            status: isPartial ? order.status : "REFUNDED",
            paymentStatus: isPartial ? "PARTIALLY_REFUNDED" : "REFUNDED",
          },
        });
        await prisma.orderTimelineEvent.create({
          data: {
            orderId: id,
            status: isPartial ? "REFUND_PENDING" : "REFUNDED",
            title: `${isPartial ? "Partial" : "Full"} refund processed (₹${amount.toFixed(2)})`,
            description: r.reason || null,
            actor: user.email,
          },
        });
      }
    }

    await writeAuditLog({
      userId: user.id,
      actorEmail: user.email,
      action: "order.update",
      entityType: "Order",
      entityId: id,
      details: body,
    });

    const refreshed = await prisma.order.findUnique({
      where: { id },
      include: { items: true, payments: true, shipments: true, refunds: true, returns: true, timeline: { orderBy: { createdAt: "desc" } } },
    });

    return NextResponse.json({ order: refreshed });
  } catch (err) {
    console.error("Order PATCH error:", err);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
