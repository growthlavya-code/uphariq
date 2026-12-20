import type { Metadata } from "next";
import { DM_Sans, Jost, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/storefront/StoreProvider";
import { getSiteUrl, buildOrganizationJsonLd, buildWebsiteJsonLd } from "@/lib/seo";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Uphariq — Personalised Photo Frames, Divine Wall Art & Gifts Online India",
    template: "%s | Uphariq",
  },
  description:
    "Shop personalised photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings, and meaningful Indian gifts crafted with care in Jodhpur.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Uphariq",
    url: siteUrl,
    images: [{ url: "/brand/hero-desktop.jpg", width: 1200, height: 630, alt: "Uphariq Personalised Photo Frames & Wall Art" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Uphariq — Personalised Photo Frames & Spiritual Wall Art",
    description: "Meaningful gifts, divine wall frames, and custom keepsakes made for Indian homes.",
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = buildOrganizationJsonLd();
  const webJsonLd = buildWebsiteJsonLd();

  return (
    <html lang="en" className={`${dmSans.variable} ${jost.variable} ${cormorant.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#faf8f5] text-[#23211f] antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
