import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { GiftFinderClient } from "@/components/storefront/GiftFinderClient";
import { getCatalogData } from "@/lib/catalog-queries";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interactive Gift & Wall Frame Finder",
  description:
    "Find the ideal personalised photo frame, pooja room wall art, or office gift by occasion, recipient, style, and budget in INR.",
  alternates: { canonical: `${getSiteUrl()}/gift-finder` },
};

export default async function GiftFinderPage() {
  const { products } = await getCatalogData();
  return (
    <StorefrontShell>
      <GiftFinderClient products={products} />
    </StorefrontShell>
  );
}
