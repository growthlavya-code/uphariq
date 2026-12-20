export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.uphariq.com").replace(/\/$/, "");
}

export function buildOrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Uphariq",
    legalName: "Uphariq Enterprises",
    url: siteUrl,
    logo: `${siteUrl}/brand/uphariq-logo-white.png`,
    email: "Uphariq@gmail.com",
    telephone: "+91-9166279396",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jodhpur",
      addressRegion: "Rajasthan",
      postalCode: "342005",
      addressCountry: "IN",
    },
    sameAs: [
      "https://www.facebook.com/jainsattva",
      "https://www.instagram.com/jain_sattva/",
    ],
  };
}

export function buildWebsiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Uphariq",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildWebPageJsonLd(page: { name: string; description: string; path: string }) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.name,
    description: page.description,
    url: `${siteUrl}${page.path}`,
    isPartOf: { "@type": "WebSite", name: "Uphariq", url: siteUrl },
  };
}

export function buildCollectionPageJsonLd(col: {
  name: string;
  description: string;
  path: string;
  items: { name: string; url: string; image?: string | null }[];
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: col.name,
    description: col.description,
    url: `${siteUrl}${col.path}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: col.items.length,
      itemListElement: col.items.slice(0, 24).map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
        ...(item.image ? { image: item.image } : {}),
      })),
    },
  };
}

export function buildCorporateServiceJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Uphariq Corporate & Bulk Gifting Solutions India",
    provider: buildOrganizationJsonLd(),
    areaServed: { "@type": "Country", name: "India" },
    serviceType: "Corporate Gifting, Employee Onboarding Gifts, Client & Festive Wall Art",
    url: `${siteUrl}/corporate-gifting`,
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

export function buildProductJsonLd(product: {
  title: string;
  slug: string;
  shortDescription?: string | null;
  brand: string;
  sku?: string | null;
  barcodeGtin?: string | null;
  material?: string | null;
  returnWindowDays: number;
  ratingAverage: number | string;
  reviewCount: number;
  media: { url: string }[];
  variants: {
    sku: string;
    title: string;
    price: number | string;
    stockQuantity: number;
    isAvailable: boolean;
  }[];
  reviews?: { authorName: string; rating: number; body: string; createdAt: Date | string }[];
}) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/products/${product.slug}`;
  const prices = product.variants.map((v) => Number(v.price)).filter((p) => !isNaN(p));
  const lowPrice = prices.length ? Math.min(...prices) : 0;
  const highPrice = prices.length ? Math.max(...prices) : lowPrice;
  const anyInStock = product.variants.some((v) => v.isAvailable && v.stockQuantity > 0);

  const returnPolicy = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "IN",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: product.returnWindowDays || 7,
    returnMethod: "https://schema.org/ReturnByMail",
  };

  const shippingDetails = {
    "@type": "OfferShippingDetails",
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 7, unitCode: "DAY" },
    },
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": product.variants.length > 1 ? "ProductGroup" : "Product",
    name: product.title,
    description: product.shortDescription || product.title,
    url,
    image: product.media.map((m) => m.url),
    brand: { "@type": "Brand", name: product.brand || "Uphariq" },
    ...(product.material ? { material: product.material } : {}),
    ...(product.variants.length > 1
      ? {
          productGroupID: product.sku || product.slug,
          variesBy: ["https://schema.org/size"],
          hasVariant: product.variants.map((v) => ({
            "@type": "Product",
            sku: v.sku,
            name: `${product.title} — ${v.title}`,
            offers: {
              "@type": "Offer",
              url: `${url}?variant=${v.sku}`,
              priceCurrency: "INR",
              price: Number(v.price).toFixed(2),
              availability:
                v.isAvailable && v.stockQuantity > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
              hasMerchantReturnPolicy: returnPolicy,
              shippingDetails,
            },
          })),
        }
      : {
          sku: product.sku || product.variants[0]?.sku,
          ...(product.barcodeGtin ? { gtin: product.barcodeGtin } : {}),
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "INR",
            price: lowPrice.toFixed(2),
            availability: anyInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            hasMerchantReturnPolicy: returnPolicy,
            shippingDetails,
          },
        }),
  };

  if (product.variants.length > 1) {
    schema.offers = {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: lowPrice.toFixed(2),
      highPrice: highPrice.toFixed(2),
      offerCount: product.variants.length,
      availability: anyInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    };
  }

  if (product.reviewCount > 0 && Number(product.ratingAverage) > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(product.ratingAverage).toFixed(1),
      reviewCount: product.reviewCount,
    };
  }
  if (product.reviews && product.reviews.length > 0) {
    schema.review = product.reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.authorName },
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
      reviewBody: r.body,
      datePublished: new Date(r.createdAt).toISOString().split("T")[0],
    }));
  }

  return schema;
}

export function buildFaqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function buildBlogPostingJsonLd(post: {
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  authorName: string;
  authorBio?: string | null;
  publishedAt?: Date | string | null;
  updatedAt: Date | string;
}) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || post.title,
    url: `${siteUrl}/blog/${post.slug}`,
    ...(post.featuredImage ? { image: [post.featuredImage] } : {}),
    author: {
      "@type": "Person",
      name: post.authorName,
      ...(post.authorBio ? { description: post.authorBio } : {}),
    },
    publisher: {
      "@type": "Organization",
      name: "Uphariq",
      logo: { "@type": "ImageObject", url: `${siteUrl}/brand/uphariq-logo-white.png` },
    },
    datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : new Date(post.updatedAt).toISOString(),
    dateModified: new Date(post.updatedAt).toISOString(),
  };
}
