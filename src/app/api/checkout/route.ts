import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CART_COOKIE, getCurrentUser } from "@/lib/auth";
import { calculateServerPricing, checkIndiaPinServiceability } from "@/lib/commerce";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const checkoutSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  shippingAddress: z.object({
    fullName: z.string().min(2).max(100),
    phone: z.string().min(8).max(20),
    line1: z.string().min(4).max(200),
    line2: z.string().max(200).optional(),
    landmark: z.string().max(120).optional(),
    city: z.string().min(2).max(80),
    state: z.string().min(2).max(80),
    postalCode: z.string().regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code"),
    country: z.string().default("India"),
  }),
  paymentMethod: z.enum(["RAZORPAY", "CASHFREE", "STRIPE", "UPI", "COD"]).default("UPI"),
  discountCode: z.string().max(40).optional().nullable(),
  giftCardCode: z.string().max(40).optional().nullable(),
  gstin: z.string().max(20).optional().nullable(),
  customerNote: z.string().max(300).optional().nullable(),
  acceptsMarketing: z.boolean().optional(),
  idempotencyKey: z.string().min(8).max(120).optional(),
  // Optional direct items for API/testing; otherwise loaded from server cart
  items: z
    .array(
      z.object({
        variantId: z.string(),
        quantity: z.number().int().min(1).max(20),
        personalization: z
          .object({
            giftMessage: z.string().max(150).optional(),
            customName: z.string().max(60).optional(),
          })
          .optional()
          .nullable(),
      })
    )
    .optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many checkout requests. Please wait a moment." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your delivery details and PIN code.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const pinCheck = checkIndiaPinServiceability(data.shippingAddress.postalCode);
    if (!pinCheck.serviceable) {
      return NextResponse.json(
        { error: `PIN code ${data.shippingAddress.postalCode} is currently not serviceable.` },
        { status: 400 }
      );
    }

    // Idempotency check to prevent duplicate orders
    if (data.idempotencyKey) {
      const existingOrder = await prisma.order.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
        include: { items: true, payments: true },
      });
      if (existingOrder) {
        return NextResponse.json({ order: existingOrder, idempotentReplay: true });
      }
    }

    const cookieStore = await cookies();
    const cartToken = cookieStore.get(CART_COOKIE)?.value;
    const user = await getCurrentUser();

    let cartId: string | null = null;
    let itemsInput = data.items;

    if (!itemsInput || itemsInput.length === 0) {
      const cart = cartToken
        ? await prisma.cart.findUnique({
            where: { sessionToken: cartToken },
            include: { items: true },
          })
        : null;
      if (!cart || cart.items.length === 0) {
        return NextResponse.json({ error: "Your shopping cart is empty." }, { status: 400 });
      }
      cartId = cart.id;
      itemsInput = cart.items.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
        personalization: i.personalization as { giftMessage?: string; customName?: string } | null,
      }));
    }

    // Server-side authoritative pricing calculation
    const pricing = await calculateServerPricing({
      items: itemsInput,
      discountCode: data.discountCode,
      giftCardCode: data.giftCardCode,
      shippingState: data.shippingAddress.state,
      pincode: data.shippingAddress.postalCode,
      paymentMethod: data.paymentMethod,
    });

    if (pricing.stockErrors.length > 0) {
      return NextResponse.json({ error: pricing.stockErrors[0], stockErrors: pricing.stockErrors }, { status: 409 });
    }

    const email = data.email.trim().toLowerCase();
    const orderNum = `UPH-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const invoiceNum = `INV-${orderNum}`;

    // Transactional stock decrement + Order + CRM update
    const order = await prisma.$transaction(async (tx) => {
      // 1. Atomic stock deduction with oversell guard
      for (const item of pricing.items) {
        const updated = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stockQuantity: { gte: item.quantity },
          },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });
        if (updated.count === 0) {
          throw new Error(`INSUFFICIENT_STOCK:${item.productTitle}`);
        }

        const primaryWh = await tx.warehouse.findFirst({ where: { isPrimary: true } });
        if (primaryWh) {
          await tx.inventoryLevel.updateMany({
            where: { warehouseId: primaryWh.id, variantId: item.variantId },
            data: { available: { decrement: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              warehouseId: primaryWh.id,
              variantId: item.variantId,
              delta: -item.quantity,
              reason: "ORDER_SALE",
              referenceId: orderNum,
              note: `Reserved & deducted for order ${orderNum}`,
            },
          });
        }
      }

      // 2. Upsert Customer CRM profile
      const nameParts = data.shippingAddress.fullName.trim().split(/\s+/);
      const customer = await tx.customer.upsert({
        where: { email },
        update: {
          phone: data.phone,
          ...(data.acceptsMarketing ? { acceptsEmailMkt: true, consentUpdatedAt: new Date() } : {}),
        },
        create: {
          userId: user?.id && user.email === email ? user.id : null,
          email,
          firstName: nameParts[0] || "Customer",
          lastName: nameParts.slice(1).join(" ") || null,
          phone: data.phone,
          segment: "NEW",
          acceptsEmailMkt: Boolean(data.acceptsMarketing),
          consentUpdatedAt: data.acceptsMarketing ? new Date() : null,
        },
      });

      // 3. Redeem Gift Card if applied
      if (pricing.appliedGiftCardCode && pricing.giftCardTotal > 0) {
        const gc = await tx.giftCard.findUnique({ where: { code: pricing.appliedGiftCardCode } });
        if (gc && Number(gc.currentBalance) >= pricing.giftCardTotal) {
          await tx.giftCard.update({
            where: { id: gc.id },
            data: { currentBalance: { decrement: pricing.giftCardTotal } },
          });
          await tx.giftCardTransaction.create({
            data: {
              giftCardId: gc.id,
              delta: -pricing.giftCardTotal,
              note: `Redeemed on order ${orderNum}`,
            },
          });
        }
      }

      // 4. Increment discount usage
      if (pricing.appliedDiscountCode) {
        await tx.discount.updateMany({
          where: { code: pricing.appliedDiscountCode },
          data: { usageCount: { increment: 1 } },
        });
      }

      const isCod = data.paymentMethod === "COD";
      // Online payments start as PENDING_PAYMENT until webhook/provider verifies (or CONFIRMED for COD)
      const initialOrderStatus = isCod ? "CONFIRMED" : "PENDING_PAYMENT";
      const initialPaymentStatus = isCod ? "PENDING" : "PENDING";

      // 5. Create Order + Items + Payment + Timeline
      const createdOrder = await tx.order.create({
        data: {
          orderNumber: orderNum,
          invoiceNumber: invoiceNum,
          customerId: customer.id,
          guestEmail: email,
          guestPhone: data.phone,
          status: initialOrderStatus,
          paymentStatus: initialPaymentStatus,
          paymentMethod: data.paymentMethod,
          subtotal: pricing.subtotal,
          discountTotal: pricing.discountTotal,
          giftCardTotal: pricing.giftCardTotal,
          shippingTotal: pricing.shippingTotal + pricing.codFee,
          taxTotal: pricing.taxTotal,
          grandTotal: pricing.grandTotal,
          discountCode: pricing.appliedDiscountCode,
          giftCardCode: pricing.appliedGiftCardCode,
          shippingAddress: data.shippingAddress,
          billingAddress: data.shippingAddress,
          gstin: data.gstin || null,
          isInterstateGst: pricing.isInterstateGst,
          customerNote: data.customerNote || null,
          idempotencyKey: data.idempotencyKey || null,
          items: {
            create: pricing.items.map((item) => ({
              variantId: item.variantId,
              productTitle: item.productTitle,
              variantTitle: item.variantTitle,
              sku: item.sku,
              imageUrl: item.imageUrl,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              taxRate: item.taxRate,
              taxAmount: item.taxAmount,
              totalPrice: item.lineSubtotal,
              personalization: item.personalization
                ? JSON.parse(JSON.stringify(item.personalization))
                : undefined,
              hsnCode: item.hsnCode,
            })),
          },
          payments: {
            create: {
              provider: data.paymentMethod === "UPI" ? "RAZORPAY" : data.paymentMethod,
              providerOrderId: `pg_ord_${orderNum}`,
              amount: pricing.grandTotal,
              status: initialPaymentStatus,
              methodDetail: data.paymentMethod.toLowerCase(),
              idempotencyKey: data.idempotencyKey ? `pay_${data.idempotencyKey}` : null,
            },
          },
          timeline: {
            create: {
              status: initialOrderStatus,
              title: isCod
                ? "Cash on Delivery order confirmed"
                : `Order created — awaiting ${data.paymentMethod} verification`,
              description: `Estimated delivery to ${data.shippingAddress.city} (${data.shippingAddress.postalCode}): ${pinCheck.estimatedDaysMin}–${pinCheck.estimatedDaysMax} business days.`,
              actor: "SYSTEM",
            },
          },
        },
        include: { items: true, payments: true, timeline: true },
      });

      // 6. Update Customer CRM metrics & segment
      const newCount = customer.ordersCount + 1;
      const newSpent = Number(customer.totalSpent) + pricing.grandTotal;
      const newAov = Number((newSpent / newCount).toFixed(2));
      const newSegment =
        newSpent >= 5000 ? "VIP" : newSpent >= 2000 ? "HIGH_VALUE" : newCount >= 2 ? "REPEAT" : "NEW";

      await tx.customer.update({
        where: { id: customer.id },
        data: {
          ordersCount: newCount,
          totalSpent: newSpent,
          averageOrderValue: newAov,
          lastOrderAt: new Date(),
          segment: newSegment,
        },
      });

      // 7. Queue transactional notification log
      await tx.notificationLog.create({
        data: {
          channel: "EMAIL",
          recipient: email,
          subject: `Order ${orderNum} Received — Uphariq`,
          body: `Thank you for your Uphariq order ${orderNum} totaling ₹${pricing.grandTotal}.`,
          status: "QUEUED",
          contextType: "ORDER",
          contextId: createdOrder.id,
        },
      });

      // 8. Clear server cart
      if (cartId) {
        await tx.cartItem.deleteMany({ where: { cartId } });
      }

      return createdOrder;
    });

    return NextResponse.json(
      {
        order,
        paymentSession: {
          provider: order.paymentMethod,
          providerOrderId: order.payments[0]?.providerOrderId,
          amountPaise: Math.round(Number(order.grandTotal) * 100),
          currency: "INR",
          requiresOnlineVerification: order.paymentMethod !== "COD",
        },
      },
      { status: 201 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Checkout failed.";
    if (msg.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: `Insufficient stock for ${msg.split(":")[1]}. Please adjust cart quantities.` },
        { status: 409 }
      );
    }
    console.error("Checkout error:", err);
    return NextResponse.json({ error: "Unable to complete checkout." }, { status: 500 });
  }
}
