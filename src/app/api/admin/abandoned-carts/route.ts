import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("crm:read");
    const carts = await prisma.cart.findMany({
      where: { items: { some: {} } },
      orderBy: { updatedAt: "desc" },
      take: 40,
      include: {
        customer: { select: { id: true, firstName: true, lastName: true, email: true, phone: true, acceptsEmailMkt: true } },
        items: {
          include: {
            variant: {
              include: {
                product: { select: { title: true, slug: true } },
              },
            },
          },
        },
      },
    });

    const formatted = carts.map((c) => {
      const value = c.items.reduce((s, i) => s + Number(i.variant.price) * i.quantity, 0);
      return {
        id: c.id,
        email: c.customer?.email || c.email || "Guest session",
        customerName: c.customer ? `${c.customer.firstName} ${c.customer.lastName || ""}`.trim() : "Anonymous Visitor",
        acceptsEmailMkt: c.customer?.acceptsEmailMkt ?? false,
        itemCount: c.items.reduce((s, i) => s + i.quantity, 0),
        cartValue: Number(value.toFixed(2)),
        items: c.items.map((i) => ({
          title: i.variant.product.title,
          variant: i.variant.title,
          quantity: i.quantity,
          price: Number(i.variant.price),
        })),
        abandonedNotifiedAt: c.abandonedNotifiedAt,
        updatedAt: c.updatedAt,
      };
    });

    return NextResponse.json({ carts: formatted });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("crm:write");
    const { cartId } = await request.json();
    const cart = await prisma.cart.findUnique({
      where: { id: cartId },
      include: { customer: true },
    });
    if (!cart) return NextResponse.json({ error: "Cart not found" }, { status: 404 });

    const recipient = cart.customer?.email || cart.email;
    if (!recipient) {
      return NextResponse.json({ error: "No email address captured on this guest cart." }, { status: 400 });
    }
    if (cart.customer && !cart.customer.acceptsEmailMkt) {
      return NextResponse.json(
        { error: "Skipped: Customer has not opted in to promotional email reminders." },
        { status: 403 }
      );
    }

    await prisma.cart.update({ where: { id: cartId }, data: { abandonedNotifiedAt: new Date() } });
    await prisma.notificationLog.create({
      data: {
        channel: "EMAIL",
        recipient,
        subject: "Your Uphariq wall frame is still waiting in your bag",
        body: "Return to Uphariq to complete your order. Use code WELCOME10 for 10% off.",
        status: "QUEUED",
        contextType: "ABANDONED_CART",
        contextId: cartId,
      },
    });
    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "crm.abandoned_cart_reminder", entityType: "Cart", entityId: cartId });

    return NextResponse.json({ ok: true, recipient });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
