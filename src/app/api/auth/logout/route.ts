import { NextResponse } from "next/server";
import { destroySession, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  await destroySession();
  return NextResponse.json({ ok: true });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });

  const customer = user.customerId
    ? await prisma.customer.findUnique({
        where: { id: user.customerId },
        include: {
          addresses: { orderBy: { isDefault: "desc" } },
          orders: {
            orderBy: { createdAt: "desc" },
            take: 20,
            include: { items: true, shipments: true },
          },
        },
      })
    : null;

  return NextResponse.json({ user, customer });
}
