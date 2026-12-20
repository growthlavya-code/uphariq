import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import { sha256, randomToken } from "./crypto";

export const SESSION_COOKIE = "uphariq_session";
export const CART_COOKIE = "uphariq_cart";

function getJwtKey() {
  const secret =
    process.env.JWT_SECRET || "uphariq_dev_jwt_secret_change_in_production_32chars_min_2026";
  return new TextEncoder().encode(secret);
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  accountType: "STAFF" | "CUSTOMER";
  roleSlug: string | null;
  roleName: string | null;
  permissions: string[];
  customerId: string | null;
  mfaEnabled: boolean;
  mfaVerified: boolean;
}

export async function createSession(
  userId: string,
  meta?: { ip?: string; userAgent?: string; mfaVerified?: boolean }
) {
  const rawToken = randomToken(32);
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.userSession.create({
    data: {
      userId,
      tokenHash,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent?.slice(0, 250),
      mfaVerified: meta?.mfaVerified ?? true,
      expiresAt,
    },
  });

  const jwt = await new SignJWT({ sid: tokenHash, uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, jwt, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, getJwtKey());
      if (typeof payload.sid === "string") {
        await prisma.userSession.deleteMany({ where: { tokenHash: payload.sid } });
      }
    } catch {
      // ignore invalid token
    }
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtKey());
    if (typeof payload.sid !== "string" || typeof payload.uid !== "string") return null;

    const session = await prisma.userSession.findUnique({
      where: { tokenHash: payload.sid },
      include: {
        user: {
          include: {
            customer: { select: { id: true } },
            role: {
              include: {
                permissions: {
                  include: { permission: { select: { code: true } } },
                },
              },
            },
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      accountType: session.user.accountType,
      roleSlug: session.user.role?.slug ?? null,
      roleName: session.user.role?.name ?? null,
      permissions: session.user.role?.permissions.map((rp) => rp.permission.code) ?? [],
      customerId: session.user.customer?.id ?? null,
      mfaEnabled: session.user.mfaEnabled,
      mfaVerified: session.mfaVerified,
    };
  } catch {
    return null;
  }
}

export function hasPermission(user: SessionUser | null, requiredPermission: string): boolean {
  if (!user || user.accountType !== "STAFF") return false;
  if (user.roleSlug === "super-admin") return true;
  return user.permissions.includes(requiredPermission);
}

export async function requireStaff(requiredPermission?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || user.accountType !== "STAFF") {
    throw new Error("UNAUTHORIZED");
  }
  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

export async function writeAuditLog(params: {
  userId?: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        actorEmail: params.actorEmail,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        ipAddress: params.ipAddress ?? null,
        details: params.details ? JSON.parse(JSON.stringify(params.details)) : undefined,
      },
    });
  } catch {
    // audit write should never crash primary business transaction
  }
}
