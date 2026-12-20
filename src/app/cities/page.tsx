import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export const metadata: Metadata = {
  title: "Pan-India Delivery & City Gifting Guide",
  description:
    "Check realistic Jodhpur-to-city transit timelines, PIN serviceability, and COD coverage across Mumbai, Bengaluru, Delhi NCR, Ahmedabad, Jaipur, Pune, Hyderabad, Chennai, and Kolkata.",
};

export const INDIAN_CITIES = [
  { slug: "jaipur", name: "Jaipur", state: "Rajasthan", pinPrefix: "302xxx", transit: "2–4 business days", shipping: "Free above ₹499 (₹49 below ₹499)", note: "Fastest intra-state Rajasthan dispatch from our Jodhpur studio with CGST+SGST billing." },
  { slug: "ahmedabad", name: "Ahmedabad", state: "Gujarat", pinPrefix: "380xxx", transit: "3–4 business days", shipping: "Free above ₹499 (₹59 below ₹499)", note: "Direct western highway surface corridor from Jodhpur with protective corner-guarded boxes." },
  { slug: "mumbai", name: "Mumbai", state: "Maharashtra", pinPrefix: "400xxx", transit: "3–5 business days", shipping: "Free above ₹499 (₹69 below ₹499)", note: "High demand for housewarming, anniversary & compact apartment pooja room frames (8×12 inch)." },
  { slug: "delhi-ncr", name: "Delhi NCR", state: "Delhi / Gurugram / Noida", pinPrefix: "110xxx / 122xxx / 201xxx", transit: "3–5 business days", shipping: "Free above ₹499 (₹59 below ₹499)", note: "Direct northern corridor delivery for Neem Karoli Baba, Hanuman Chalisa & corporate office gifts." },
  { slug: "pune", name: "Pune", state: "Maharashtra", pinPrefix: "411xxx", transit: "3–5 business days", shipping: "Free above ₹499 (₹69 below ₹499)", note: "Popular for work-from-home desk quotes, gaming posters, and new-home spiritual art." },
  { slug: "bengaluru", name: "Bengaluru", state: "Karnataka", pinPrefix: "560xxx", transit: "4–6 business days", shipping: "Free above ₹499 (₹79 below ₹499)", note: "Frequently ordered for tech desk Vastu frames, Ganesh laptop art, and remote employee gifting." },
  { slug: "hyderabad", name: "Hyderabad", state: "Telangana", pinPrefix: "500xxx", transit: "4–6 business days", shipping: "Free above ₹499 (₹79 below ₹499)", note: "Reliable air & surface couriers across HITEC City, Banjara Hills, and Secunderabad PINs." },
  { slug: "chennai", name: "Chennai", state: "Tamil Nadu", pinPrefix: "600xxx", transit: "4–6 business days", shipping: "Free above ₹499 (₹79 below ₹499)", note: "Moisture-resistant matte-laminated prints ideal for humid coastal Indian weather." },
  { slug: "kolkata", name: "Kolkata", state: "West Bengal", pinPrefix: "700xxx", transit: "4–6 business days", shipping: "Free above ₹499 (₹79 below ₹499)", note: "Protected multi-layer corrugated frame packing for festive gifting across Kolkata." },
];

export default function CitiesIndexPage() {
  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <header className="border-b border-[#e5ddd3] pb-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Dispatched From Jodhpur, Rajasthan</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f]">
            Pan-India Delivery &amp; City Guide
          </h1>
          <p className="text-sm text-[#5b534b] max-w-2xl">
            All Uphariq orders are printed, framed, and packed at our Jodhpur studio and delivered pan-India via Delhivery and Shiprocket partners. Below are verified transit windows by major Indian region.
          </p>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {INDIAN_CITIES.map((c) => (
            <Link key={c.slug} href={`/cities/${c.slug}`} className="bg-white rounded-2xl border border-[#e5ddd3] p-5 hover:border-[#23211f] space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-heading font-semibold text-base text-[#23211f]">{c.name}</h2>
                <span className="text-[11px] font-semibold text-[#8c6239]">{c.transit}</span>
              </div>
              <p className="text-xs text-[#797068]">{c.state} · PINs {c.pinPrefix}</p>
              <p className="text-xs text-[#544c44] leading-relaxed">{c.note}</p>
            </Link>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
