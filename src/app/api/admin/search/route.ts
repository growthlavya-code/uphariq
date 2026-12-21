import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireStaff("products:read");
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    if (q.length < 2) return NextResponse.json({ results: [] });

    const [products, orders, customers, collections, blogs, pages, discounts] = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { sku: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 5,
        select: { id: true, title: true, sku: true, status: true },
      }),
      prisma.order.findMany({
        where: {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" } },
            { guestEmail: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 4,
        select: { id: true, orderNumber: true, guestEmail: true, status: true },
      }),
      prisma.customer.findMany({
        where: {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { firstName: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 4,
        select: { id: true, firstName: true, lastName: true, email: true },
      }),
      prisma.collection.findMany({
        where: { title: { contains: q, mode: "insensitive" } },
        take: 4,
        select: { id: true, title: true, slug: true },
      }),
      prisma.blogPost.findMany({
        where: { title: { contains: q, mode: "insensitive" } },
        take: 4,
        select: { id: true, title: true, slug: true, status: true },
      }),
      prisma.contentPage.findMany({
        where: { title: { contains: q, mode: "insensitive" } },
        take: 3,
        select: { id: true, title: true, slug: true },
      }),
      prisma.discount.findMany({
        where: {
          OR: [
            { code: { contains: q, mode: "insensitive" } },
            { title: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 3,
        select: { id: true, code: true, title: true },
      }),
    ]);

    const results = [
      ...products.map((p) => ({ type: "Product", id: p.id, title: p.title, subtitle: `${p.sku || "No SKU"} · ${p.status}`, tab: "products" })),
      ...orders.map((o) => ({ type: "Order", id: o.id, title: o.orderNumber, subtitle: `${o.guestEmail} · ${o.status}`, tab: "orders" })),
      ...customers.map((c) => ({ type: "Customer", id: c.id, title: `${c.firstName} ${c.lastName || ""}`.trim(), subtitle: c.email, tab: "crm" })),
      ...collections.map((c) => ({ type: "Collection", id: c.id, title: c.title, subtitle: `/collections/${c.slug}`, tab: "collections" })),
      ...blogs.map((b) => ({ type: "Blog", id: b.id, title: b.title, subtitle: `/blog/${b.slug} · ${b.status}`, tab: "blogs" })),
      ...pages.map((p) => ({ type: "Page", id: p.id, title: p.title, subtitle: `/${p.slug}`, tab: "pages" })),
      ...discounts.map((d) => ({ type: "Discount", id: d.id, title: d.code || d.title, subtitle: d.title, tab: "discounts" })),
    ];

    return NextResponse.json({ results });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
