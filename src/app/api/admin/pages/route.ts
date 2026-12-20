import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("pages:read");
    const pages = await prisma.contentPage.findMany({ orderBy: { slug: "asc" } });
    return NextResponse.json({ pages });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("pages:write");
    const body = await request.json();
    const title = String(body.title || "").trim();
    const slug = String(body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "");
    if (!title || !slug) return NextResponse.json({ error: "Title and slug required" }, { status: 400 });

    const page = body.id
      ? await prisma.contentPage.update({
          where: { id: body.id },
          data: {
            title,
            slug,
            pageType: body.pageType || "POLICY",
            contentHtml: String(body.contentHtml || ""),
            isPublished: body.isPublished !== false,
            seoTitle: body.seoTitle || `${title} | Uphariq`,
            seoDescription: body.seoDescription || null,
            noIndex: Boolean(body.noIndex),
          },
        })
      : await prisma.contentPage.create({
          data: {
            title,
            slug,
            pageType: body.pageType || "LANDING",
            contentHtml: String(body.contentHtml || "<p></p>"),
            isPublished: body.isPublished !== false,
            seoTitle: body.seoTitle || `${title} | Uphariq`,
            seoDescription: body.seoDescription || null,
            noIndex: Boolean(body.noIndex),
          },
        });

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "page.save", entityType: "ContentPage", entityId: page.id });
    revalidatePath(`/${page.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ page }, { status: body.id ? 200 : 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
