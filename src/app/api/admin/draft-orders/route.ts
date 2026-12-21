import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface DraftOrderRecord {
  id: string;
  draftNumber: string;
  channel: "WHATSAPP" | "PHONE" | "CORPORATE_B2B" | "CUSTOM";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  state: string;
  postalCode: string;
  variantId: string;
  productTitle: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  shippingFee: number;
  taxAmount: number;
  grandTotal: number;
  paymentTerms: string;
  notes: string;
  status: "DRAFT" | "INVOICE_SENT" | "CONVERTED" | "CANCELLED";
  convertedOrderNumber?: string;
  createdAt: string;
}

const SETTING_KEY = "uphariq_draft_orders_v1";

async function readDrafts(): Promise<DraftOrderRecord[]> {
  const row = await prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } });
  if (!row || !Array.isArray(row.value)) return [];
  return row.value as unknown as DraftOrderRecord[];
}

export async function GET() {
  try {
    await requireStaff("orders:read");
    const drafts = await readDrafts();
    return NextResponse.json({ drafts });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("orders:write");
    const body = await request.json();
    const drafts = await readDrafts();

    if (body.action === "convert") {
      const idx = drafts.findIndex((d) => d.id === body.draftId);
      if (idx < 0) return NextResponse.json({ error: "Draft order not found" }, { status: 404 });
      const draft = drafts[idx];
      if (draft.status === "CONVERTED") {
        return NextResponse.json({ error: `Already converted to ${draft.convertedOrderNumber}` }, { status: 400 });
      }

      const variant = await prisma.productVariant.findUnique({
        where: { id: draft.variantId },
        include: { product: { include: { media: { take: 1, orderBy: { position: "asc" } } } } },
      });
      if (!variant) return NextResponse.json({ error: "Referenced product variant not found" }, { status: 404 });
      if (variant.stockQuantity < draft.quantity) {
        return NextResponse.json({ error: `Insufficient stock (${variant.stockQuantity} available)` }, { status: 400 });
      }

      const orderNumber = `UPH-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
      const order = await prisma.$transaction(async (tx) => {
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stockQuantity: { decrement: draft.quantity } },
        });
        return tx.order.create({
          data: {
            orderNumber,
            guestEmail: draft.customerEmail,
            guestPhone: draft.customerPhone,
            status: "CONFIRMED",
            paymentStatus: "PENDING",
            paymentMethod: draft.paymentTerms === "COD" ? "COD" : "UPI",
            subtotal: draft.unitPrice * draft.quantity,
            discountTotal: draft.discountAmount,
            shippingTotal: draft.shippingFee,
            taxTotal: draft.taxAmount,
            grandTotal: draft.grandTotal,
            shippingAddress: {
              fullName: draft.customerName,
              phone: draft.customerPhone,
              line1: `${draft.channel} Order Address`,
              city: draft.city,
              state: draft.state,
              postalCode: draft.postalCode,
              country: "India",
            },
            internalNotes: `Converted from ${draft.draftNumber} (${draft.channel}). ${draft.notes}`,
            source: "ADMIN_MANUAL",
            items: {
              create: {
                variantId: variant.id,
                productTitle: variant.product.title,
                variantTitle: variant.title,
                sku: variant.sku,
                imageUrl: variant.imageUrl || variant.product.media[0]?.url || null,
                quantity: draft.quantity,
                unitPrice: draft.unitPrice,
                taxRate: 12,
                taxAmount: draft.taxAmount,
                totalPrice: draft.unitPrice * draft.quantity,
              },
            },
            timeline: {
              create: {
                status: "CONFIRMED",
                title: `Converted from Draft ${draft.draftNumber}`,
                description: `Created via ${draft.channel} by ${staff.email}`,
                actor: staff.email,
              },
            },
          },
        });
      });

      draft.status = "CONVERTED";
      draft.convertedOrderNumber = order.orderNumber;
      await prisma.storeSetting.upsert({
        where: { key: SETTING_KEY },
        update: { value: drafts as unknown as object },
        create: { key: SETTING_KEY, value: drafts as unknown as object },
      });
      await writeAuditLog({
        userId: staff.id,
        actorEmail: staff.email,
        action: "draft_order.convert",
        entityType: "Order",
        entityId: order.orderNumber,
        details: { draftNumber: draft.draftNumber },
      });
      return NextResponse.json({ drafts, order });
    }

    // Create new Draft Order
    const variant = await prisma.productVariant.findUnique({
      where: { id: String(body.variantId) },
      include: { product: { select: { title: true } } },
    });
    if (!variant) return NextResponse.json({ error: "Select a valid product variant." }, { status: 400 });

    const quantity = Math.max(1, parseInt(String(body.quantity || 1), 10));
    const unitPrice = body.customUnitPrice ? Number(body.customUnitPrice) : Number(variant.price);
    const discountAmount = Math.max(0, Number(body.discountAmount || 0));
    const lineSub = unitPrice * quantity;
    const shippingFee = body.shippingFee !== undefined && body.shippingFee !== "" ? Number(body.shippingFee) : lineSub >= 499 ? 0 : 79;
    const taxable = Math.max(0, lineSub - discountAmount);
    const taxAmount = Number(((taxable * 12) / 112).toFixed(2));
    const grandTotal = Number((taxable + shippingFee).toFixed(2));

    const draft: DraftOrderRecord = {
      id: `drf_${Date.now().toString(36)}`,
      draftNumber: `DRF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      channel: body.channel || "WHATSAPP",
      customerName: String(body.customerName || "").trim(),
      customerEmail: String(body.customerEmail || "").trim().toLowerCase(),
      customerPhone: String(body.customerPhone || "").trim(),
      city: String(body.city || "Jodhpur").trim(),
      state: String(body.state || "Rajasthan").trim(),
      postalCode: String(body.postalCode || "342005").trim(),
      variantId: variant.id,
      productTitle: `${variant.product.title} (${variant.title})`,
      quantity,
      unitPrice,
      discountAmount,
      shippingFee,
      taxAmount,
      grandTotal,
      paymentTerms: String(body.paymentTerms || "PREPAID_LINK"),
      notes: String(body.notes || ""),
      status: "DRAFT",
      createdAt: new Date().toISOString(),
    };

    drafts.unshift(draft);
    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: drafts as unknown as object },
      create: { key: SETTING_KEY, value: drafts as unknown as object },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "draft_order.create",
      entityType: "DraftOrder",
      entityId: draft.draftNumber,
    });

    return NextResponse.json({ drafts, draft }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
