import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const returnSchema = z.object({
  orderNumber: z.string().min(4).max(40),
  type: z.enum(["RETURN", "EXCHANGE"]).default("RETURN"),
  reason: z.string().min(4).max(160),
  details: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in to submit a return or exchange request." }, { status: 401 });

  const parsed = returnSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please provide order number and reason." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { orderNumber: parsed.data.orderNumber.trim().toUpperCase() } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  // Strict ownership check
  const isOwner =
    (user.customerId && order.customerId === user.customerId) ||
    order.guestEmail.toLowerCase() === user.email.toLowerCase() ||
    user.accountType === "STAFF";
  if (!isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const req = await prisma.returnRequest.create({
    data: {
      orderId: order.id,
      type: parsed.data.type,
      reason: parsed.data.reason,
      details: parsed.data.details || null,
      status: "REQUESTED",
    },
  });

  await prisma.order.update({ where: { id: order.id }, data: { status: "RETURN_REQUESTED" } });
  await prisma.orderTimelineEvent.create({
    data: {
      orderId: order.id,
      status: "RETURN_REQUESTED",
      title: `${parsed.data.type} requested by customer`,
      description: parsed.data.reason,
      actor: user.email,
    },
  });

  return NextResponse.json({ returnRequest: req }, { status: 201 });
}
