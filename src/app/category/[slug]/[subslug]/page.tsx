import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string; subslug: string }>;
}) {
  const { slug, subslug } = await params;
  const { products, categories } = await getCatalogData({ categorySlug: slug });
  const label = subslug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <StorefrontShell>
      <CatalogView
        title={label}
        subtitle={`Curated ${label} designs from our Uphariq collection.`}
        products={products}
        categories={categories}
        initialCategory={slug}
      />
    </StorefrontShell>
  );
}
