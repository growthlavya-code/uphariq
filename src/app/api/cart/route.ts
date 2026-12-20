import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CART_COOKIE, getCurrentUser } from "@/lib/auth";
import { randomToken } from "@/lib/crypto";
import { calculateServerPricing } from "@/lib/commerce";

async function getOrCreateCart(createIfMissing = true) {
  const cookieStore = await cookies();
  let token = cookieStore.get(CART_COOKIE)?.value;
  const user = await getCurrentUser();

  let cart = token
    ? await prisma.cart.findUnique({
        where: { sessionToken: token },
        include: { items: true },
      })
    : null;

  if (!cart && user?.customerId) {
    cart = await prisma.cart.findFirst({
      where: { customerId: user.customerId },
      orderBy: { updatedAt: "desc" },
      include: { items: true },
    });
  }

  if (!cart && createIfMissing) {
    token = randomToken(24);
    cart = await prisma.cart.create({
      data: {
        sessionToken: token,
        customerId: user?.customerId ?? null,
        email: user?.email ?? null,
      },
      include: { items: true },
    });
    cookieStore.set(CART_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
  }

  return cart;
}

async function buildCartResponse(cartId: string, opts?: { pincode?: string; paymentMethod?: string; state?: string }) {
  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });
  if (!cart || cart.items.length === 0) {
    return {
      cartId: cart?.id ?? null,
      items: [],
      subtotal: 0,
      discountTotal: 0,
      appliedDiscountCode: null,
      appliedDiscountTitle: null,
      giftCardTotal: 0,
      appliedGiftCardCode: null,
      shippingTotal: 0,
      codFee: 0,
      taxTotal: 0,
      isInterstateGst: false,
      cgst: 0,
      sgst: 0,
      igst: 0,
      grandTotal: 0,
      totalQuantity: 0,
      stockErrors: [],
    };
  }

  const pricing = await calculateServerPricing({
    items: cart.items.map((i) => ({
      variantId: i.variantId,
      quantity: i.quantity,
      personalization: i.personalization as { giftMessage?: string; customName?: string } | null,
    })),
    discountCode: cart.discountCode,
    giftCardCode: cart.giftCardCode,
    pincode: opts?.pincode,
    paymentMethod: opts?.paymentMethod,
    shippingState: opts?.state,
  });

  return {
    cartId: cart.id,
    ...pricing,
    items: pricing.items.map((pi, idx) => ({
      ...pi,
      cartItemId: cart.items[idx]?.id,
    })),
  };
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cart = await getOrCreateCart(false);
  if (!cart) {
    return NextResponse.json({
      cartId: null,
      items: [],
      subtotal: 0,
      discountTotal: 0,
      shippingTotal: 0,
      taxTotal: 0,
      grandTotal: 0,
      totalQuantity: 0,
      stockErrors: [],
    });
  }

  try {
    const data = await buildCartResponse(cart.id, {
      pincode: url.searchParams.get("pincode") || undefined,
      paymentMethod: url.searchParams.get("paymentMethod") || undefined,
      state: url.searchParams.get("state") || undefined,
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("Cart GET error:", err);
    return NextResponse.json({ error: "Could not load cart." }, { status: 500 });
  }
}

const addItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
  personalization: z
    .object({
      giftMessage: z.string().max(150).optional(),
      customName: z.string().max(60).optional(),
    })
    .optional()
    .nullable(),
  utmSource: z.string().max(80).optional(),
  utmMedium: z.string().max(80).optional(),
  utmCampaign: z.string().max(80).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = addItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: parsed.data.variantId },
      include: { product: true },
    });
    if (!variant || !variant.isAvailable || variant.product.status !== "ACTIVE") {
      return NextResponse.json({ error: "Selected product variant is unavailable." }, { status: 404 });
    }

    const cart = await getOrCreateCart(true);
    if (!cart) return NextResponse.json({ error: "Cart initialization failed." }, { status: 500 });

    if (parsed.data.utmSource) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: {
          utmSource: parsed.data.utmSource,
          utmMedium: parsed.data.utmMedium,
          utmCampaign: parsed.data.utmCampaign,
        },
      });
    }

    const hasPersonalization = Boolean(
      parsed.data.personalization?.customName?.trim() ||
        parsed.data.personalization?.giftMessage?.trim()
    );

    const existingItem = !hasPersonalization
      ? await prisma.cartItem.findFirst({
          where: { cartId: cart.id, variantId: variant.id, personalization: { equals: undefined } },
        })
      : null;

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: Math.min(20, existingItem.quantity + parsed.data.quantity) },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: variant.id,
          quantity: parsed.data.quantity,
          personalization: hasPersonalization ? parsed.data.personalization! : undefined,
        },
      });
    }

    const data = await buildCartResponse(cart.id);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Cart POST error:", err);
    return NextResponse.json({ error: "Could not add item to cart." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const cart = await getOrCreateCart(false);
    if (!cart) return NextResponse.json({ error: "Cart not found." }, { status: 404 });

    if (body.cartItemId && typeof body.quantity === "number") {
      if (body.quantity <= 0) {
        await prisma.cartItem.deleteMany({ where: { id: body.cartItemId, cartId: cart.id } });
      } else {
        await prisma.cartItem.updateMany({
          where: { id: body.cartItemId, cartId: cart.id },
          data: { quantity: Math.min(20, Math.floor(body.quantity)) },
        });
      }
    }

    if ("discountCode" in body) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { discountCode: body.discountCode ? String(body.discountCode).trim().toUpperCase() : null },
      });
    }

    if ("giftCardCode" in body) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { giftCardCode: body.giftCardCode ? String(body.giftCardCode).trim().toUpperCase() : null },
      });
    }

    const data = await buildCartResponse(cart.id, {
      pincode: body.pincode,
      paymentMethod: body.paymentMethod,
      state: body.state,
    });
    return NextResponse.json(data);
  } catch (err) {
    console.error("Cart PATCH error:", err);
    return NextResponse.json({ error: "Could not update cart." }, { status: 500 });
  }
}

export async function DELETE() {
  const cart = await getOrCreateCart(false);
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return NextResponse.json({ ok: true, items: [], grandTotal: 0, totalQuantity: 0 });
}
