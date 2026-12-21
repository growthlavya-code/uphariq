import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface MetaobjectEntry {
  id: string;
  typeKey: string;
  handle: string;
  title: string;
  fields: Record<string, string>;
  status: "ACTIVE" | "DRAFT";
  updatedAt: string;
}

export interface MetaobjectTypeDef {
  key: string;
  name: string;
  description: string;
  fieldSchema: { key: string; label: string; type: "text" | "textarea" | "url" }[];
}

const DEFAULT_METAOBJECT_TYPES: MetaobjectTypeDef[] = [
  {
    key: "care_guide",
    name: "Care & Framing Guides",
    description: "Reusable care, hanging, and 300 GSM framing instructions attached across Product Detail Pages.",
    fieldSchema: [
      { key: "material", label: "Paper & Frame Spec", type: "text" },
      { key: "cleaning", label: "Cleaning Instructions", type: "textarea" },
      { key: "mounting", label: "Wall Mounting Note", type: "text" },
    ],
  },
  {
    key: "size_chart",
    name: "Frame Size Charts",
    description: "Standardized inch/cm dimensions and room-wall recommendations for Uphariq frames.",
    fieldSchema: [
      { key: "dimensions", label: "Dimensions (Inches & CM)", type: "text" },
      { key: "bestFor", label: "Ideal Wall / Room Placement", type: "text" },
      { key: "weight", label: "Approximate Weight", type: "text" },
    ],
  },
  {
    key: "trust_badge",
    name: "Storefront Trust Pillars",
    description: "Verified brand advantage cards displayed on Homepage, PDP, and Checkout.",
    fieldSchema: [
      { key: "headline", label: "Badge Headline", type: "text" },
      { key: "detail", label: "Short Explanation", type: "textarea" },
      { key: "icon", label: "Icon / Emoji", type: "text" },
    ],
  },
  {
    key: "promo_strip",
    name: "Festival & Offer Campaign Blocks",
    description: "Reusable campaign banners & coupon strips (e.g., 30-Min Offer Window, Diwali, Rakhi).",
    fieldSchema: [
      { key: "couponCode", label: "Coupon Code", type: "text" },
      { key: "offerText", label: "Offer Headline", type: "text" },
      { key: "ctaHref", label: "Target URL", type: "url" },
    ],
  },
  {
    key: "craftsman_story",
    name: "Jodhpur Studio & Artisan Profiles",
    description: "E-E-A-T brand authority profiles referenced in About Us and Buying Guides.",
    fieldSchema: [
      { key: "role", label: "Role / Craft Specialty", type: "text" },
      { key: "bio", label: "Verified Studio Bio", type: "textarea" },
      { key: "city", label: "Location", type: "text" },
    ],
  },
];

