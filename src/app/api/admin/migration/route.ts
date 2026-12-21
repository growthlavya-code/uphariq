import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

const MARKETS_KEY = "uphariq_markets_channels_v1";

const DEFAULT_MARKETS_CHANNELS = {
  markets: [
    { id: "mkt_in", name: "India (Primary)", countryCode: "IN", currency: "INR", language: "en-IN", active: true, taxInclusive: true, shippingNote: "Pan-India dispatch from Jodhpur in 24–48h · Free above ₹499" },
    { id: "mkt_us", name: "United States (Gifting to India)", countryCode: "US", currency: "USD", language: "en-US", active: false, taxInclusive: false, shippingNote: "Requires international payment gateway (Stripe/PayPal) activation before enabling." },
    { id: "mkt_uk", name: "United Kingdom (Gifting to India)", countryCode: "GB", currency: "GBP", language: "en-GB", active: false, taxInclusive: false, shippingNote: "Requires Stripe/PayPal activation before enabling." },
    { id: "mkt_ae", name: "United Arab Emirates", countryCode: "AE", currency: "AED", language: "en-AE", active: false, taxInclusive: false, shippingNote: "Requires international courier & Stripe activation." },
  ],
  salesChannels: [
    { id: "ch_store", name: "Uphariq Online Store", status: "ACTIVE", syncEndpoint: "/", note: "Primary Next.js App Router storefront" },
    { id: "ch_google", name: "Google Shopping & YouTube", status: "FEED_READY", syncEndpoint: "/api/feeds/google-merchant", note: "Live XML product feed ready for Merchant Center" },
    { id: "ch_meta", name: "Meta Catalog (Facebook & Instagram)", status: "FEED_READY", syncEndpoint: "/api/feeds/meta-catalog", note: "Live CSV catalog feed ready for Commerce Manager" },
    { id: "ch_whatsapp", name: "WhatsApp Assisted Commerce", status: "CONFIGURABLE", syncEndpoint: "/admin (Draft Orders)", note: "Draft Orders + Meta Cloud API" },
    { id: "ch_ai", name: "AI Search & Discovery (GEO)", status: "ACTIVE", syncEndpoint: "/llms.txt", note: "Structured JSON-LD + configurable crawler access" },
  ],
};

export async function GET() {
  try {
    await requireStaff("settings:read");
    const [products, variants, collections, blogs, redirects, marketsRow] = await Promise.all([
      prisma.product.findMany({ select: { id: true, title: true, slug: true, status: true, sku: true, seoTitle: true, seoDescription: true } }),
      prisma.productVariant.findMany({ select: { id: true, sku: true, title: true, productId: true } }),
      prisma.collection.count(),
      prisma.blogPost.findMany({ select: { id: true, status: true, slug: true } }),
      prisma.redirectRule.count({ where: { isActive: true } }),
      prisma.storeSetting.findUnique({ where: { key: MARKETS_KEY } }),
    ]);

    const activeProducts = products.filter((p) => p.status === "ACTIVE").length;
    const draftProducts = products.filter((p) => p.status === "DRAFT").length;
    const missingSeo = products.filter((p) => !p.seoTitle || !p.seoDescription);
    const missingSkus = variants.filter((v) => !v.sku || v.sku.trim().length < 3);

    const skuProposals = missingSkus.slice(0, 25).map((v, i) => {
      const prod = products.find((p) => p.id === v.productId);
      const prefix = (prod?.slug || "PROD").replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase();
      return {
        variantId: v.id,
        productTitle: prod?.title || "Product",
        variantTitle: v.title,
        currentSku: v.sku || "(missing)",
        proposedSku: `UPH-${prefix}-${String(i + 1).padStart(2, "0")}`,
      };
    });

    const marketsData =
      marketsRow && marketsRow.value && typeof marketsRow.value === "object"
        ? (marketsRow.value as typeof DEFAULT_MARKETS_CHANNELS)
        : DEFAULT_MARKETS_CHANNELS;

    return NextResponse.json({
      reconciliation: {
        productsTotal: products.length,
        activeProducts,
        draftProducts,
        variantsTotal: variants.length,
        collectionsTotal: collections,
        blogsPublished: blogs.filter((b) => b.status === "PUBLISHED").length,
        blogsDraft: blogs.filter((b) => b.status !== "PUBLISHED").length,
        activeRedirects: redirects,
        missingSeoCount: missingSeo.length,
        missingSkuCount: missingSkus.length,
        shopifyNewsUrlCompat: true,
      },
      missingSeoProducts: missingSeo.slice(0, 20),
      skuProposals,
      ...marketsData,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("settings:write");
    const body = await request.json();

    if (body.action === "toggle_market") {
      const row = await prisma.storeSetting.findUnique({ where: { key: MARKETS_KEY } });
      const current =
        row && row.value && typeof row.value === "object"
          ? (row.value as typeof DEFAULT_MARKETS_CHANNELS)
          : JSON.parse(JSON.stringify(DEFAULT_MARKETS_CHANNELS));
      current.markets = current.markets.map((m: { id: string; active: boolean }) =>
        m.id === body.marketId ? { ...m, active: !m.active } : m
      );
      await prisma.storeSetting.upsert({
        where: { key: MARKETS_KEY },
        update: { value: current as unknown as object },
        create: { key: MARKETS_KEY, value: current as unknown as object },
      });
      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "markets.toggle", entityType: "Market", entityId: String(body.marketId) });
      return NextResponse.json(current);
    }

    if (body.action === "autofix_seo") {
      const missing = await prisma.product.findMany({
        where: { OR: [{ seoTitle: null }, { seoTitle: "" }, { seoDescription: null }, { seoDescription: "" }] },
      });
      for (const p of missing) {
        await prisma.product.update({
          where: { id: p.id },
          data: {
            seoTitle: p.seoTitle || `${p.title.slice(0, 48)} | Uphariq`,
            seoDescription: p.seoDescription || `Shop ${p.title} handcrafted in Jodhpur with 300 GSM matte finish and pan-India delivery from Uphariq.`.slice(0, 155),
          },
        });
      }
      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "migration.autofix_seo", entityType: "Product", entityId: "batch", details: { fixed: missing.length } });
      return NextResponse.json({ ok: true, fixed: missing.length });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
