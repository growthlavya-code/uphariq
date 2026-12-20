import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("settings:read");
    const rows = await prisma.storeSetting.findMany();
    const map: Record<string, unknown> = {};
    for (const r of rows) map[r.key] = r.value;
    return NextResponse.json({ settings: map });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaff("settings:write");
    const { key, value } = await request.json();
    if (!key || !value) return NextResponse.json({ error: "key and value required" }, { status: 400 });

    const saved = await prisma.storeSetting.upsert({
      where: { key: String(key) },
      update: { value },
      create: { key: String(key), value },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "settings.update",
      entityType: "StoreSetting",
      entityId: String(key),
    });

    revalidatePath("/");
    revalidatePath("/robots.txt");
    return NextResponse.json({ setting: saved });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
