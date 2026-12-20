import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Products — Uphariq Catalog",
  description: "Explore the complete Uphariq catalog of wall frames, posters, pooja room decor, and personalised gifts.",
};

export default async function AllProductsPage() {
  const { products, categories } = await getCatalogData();
  return (
    <StorefrontShell>
      <CatalogView
        title="All Products"
        subtitle="Every devotional frame, botanical wall painting, quote poster, and personalised keepsake in our live studio catalog."
        products={products}
        categories={categories}
      />
    </StorefrontShell>
  );
}
