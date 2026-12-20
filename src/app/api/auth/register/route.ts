import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  password: z.string().min(8).max(100),
  acceptsMarketing: z.boolean().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid name, email, and an 8+ character password." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const parts = parsed.data.name.trim().split(/\s+/);
    const firstName = parts[0] || parsed.data.name.trim();
    const lastName = parts.slice(1).join(" ") || null;

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          name: parsed.data.name.trim(),
          phone: parsed.data.phone?.trim() || null,
          passwordHash,
          accountType: "CUSTOMER",
        },
      });

      const customer = await tx.customer.upsert({
        where: { email },
        update: {
          userId: created.id,
          firstName,
          lastName,
          phone: parsed.data.phone?.trim() || undefined,
          acceptsEmailMkt: Boolean(parsed.data.acceptsMarketing),
          consentUpdatedAt: new Date(),
        },
        create: {
          userId: created.id,
          email,
          firstName,
          lastName,
          phone: parsed.data.phone?.trim() || null,
          segment: "NEW",
          acceptsEmailMkt: Boolean(parsed.data.acceptsMarketing),
          consentUpdatedAt: new Date(),
        },
      });

      if (parsed.data.acceptsMarketing) {
        await tx.marketingConsent.create({
          data: {
            customerId: customer.id,
            channel: "EMAIL",
            granted: true,
            source: "REGISTRATION",
            ipAddress: ip,
          },
        });
      }
      return created;
    });

    await createSession(user.id, {
      ip,
      userAgent: request.headers.get("user-agent") || undefined,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          accountType: user.accountType,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
