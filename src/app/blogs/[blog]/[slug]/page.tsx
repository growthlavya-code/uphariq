import { permanentRedirect } from "next/navigation";

export default async function GenericShopifyBlogRoute({
  params,
}: {
  params: Promise<{ blog: string; slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/blog/${slug}`);
}
