import { permanentRedirect } from "next/navigation";

export default async function CollectionScopedProductPage({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}) {
  const { productSlug } = await params;
  permanentRedirect(`/products/${productSlug}`);
}
