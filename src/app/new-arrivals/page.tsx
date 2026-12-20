import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Arrivals — Latest Wall Frames & Gifts",
  description: "Discover newly released Uphariq photo frames, devotional wall art, and botanical prints.",
};

export default async function NewArrivalsPage() {
  const { products, categories } = await getCatalogData({ onlyNewArrivals: true });
  return (
    <StorefrontShell>
      <CatalogView
        title="New Arrivals"
        subtitle="Freshly printed and framed artwork from our Jodhpur studio."
        products={products}
        categories={categories}
      />
    </StorefrontShell>
  );
}
