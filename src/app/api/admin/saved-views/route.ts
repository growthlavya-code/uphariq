import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

const savedViewSchema = z.object({
  id: z.string().min(1).optional(),
  resource: z.string().min(1).max(60),
  name: z.string().min(1).max(80),
  search: z.string().max(200).default(""),
  filters: z.record(z.string(), z.unknown()).default({}),
  sortField: z.string().max(60).default("updatedAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  visibleColumns: z.array(z.string()).default([]),
  pageSize: z.number().int().min(5).max(200).default(25),
  isDefault: z.boolean().default(false),
});

export interface SavedViewRecord {
  id: string;
  resource: string;
  name: string;
  search: string;
  filters: Record<string, unknown>;
  sortField: string;
  sortDir: "asc" | "desc";
  visibleColumns: string[];
  pageSize: number;
  isDefault: boolean;
  updatedAt: string;
}

const KEY_PREFIX = "saved_views:";

async function loadViews(resource: string): Promise<SavedViewRecord[]> {
  const row = await prisma.storeSetting.findUnique({ where: { key: `${KEY_PREFIX}${resource}` } });
  return Array.isArray(row?.value) ? (row!.value as unknown as SavedViewRecord[]) : [];
}

async function persistViews(resource: string, views: SavedViewRecord[]) {
  await prisma.storeSetting.upsert({
    where: { key: `${KEY_PREFIX}${resource}` },
    update: { value: views as unknown as object },
    create: { key: `${KEY_PREFIX}${resource}`, value: views as unknown as object },
  });
}

export async function GET(req: NextRequest) {
  await requireStaff();
  const resource = req.nextUrl.searchParams.get("resource") || "products";
  const views = await loadViews(resource);
  return NextResponse.json({ resource, views });
}

export async function POST(req: NextRequest) {
  await requireStaff();
  const parsed = savedViewSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { resource, id, name, search, filters, sortField, sortDir, visibleColumns, pageSize, isDefault } = parsed.data;
  const existing = await loadViews(resource);
  const viewId = id || `view_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record: SavedViewRecord = {
    id: viewId,
    resource,
    name: name.trim(),
    search,
    filters,
    sortField,
    sortDir,
    visibleColumns,
    pageSize,
    isDefault,
    updatedAt: new Date().toISOString(),
  };

  let next = existing.filter((v) => v.id !== viewId);
  if (isDefault) next = next.map((v) => ({ ...v, isDefault: false }));
  next.unshift(record);
  await persistViews(resource, next);
  return NextResponse.json({ view: record, views: next });
}

export async function DELETE(req: NextRequest) {
  await requireStaff();
  const resource = req.nextUrl.searchParams.get("resource") || "products";
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing view id" }, { status: 400 });

  const existing = await loadViews(resource);
  const next = existing.filter((v) => v.id !== id);
  await persistViews(resource, next);
  return NextResponse.json({ ok: true, views: next });
}
