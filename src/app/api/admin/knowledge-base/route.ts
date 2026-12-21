import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

const KEY = "ai_knowledge_base";

const entrySchema = z.object({
  id: z.string().optional(),
  category: z.enum(["ABOUT", "BRANDS_PRODUCTS", "SHIPPING", "GIFTING", "CUSTOMER_SUPPORT", "RETURNS", "POLICIES"]),
  title: z.string().min(2).max(160),
  value: z.string().min(2).max(2000),
  sourceResource: z.string().max(300).default(""),
  status: z.enum(["DRAFT", "APPROVED", "PUBLISHED"]).default("DRAFT"),
  publicVisible: z.boolean().default(true),
});

export interface KnowledgeEntry {
  id: string;
  category: string;
  title: string;
  value: string;
  sourceResource: string;
  status: "DRAFT" | "APPROVED" | "PUBLISHED";
  publicVisible: boolean;
  lastVerifiedAt: string;
  version: number;
}

const DEFAULT_ENTRIES: KnowledgeEntry[] = [
  {
    id: "kb_brand_1",
    category: "ABOUT",
    title: "Brand Identity & Base Location",
    value: "Uphariq (Uphariq Enterprises) is an Indian e-commerce brand based in Jodhpur, Rajasthan (342005), specializing in wall art, photo frames, Hindu devotional decor, and personalized gifts.",
    sourceResource: "/about-us",
    status: "PUBLISHED",
    publicVisible: true,
    lastVerifiedAt: "2026-12-20T00:00:00.000Z",
    version: 1,
  },
  {
    id: "kb_ship_1",
    category: "SHIPPING",
    title: "Primary Shipping Coverage",
    value: "Orders ship across India from Jodhpur, Rajasthan. Check PIN code serviceability directly on each product page before checkout.",
    sourceResource: "/shipping-policy",
    status: "PUBLISHED",
    publicVisible: true,
    lastVerifiedAt: "2026-12-20T00:00:00.000Z",
    version: 1,
  },
  {
    id: "kb_support_1",
    category: "CUSTOMER_SUPPORT",
    title: "Support Contact Details",
    value: "Email: Uphariq@gmail.com | Phone / WhatsApp: +91-9166279396.",
    sourceResource: "/contact-us",
    status: "PUBLISHED",
    publicVisible: true,
    lastVerifiedAt: "2026-12-20T00:00:00.000Z",
    version: 1,
  },
  {
    id: "kb_gift_1",
    category: "GIFTING",
    title: "Available Personalized Gift Formats",
    value: "Family Crossword Frames, Birthday Calendar Frames, and LOVE Photo Collage Frames crafted to order with customer preview before checkout.",
    sourceResource: "/customize",
    status: "APPROVED",
    publicVisible: true,
    lastVerifiedAt: "2026-12-20T00:00:00.000Z",
    version: 1,
  },
];

async function loadEntries(): Promise<KnowledgeEntry[]> {
  const row = await prisma.storeSetting.findUnique({ where: { key: KEY } });
  if (!row || !Array.isArray(row.value)) return DEFAULT_ENTRIES;
  return row.value as unknown as KnowledgeEntry[];
}

function detectConflicts(entries: KnowledgeEntry[]): string[] {
  const warnings: string[] = [];
  const shippingText = entries
    .filter((e) => e.category === "SHIPPING" || e.category === "POLICIES")
    .map((e) => e.value.toLowerCase())
    .join(" ");
  if (shippingText.includes("india only") && shippingText.includes("international")) {
    warnings.push("Conflict detected: Shipping facts mention both 'India only' and 'international' delivery. Review before publishing.");
  }
  const returnText = entries
    .filter((e) => e.category === "RETURNS")
    .map((e) => e.value.toLowerCase())
    .join(" ");
  if (returnText.includes("no returns") && returnText.includes("7-day return")) {
    warnings.push("Conflict detected: Return facts mention both 'no returns' and '7-day return'.");
  }
  return warnings;
}

export async function GET(req: NextRequest) {
  await requireStaff();
  const entries = await loadEntries();
  return NextResponse.json({ entries, conflicts: detectConflicts(entries) });
}

export async function POST(req: NextRequest) {
  await requireStaff();
  const parsed = entrySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existing = await loadEntries();
  const id = parsed.data.id || `kb_${Date.now()}`;
  const prev = existing.find((e) => e.id === id);
  const record: KnowledgeEntry = {
    id,
    category: parsed.data.category,
    title: parsed.data.title.trim(),
    value: parsed.data.value.trim(),
    sourceResource: parsed.data.sourceResource.trim(),
    status: parsed.data.status,
    publicVisible: parsed.data.publicVisible,
    lastVerifiedAt: new Date().toISOString(),
    version: prev ? prev.version + 1 : 1,
  };
  const next = prev ? existing.map((e) => (e.id === id ? record : e)) : [record, ...existing];
  await prisma.storeSetting.upsert({
    where: { key: KEY },
    update: { value: next as unknown as object },
    create: { key: KEY, value: next as unknown as object },
  });
  return NextResponse.json({ entry: record, entries: next, conflicts: detectConflicts(next) });
}

export async function DELETE(req: NextRequest) {
  await requireStaff();
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const existing = await loadEntries();
  const next = existing.filter((e) => e.id !== id);
  await prisma.storeSetting.upsert({
    where: { key: KEY },
    update: { value: next as unknown as object },
    create: { key: KEY, value: next as unknown as object },
  });
  return NextResponse.json({ ok: true, entries: next, conflicts: detectConflicts(next) });
}
