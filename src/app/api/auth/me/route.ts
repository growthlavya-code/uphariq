import { NextResponse } from "next/server";
import { getCurrentUser, requireStaff, writeAuditLog } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret, generateTotpSecret, verifyTotpCode } from "@/lib/crypto";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });

  const customer = user.customerId
    ? await prisma.customer.findUnique({
        where: { id: user.customerId },
        include: {
          addresses: { orderBy: { isDefault: "desc" } },
          orders: {
            orderBy: { createdAt: "desc" },
            take: 25,
            include: { items: true, shipments: true },
          },
        },
      })
    : null;

  return NextResponse.json({ user, customer });
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff();
    const body = await request.json();

    if (body.action === "setup") {
      const secret = generateTotpSecret();
      await prisma.user.update({
        where: { id: staff.id },
        data: { mfaSecretEncrypted: encryptSecret(secret), mfaEnabled: false },
      });
      const otpauthUri = `otpauth://totp/Uphariq:${encodeURIComponent(staff.email)}?secret=${secret}&issuer=Uphariq`;
      return NextResponse.json({ secret, otpauthUri });
    }

    if (body.action === "enable") {
      const dbUser = await prisma.user.findUnique({ where: { id: staff.id } });
      if (!dbUser?.mfaSecretEncrypted) {
        return NextResponse.json({ error: "Initialize MFA setup first." }, { status: 400 });
      }
      const secret = decryptSecret(dbUser.mfaSecretEncrypted);
      if (!verifyTotpCode(secret, String(body.code || ""))) {
        return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
      }
      await prisma.user.update({ where: { id: staff.id }, data: { mfaEnabled: true } });
      await writeAuditLog({
        userId: staff.id,
        actorEmail: staff.email,
        action: "security.mfa_enabled",
        entityType: "User",
        entityId: staff.id,
      });
      return NextResponse.json({ mfaEnabled: true });
    }

    if (body.action === "disable") {
      await prisma.user.update({
        where: { id: staff.id },
        data: { mfaEnabled: false, mfaSecretEncrypted: null },
      });
      await writeAuditLog({
        userId: staff.id,
        actorEmail: staff.email,
        action: "security.mfa_disabled",
        entityType: "User",
        entityId: staff.id,
      });
      return NextResponse.json({ mfaEnabled: false });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
