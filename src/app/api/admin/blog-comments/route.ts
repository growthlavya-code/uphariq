import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

const KEY = "blog_comments";

const modSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "SPAM"]),
});

export interface BlogComment {
  id: string;
  postTitle: string;
  postSlug: string;
  author: string;
  body: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SPAM";
  createdAt: string;
}

async function loadComments(): Promise<BlogComment[]> {
  const row = await prisma.storeSetting.findUnique({ where: { key: KEY } });
  return Array.isArray(row?.value) ? (row!.value as unknown as BlogComment[]) : [];
}

export async function GET(req: NextRequest) {
  await requireStaff();
  const comments = await loadComments();
  return NextResponse.json({ comments });
}

export async function PATCH(req: NextRequest) {
  await requireStaff();
  const parsed = modSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const existing = await loadComments();
  const next = existing.map((c) => (c.id === parsed.data.id ? { ...c, status: parsed.data.status } : c));
  await prisma.storeSetting.upsert({
    where: { key: KEY },
    update: { value: next as unknown as object },
    create: { key: KEY, value: next as unknown as object },
  });
  return NextResponse.json({ ok: true, comments: next });
}

export async function DELETE(req: NextRequest) {
  await requireStaff();
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing comment id" }, { status: 400 });
  const existing = await loadComments();
  const next = existing.filter((c) => c.id !== id);
  await prisma.storeSetting.upsert({
    where: { key: KEY },
    update: { value: next as unknown as object },
    create: { key: KEY, value: next as unknown as object },
  });
  return NextResponse.json({ ok: true, comments: next });
}
