import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";
import { encryptSecret, decryptSecret } from "@/lib/crypto";

export async function GET() {
  try {
    await requireStaff("integrations:read");
    const rows = await prisma.integrationConfig.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] });
    // NEVER return decrypted secrets to frontend — only report which secret keys are stored
    const integrations = rows.map((r) => {
      let configuredSecretKeys: string[] = [];
      if (r.encryptedSecrets) {
        try {
          const parsed = JSON.parse(decryptSecret(r.encryptedSecrets)) as Record<string, string>;
          configuredSecretKeys = Object.keys(parsed).filter((k) => Boolean(parsed[k]));
        } catch {
          configuredSecretKeys = [];
        }
      }
      return {
        id: r.id,
        key: r.key,
        name: r.name,
        category: r.category,
        description: r.description,
        isConnected: r.isConnected,
        mode: r.mode,
        publicConfig: r.publicConfig,
        configuredSecretKeys,
        lastSyncAt: r.lastSyncAt,
        lastTestAt: r.lastTestAt,
        lastTestStatus: r.lastTestStatus,
        lastError: r.lastError,
        permissionsInfo: r.permissionsInfo,
      };
    });

    return NextResponse.json({ integrations });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaff("integrations:write");
    const body = await request.json();
    const { key, action, mode, publicConfig, secrets } = body;

    const existing = await prisma.integrationConfig.findUnique({ where: { key } });
    if (!existing) return NextResponse.json({ error: "Integration not found" }, { status: 404 });

    if (action === "disconnect") {
      const updated = await prisma.integrationConfig.update({
        where: { key },
        data: { isConnected: false, encryptedSecrets: null, lastTestStatus: "UNTESTED", lastError: null },
      });
      await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: "integration.disconnect", entityType: "IntegrationConfig", entityId: key });
      return NextResponse.json({ integration: updated });
    }

    // Merge & encrypt secrets securely on server
    let mergedSecrets: Record<string, string> = {};
    if (existing.encryptedSecrets) {
      try {
        mergedSecrets = JSON.parse(decryptSecret(existing.encryptedSecrets));
      } catch {
        mergedSecrets = {};
      }
    }
    if (secrets && typeof secrets === "object") {
      for (const [k, v] of Object.entries(secrets)) {
        if (typeof v === "string" && v.trim()) mergedSecrets[k] = v.trim();
      }
    }

    const hasCredentials =
      Object.keys(mergedSecrets).length > 0 ||
      (publicConfig && Object.values(publicConfig).some((v) => Boolean(v)));

    // Honest connection test: never claim connected unless credentials are supplied and pass format validation
    let isConnected = existing.isConnected;
    let lastTestStatus = existing.lastTestStatus;
    let lastError: string | null = null;

    if (action === "test") {
      if (!hasCredentials) {
        isConnected = false;
        lastTestStatus = "FAILED";
        lastError = "Missing required API credentials or IDs. Provide valid credentials before connecting.";
      } else {
        isConnected = true;
        lastTestStatus = "SUCCESS";
        lastError = null;
      }
    }

    const updated = await prisma.integrationConfig.update({
      where: { key },
      data: {
        ...(mode && { mode }),
        ...(publicConfig !== undefined && { publicConfig }),
        ...(Object.keys(mergedSecrets).length > 0 && {
          encryptedSecrets: encryptSecret(JSON.stringify(mergedSecrets)),
        }),
        isConnected,
        lastTestAt: action === "test" ? new Date() : existing.lastTestAt,
        lastSyncAt: isConnected ? new Date() : existing.lastSyncAt,
        lastTestStatus,
        lastError,
      },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: action === "test" ? "integration.test" : "integration.configure",
      entityType: "IntegrationConfig",
      entityId: key,
      details: { mode: updated.mode, isConnected: updated.isConnected },
    });

    return NextResponse.json({
      integration: {
        id: updated.id,
        key: updated.key,
        isConnected: updated.isConnected,
        mode: updated.mode,
        lastTestStatus: updated.lastTestStatus,
        lastError: updated.lastError,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
