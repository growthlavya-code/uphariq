import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !user.customerId) {
    return NextResponse.json({ error: "Please log in to manage your account." }, { status: 401 });
  }

  const body = await request.json();

  if (body.action === "add_address") {
    const a = body.address;
    if (a.isDefault) {
      await prisma.address.updateMany({ where: { customerId: user.customerId }, data: { isDefault: false } });
    }
    const addr = await prisma.address.create({
      data: {
        customerId: user.customerId,
        label: a.label || "Home",
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2 || null,
        city: a.city,
        state: a.state,
        postalCode: a.postalCode,
        country: "India",
        isDefault: Boolean(a.isDefault),
      },
    });
    return NextResponse.json({ address: addr }, { status: 201 });
  }

  if (body.action === "delete_address" && body.addressId) {
    await prisma.address.deleteMany({
      where: { id: body.addressId, customerId: user.customerId },
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "update_consent") {
    await prisma.customer.update({
      where: { id: user.customerId },
      data: {
        acceptsEmailMkt: Boolean(body.acceptsEmailMkt),
        acceptsSmsMkt: Boolean(body.acceptsSmsMkt),
        acceptsWhatsappMkt: Boolean(body.acceptsWhatsappMkt),
        consentUpdatedAt: new Date(),
      },
    });
    await prisma.marketingConsent.createMany({
      data: [
        { customerId: user.customerId, channel: "EMAIL", granted: Boolean(body.acceptsEmailMkt), source: "ACCOUNT" },
        { customerId: user.customerId, channel: "SMS", granted: Boolean(body.acceptsSmsMkt), source: "ACCOUNT" },
        { customerId: user.customerId, channel: "WHATSAPP", granted: Boolean(body.acceptsWhatsappMkt), source: "ACCOUNT" },
      ],
    });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "request_data_export") {
    await prisma.customer.update({
      where: { id: user.customerId },
      data: { dataExportRequested: true },
    });
    const profile = await prisma.customer.findUnique({
      where: { id: user.customerId },
      include: { addresses: true, orders: { include: { items: true } }, consents: true },
    });
    return NextResponse.json({ exportedData: profile });
  }

  if (body.action === "request_deletion") {
    await prisma.customer.update({
      where: { id: user.customerId },
      data: { deletionRequestedAt: new Date() },
    });
    return NextResponse.json({ ok: true, message: "Your account data deletion request has been logged." });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
