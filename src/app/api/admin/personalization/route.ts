import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface CrosswordTunerConfig {
  frameStyle: string;
  topInsetPct: number;
  bottomInsetPct: number;
  leftInsetPct: number;
  rightInsetPct: number;
  nameAreaBottomPct: number;
  tileScale: number;
  maxNames: number;
  printWidthPx: number;
  printHeightPx: number;
  sampleNames: string[];
  sampleFamilyTitle: string;
  updatedAt: string;
}

export interface PersonalizationTemplate {
  id: string;
  key: "family_crossword" | "birthday_calendar" | "love_collage" | string;
  title: string;
  version: number;
  productSlug: string;
  basePriceInr: number;
  extraChargeInr: number;
  maxNames?: number;
  requiredPhotos?: number;
  printSizes: { label: string; widthIn: number; heightIn: number; priceDelta: number }[];
  isActive: boolean;
  updatedAt: string;
}

export interface ProductionJob {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  templateKey: string;
  productTitle: string;
  printSize: string;
  status:
    | "DESIGN_RECEIVED"
    | "DESIGN_VALIDATION"
    | "ARTWORK_PREPARATION"
    | "CUSTOMER_APPROVAL"
    | "READY_FOR_PRINTING"
    | "PRINTING"
    | "FRAMING"
    | "QUALITY_CHECK"
    | "PACKED"
    | "SHIPPED";
  assignedDesigner: string;
  designSnapshot: Record<string, unknown>;
  staffNotes: string;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_TUNER: CrosswordTunerConfig = {
  frameStyle: "Matte Black Engineered Wood",
  topInsetPct: 10,
  bottomInsetPct: 22,
  leftInsetPct: 10,
  rightInsetPct: 10,
  nameAreaBottomPct: 14,
  tileScale: 1,
  maxNames: 20,
  printWidthPx: 2400,
  printHeightPx: 3600,
  sampleNames: ["RAJESH", "SUNITA", "AARAV", "PRIYA", "MEERA", "KABIR"],
  sampleFamilyTitle: "THE SHARMA FAMILY",
  updatedAt: new Date().toISOString(),
};

const DEFAULT_TEMPLATES: PersonalizationTemplate[] = [
  {
    id: "tpl_crossword_v1",
    key: "family_crossword",
    title: "Personalised Family Crossword Photo Frame",
    version: 2,
    productSlug: "family-crossword-frame",
    basePriceInr: 799,
    extraChargeInr: 99,
    maxNames: 20,
    printSizes: [
      { label: "8 × 12 inch (With Frame)", widthIn: 8, heightIn: 12, priceDelta: 0 },
      { label: "12 × 18 inch (With Frame)", widthIn: 12, heightIn: 18, priceDelta: 300 },
    ],
    isActive: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_calendar_v1",
    key: "birthday_calendar",
    title: "Personalised Birthday & Special Date Calendar Frame",
    version: 1,
    productSlug: "birthday-calendar-frame",
    basePriceInr: 699,
    extraChargeInr: 99,
    requiredPhotos: 1,
    printSizes: [
      { label: "8 × 12 inch (With Frame)", widthIn: 8, heightIn: 12, priceDelta: 0 },
      { label: "12 × 18 inch (With Frame)", widthIn: 12, heightIn: 18, priceDelta: 300 },
    ],
    isActive: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "tpl_love_v1",
    key: "love_collage",
    title: "Personalised LOVE 4-Photo Collage Frame",
    version: 1,
    productSlug: "love-photo-collage-frame",
    basePriceInr: 749,
    extraChargeInr: 99,
    requiredPhotos: 4,
    printSizes: [
      { label: "8 × 12 inch (With Frame)", widthIn: 8, heightIn: 12, priceDelta: 0 },
      { label: "12 × 18 inch (With Frame)", widthIn: 12, heightIn: 18, priceDelta: 300 },
    ],
    isActive: true,
    updatedAt: new Date().toISOString(),
  },
];

const DEFAULT_JOBS: ProductionJob[] = [
  {
    id: "job_uph_1001",
    orderNumber: "UPH-2026-1001",
    customerName: "Priya Shah",
    customerEmail: "priya.shah@example.com",
    templateKey: "family_crossword",
    productTitle: "Personalised Family Crossword Frame",
    printSize: "12 × 18 inch (With Frame)",
    status: "READY_FOR_PRINTING",
    assignedDesigner: "Jodhpur Print Studio",
    designSnapshot: {
      familyTitle: "THE SHAH FAMILY",
      names: ["PRIYA", "ROHAN", "AANYA", "VIKRAM"],
      frame: "Teak Wood",
      background: "Warm Linen",
      tileColor: "#f5e6cc",
      heartEnabled: true,
    },
    staffNotes: "300 GSM matte print verified; ready for framing press.",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const SETTING_KEY = "uphariq_personalization_os_v1";

interface PersonalizationStore {
  tuner: CrosswordTunerConfig;
  templates: PersonalizationTemplate[];
  jobs: ProductionJob[];
}

async function readStore(): Promise<PersonalizationStore> {
  const row = await prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } });
  if (!row || !row.value || typeof row.value !== "object") {
    return { tuner: DEFAULT_TUNER, templates: DEFAULT_TEMPLATES, jobs: DEFAULT_JOBS };
  }
  const v = row.value as Partial<PersonalizationStore>;
  return {
    tuner: v.tuner || DEFAULT_TUNER,
    templates: v.templates?.length ? v.templates : DEFAULT_TEMPLATES,
    jobs: Array.isArray(v.jobs) ? v.jobs : DEFAULT_JOBS,
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    // Storefront customizers can read public tuner & template config without exposing customer production jobs
    if (searchParams.get("public") === "1") {
      const store = await readStore();
      return NextResponse.json({ tuner: store.tuner, templates: store.templates });
    }
    await requireStaff("products:read");
    const store = await readStore();
    return NextResponse.json(store);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const store = await readStore();

    // Public storefront design snapshot submission (returns reference ID for order attachment)
    if (body.action === "submit_snapshot") {
      const job: ProductionJob = {
        id: `job_${Date.now().toString(36)}`,
        orderNumber: String(body.orderNumber || "CART-PENDING"),
        customerName: String(body.customerName || "Storefront Customer").slice(0, 80),
        customerEmail: String(body.customerEmail || "pending@checkout"),
        templateKey: String(body.templateKey || "family_crossword"),
        productTitle: String(body.productTitle || "Personalised Uphariq Frame").slice(0, 120),
        printSize: String(body.printSize || "8 × 12 inch (With Frame)"),
        status: "DESIGN_RECEIVED",
        assignedDesigner: "Unassigned",
        designSnapshot: body.designSnapshot && typeof body.designSnapshot === "object" ? body.designSnapshot : {},
        staffNotes: "Customer-approved design snapshot captured from live customizer.",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.jobs.unshift(job);
      await prisma.storeSetting.upsert({
        where: { key: SETTING_KEY },
        update: { value: store as unknown as object },
        create: { key: SETTING_KEY, value: store as unknown as object },
      });
      return NextResponse.json({ snapshotId: job.id, job }, { status: 201 });
    }

    const staff = await requireStaff("products:write");

    if (body.action === "save_tuner") {
      store.tuner = {
        ...store.tuner,
        ...(body.tuner || {}),
        updatedAt: new Date().toISOString(),
      };
    } else if (body.action === "update_job") {
      const idx = store.jobs.findIndex((j) => j.id === body.jobId);
      if (idx < 0) return NextResponse.json({ error: "Production job not found" }, { status: 404 });
      store.jobs[idx] = {
        ...store.jobs[idx],
        ...(body.status && { status: body.status }),
        ...(body.assignedDesigner !== undefined && { assignedDesigner: String(body.assignedDesigner) }),
        ...(body.staffNotes !== undefined && { staffNotes: String(body.staffNotes) }),
        updatedAt: new Date().toISOString(),
      };
    } else if (body.action === "save_template") {
      const tpl = body.template as Partial<PersonalizationTemplate>;
      const idx = store.templates.findIndex((t) => t.id === tpl?.id || t.key === tpl?.key);
      if (idx >= 0) {
        store.templates[idx] = {
          ...store.templates[idx],
          ...tpl,
          version: (store.templates[idx].version || 1) + 1,
          updatedAt: new Date().toISOString(),
        };
      }
    } else {
      return NextResponse.json({ error: "Unknown personalization action" }, { status: 400 });
    }

    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: store as unknown as object },
      create: { key: SETTING_KEY, value: store as unknown as object },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: `personalization.${body.action}`,
      entityType: "PersonalizationOS",
      entityId: body.jobId || body.template?.id || "tuner",
    });

    return NextResponse.json(store);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
