import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const enquirySchema = z.object({
  companyName: z.string().min(2).max(120),
  contactName: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().min(8).max(20),
  city: z.string().min(2).max(80),
  occasion: z.string().max(80),
  estimatedQuantity: z.number().int().min(10).max(50000),
  budgetPerUnit: z.string().max(50),
  customBranding: z.boolean().default(false),
  notes: z.string().max(1500).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`corp:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many enquiry submissions. Please try shortly." }, { status: 429 });
  }

  try {
    const parsed = enquirySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required corporate enquiry fields (minimum 10 units)." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const email = d.email.trim().toLowerCase();
    const parts = d.contactName.trim().split(/\s+/);

    const customer = await prisma.customer.upsert({
      where: { email },
      update: {
        phone: d.phone,
        tags: { push: "Corporate Lead" },
      },
      create: {
        email,
        firstName: parts[0] || d.contactName,
        lastName: parts.slice(1).join(" ") || null,
        phone: d.phone,
        segment: "HIGH_VALUE",
        tags: ["Corporate Lead", d.companyName, d.city],
      },
    });

    await prisma.customerNote.create({
      data: {
        customerId: customer.id,
        authorName: "Corporate Portal",
        category: "VIP",
        content: `B2B Quotation Request — ${d.companyName} (${d.city}) | Occasion: ${d.occasion} | Qty: ${d.estimatedQuantity} | Budget/unit: ${d.budgetPerUnit} | Branding: ${d.customBranding ? "Yes" : "No"} | Notes: ${d.notes || "None"}`,
      },
    });

    await prisma.notificationLog.create({
      data: {
        channel: "ADMIN_ALERT",
        recipient: "Uphariq@gmail.com",
        subject: `Corporate Gifting Quotation Request: ${d.companyName} (${d.estimatedQuantity} units)`,
        body: `${d.contactName} (${email}, ${d.phone}) requested a quote for ${d.estimatedQuantity} units (${d.occasion}).`,
        status: "QUEUED",
        contextType: "CORPORATE_LEAD",
        contextId: customer.id,
      },
    });

    return NextResponse.json({ ok: true, referenceId: `CORP-${customer.id.slice(-6).toUpperCase()}` }, { status: 201 });
  } catch (err) {
    console.error("Corporate enquiry error:", err);
    return NextResponse.json({ error: "Could not submit corporate enquiry." }, { status: 500 });
  }
}
