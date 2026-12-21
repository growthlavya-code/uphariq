import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STAGES = [
  "NEW_ORDERS",
  "DESIGN_REVIEW",
  "APPROVED",
  "PRINTING",
  "FRAMING",
  "QUALITY_CHECK",
  "PACKING",
  "READY_TO_SHIP",
] as const;

const KEY = "production_queue_jobs";

const updateSchema = z.object({
  orderId: z.string().min(1),
  stage: z.enum(STAGES),
  assignedTo: z.string().max(80).optional(),
  note: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  await requireStaff();

  const [orders, metaRow] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.storeSetting.findUnique({ where: { key: KEY } }),
  ]);

  const meta = (metaRow?.value && typeof metaRow.value === "object"
    ? metaRow.value
    : {}) as Record<string, { stage: string; assignedTo?: string; note?: string; updatedAt?: string }>;

  const jobs = orders.map((o) => {
    const saved = meta[o.id];
    const defaultStage =
      o.status === "PACKED"
        ? "READY_TO_SHIP"
        : o.status === "PROCESSING"
          ? "PRINTING"
          : o.status === "SHIPPED" || o.status === "DELIVERED"
            ? "READY_TO_SHIP"
            : "NEW_ORDERS";
    return {
      orderId: o.id,
      orderNumber: o.orderNumber,
      customerName: o.guestEmail,
      createdAt: o.createdAt,
      itemCount: o.items.reduce((s, i) => s + i.quantity, 0),
      primaryTitle: o.items[0]?.productTitle || "Custom Frame Order",
      orderStatus: o.status,
      stage: saved?.stage || defaultStage,
      assignedTo: saved?.assignedTo || "Unassigned",
      note: saved?.note || "",
      updatedAt: saved?.updatedAt || o.updatedAt.toISOString(),
    };
  });

  return NextResponse.json({ stages: STAGES, jobs });
}

export async function PATCH(req: NextRequest) {
  await requireStaff();
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const metaRow = await prisma.storeSetting.findUnique({ where: { key: KEY } });
  const meta = (metaRow?.value && typeof metaRow.value === "object"
    ? { ...(metaRow.value as Record<string, unknown>) }
    : {}) as Record<string, unknown>;

  meta[parsed.data.orderId] = {
    stage: parsed.data.stage,
    assignedTo: parsed.data.assignedTo || "Unassigned",
    note: parsed.data.note || "",
    updatedAt: new Date().toISOString(),
  };

  await prisma.storeSetting.upsert({
    where: { key: KEY },
    update: { value: meta as object },
    create: { key: KEY, value: meta as object },
  });

  return NextResponse.json({ ok: true, orderId: parsed.data.orderId, stage: parsed.data.stage });
}
