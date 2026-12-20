import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, writeAuditLog } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { decryptSecret, verifyTotpCode } from "@/lib/crypto";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  totpCode: z.string().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true, customer: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      return NextResponse.json(
        { error: "Account temporarily locked due to repeated failed attempts. Try again later." },
        { status: 423 }
      );
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      const attempts = user.failedLoginAttempts + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil: attempts >= 5 ? new Date(Date.now() + 15 * 60_000) : null,
        },
      });
      await writeAuditLog({
        userId: user.id,
        actorEmail: email,
        action: "auth.login_failed",
        entityType: "User",
        entityId: user.id,
        ipAddress: ip,
        details: { attempts },
      });
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    // Staff MFA verification if enabled
    if (user.mfaEnabled && user.mfaSecretEncrypted) {
      if (!parsed.data.totpCode) {
        return NextResponse.json({ mfaRequired: true, message: "Enter your 6-digit authenticator code." }, { status: 200 });
      }
      const secret = decryptSecret(user.mfaSecretEncrypted);
      if (!verifyTotpCode(secret, parsed.data.totpCode)) {
        return NextResponse.json({ error: "Invalid 6-digit MFA code." }, { status: 401 });
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    await createSession(user.id, {
      ip,
      userAgent: request.headers.get("user-agent") || undefined,
      mfaVerified: true,
    });

    await writeAuditLog({
      userId: user.id,
      actorEmail: user.email,
      action: "auth.login_success",
      entityType: "User",
      entityId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        accountType: user.accountType,
        roleSlug: user.role?.slug ?? null,
        roleName: user.role?.name ?? null,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Unable to process login." }, { status: 500 });
  }
}
