import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

/**
 * Customer 360° CRM Profile API (Shopify-level CRM)
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireStaff("customers:read");
    const { id } = await context.params;
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        addresses: { orderBy: { isDefault: "desc" } },
        notes: { orderBy: { createdAt: "desc" } },
        consents: { orderBy: { recordedAt: "desc" }, take: 20 },
        orders: {
          orderBy: { createdAt: "desc" },
          include: { items: true, shipments: true, refunds: true },
        },
        carts: {
          where: { items: { some: {} } },
          include: { items: { include: { variant: { include: { product: { select: { title: true, slug: true } } } } } } },
        },
        wishlist: {
          include: { product: { select: { id: true, title: true, slug: true, regularPrice: true } } },
        },
      },
    });
    if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    return NextResponse.json({ customer });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const staff = await requireStaff("customers:write");
    const { id } = await context.params;
    const body = await request.json();

    const updated = await prisma.customer.update({
      where: { id },
      data: {
        ...(body.firstName !== undefined && { firstName: String(body.firstName) }),
        ...(body.lastName !== undefined && { lastName: body.lastName || null }),
        ...(body.phone !== undefined && { phone: body.phone || null }),
        ...(body.segment !== undefined && { segment: String(body.segment) }),
        ...(Array.isArray(body.tags) && { tags: body.tags }),
        ...(body.acceptsEmailMkt !== undefined && { acceptsEmailMkt: Boolean(body.acceptsEmailMkt), consentUpdatedAt: new Date() }),
        ...(body.acceptsSmsMkt !== undefined && { acceptsSmsMkt: Boolean(body.acceptsSmsMkt), consentUpdatedAt: new Date() }),
        ...(body.acceptsWhatsappMkt !== undefined && { acceptsWhatsappMkt: Boolean(body.acceptsWhatsappMkt), consentUpdatedAt: new Date() }),
      },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "customer.crm_update",
      entityType: "Customer",
      entityId: id,
      details: { updatedFields: Object.keys(body) },
    });

    return NextResponse.json({ customer: updated });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
