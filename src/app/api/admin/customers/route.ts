import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const staff = await requireStaff("customers:read");
    const url = new URL(request.url);
    const segment = url.searchParams.get("segment");
    const q = url.searchParams.get("q")?.trim();
    const format = url.searchParams.get("format");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = {};
    if (segment && segment !== "ALL") where.segment = segment;
    if (q) {
      where.OR = [
        { email: { contains: q, mode: "insensitive" } },
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ];
    }

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { totalSpent: "desc" },
      include: {
        addresses: true,
        notes: { orderBy: { createdAt: "desc" } },
        orders: { orderBy: { createdAt: "desc" }, take: 5, select: { id: true, orderNumber: true, grandTotal: true, status: true, createdAt: true } },
        _count: { select: { wishlist: true, carts: true, orders: true } },
      },
    });

    if (format === "csv") {
      await requireStaff("customers:export");
      await writeAuditLog({
        userId: staff.id,
        actorEmail: staff.email,
        action: "customer.export_csv",
        entityType: "Customer",
        details: { count: customers.length },
      });

      const header = "Email,FirstName,LastName,Phone,Segment,OrdersCount,TotalSpentINR,EmailConsent,WhatsAppConsent\n";
      const rows = customers
        .map(
          (c) =>
            `"${c.email}","${c.firstName}","${c.lastName || ""}","${c.phone || ""}","${c.segment}",${c.ordersCount},${Number(c.totalSpent)},${c.acceptsEmailMkt},${c.acceptsWhatsappMkt}`
        )
        .join("\n");

      return new NextResponse(header + rows, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="uphariq-customers.csv"',
        },
      });
    }

    return NextResponse.json({ customers });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("customers:write");
    const body = await request.json();

    if (body.action === "add_note" && body.customerId && body.content) {
      const note = await prisma.customerNote.create({
        data: {
          customerId: body.customerId,
          authorName: staff.name,
          content: String(body.content),
          category: body.category || "GENERAL",
        },
      });
      return NextResponse.json({ note }, { status: 201 });
    }

    if (body.action === "update_tags" && body.customerId) {
      const updated = await prisma.customer.update({
        where: { id: body.customerId },
        data: {
          tags: Array.isArray(body.tags) ? body.tags : [],
          ...(body.segment && { segment: body.segment }),
        },
      });
      return NextResponse.json({ customer: updated });
    }

    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !body.firstName) {
      return NextResponse.json({ error: "Email and first name are required." }, { status: 400 });
    }

    const customer = await prisma.customer.upsert({
      where: { email },
      update: {
        firstName: body.firstName,
        lastName: body.lastName || null,
        phone: body.phone || null,
        tags: body.tags || [],
      },
      create: {
        email,
        firstName: body.firstName,
        lastName: body.lastName || null,
        phone: body.phone || null,
        tags: body.tags || ["Manual"],
        segment: body.segment || "NEW",
      },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "customer.create",
      entityType: "Customer",
      entityId: customer.id,
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
