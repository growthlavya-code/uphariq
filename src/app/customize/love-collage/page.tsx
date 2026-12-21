import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { LoveCollageCustomizerClient } from "@/components/storefront/CalendarLoveCustomizerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personalised LOVE 4-Photo Collage Frame Customizer",
  description: "Upload 4 photos into a custom LOVE letter photo collage frame with couple names, anniversary quote, and live framed preview from Uphariq.",
};

export default async function LoveCollageCustomizerPage() {
  const firstVariant = await prisma.productVariant.findFirst({
    where: { stockQuantity: { gt: 0 } },
    orderBy: { price: "asc" },
    select: { id: true },
  });
  return (
    <StorefrontShell>
      <LoveCollageCustomizerClient fallbackVariantId={firstVariant?.id || null} />
    </StorefrontShell>
  );
}
