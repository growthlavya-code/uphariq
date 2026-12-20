import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const reviewSchema = z.object({
  productId: z.string().min(1),
  authorName: z.string().min(2).max(80),
  authorCity: z.string().max(80).optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  body: z.string().min(10).max(1200),
});

export async function POST(request: Request) {
  try {
    const parsed = reviewSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please provide a valid rating (1–5) and review (10+ characters)." }, { status: 400 });
    }

    const user = await getCurrentUser();
    let verifiedPurchase = false;
    if (user?.customerId) {
      const prior = await prisma.order.findFirst({
        where: {
          customerId: user.customerId,
          status: { in: ["DELIVERED", "CONFIRMED", "SHIPPED"] },
          items: { some: { variant: { productId: parsed.data.productId } } },
        },
      });
      verifiedPurchase = Boolean(prior);
    }

    const review = await prisma.review.create({
      data: {
        productId: parsed.data.productId,
        customerId: user?.customerId ?? null,
        authorName: parsed.data.authorName.trim(),
        authorCity: parsed.data.authorCity?.trim() || null,
        rating: parsed.data.rating,
        title: parsed.data.title?.trim() || null,
        body: parsed.data.body.trim(),
        verifiedPurchase,
        isApproved: true,
      },
    });

    const stats = await prisma.review.aggregate({
      where: { productId: parsed.data.productId, isApproved: true },
      _avg: { rating: true },
      _count: true,
    });

    await prisma.product.update({
      where: { id: parsed.data.productId },
      data: {
        ratingAverage: Number((stats._avg.rating || 0).toFixed(2)),
        reviewCount: stats._count,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Review error:", err);
    return NextResponse.json({ error: "Could not submit review." }, { status: 500 });
  }
}