const DEFAULT_METAOBJECT_ENTRIES: MetaobjectEntry[] = [
  {
    id: "mo_care_standard",
    typeKey: "care_guide",
    handle: "standard-matte-frame-care",
    title: "300 GSM Matte Laminated Frame Care",
    status: "ACTIVE",
    fields: {
      material: "300 GSM archival matte print + moisture-sealed engineered wood frame + shatter-resistant acrylic",
      cleaning: "Wipe gently with a dry microfiber cloth. Avoid direct harsh sunlight and wet chemical sprays.",
      mounting: "Pre-installed sawtooth brass hanger included; ready to hang straight out of the box.",
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: "mo_size_8x12",
    typeKey: "size_chart",
    handle: "8x12-inch-classic-frame",
    title: "8×12 Inch Classic Wall & Desk Frame",
    status: "ACTIVE",
    fields: {
      dimensions: "8 × 12 inches (20.3 × 30.5 cm) · Frame border 0.75 in",
      bestFor: "Home pooja mandir, study desk, bedside table, compact gift boxes",
      weight: "420 g (corner-protected bubble + corrugated box)",
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: "mo_size_12x18",
    typeKey: "size_chart",
    handle: "12x18-inch-gallery-frame",
    title: "12×18 Inch Living Room Gallery Frame",
    status: "ACTIVE",
    fields: {
      dimensions: "12 × 18 inches (30.5 × 45.7 cm) · Frame border 1.0 in",
      bestFor: "Living room centerpiece, office Vastu wall, housewarming statement gift",
      weight: "780 g (heavy-duty double-walled shipping carton)",
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: "mo_trust_jodhpur",
    typeKey: "trust_badge",
    handle: "jodhpur-studio-dispatch",
    title: "Crafted & Dispatched From Jodhpur in 24–48h",
    status: "ACTIVE",
    fields: {
      headline: "Hand-Finished in Jodhpur",
      detail: "Every frame is quality-checked, corner-protected, and dispatched within 24–48 hours across India.",
      icon: "sparkles",
    },
    updatedAt: new Date().toISOString(),
  },
  {
    id: "mo_promo_30min",
    typeKey: "promo_strip",
    handle: "rolling-30-min-offer",
    title: "30-Minute Rolling Offer Window",
    status: "ACTIVE",
    fields: {
      couponCode: "WELCOME10",
      offerText: "Extra 10% Off + Free Pan-India Shipping Above ₹499 (Buy 2+ for 15% auto-off)",
      ctaHref: "/offers",
    },
    updatedAt: new Date().toISOString(),
  },
];

const SETTING_KEY = "shopify_metaobjects_v1";

async function readStore(): Promise<{ types: MetaobjectTypeDef[]; entries: MetaobjectEntry[] }> {
  const row = await prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } });
  if (!row || !row.value || typeof row.value !== "object") {
    return { types: DEFAULT_METAOBJECT_TYPES, entries: DEFAULT_METAOBJECT_ENTRIES };
  }
  const val = row.value as { types?: MetaobjectTypeDef[]; entries?: MetaobjectEntry[] };
  return {
    types: val.types?.length ? val.types : DEFAULT_METAOBJECT_TYPES,
    entries: Array.isArray(val.entries) ? val.entries : DEFAULT_METAOBJECT_ENTRIES,
  };
}

export async function GET() {
  try {
    await requireStaff("cms:read");
    const store = await readStore();
    return NextResponse.json(store);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("cms:write");
    const body = await request.json();
    const store = await readStore();

    if (body.kind === "type") {
      const key = String(body.key || body.name || "")
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_")
        .replace(/^_|_$/g, "");
      if (!key || !body.name) {
        return NextResponse.json({ error: "Metaobject type name is required" }, { status: 400 });
      }
      const nextDef: MetaobjectTypeDef = {
        key,
        name: String(body.name).trim(),
        description: String(body.description || "").trim(),
        fieldSchema: Array.isArray(body.fieldSchema) && body.fieldSchema.length
          ? body.fieldSchema
          : [
              { key: "title", label: "Label", type: "text" },
              { key: "body", label: "Content", type: "textarea" },
            ],
      };
      const existingIdx = store.types.findIndex((t) => t.key === key);
      if (existingIdx >= 0) store.types[existingIdx] = nextDef;
      else store.types.push(nextDef);
    } else {
      // Create or update Metaobject Entry
      const title = String(body.title || "").trim();
      const typeKey = String(body.typeKey || "").trim();
      if (!title || !typeKey) {
        return NextResponse.json({ error: "Title and Metaobject Type are required" }, { status: 400 });
      }
      const handle = String(body.handle || title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const entry: MetaobjectEntry = {
        id: body.id || `mo_${Date.now()}`,
        typeKey,
        handle,
        title,
        fields: body.fields && typeof body.fields === "object" ? body.fields : {},
        status: body.status === "DRAFT" ? "DRAFT" : "ACTIVE",
        updatedAt: new Date().toISOString(),
      };
      const idx = store.entries.findIndex((x) => x.id === entry.id);
      if (idx >= 0) store.entries[idx] = entry;
      else store.entries.unshift(entry);
    }

    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: store as unknown as object },
      create: { key: SETTING_KEY, value: store as unknown as object },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "cms.metaobject_upsert",
      entityType: "Metaobject",
      entityId: body.id || body.key || "entry",
    });

    revalidatePath("/");
    return NextResponse.json(store);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaff("cms:write");
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing entry id" }, { status: 400 });

    const store = await readStore();
    store.entries = store.entries.filter((e) => e.id !== id);
    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: store as unknown as object },
      create: { key: SETTING_KEY, value: store as unknown as object },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "cms.metaobject_delete",
      entityType: "Metaobject",
      entityId: id,
    });
    return NextResponse.json(store);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
