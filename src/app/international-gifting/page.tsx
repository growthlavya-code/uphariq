import type { Metadata } from "next";
import Link from "next/link";
import { Globe2 } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export const metadata: Metadata = {
  title: "Send Gifts to India From Abroad (USA, UK, UAE, Canada)",
  description:
    "Ordering from overseas for family in India? Learn how NRI buyers can send Uphariq devotional photo frames and personalised gifts directly to any Indian PIN code.",
};

export default function InternationalGiftingPage() {
  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="border-b border-[#e5ddd3] pb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239] inline-flex items-center gap-1.5">
            <Globe2 className="w-4 h-4" /> Overseas Gifting to India
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f]">
            Send Personalised Photo Frames to Family in India From Abroad
          </h1>
          <p className="text-sm text-[#544c44] leading-relaxed">
            Living in the USA, UK, UAE, Canada, Singapore, or Australia and want to send a meaningful devotional frame or anniversary keepsake to your parents or loved ones in India? Place your order online in INR for direct Pan-India delivery — no international customs delays because every frame is crafted and dispatched domestically from Jodhpur, Rajasthan.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-2">
            <h2 className="font-heading font-semibold text-base text-[#23211f]">Supported Delivery Destinations</h2>
            <p className="text-xs text-[#544c44] leading-relaxed">
              We currently deliver to serviceable Indian PIN codes across all major states and metros (Mumbai, Delhi NCR, Bengaluru, Ahmedabad, Jaipur, Pune, Hyderabad, Chennai, Kolkata, and tier-2/3 cities). Direct overseas parcel shipping outside India is not offered at checkout today.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#e5ddd3] p-6 space-y-2">
            <h2 className="font-heading font-semibold text-base text-[#23211f]">Payments &amp; Currency</h2>
            <p className="text-xs text-[#544c44] leading-relaxed">
              Orders are billed in Indian Rupees (INR). Buyers abroad can pay using international Visa/Mastercard cards (when Stripe/Razorpay international is enabled) or Indian UPI / NRE / NRO cards.
            </p>
          </div>
        </div>

        <div className="bg-[#f3efe9] rounded-3xl border border-[#e5ddd3] p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-heading font-semibold text-base text-[#23211f]">Ready to pick a gift for your family in India?</p>
            <p className="text-xs text-[#5b534b]">Add a complimentary blessing card at checkout — prices are never printed on gift cards.</p>
          </div>
          <Link href="/collections/gifts-for-parents" className="px-6 py-2.5 rounded-full bg-[#23211f] text-white text-xs font-semibold">
            Shop Gifts for Parents →
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
