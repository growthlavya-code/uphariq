import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireStaff("overview:read");
    const url = new URL(request.url);
    const days = Math.min(365, Math.max(1, parseInt(url.searchParams.get("days") || "30", 10)));
    const since = new Date(Date.now() - days * 86400000);

    const [
      orders,
      allCustomers,
      lowStockVariants,
      activeProducts,
      abandonedCarts,
      integrations,
      recentAuditLogs,
    ] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: since } },
        include: { items: true, shipments: true, refunds: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.customer.findMany({
        select: { id: true, segment: true, totalSpent: true, ordersCount: true, createdAt: true },
      }),
      prisma.productVariant.findMany({
        where: { stockQuantity: { lte: 10 }, isAvailable: true },
        include: { product: { select: { title: true, slug: true } } },
        orderBy: { stockQuantity: "asc" },
        take: 15,
      }),
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.cart.count({
        where: {
          items: { some: {} },
          updatedAt: { lt: new Date(Date.now() - 30 * 60_000) },
        },
      }),
      prisma.integrationConfig.findMany({ select: { key: true, name: true, isConnected: true, category: true } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
    ]);

    const validOrders = orders.filter((o) => o.status !== "CANCELLED");
    const totalRevenue = validOrders.reduce((s, o) => s + Number(o.grandTotal), 0);
    const totalOrders = validOrders.length;
    const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const totalRefunds = orders.reduce(
      (s, o) => s + o.refunds.reduce((rs, r) => rs + Number(r.amount), 0),
      0
    );
    const rtoCount = orders.filter((o) => o.shipments.some((sh) => sh.isRto)).length;
    const returnCount = orders.filter((o) => o.status === "RETURN_REQUESTED" || o.status === "RETURNED").length;

    const repeatCustomers = allCustomers.filter((c) => c.ordersCount >= 2).length;
    const repeatRate = allCustomers.length > 0 ? (repeatCustomers / allCustomers.length) * 100 : 0;
    const avgLtv =
      allCustomers.length > 0
        ? allCustomers.reduce((s, c) => s + Number(c.totalSpent), 0) / allCustomers.length
        : 0;

    // City & State breakdown from real order shippingAddress
    const cityMap = new Map<string, { city: string; state: string; orders: number; revenue: number }>();
    const productSales = new Map<string, { title: string; units: number; revenue: number }>();
    const channelMap = new Map<string, { channel: string; orders: number; revenue: number }>();

    for (const o of validOrders) {
      const addr = o.shippingAddress as { city?: string; state?: string } | null;
      const city = addr?.city || "Unknown";
      const state = addr?.state || "India";
      const ck = `${city}|${state}`;
      const existingCity = cityMap.get(ck) || { city, state, orders: 0, revenue: 0 };
      existingCity.orders += 1;
      existingCity.revenue += Number(o.grandTotal);
      cityMap.set(ck, existingCity);

      const ch = o.utmSource ? `${o.utmSource} / ${o.utmMedium || "direct"}` : "Direct / Organic";
      const existingCh = channelMap.get(ch) || { channel: ch, orders: 0, revenue: 0 };
      existingCh.orders += 1;
      existingCh.revenue += Number(o.grandTotal);
      channelMap.set(ch, existingCh);

      for (const item of o.items) {
        const ps = productSales.get(item.productTitle) || { title: item.productTitle, units: 0, revenue: 0 };
        ps.units += item.quantity;
        ps.revenue += Number(item.totalPrice);
        productSales.set(item.productTitle, ps);
      }
    }

    return NextResponse.json({
      periodDays: days,
      kpis: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders,
        averageOrderValue: Number(aov.toFixed(2)),
        totalCustomers: allCustomers.length,
        repeatPurchaseRate: Number(repeatRate.toFixed(1)),
        averageLtv: Number(avgLtv.toFixed(2)),
        activeProducts,
        abandonedCarts,
        totalRefunds: Number(totalRefunds.toFixed(2)),
        returnCount,
        rtoCount,
        connectedIntegrations: integrations.filter((i) => i.isConnected).length,
        totalIntegrations: integrations.length,
      },
      cityBreakdown: Array.from(cityMap.values()).sort((a, b) => b.revenue - a.revenue),
      topProducts: Array.from(productSales.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 8),
      channelBreakdown: Array.from(channelMap.values()),
      lowStockVariants,
      recentOrders: orders.slice(0, 10),
      recentAuditLogs,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
