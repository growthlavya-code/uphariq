import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { BirthdayCalendarCustomizerClient } from "@/components/storefront/CalendarLoveCustomizerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personalised Birthday & Special Date Calendar Frame Customizer",
  description: "Design a custom birthday or anniversary calendar photo frame with accurate weekday & leap-year layout, private photo upload, and live preview.",
};

export default async function BirthdayCalendarCustomizerPage() {
  const firstVariant = await prisma.productVariant.findFirst({
    where: { stockQuantity: { gt: 0 } },
    orderBy: { price: "asc" },
    select: { id: true },
  });
  return (
    <StorefrontShell>
      <BirthdayCalendarCustomizerClient fallbackVariantId={firstVariant?.id || null} />
    </StorefrontShell>
  );
}
