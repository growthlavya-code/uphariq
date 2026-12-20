import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Results",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const { products, categories } = await getCatalogData();

  return (
    <StorefrontShell>
      <CatalogView
        title={q ? `Search results for "${q}"` : "Search Uphariq Catalog"}
        subtitle="Instant filtering across titles, deities, wall art themes, sizes, and gifting occasions."
        products={products}
        categories={categories}
        initialSearch={q}
      />
    </StorefrontShell>
  );
}
