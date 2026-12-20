import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Photo Frames & Personalised Gifts",
  description:
    "Browse all Uphariq photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings, and custom gifts.",
};

export default async function ShopPage() {
  const { products, categories } = await getCatalogData();
  return (
    <StorefrontShell>
      <CatalogView
        title="Shop All Uphariq Designs"
        subtitle="300 GSM matte-laminated art prints & glassfree black fiber frames dispatched safely across India from Jodhpur."
        products={products}
        categories={categories}
      />
    </StorefrontShell>
  );
}
