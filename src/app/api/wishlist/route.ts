import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { randomToken } from "@/lib/crypto";

const WISHLIST_COOKIE = "uphariq_wl";

async function getScope() {
  const user = await getCurrentUser();
  const cookieStore = await cookies();
  let sid = cookieStore.get(WISHLIST_COOKIE)?.value;
  if (!user?.customerId && !sid) {
    sid = randomToken(16);
    cookieStore.set(WISHLIST_COOKIE, sid, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 24 * 60 * 60,
    });
  }
  return { customerId: user?.customerId ?? null, sessionId: sid ?? null };
}

export async function GET() {
  const { customerId, sessionId } = await getScope();
  const items = await prisma.wishlistItem.findMany({
    where: customerId ? { customerId } : sessionId ? { sessionId } : { id: "none" },
    include: {
      product: {
        include: {
          media: { orderBy: { position: "asc" }, take: 1 },
          variants: { orderBy: { position: "asc" }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const { customerId, sessionId } = await getScope();
  const { productId } = await request.json();
  if (!productId) return NextResponse.json({ error: "productId required" }, { status: 400 });

  const existing = await prisma.wishlistItem.findFirst({
    where: customerId ? { customerId, productId } : { sessionId, productId },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    return NextResponse.json({ wishlisted: false });
  }

  await prisma.wishlistItem.create({
    data: { customerId, sessionId: customerId ? null : sessionId, productId },
  });
  return NextResponse.json({ wishlisted: true }, { status: 201 });
}
