import { notFound, permanentRedirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { PageHero } from "@/components/storefront/PageHero";

export const dynamic = "force-dynamic";

const SHOPIFY_PAGE_MAP: Record<string, string> = {
  "about-us": "/about-us",
  about: "/about-us",
  contact: "/contact-us",
  "contact-us": "/contact-us",
  customize: "/customize",
  crossword: "/customize/crossword",
  "crossword-tuner": "/customize/crossword",
  "birthday-calendar": "/customize/birthday-calendar",
  "love-collage": "/customize/love-collage",
  "corporate-gifting": "/corporate-gifting",
  "bulk-order": "/corporate-gifting",
  faqs: "/faqs",
  faq: "/faqs",
  "help-center": "/help-center",
  "gift-finder": "/gift-finder",
  "track-order": "/track-order",
  wishlist: "/wishlist",
  guides: "/guides",
  cities: "/cities",
  "international-gifting": "/international-gifting",
  compare: "/compare",
  "privacy-policy": "/policies/privacy-policy",
  "refund-policy": "/policies/refund-policy",
  "terms-conditions": "/policies/terms-of-service",
};

export default async function ShopifyPagesRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (SHOPIFY_PAGE_MAP[slug]) {
    permanentRedirect(SHOPIFY_PAGE_MAP[slug]);
  }

  const page = await prisma.contentPage.findUnique({ where: { slug } }).catch(() => null);
  if (!page || !page.isPublished) notFound();

  return (
    <StorefrontShell>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: page.title }]}
        eyebrow="Uphariq"
        title={page.title}
        subtitle={page.seoDescription || undefined}
      />
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 prose prose-stone">
        <div dangerouslySetInnerHTML={{ __html: page.contentHtml || "" }} />
      </article>
    </StorefrontShell>
  );
}
