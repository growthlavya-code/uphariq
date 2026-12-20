import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decryptSecret, sha256 } from "@/lib/crypto";

/**
 * Server-Side Analytics & Meta Conversions API (CAPI) Event Bridge
 * - Respects customer marketing consent flag
 * - Deduplicates browser Pixel & server CAPI via shared eventId
 * - Hashes email/phone with SHA-256 before any outbound CAPI transmission; never sends raw PII
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventName: string;
      eventId: string;
      consentGranted?: boolean;
      value?: number;
      currency?: string;
      contentIds?: string[];
      orderNumber?: string;
      email?: string;
      sourceUrl?: string;
    };

    if (!body.eventName || !body.eventId) {
      return NextResponse.json({ error: "eventName and eventId required" }, { status: 400 });
    }

    if (!body.consentGranted) {
      return NextResponse.json({ ok: true, forwarded: false, reason: "CONSENT_NOT_GRANTED" });
    }

    const metaConfig = await prisma.integrationConfig.findUnique({ where: { key: "meta_ads" } });
    let forwardedToMeta = false;

    if (metaConfig?.isConnected && metaConfig.encryptedSecrets) {
      const pub = (metaConfig.publicConfig as { pixelId?: string }) || {};
      const secrets = JSON.parse(decryptSecret(metaConfig.encryptedSecrets)) as {
        accessToken?: string;
        testEventCode?: string;
      };

      if (pub.pixelId && secrets.accessToken) {
        const capiPayload = {
          data: [
            {
              event_name: body.eventName,
              event_time: Math.floor(Date.now() / 1000),
              event_id: body.eventId,
              action_source: "website",
              event_source_url: body.sourceUrl || process.env.NEXT_PUBLIC_SITE_URL,
              user_data: {
                ...(body.email ? { em: [sha256(body.email.trim().toLowerCase())] } : {}),
              },
              custom_data: {
                currency: body.currency || "INR",
                ...(body.value !== undefined ? { value: body.value } : {}),
                ...(body.contentIds ? { content_ids: body.contentIds, content_type: "product" } : {}),
                ...(body.orderNumber ? { order_id: body.orderNumber } : {}),
              },
            },
          ],
          ...(secrets.testEventCode ? { test_event_code: secrets.testEventCode } : {}),
        };

        try {
          const res = await fetch(
            `https://graph.facebook.com/v20.0/${encodeURIComponent(pub.pixelId)}/events?access_token=${encodeURIComponent(secrets.accessToken)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(capiPayload),
            }
          );
          forwardedToMeta = res.ok;
        } catch {
          forwardedToMeta = false;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      eventId: body.eventId,
      forwardedToMeta,
    });
  } catch {
    return NextResponse.json({ error: "Event tracking error" }, { status: 500 });
  }
}
