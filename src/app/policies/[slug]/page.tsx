import { notFound, permanentRedirect } from "next/navigation";

const SHOPIFY_POLICY_MAP: Record<string, string> = {
  "shipping-policy": "/shipping-policy",
  "refund-policy": "/return-and-refund-policy",
  "return-policy": "/return-and-refund-policy",
  "privacy-policy": "/privacy-policy",
  "terms-of-service": "/terms-and-conditions",
  "cancellation-policy": "/cancellation-policy",
  "cookie-policy": "/cookie-policy",
};

export default async function ShopifyPoliciesRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const target = SHOPIFY_POLICY_MAP[slug];
  if (!target) notFound();
  permanentRedirect(target);
}
