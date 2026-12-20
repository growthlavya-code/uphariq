import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaff("users:read");
    const [staffUsers, roles, auditLogs, automations] = await Promise.all([
      prisma.user.findMany({
        where: { accountType: "STAFF" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          isActive: true,
          mfaEnabled: true,
          lastLoginAt: true,
          role: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.role.findMany({
        include: { _count: { select: { permissions: true, users: true } } },
        orderBy: { name: "asc" },
      }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
      prisma.marketingAutomationRule.findMany({ orderBy: { name: "asc" } }),
    ]);

    return NextResponse.json({ staffUsers, roles, auditLogs, automations });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("users:write");
    const body = await request.json();

    if (body.kind === "toggle_automation" && body.id) {
      const rule = await prisma.marketingAutomationRule.update({
        where: { id: body.id },
        data: { isEnabled: Boolean(body.isEnabled) },
      });
      return NextResponse.json({ automation: rule });
    }

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!email || password.length < 8 || !body.roleId) {
      return NextResponse.json({ error: "Name, email, 8+ char password, and role are required." }, { status: 400 });
    }

    const created = await prisma.user.create({
      data: {
        name: String(body.name || email.split("@")[0]),
        email,
        passwordHash: await bcrypt.hash(password, 10),
        accountType: "STAFF",
        roleId: body.roleId,
      },
      select: { id: true, name: true, email: true, role: true },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: "staff.create",
      entityType: "User",
      entityId: created.id,
      details: { email: created.email, roleId: body.roleId },
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
