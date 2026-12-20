import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("media:read");
    const [assets, productMedia] = await Promise.all([
      prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.productMedia.findMany({
        take: 60,
        orderBy: { createdAt: "desc" },
        include: { product: { select: { title: true, slug: true } } },
      }),
    ]);

    return NextResponse.json({ assets, productMedia });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("media:write");
    const body = await request.json();
    const url = String(body.url || "").trim();
    if (!url || !/^https?:\/\/|^\//.test(url)) {
      return NextResponse.json({ error: "Provide a valid http(s):// or / image URL." }, { status: 400 });
    }

    const asset = await prisma.mediaAsset.create({
      data: {
        fileName: String(body.fileName || url.split("/").pop() || "image.jpg"),
        url,
        mimeType: String(body.mimeType || "image/jpeg"),
        altText: body.altText ? String(body.altText) : null,
        folder: String(body.folder || "general"),
        uploadedBy: staff.email,
      },
    });

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "media.add", entityType: "MediaAsset", entityId: asset.id });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function DELETE(request: Request) {
  try {
    await requireStaff("media:delete");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
    await prisma.mediaAsset.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
