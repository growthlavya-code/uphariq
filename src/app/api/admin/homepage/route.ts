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

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("homepage:write");
    const body = await request.json();
    const type = String(body.type || "PROMO_BANNER").toUpperCase();
    const title = String(body.title || "New Promotional Section").trim();
    const count = await prisma.homepageSection.count();
    const key = `${type.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const section = await prisma.homepageSection.create({
      data: {
        key,
        type,
        title,
        subtitle: body.subtitle ? String(body.subtitle) : null,
        config: body.config && typeof body.config === "object" ? body.config : { ctaText: "Shop Now", ctaHref: "/shop" },
        sortOrder: count + 1,
        isVisible: true,
        status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
      },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "homepage.add_section",
      entityType: "HomepageSection",
      entityId: section.id,
    });
    revalidatePath("/");
    return NextResponse.json({ section }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaff("homepage:write");
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing section id" }, { status: 400 });

    await prisma.homepageSection.delete({ where: { id } });
    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "homepage.delete_section",
      entityType: "HomepageSection",
      entityId: id,
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

