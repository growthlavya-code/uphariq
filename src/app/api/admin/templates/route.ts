import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface TemplateSectionBlock {
  id: string;
  type: string;
  label: string;
  enabled: boolean;
  settings: {
    width?: "contained" | "full";
    paddingY?: number;
    align?: "left" | "center";
    desktopVisible?: boolean;
    mobileVisible?: boolean;
    dataSource?: string;
  };
}

export interface TemplateRecord {
  id: string;
  name: string;
  slug: string;
  type: "PRODUCT" | "COLLECTION" | "BLOG" | "PAGE";
  description: string;
  status: "PUBLISHED" | "DRAFT";
  isDefault: boolean;
  version: number;
  sections: TemplateSectionBlock[];
  updatedAt: string;
}

const DEFAULT_TEMPLATES: TemplateRecord[] = [
  // Product Templates (Section 7.10)
  {
    id: "tpl_prod_standard",
    name: "Standard Product",
    slug: "standard-product",
    type: "PRODUCT",
    description: "Clean default gallery + variant selector + sticky add-to-cart + specs + FAQs.",
    status: "PUBLISHED",
    isDefault: true,
    version: 1,
    sections: [
      { id: "s1", type: "breadcrumbs", label: "Breadcrumb Navigation", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "product_hero", label: "Product Gallery, Pricing & Variant Selector", enabled: true, settings: { desktopVisible: true, mobileVisible: true, dataSource: "product" } },
      { id: "s3", type: "pincode_checker", label: "Indian PIN Code Delivery & COD Checker", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s4", type: "spec_table", label: "Specifications & Frame Material Table", enabled: true, settings: { desktopVisible: true, mobileVisible: true, dataSource: "product.specifications" } },
      { id: "s5", type: "faqs", label: "Product AEO FAQs Accordion", enabled: true, settings: { desktopVisible: true, mobileVisible: true, dataSource: "product.faqs" } },
      { id: "s6", type: "reviews", label: "Genuine Verified Customer Reviews", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s7", type: "related_products", label: "Frequently Bought Together & Related Frames", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_prod_religious",
    name: "Religious & Devotional Wall Art",
    slug: "religious-wall-art",
    type: "PRODUCT",
    description: "Respectful devotional storytelling block, Pooja Room Vastu placement note, and framing specs.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "s1", type: "product_hero", label: "Devotional Frame Gallery & Size/Finish Picker", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "vastu_note", label: "Pooja Room Placement & Cultural Context", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s3", type: "spec_table", label: "300 GSM Print & Frame Specifications", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s4", type: "care_guide", label: "Frame Care & Cleaning Instructions", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s5", type: "related_collections", label: "Related Pooja Room Collections", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_prod_gaming",
    name: "Gaming Poster & Wall Art",
    slug: "gaming-poster",
    type: "PRODUCT",
    description: "High-contrast poster gallery highlighting OHP/Matte finish options and desk-setup sizing.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "s1", type: "product_hero", label: "Poster Gallery & Framed vs Unframed Toggle", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "size_guide", label: "8×12 vs 12×18 Desk Wall Size Guide", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s3", type: "related_products", label: "Pair With Matching Posters (15% Bundle Off)", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_prod_crossword",
    name: "Family Crossword Frame",
    slug: "family-crossword-frame",
    type: "PRODUCT",
    description: "Embeds live 20-name Crossword Customizer with Lights-On/Off preview directly on the PDP.",
    status: "PUBLISHED",
    isDefault: false,
    version: 2,
    sections: [
      { id: "s1", type: "customizer_crossword", label: "Interactive 20-Name Family Crossword Builder", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "how_it_works", label: "How Personalisation & Studio Proofing Works", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s3", type: "faqs", label: "Personalisation & Return Eligibility FAQs", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_prod_calendar",
    name: "Birthday Calendar Frame",
    slug: "birthday-calendar-frame",
    type: "PRODUCT",
    description: "Embeds leap-year validated Birthday & Special Date Calendar designer with private photo upload.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "s1", type: "customizer_calendar", label: "Interactive Birthday Calendar Frame Designer", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "spec_table", label: "Print & Framing Specs", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_prod_love",
    name: "LOVE Photo Collage",
    slug: "love-photo-collage",
    type: "PRODUCT",
    description: "Embeds 4-photo LOVE letter mask collage customizer with private storage upload.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "s1", type: "customizer_love", label: "Interactive 4-Photo LOVE Collage Builder", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "care_guide", label: "Gift Packaging & Care Instructions", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_prod_corporate",
    name: "Corporate Bulk Order",
    slug: "corporate-bulk-order",
    type: "PRODUCT",
    description: "B2B quantity tier table, custom logo insert options, GST HSN 4414 info, and enquiry CTA.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "s1", type: "product_hero", label: "Product Preview & MOQ Pricing Tiers", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "s2", type: "b2b_enquiry", label: "Request Bulk GST Quotation Form", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  // Collection Templates (Section 10 & 11)
  {
    id: "tpl_col_sidebar",
    name: "Collection With Sidebar (Pro)",
    slug: "collection-with-sidebar",
    type: "COLLECTION",
    description: "Filterable sidebar navigation, sort controls, 4-col desktop / 2-col mobile grid, buying guide & FAQs.",
    status: "PUBLISHED",
    isDefault: true,
    version: 1,
    sections: [
      { id: "c1", type: "breadcrumbs", label: "Breadcrumbs & Collection H1", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "c2", type: "sidebar_filters", label: "Collection Sidebar Pro Filters", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "c3", type: "product_grid", label: "Crawlable Paginated Product Grid", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "c4", type: "buying_guide", label: "Collection Buying Guide & Comparison", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "c5", type: "faqs", label: "Collection-Specific AEO FAQs", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_col_religious",
    name: "Religious & Devotional Collection",
    slug: "religious-collection",
    type: "COLLECTION",
    description: "Serene hero banner, pooja-room subcategory shortcuts, curated grid & Vastu framing guide.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "c1", type: "hero_banner", label: "Devotional Collection Hero Banner", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "c2", type: "subcategories", label: "Deity & Pooja Room Shortcuts", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "c3", type: "product_grid", label: "Framed Wall Art Product Grid", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  // Blog Templates (Section 14.6 & 15)
  {
    id: "tpl_blog_guide",
    name: "SEO Buying Guide",
    slug: "seo-buying-guide",
    type: "BLOG",
    description: "Sticky Table of Contents, Key Takeaways box, live embedded products, FAQs & related collections.",
    status: "PUBLISHED",
    isDefault: true,
    version: 1,
    sections: [
      { id: "b1", type: "article_header", label: "Breadcrumbs, H1, Author & Reading Time", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "b2", type: "key_takeaways", label: "Direct Answer / Key Takeaways Summary", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "b3", type: "toc_sidebar", label: "Sticky Table of Contents Sidebar", enabled: true, settings: { desktopVisible: true, mobileVisible: false } },
      { id: "b4", type: "article_body", label: "Structured Article Content + Product Embeds", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "b5", type: "related_products", label: "Recommended Uphariq Frames", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_blog_news",
    name: "Short News / Editorial Article",
    slug: "short-news-article",
    type: "BLOG",
    description: "Distraction-free single column reading layout ideal for devotional stories and brand announcements.",
    status: "PUBLISHED",
    isDefault: false,
    version: 1,
    sections: [
      { id: "b1", type: "article_header", label: "Article Title, Date & Featured Image", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "b2", type: "article_body", label: "Main Editorial Content", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
  // Page Templates (Section 16)
  {
    id: "tpl_page_default",
    name: "Default Storefront Page",
    slug: "default-page",
    type: "PAGE",
    description: "Clean editorial container for About Us, Contact, Policies, and Help Center pages.",
    status: "PUBLISHED",
    isDefault: true,
    version: 1,
    sections: [
      { id: "p1", type: "page_header", label: "Page H1 & Breadcrumbs", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
      { id: "p2", type: "rich_text", label: "Structured Page Content", enabled: true, settings: { desktopVisible: true, mobileVisible: true } },
    ],
    updatedAt: new Date().toISOString(),
  },
];

const SETTING_KEY = "uphariq_template_registry_v1";
const ASSIGN_KEY = "uphariq_template_assignments_v1";

async function readRegistry(): Promise<{
  templates: TemplateRecord[];
  assignments: Record<string, string>; // resourceKey (e.g. product:<id>) -> templateId
}> {
  const [tplRow, assignRow] = await Promise.all([
    prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } }),
    prisma.storeSetting.findUnique({ where: { key: ASSIGN_KEY } }),
  ]);
  const templates =
    tplRow && Array.isArray(tplRow.value) && tplRow.value.length > 0
      ? (tplRow.value as unknown as TemplateRecord[])
      : DEFAULT_TEMPLATES;
  const assignments =
    assignRow && assignRow.value && typeof assignRow.value === "object"
      ? (assignRow.value as Record<string, string>)
      : {};
  return { templates, assignments };
}

export async function GET(request: Request) {
  try {
    await requireStaff("homepage:read");
    const { searchParams } = new URL(request.url);
    const typeFilter = searchParams.get("type")?.toUpperCase();
    const { templates, assignments } = await readRegistry();

    const usageCounts: Record<string, number> = {};
    for (const tplId of Object.values(assignments)) {
      usageCounts[tplId] = (usageCounts[tplId] || 0) + 1;
    }

    const filtered = typeFilter
      ? templates.filter((t) => t.type === typeFilter)
      : templates;

    return NextResponse.json({
      templates: filtered.map((t) => ({
        ...t,
        assignedCount: usageCounts[t.id] || 0,
      })),
      assignments,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("homepage:write");
    const body = await request.json();
    const { templates, assignments } = await readRegistry();

    if (body.action === "assign") {
      const resourceKey = String(body.resourceKey || "").trim();
      const templateId = String(body.templateId || "").trim();
      if (!resourceKey || !templateId) {
        return NextResponse.json({ error: "resourceKey and templateId are required." }, { status: 400 });
      }
      assignments[resourceKey] = templateId;
      await prisma.storeSetting.upsert({
        where: { key: ASSIGN_KEY },
        update: { value: assignments as unknown as object },
        create: { key: ASSIGN_KEY, value: assignments as unknown as object },
      });
      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "template.assign", entityType: "Template", entityId: templateId, details: { resourceKey } });
      return NextResponse.json({ ok: true, assignments });
    }

    if (body.action === "duplicate") {
      const src = templates.find((t) => t.id === body.templateId);
      if (!src) return NextResponse.json({ error: "Template not found" }, { status: 404 });
      const copy: TemplateRecord = {
        ...JSON.parse(JSON.stringify(src)),
        id: `tpl_${src.type.toLowerCase()}_${Date.now().toString(36)}`,
        name: `${src.name} (Copy)`,
        slug: `${src.slug}-copy-${Date.now().toString().slice(-3)}`,
        isDefault: false,
        status: "DRAFT",
        version: 1,
        updatedAt: new Date().toISOString(),
      };
      templates.push(copy);
    } else if (body.action === "save") {
      const tpl = body.template as Partial<TemplateRecord>;
      if (!tpl?.name || !tpl?.type) {
        return NextResponse.json({ error: "Template name and type are required." }, { status: 400 });
      }
      const id = tpl.id || `tpl_${tpl.type.toLowerCase()}_${Date.now().toString(36)}`;
      const slug = (tpl.slug || tpl.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const idx = templates.findIndex((t) => t.id === id);
      const next: TemplateRecord = {
        id,
        name: tpl.name.trim(),
        slug,
        type: tpl.type,
        description: String(tpl.description || "").trim(),
        status: tpl.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
        isDefault: Boolean(tpl.isDefault),
        version: idx >= 0 ? templates[idx].version + 1 : 1,
        sections: Array.isArray(tpl.sections) ? tpl.sections : [],
        updatedAt: new Date().toISOString(),
      };
      if (idx >= 0) templates[idx] = next;
      else templates.push(next);
    } else if (body.action === "delete") {
      const targetId = String(body.templateId || "");
      const target = templates.find((t) => t.id === targetId);
      if (!target) return NextResponse.json({ error: "Template not found" }, { status: 404 });
      if (target.isDefault) {
        return NextResponse.json({ error: "Cannot delete a default system template." }, { status: 400 });
      }
      const assignedCount = Object.values(assignments).filter((x) => x === targetId).length;
      if (assignedCount > 0) {
        return NextResponse.json({ error: `Reassign ${assignedCount} resource(s) before deleting this template.` }, { status: 400 });
      }
      const nextList = templates.filter((t) => t.id !== targetId);
      await prisma.storeSetting.upsert({
        where: { key: SETTING_KEY },
        update: { value: nextList as unknown as object },
        create: { key: SETTING_KEY, value: nextList as unknown as object },
      });
      return NextResponse.json({ templates: nextList });
    } else {
      return NextResponse.json({ error: "Unknown template action" }, { status: 400 });
    }

    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: templates as unknown as object },
      create: { key: SETTING_KEY, value: templates as unknown as object },
    });

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: `template.${body.action}`, entityType: "Template", entityId: body.templateId || body.template?.id || "new" });
    revalidatePath("/");
    revalidatePath("/shop");
    revalidatePath("/blog");
    return NextResponse.json({ templates, assignments });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
