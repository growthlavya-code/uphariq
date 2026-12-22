import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { PageHero } from "@/components/storefront/PageHero";
import { ArrowRight, Clock, Layers, Mail, MapPin, Phone, ShieldCheck, Sparkles, Truck } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Uphariq — Personalised Photo Frames & Spiritual Wall Art | Jodhpur",
  description:
    "Discover Uphariq's story from Jodhpur, Rajasthan — 300 GSM matte-laminated devotional wall art, glassfree black fiber frames, personalised keepsakes, and verified customer commitments.",
  alternates: { canonical: "https://www.uphariq.com/pages/about-us" },
};

export default async function AboutUsPage() {
  const [productCount, collections] = await Promise.all([
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.collection.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      take: 4,
    }),
  ]);

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Uphariq",
    url: "https://www.uphariq.com/pages/about-us",
    description:
      "Handcrafted personalised photo frames, Hindu devotional wall art, and pooja room decor crafted in Jodhpur, Rajasthan.",
    mainEntity: {
      "@type": "Organization",
      name: "Uphariq",
      legalName: "Uphariq Enterprises",
      url: "https://www.uphariq.com",
      email: "Uphariq@gmail.com",
      telephone: "+91-9166279396",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jodhpur",
        addressRegion: "Rajasthan",
        postalCode: "342005",
        addressCountry: "IN",
      },
    },
  };

  return (
    <StorefrontShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }} />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About Uphariq" }]}
        eyebrow="Handcrafted in Jodhpur, Rajasthan · Pan-India Delivery"
        title="About Uphariq — Pieces With Meaning"
        subtitle="We craft personalised photo frames, Hindu devotional wall art, pooja room decor, and thoughtful keepsakes designed to make Indian homes feel closer, calmer, and more personal."
        bgImage="/brand/hero-desktop.jpg"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Our Story */}
        <section className="rounded-[28px] bg-[#fdfbf7] border border-[#e7dfd5] p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#96602c]">Our Story</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181c22] mt-2">
                More Than Gifts — Art &amp; Keepsakes Made With Intention
              </h2>
              <p className="text-sm sm:text-base text-[#4a433c] leading-relaxed mt-4">
                Uphariq was started in <strong>Jodhpur, Rajasthan</strong> with a straightforward belief: the art you
                hang on your wall and the gifts you give your family should feel personal — never random, never rushed.
              </p>
              <p className="text-sm sm:text-base text-[#4a433c] leading-relaxed mt-3">
                Whether it is a Neem Karoli Baba or Radha Krishna frame for your pooja room, a personalised family
                crossword or birthday calendar for a milestone, or a clean botanical or motivational print for a work
                desk, every Uphariq piece is prepared to order with consistent archival print and framing standards.
              </p>
              <div className="flex flex-wrap gap-3 mt-6">
                <Link
                  href="/collections/all"
                  className="inline-flex items-center gap-2 rounded-full bg-[#96602c] hover:bg-[#7b4c20] text-white px-6 py-3 text-sm font-semibold transition-colors"
                >
                  Explore {productCount} Designs <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/customize"
                  className="inline-flex items-center gap-2 rounded-full border border-[#181c22]/20 bg-white hover:bg-[#f6f1ea] text-[#181c22] px-6 py-3 text-sm font-semibold transition-colors"
                >
                  Open Personalise Studio
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/brand-story.jpg"
                alt="Uphariq Jodhpur framing and devotional wall art craft"
                className="w-full rounded-3xl aspect-[4/3] object-cover shadow-md"
              />
              <div className="grid grid-cols-3 gap-3 bg-white rounded-2xl border border-[#e7dfd5] p-4 text-center">
                <div>
                  <div className="text-xl font-bold text-[#96602c]">{productCount}+</div>
                  <div className="text-xs text-[#6b635b]">Curated Designs</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#96602c]">300 GSM</div>
                  <div className="text-xs text-[#6b635b]">Matte Art Print</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-[#96602c]">24–48h</div>
                  <div className="text-xs text-[#6b635b]">Jodhpur Dispatch</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Craftsmanship & Brand Values */}
        <section className="rounded-[28px] bg-[#f6f1ea] border border-[#e7dfd5] p-6 sm:p-10">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#96602c]">Brand Values &amp; Quality</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181c22] mt-1">
              How Every Uphariq Frame Is Made
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Layers,
                title: "300 GSM Matte Prints",
                desc: "Rich archival-grade matte laminated paper that keeps devotional and photo artwork crisp without glare.",
              },
              {
                icon: ShieldCheck,
                title: "Glassfree Fiber Frames",
                desc: "Lightweight, shatter-safe sleek black fiber frames that arrive ready to hang and stay safe in homes.",
              },
              {
                icon: Sparkles,
                title: "Thoughtful Personalisation",
                desc: "Live previews for Family Crossword, Birthday Calendar, and LOVE Collage frames before you order.",
              },
              {
                icon: Truck,
                title: "Corner-Safe Delivery",
                desc: "Multi-layer protective dispatch from Jodhpur within 24–48 business hours with 7-day damage cover.",
              },
            ].map((item) => (
              <div key={item.title} className="bg-white rounded-2xl border border-[#e7dfd5] p-5">
                <div className="w-10 h-10 rounded-full bg-[#96602c]/12 text-[#96602c] flex items-center justify-center mb-3">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-[#181c22] text-base">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#544c44] mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Collections Showcase */}
        {collections.length > 0 && (
          <section className="rounded-[28px] bg-[#fdfbf7] border border-[#e7dfd5] p-6 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#96602c]">Product Philosophy</p>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#181c22] mt-1">
                  Explore What We Create
                </h2>
              </div>
              <Link
                href="/collections"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#181c22]/20 bg-white px-5 py-2 text-xs font-semibold text-[#181c22]"
              >
                View All Collections <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {collections.map((col) => (
                <Link
                  key={col.id}
                  href={`/collections/${col.slug}`}
                  className="group bg-white rounded-2xl border border-[#e7dfd5] overflow-hidden hover:shadow-md transition-all"
                >
                  <div className="aspect-[4/3] bg-[#f3efe9] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={col.heroImage || "/brand/hero-desktop.jpg"}
                      alt={col.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3.5">
                    <h3 className="font-semibold text-sm text-[#181c22] group-hover:text-[#96602c]">{col.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Verified Business Info & Commitments */}
        <section className="rounded-[28px] bg-[#f6f1ea] border border-[#e7dfd5] p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-[#e7dfd5] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#96602c]">Verified Business Details</p>
              <h3 className="font-heading text-xl font-bold text-[#181c22] mt-1 mb-4">Uphariq Enterprises</h3>
              <div className="space-y-2.5 text-sm text-[#4a433c]">
                <div className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-[#96602c]" /> Jodhpur, Rajasthan 342005, India</div>
                <div className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-[#96602c]" /> +91 9166279396</div>
                <div className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-[#96602c]" /> Uphariq@gmail.com</div>
                <div className="flex items-center gap-2.5"><Clock className="w-4 h-4 text-[#96602c]" /> Mon–Sat, 10:00 AM – 7:00 PM IST</div>
              </div>
              <div className="flex flex-wrap gap-3 mt-5">
                <Link href="/contact-us" className="rounded-full bg-[#96602c] text-white px-5 py-2 text-xs font-semibold">
                  Contact Studio
                </Link>
                <Link href="/corporate-gifting" className="rounded-full border border-[#181c22]/20 px-5 py-2 text-xs font-semibold text-[#181c22]">
                  Corporate &amp; Bulk Orders
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e7dfd5] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#96602c]">Customer Commitments</p>
              <h3 className="font-heading text-xl font-bold text-[#181c22] mt-1 mb-4">Our Promise On Every Order</h3>
              <ul className="list-disc pl-5 space-y-2 text-sm text-[#4a433c]">
                <li><strong>Transparent Pricing:</strong> Clear INR pricing on every size and finish.</li>
                <li><strong>Free Shipping ₹499+:</strong> Fast pan-India delivery in 3–7 business days from Jodhpur.</li>
                <li><strong>Safe Transit Guarantee:</strong> Free replacement within 7 days if any frame arrives damaged.</li>
                <li><strong>Real Support:</strong> Direct human assistance from our Jodhpur studio via phone and email.</li>
              </ul>
              <div className="flex flex-wrap gap-2 mt-5">
                <Link href="/policies/shipping-policy" className="rounded-full bg-[#f6f1ea] px-4 py-1.5 text-xs font-semibold text-[#5c3b19]">
                  Shipping Policy
                </Link>
                <Link href="/policies/refund-policy" className="rounded-full bg-[#f6f1ea] px-4 py-1.5 text-xs font-semibold text-[#5c3b19]">
                  Return &amp; Refund Policy
                </Link>
                <Link href="/faqs" className="rounded-full bg-[#f6f1ea] px-4 py-1.5 text-xs font-semibold text-[#5c3b19]">
                  Read FAQs
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </StorefrontShell>
  );
}
