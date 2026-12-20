import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CatalogView } from "@/components/storefront/CatalogView";
import { OfferCountdownTimer } from "@/components/storefront/OfferCountdownTimer";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Offers, Bundles & Discount Codes",
  description: "Save on Uphariq wall art frames with automatic Buy More Save More bundles, free shipping above ₹499, and festive coupon codes.",
};

export default async function OffersPage() {
  const [{ products, categories }, discounts] = await Promise.all([
    getCatalogData({ onlyOffers: true }),
    prisma.discount.findMany({ where: { isActive: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <OfferCountdownTimer variant="banner" label="Offer Ending In" couponCode="WELCOME10" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2">
          {discounts.map((d) => (
            <div key={d.id} className="bg-white border border-[#e5ddd3] rounded-2xl p-4 space-y-1.5">
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#f3efe9] text-[#8c6239]">
                {d.isAutomatic ? "Auto-Applied" : `Code: ${d.code}`}
              </span>
              <h2 className="font-heading text-sm font-semibold text-[#23211f]">{d.title}</h2>
              {d.description && <p className="text-xs text-[#5b534b]">{d.description}</p>}
            </div>
          ))}
        </div>
      </div>
      <CatalogView
        title="Current Offers & Bundle Savings"
        subtitle="Active promotional pricing and automatic Buy More Save More discounts calculated live at checkout."
        products={products}
        categories={categories}
      />
    </StorefrontShell>
  );
}
