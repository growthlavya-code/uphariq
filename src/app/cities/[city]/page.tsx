import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { INDIAN_CITIES } from "../page";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const { city } = await params;
  const info = INDIAN_CITIES.find((c) => c.slug === city);
  if (!info) return { title: "City Not Found" };
  return {
    title: `Photo Frames & Personalised Gifts Delivery in ${info.name} | Uphariq`,
    description: `Order 300 GSM matte photo frames & devotional wall art delivered to ${info.name} (${info.pinPrefix}) in ${info.transit} from our Jodhpur studio.`,
  };
}

export default async function CityDetailPage({ params }: { params: Promise<{ city: string }> }) {
  const { city } = await params;
  const info = INDIAN_CITIES.find((c) => c.slug === city);
  if (!info) notFound();

  const { products } = await getCatalogData({ onlyBestSellers: true });

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <nav className="text-xs text-[#797068] flex items-center gap-1.5">
          <Link href="/">Home</Link> / <Link href="/cities">Pan-India Delivery</Link> / <span className="text-[#23211f]">{info.name}</span>
        </nav>

        <header className="bg-white rounded-3xl border border-[#e5ddd3] p-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
            {info.state} · Serviceable PINs {info.pinPrefix}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f]">
            Personalised Photo Frames &amp; Wall Art Delivery in {info.name}
          </h1>
          <p className="text-sm text-[#544c44] max-w-3xl leading-relaxed">
            {info.note} All orders are carefully packed and dispatched from our Jodhpur, Rajasthan studio — we do not operate walk-in retail outlets or same-day delivery in {info.name}; instead, every frame travels in corner-protected packaging arriving in <strong>{info.transit}</strong>.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="bg-[#faf8f5] rounded-xl p-4 border border-[#e5ddd3]">
              <p className="font-semibold text-[#23211f]">Estimated Transit</p>
              <p className="text-[#5b534b] mt-1">{info.transit} (after 24–48h studio prep)</p>
            </div>
            <div className="bg-[#faf8f5] rounded-xl p-4 border border-[#e5ddd3]">
              <p className="font-semibold text-[#23211f]">Shipping Charges</p>
              <p className="text-[#5b534b] mt-1">{info.shipping}</p>
            </div>
            <div className="bg-[#faf8f5] rounded-xl p-4 border border-[#e5ddd3]">
              <p className="font-semibold text-[#23211f]">Payments Supported</p>
              <p className="text-[#5b534b] mt-1">UPI, Indian Cards, NetBanking &amp; COD (+₹49)</p>
            </div>
          </div>
        </header>

        <section className="space-y-5">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#23211f]">
            Most Ordered Frames in {info.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>
    </StorefrontShell>
  );
}
