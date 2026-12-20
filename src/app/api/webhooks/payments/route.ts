import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyHmacSignature } from "@/lib/crypto";

/**
 * Payment Webhook Verification Endpoint (Razorpay / Cashfree / Stripe).
 * - Verifies HMAC-SHA256 signature using server-side secret
 * - Deduplicates events via WebhookEvent.eventId (replay & duplicate protection)
 * - Verifies payment amount matches the stored Order grandTotal before marking PAID/CONFIRMED
 */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const provider = (request.headers.get("x-payment-provider") || "RAZORPAY").toUpperCase();
  const signature =
    request.headers.get("x-razorpay-signature") ||
    request.headers.get("x-webhook-signature") ||
    request.headers.get("stripe-signature");

  const secret =
    provider === "RAZORPAY"
      ? process.env.RAZORPAY_WEBHOOK_SECRET || process.env.WEBHOOK_SIGNING_SECRET || ""
      : process.env.WEBHOOK_SIGNING_SECRET || "";

  const isValid = verifyHmacSignature(rawBody, signature, secret);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      eventId?: string;
      event?: string;
      orderNumber?: string;
      providerPaymentId?: string;
      amount?: number;
      status?: string;
    };

    const eventId = payload.eventId || `${provider}_${payload.providerPaymentId || Date.now()}`;

    // Idempotent replay check
    const existing = await prisma.webhookEvent.findUnique({ where: { eventId } });
    if (existing) {
      return NextResponse.json({ ok: true, deduplicated: true });
    }

    const webhookRecord = await prisma.webhookEvent.create({
      data: {
        provider,
        eventId,
        eventType: payload.event || "payment.captured",
        signatureValid: true,
        payload,
      },
    });

    if (payload.orderNumber && (payload.event === "payment.captured" || payload.status === "PAID")) {
      const order = await prisma.order.findUnique({
        where: { orderNumber: payload.orderNumber },
        include: { payments: true },
      });

      if (!order) {
        await prisma.webhookEvent.update({
          where: { id: webhookRecord.id },
          data: { error: "Order not found" },
        });
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }

      // Verify exact paid amount matches server grandTotal
      const expected = Number(order.grandTotal);
      const received = Number(payload.amount ?? 0);
      if (Math.abs(expected - received) > 0.01) {
        await prisma.webhookEvent.update({
          where: { id: webhookRecord.id },
          data: { error: `Amount mismatch: expected ${expected}, received ${received}` },
        });
        return NextResponse.json({ error: "Payment amount mismatch." }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: order.id },
          data: { status: "CONFIRMED", paymentStatus: "PAID" },
        });
        if (order.payments[0]) {
          await tx.payment.update({
            where: { id: order.payments[0].id },
            data: {
              status: "PAID",
              providerPaymentId: payload.providerPaymentId || `verified_${eventId}`,
              verifiedAt: new Date(),
            },
          });
        }
        await tx.orderTimelineEvent.create({
          data: {
            orderId: order.id,
            status: "CONFIRMED",
            title: `Payment verified via ${provider} webhook`,
            description: `Verified ₹${received.toFixed(2)} (${payload.providerPaymentId || eventId})`,
            actor: "WEBHOOK",
          },
        });
        await tx.webhookEvent.update({
          where: { id: webhookRecord.id },
          data: { processed: true, processedAt: new Date() },
        });
      });
    }

    return NextResponse.json({ ok: true, processed: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Webhook processing error." }, { status: 500 });
  }
}
