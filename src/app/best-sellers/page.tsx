import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Best Sellers — Most Loved Uphariq Photo Frames",
  description: "Shop our highest-loved Neem Karoli Baba, Radha Krishna, Hanuman Chalisa, and Ganesh Ji photo frames.",
};

export default async function BestSellersPage() {
  const { products, categories } = await getCatalogData({ onlyBestSellers: true });
  return (
    <StorefrontShell>
      <CatalogView
        title="Best Sellers"
        subtitle="The spiritual, motivational, and gifting frames loved most by Indian families."
        products={products}
        categories={categories}
      />
    </StorefrontShell>
  );
}
