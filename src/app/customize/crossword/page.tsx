import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CrosswordCustomizerClient } from "@/components/storefront/CrosswordCustomizerClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personalised Family Crossword Photo Frame Customizer",
  description: "Create a custom family crossword photo frame online with up to 20 names, live tile layout, lights-on/off room preview, and pan-India delivery from Uphariq.",
};

export default async function CrosswordCustomizerPage() {
  const firstVariant = await prisma.productVariant.findFirst({
    where: { stockQuantity: { gt: 0 } },
    orderBy: { price: "asc" },
    select: { id: true },
  });
  return (
    <StorefrontShell>
      <CrosswordCustomizerClient fallbackVariantId={firstVariant?.id || null} />
    </StorefrontShell>
  );
}
