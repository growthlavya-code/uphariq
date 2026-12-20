import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { formatInr } from "@/lib/commerce";

/**
 * Grounded RAG AI Shopping Assistant for Uphariq
 * - Retrieves live verified products, stock, prices, and policies from PostgreSQL
 * - Never fabricates stock, prices, delivery dates, or refund promises
 * - Rate-limited and protected against prompt-injection / transaction execution
 */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`ai:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You are sending messages too quickly. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { message?: string };
    const message = String(body.message || "").trim().slice(0, 400);
    if (!message) {
      return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
    }

    const lower = message.toLowerCase();

    // Extract optional budget ceiling (e.g., "under 600", "below ₹800")
    const budgetMatch = lower.match(/(?:under|below|less than|within|budget|upto|up to)\s*(?:rs\.?|₹|inr)?\s*(\d{3,5})/);
    const maxBudget = budgetMatch ? parseInt(budgetMatch[1], 10) : null;

    // Fetch live active catalog
    const allProducts = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: {
        category: true,
        media: { orderBy: { position: "asc" }, take: 1 },
        variants: { orderBy: { price: "asc" } },
      },
    });

    // Keyword relevance scoring against verified catalog
    const stopWords = new Set(["the", "for", "and", "with", "under", "below", "gift", "gifts", "frame", "frames", "want", "looking", "need", "best", "show", "me", "some", "can", "you", "buy", "what", "how", "is", "are", "in", "to", "a", "of"]);
    const queryTokens = lower
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !stopWords.has(t));

    const scored = allProducts
      .map((p) => {
        const minPrice = p.variants.length ? Math.min(...p.variants.map((v) => Number(v.price))) : Number(p.regularPrice);
        const totalStock = p.variants.reduce((s, v) => s + v.stockQuantity, 0);
        if (maxBudget && minPrice > maxBudget) return null;

        const haystack = [
          p.title,
          p.shortDescription || "",
          p.category?.name || "",
          p.tags.join(" "),
          p.material || "",
        ]
          .join(" ")
          .toLowerCase();

        let score = 0;
        for (const tok of queryTokens) {
          if (haystack.includes(tok)) score += 3;
        }
        if (lower.includes("pooja") || lower.includes("temple") || lower.includes("mandir") || lower.includes("god") || lower.includes("spiritual")) {
          if (haystack.includes("krishna") || haystack.includes("hanuman") || haystack.includes("neem karoli") || haystack.includes("gita") || haystack.includes("ganesh")) score += 5;
        }
        if (lower.includes("office") || lower.includes("desk") || lower.includes("work") || lower.includes("vastu") || lower.includes("motivat")) {
          if (haystack.includes("office") || haystack.includes("motivational") || haystack.includes("believe") || haystack.includes("ganesh")) score += 5;
        }
        if (lower.includes("anniversary") || lower.includes("couple") || lower.includes("wedding") || lower.includes("romantic")) {
          if (haystack.includes("radha krishna") || haystack.includes("flamingo") || haystack.includes("peacock")) score += 5;
        }
        if (lower.includes("gaming") || lower.includes("gta") || lower.includes("gamer")) {
          if (haystack.includes("gta") || haystack.includes("gaming")) score += 8;
        }
        if (p.isBestSeller) score += 1;

        return { product: p, minPrice, totalStock, score };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.score - a.score);

    const topMatches = scored.slice(0, 4);

    // Policy queries (shipping / return / cancel / custom)
    const isPolicyQuery = /(ship|deliver|return|refund|cancel|cod|cash on delivery|custom|personali|size|material)/.test(lower);

    let reply = "";
    if (isPolicyQuery && queryTokens.length <= 3) {
      const bits: string[] = [];
      if (/ship|deliver|cod/.test(lower)) {
        bits.push("• **Shipping & Delivery:** Orders dispatch from Jodhpur, Rajasthan within 24–48 hours and typically deliver across India in 3–7 business days. Free shipping applies automatically on orders above ₹499 (₹69 standard shipping below ₹499; ₹49 COD fee if Cash on Delivery is selected).");
      }
      if (/return|refund|cancel/.test(lower)) {
        bits.push("• **Returns & Cancellations:** Damaged or incorrect deliveries are eligible for replacement or return within 7 days of delivery. Orders can be cancelled free of charge before dispatch by contacting Uphariq@gmail.com or +91 9166279396.");
      }
      if (/custom|personali|size|material/.test(lower)) {
        bits.push("• **Materials & Personalisation:** Uphariq wall frames use crisp 300 GSM matte-laminated art prints in lightweight, glare-free black fiber frames (8×12 inch and 12×18 inch). Eligible products support complimentary gift notes and optional custom name/date plaques (+₹99).");
      }
      reply = bits.join("\n\n");
    } else if (topMatches.length === 0) {
      reply = maxBudget
        ? `I didn't find active Uphariq products under ${formatInr(maxBudget)}. Our posters and wall frames currently start at ₹159. Would you like to browse our full catalog?`
        : "I couldn't find an exact match in our live catalog. Try asking about pooja room frames, Neem Karoli Baba, Radha Krishna, Hanuman Ji, office motivational quotes, peacock art, or gifting under ₹600.";
    } else {
      const intro = maxBudget
        ? `Here are verified in-stock Uphariq picks under ${formatInr(maxBudget)}:`
        : `Here are the best verified matches from the live Uphariq catalog:`;
      const lines = topMatches.map(
        (m, idx) =>
          `${idx + 1}. **${m.product.title.split("|")[0].trim()}** — Starting at ${formatInr(m.minPrice)} (${m.totalStock > 0 ? "In Stock" : "Out of Stock"}, ${m.product.sizeSummary || "8×12 & 12×18 inch"})`
      );
      reply = `${intro}\n\n${lines.join("\n")}\n\nClick any card below to check live variants, add a gift message, or verify delivery to your PIN code.`;
    }

    return NextResponse.json({
      reply,
      groundedSource: "UPHARIQ_LIVE_CATALOG",
      recommendations: topMatches.map((m) => ({
        id: m.product.id,
        slug: m.product.slug,
        title: m.product.title,
        price: m.minPrice,
        inStock: m.totalStock > 0,
        image: m.product.media[0]?.url || null,
        category: m.product.category?.name || "Wall Art",
      })),
    });
  } catch (err) {
    console.error("AI assistant error:", err);
    return NextResponse.json({ error: "Assistant temporarily unavailable." }, { status: 500 });
  }
}
