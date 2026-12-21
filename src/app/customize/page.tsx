import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export const metadata: Metadata = {
  title: "Personalisation Studio — Crossword, Birthday Calendar & LOVE Collage Frames",
  description: "Design custom family crossword frames (up to 20 names), leap-year validated birthday calendar frames, and LOVE 4-photo collages with live preview from Uphariq Jodhpur.",
};

const BUILDERS = [
  {
    href: "/customize/crossword",
    tag: "Up to 20 Names · Auto-Intersecting Engine",
    title: "Family Crossword Photo Frame",
    desc: "Type family member names and watch our live crossword engine arrange intersecting wooden-style letter tiles with lights-on/off room preview.",
    price: "From ₹898",
  },
  {
    href: "/customize/birthday-calendar",
    tag: "Private Photo Upload · Leap-Year Validated",
    title: "Birthday & Special Date Calendar Frame",
    desc: "Upload a cherished photo, select any month & year, highlight your exact birthday or anniversary date with a heart, and preview before ordering.",
    price: "From ₹798",
  },
  {
    href: "/customize/love-collage",
    tag: "4-Photo Mask · Couples & Anniversaries",
    title: "LOVE 4-Photo Collage Frame",
    desc: "Place 4 private photos inside giant L · O · V · E frames with couple names and a personalised anniversary quote.",
    price: "From ₹848",
  },
];

export default function PersonalizationStudioPage() {
  return (
    <StorefrontShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#8c6239] font-semibold">
            Uphariq Personalization Engine
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-[#23211f]">
            Design Custom Framed Keepsakes Live
          </h1>
          <p className="text-sm sm:text-base text-[#5b534b]">
            Every custom design saves an exact production snapshot for our Jodhpur framing studio. Uploaded customer photos stay private and are never published on public URLs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BUILDERS.map((b) => (
            <Link
              key={b.href}
              href={b.href}
              className="group bg-white border border-[#e5ddd3] rounded-3xl p-7 flex flex-col justify-between gap-6 hover:border-[#23211f] transition-all"
            >
              <div className="space-y-3">
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#f3efe9] text-[#8c6239]">
                  {b.tag}
                </span>
                <h2 className="font-heading text-2xl font-semibold text-[#23211f] group-hover:text-[#8c6239] transition-colors">
                  {b.title}
                </h2>
                <p className="text-sm text-[#5b534b] leading-relaxed">{b.desc}</p>
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-[#f0eae2]">
                <span className="text-sm font-bold text-[#23211f]">{b.price}</span>
                <span className="text-xs font-semibold text-[#8c6239]">Launch Live Customizer →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </StorefrontShell>
  );
}
