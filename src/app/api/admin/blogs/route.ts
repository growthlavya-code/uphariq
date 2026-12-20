import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("blogs:read");
    const posts = await prisma.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { revisions: true } } },
    });
    return NextResponse.json({ posts });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("blogs:write");
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });

    const slug = (body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const contentHtml = String(body.contentHtml || "<p></p>");
    const words = contentHtml.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
    const readingTimeMin = Math.max(1, Math.round(words / 200));

    if (body.id) {
      const existing = await prisma.blogPost.findUnique({ where: { id: body.id } });
      if (!existing) return NextResponse.json({ error: "Blog post not found." }, { status: 404 });

      // Save revision snapshot
      await prisma.blogRevision.create({
        data: {
          blogPostId: existing.id,
          title: existing.title,
          contentHtml: existing.contentHtml,
          savedBy: staff.email,
        },
      });

      // Automatically create 301 redirect if published article URL handle changes (Section 11)
      let redirectCreated = false;
      if (slug !== existing.slug && existing.status === "PUBLISHED") {
        await prisma.redirectRule.upsert({
          where: { sourcePath: `/blog/${existing.slug}` },
          update: { targetPath: `/blog/${slug}`, statusCode: 301, isActive: true },
          create: {
            sourcePath: `/blog/${existing.slug}`,
            targetPath: `/blog/${slug}`,
            statusCode: 301,
            note: `Auto-redirect on published blog URL change by ${staff.email}`,
          },
        });
        redirectCreated = true;
      }

      const updated = await prisma.blogPost.update({
        where: { id: body.id },
        data: {
          title,
          slug,
          excerpt: body.excerpt || null,
          contentHtml,
          featuredImage: body.featuredImage || null,
          featuredImageAlt: body.featuredImageAlt || title,
          category: body.category || "Guides",
          tags: Array.isArray(body.tags) ? body.tags : [],
          readingTimeMin,
          status: body.status || existing.status,
          publishedAt:
            body.status === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt,
          scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
          seoTitle: body.seoTitle || `${title.slice(0, 54)} | Uphariq`,
          seoDescription: body.seoDescription || (body.excerpt || title).slice(0, 155),
          canonicalUrl: body.canonicalUrl || null,
          primaryKeyword: body.primaryKeyword || null,
          noIndex: Boolean(body.noIndex),
        },
      });

      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "blog.update", entityType: "BlogPost", entityId: updated.id });
      revalidatePath("/blog");
      revalidatePath(`/blog/${updated.slug}`);
      revalidatePath("/sitemap.xml");
      return NextResponse.json({ post: updated, redirectCreated });
    }

    const created = await prisma.blogPost.create({
      data: {
        title,
        slug: (await prisma.blogPost.findUnique({ where: { slug } })) ? `${slug}-${Date.now().toString(36)}` : slug,
        excerpt: body.excerpt || null,
        contentHtml,
        featuredImage: body.featuredImage || null,
        featuredImageAlt: body.featuredImageAlt || title,
        category: body.category || "Guides",
        tags: Array.isArray(body.tags) ? body.tags : [],
        readingTimeMin,
        status: body.status || "DRAFT",
        publishedAt: body.status === "PUBLISHED" ? new Date() : null,
        authorId: staff.id,
        authorName: staff.name,
        seoTitle: body.seoTitle || `${title.slice(0, 54)} | Uphariq`,
        seoDescription: body.seoDescription || (body.excerpt || title).slice(0, 155),
        primaryKeyword: body.primaryKeyword || null,
        noIndex: Boolean(body.noIndex),
      },
    });

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "blog.create", entityType: "BlogPost", entityId: created.id });
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ post: created }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
