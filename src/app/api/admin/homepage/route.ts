import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("homepage:read");
    const [sections, menus] = await Promise.all([
      prisma.homepageSection.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.navigationMenu.findMany(),
    ]);
    return NextResponse.json({ sections, menus });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaff("homepage:write");
    const body = await request.json();

    if (body.reorder && Array.isArray(body.reorder)) {
      await prisma.$transaction(
        body.reorder.map((item: { id: string; sortOrder: number }) =>
          prisma.homepageSection.update({
            where: { id: item.id },
            data: { sortOrder: item.sortOrder },
          })
        )
      );
      revalidatePath("/");
      return NextResponse.json({ ok: true });
    }

    if (body.menuId && Array.isArray(body.items)) {
      const menu = await prisma.navigationMenu.update({
        where: { id: body.menuId },
        data: { items: body.items },
      });
      revalidatePath("/", "layout");
      return NextResponse.json({ menu });
    }

    if (body.id) {
      const updated = await prisma.homepageSection.update({
        where: { id: body.id },
        data: {
          ...(body.title !== undefined && { title: String(body.title) }),
          ...(body.subtitle !== undefined && { subtitle: String(body.subtitle) }),
          ...(body.isVisible !== undefined && { isVisible: Boolean(body.isVisible) }),
          ...(body.status !== undefined && { status: String(body.status) }),
          ...(body.config !== undefined && { config: body.config }),
        },
      });
      await writeAuditLog({
        userId: staff.id,
        actorEmail: staff.email,
        action: "homepage.update_section",
        entityType: "HomepageSection",
        entityId: updated.id,
      });
      revalidatePath("/");
      return NextResponse.json({ section: updated });
    }

    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
