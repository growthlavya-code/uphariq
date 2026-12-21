import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface NotificationTemplateRecord {
  id: string;
  key: string;
  name: string;
  channel: "EMAIL" | "WHATSAPP" | "SMS";
  subject: string;
  body: string;
  accentColor: string;
  variables: string[];
  isEnabled: boolean;
  updatedAt: string;
}

const DEFAULT_NOTIFICATION_TEMPLATES: NotificationTemplateRecord[] = [
  {
    id: "nt_order_confirm",
    key: "order_confirmation",
    name: "Order Confirmation",
    channel: "EMAIL",
    subject: "Order {{order_number}} confirmed — Thank you for choosing Uphariq!",
    body: "Namaste {{customer_name}},\n\nYour Uphariq order {{order_number}} totalling {{order_total}} has been confirmed and queued for dispatch from our Jodhpur studio within 24–48 hours.\n\nTrack your order anytime: {{tracking_url}}\n\nWarm regards,\nTeam Uphariq",
    accentColor: "#8c6239",
    variables: ["customer_name", "order_number", "order_total", "tracking_url"],
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "nt_payment_confirm",
    key: "payment_confirmation",
    name: "Payment Confirmation",
    channel: "EMAIL",
    subject: "Payment received for Order {{order_number}}",
    body: "Namaste {{customer_name}},\n\nWe have verified your payment of {{order_total}} for order {{order_number}}. Your GST invoice is ready in your account.",
    accentColor: "#2c5e3b",
    variables: ["customer_name", "order_number", "order_total"],
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "nt_shipping",
    key: "shipping_confirmation",
    name: "Shipment Dispatched (AWB Tracking)",
    channel: "WHATSAPP",
    subject: "Order Shipped",
    body: "Namaste {{customer_name}}! Your Uphariq frame order {{order_number}} has been dispatched from Jodhpur in corner-protected packaging. Track AWB {{awb_number}} here: {{tracking_url}}",
    accentColor: "#23211f",
    variables: ["customer_name", "order_number", "awb_number", "tracking_url"],
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "nt_proof",
    key: "personalisation_proof",
    name: "Personalisation Artwork Proof Approval",
    channel: "WHATSAPP",
    subject: "Artwork Proof Ready",
    body: "Namaste {{customer_name}}, your custom {{product_title}} proof for order {{order_number}} is ready! Please review and reply APPROVED so our Jodhpur studio can begin printing.",
    accentColor: "#8c6239",
    variables: ["customer_name", "order_number", "product_title"],
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "nt_abandoned",
    key: "abandoned_checkout",
    name: "Abandoned Checkout Recovery (Opt-In Only)",
    channel: "EMAIL",
    subject: "You left handcrafted wall art in your Uphariq bag",
    body: "Namaste {{customer_name}},\n\nYour selected Uphariq frames are still waiting in your bag. Complete your order within the next 24 hours and apply code {{discount_code}} if eligible.\n\nResume checkout: {{recovery_url}}",
    accentColor: "#8c6239",
    variables: ["customer_name", "discount_code", "recovery_url"],
    isEnabled: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: "nt_review",
    key: "review_request",
    name: "Post-Delivery Genuine Review Request",
    channel: "EMAIL",
    subject: "How does your Uphariq frame look on your wall?",
    body: "Namaste {{customer_name}},\n\nWe hope your {{product_title}} arrived safely. Share your honest feedback & photo to help fellow Indian homes choose with confidence.",
    accentColor: "#8c6239",
    variables: ["customer_name", "product_title"],
    isEnabled: true,
    updatedAt: new Date().toISOString(),
  },
];

const SETTING_KEY = "uphariq_notification_templates_v1";

async function readTemplates(): Promise<NotificationTemplateRecord[]> {
  const row = await prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } });
  if (!row || !Array.isArray(row.value) || row.value.length === 0) return DEFAULT_NOTIFICATION_TEMPLATES;
  return row.value as unknown as NotificationTemplateRecord[];
}

export async function GET() {
  try {
    await requireStaff("settings:read");
    const templates = await readTemplates();
    return NextResponse.json({ templates });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("settings:write");
    const body = await request.json();
    let templates = await readTemplates();

    if (body.action === "restore_default") {
      const def = DEFAULT_NOTIFICATION_TEMPLATES.find((t) => t.key === body.key);
      if (!def) return NextResponse.json({ error: "Default template not found" }, { status: 404 });
      templates = templates.map((t) => (t.key === body.key ? { ...def, updatedAt: new Date().toISOString() } : t));
    } else if (body.action === "save") {
      const idx = templates.findIndex((t) => t.key === body.key);
      if (idx < 0) return NextResponse.json({ error: "Template not found" }, { status: 404 });
      templates[idx] = {
        ...templates[idx],
        subject: String(body.subject || "").slice(0, 200),
        body: String(body.body || "").slice(0, 4000),
        accentColor: String(body.accentColor || "#8c6239"),
        isEnabled: body.isEnabled !== undefined ? Boolean(body.isEnabled) : templates[idx].isEnabled,
        updatedAt: new Date().toISOString(),
      };
    } else if (body.action === "send_test") {
      await prisma.notificationLog.create({
        data: {
          channel: String(body.channel || "EMAIL"),
          recipient: String(body.recipient || staff.email),
          subject: `[TEST] ${String(body.subject || "Uphariq Notification")}`,
          body: String(body.body || "Test preview queued from Uphariq Admin."),
          status: "QUEUED",
          contextType: "TEMPLATE_TEST",
          contextId: String(body.key || "test"),
        },
      });
      return NextResponse.json({ ok: true, message: `Test notification queued for ${body.recipient || staff.email}` });
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: templates as unknown as object },
      create: { key: SETTING_KEY, value: templates as unknown as object },
    });

    await writeAuditLog({ userId: staff.id, actorEmail: staff.email, action: `notification_template.${body.action}`, entityType: "NotificationTemplate", entityId: String(body.key || "template") });
    return NextResponse.json({ templates });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
