"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";
import { OfferCountdownTimer } from "./OfferCountdownTimer";

interface NavItem {
  label: string;
  href: string;
}

const POPULAR_SEARCHES = [
  "Neem Karoli Baba",
  "Radha Krishna",
  "Hanuman Chalisa",
  "Pooja Room",
  "Office Vastu",
  "Peacock Frame",
  "GTA 6 Poster",
  "Motivational Quote",
];

const MEGA_MENU = {
  categories: [
    { label: "Hindu God Photo Frames", href: "/categories/hindu-god-photo-frames" },
    { label: "Pooja Room Decor", href: "/categories/pooja-room-decor" },
    { label: "Bird & Nature Wall Art", href: "/categories/bird-nature-wall-art" },
    { label: "Botanical & Modern Art", href: "/categories/botanical-modern-art" },
    { label: "Motivational & Office Decor", href: "/categories/motivational-office-decor" },
    { label: "Gaming Wall Art & Posters", href: "/categories/gaming-wall-art-posters" },
    { label: "Personalised Gifts", href: "/collections/personalized-gifts" },
  ],
  occasions: [
    { label: "Birthday Gifts", href: "/collections/birthday-gifts" },
    { label: "Anniversary Gifts", href: "/collections/anniversary-gifts" },
    { label: "Wedding Gifts", href: "/collections/wedding-gifts" },
    { label: "Housewarming Gifts", href: "/collections/housewarming-gifts" },
    { label: "Diwali Gifts", href: "/collections/diwali-gifts" },
    { label: "Raksha Bandhan Gifts", href: "/collections/raksha-bandhan-gifts" },
  ],
  recipients: [
    { label: "Gifts for Parents", href: "/collections/gifts-for-parents" },
    { label: "Gifts for Couples", href: "/collections/gifts-for-couples" },
    { label: "Gifts for Him", href: "/collections/gifts-for-him" },
    { label: "Gifts for Her", href: "/collections/gifts-for-her" },
    { label: "Gifts for Friends", href: "/collections/gifts-for-friends" },
    { label: "Gifts for Employees", href: "/collections/gifts-for-employees" },
  ],
  budgets: [
    { label: "Gifts Under ₹500", href: "/collections/gifts-under-500" },
    { label: "Gifts Under ₹1,000", href: "/collections/gifts-under-1000" },
    { label: "Gifts Under ₹2,000", href: "/collections/gifts-under-2000" },
    { label: "Premium Framed Gifts", href: "/collections/premium-gifts" },
    { label: "Interactive Gift Finder", href: "/gift-finder" },
    { label: "Corporate Gifting (B2B)", href: "/corporate-gifting" },
  ],
};

export function Navbar({
  announcement,
}: {
  announcement?: string;
  navItems?: NavItem[];
}) {
  const router = useRouter();
  const { cart, setCartOpen, wishlistIds } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<
    { id: string; slug: string; title: string; regularPrice: string; salePrice: string | null; media: { url: string }[] }[]
  >([]);

  useEffect(() => {
    if (!searchOpen || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(query.trim())}&limit=5`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.products || []);
        }
      } catch {
        // ignore
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header
      className="sticky top-0 z-50 no-print"
      onMouseLeave={() => setMegaOpen(false)}
    >
      {/* Sticky Offer Ending Header Bar */}
      <div className="bg-gradient-to-r from-[#70161c]/95 via-[#921b24]/95 to-[#70161c]/95 backdrop-blur-lg text-white border-b border-[#ffd37a]/35 text-xs tracking-wide py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 flex-wrap">
          <OfferCountdownTimer variant="bar" label={announcement || "Offer Ending"} couponCode="WELCOME10" />
          <Link href="/offers" className="underline underline-offset-4 text-[#ffe082] font-bold hover:text-white text-[11.5px]">
            All Offers →
          </Link>
        </div>
      </div>

      {/* Main Liquid-Glass Header */}
      <div className="bg-white/75 backdrop-blur-xl border-b border-white/80 shadow-[0_8px_28px_-12px_rgba(24,28,34,0.1)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-2 text-[#181c22] hover:bg-black/5 rounded-full"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Uphariq Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e5c358] to-[#c49a27] text-[#181c22] flex items-center justify-center font-heading text-lg font-extrabold shadow-sm">
              U
            </span>
            <div className="leading-none">
              <span className="block font-heading text-lg font-bold tracking-[0.12em] text-[#181c22] uppercase">
                UPHARIQ
              </span>
              <span className="block text-[10px] tracking-[0.16em] text-[#797068] uppercase mt-0.5">
                Art &amp; Personalised Gifts
              </span>
            </div>
          </Link>

          {/* Desktop Liquid-Glass Pill Capsule Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1 bg-[#f4efe7]/80 backdrop-blur-md border border-white/90 rounded-full px-2 py-1 shadow-inner">
            <Link href="/shop" className="text-[13px] text-[#3a3530] hover:text-[#181c22] hover:bg-white/90 px-3.5 py-1.5 rounded-full font-medium transition-all">
              Shop All
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
            >
              <Link
                href="/collections"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1 text-[13px] text-[#3a3530] hover:text-[#181c22] hover:bg-white/90 px-3.5 py-1.5 rounded-full font-medium transition-all"
              >
                Collections <ChevronDown className="w-3.5 h-3.5" />
              </Link>
            </div>
            <Link href="/customize" className="inline-flex items-center gap-1 text-[13px] text-[#83501f] bg-white/80 hover:bg-white px-3.5 py-1.5 rounded-full font-semibold shadow-xs transition-all">
              Personalise <Sparkles className="w-3.5 h-3.5" />
            </Link>
            <Link href="/best-sellers" className="text-[13px] text-[#3a3530] hover:text-[#181c22] hover:bg-white/90 px-3.5 py-1.5 rounded-full font-medium transition-all">
              Best Sellers
            </Link>
            <Link href="/gift-finder" className="text-[13px] text-[#3a3530] hover:text-[#181c22] hover:bg-white/90 px-3.5 py-1.5 rounded-full font-medium transition-all">
              Gift Finder
            </Link>
            <Link href="/blog" className="text-[13px] text-[#3a3530] hover:text-[#181c22] hover:bg-white/90 px-3.5 py-1.5 rounded-full font-medium transition-all">
              Journal
            </Link>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              aria-label="Search Uphariq"
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2 text-[#181c22] bg-white/70 hover:bg-white border border-black/5 rounded-full transition-all shadow-xs"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 text-[#181c22] bg-white/70 hover:bg-white border border-black/5 rounded-full transition-all shadow-xs"
            >
              <Heart className="w-4 h-4" />
              {wishlistIds.size > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#e11d48] text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlistIds.size}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="My Account"
              className="p-2 text-[#181c22] bg-white/70 hover:bg-white border border-black/5 rounded-full transition-all shadow-xs"
            >
              <User className="w-4 h-4" />
            </Link>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#a66d35] to-[#83501f] text-white hover:brightness-110 transition-all shadow-sm"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>

            <button
              type="button"
              aria-label="Open Shopping Bag"
              onClick={() => setCartOpen(true)}
              className="relative p-2 text-[#23211f] hover:bg-[#f3efe9] rounded-full transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart.totalQuantity > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#23211f] text-white text-[10px] font-semibold flex items-center justify-center">
                  {cart.totalQuantity}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Crawlable Category Mega Menu (Always in DOM for SEO crawlability, toggled visually) */}
        <div
          className={`border-t border-[#e5ddd3] bg-white shadow-xl transition-all ${
            megaOpen ? "block" : "hidden"
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-4 gap-8 text-xs">
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-[#8c6239] mb-3">Shop by Category</p>
              <ul className="space-y-2 text-sm text-[#443e38]">
                {MEGA_MENU.categories.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={() => setMegaOpen(false)} className="hover:text-[#23211f] hover:underline">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-[#8c6239] mb-3">Shop by Occasion</p>
              <ul className="space-y-2 text-sm text-[#443e38]">
                {MEGA_MENU.occasions.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={() => setMegaOpen(false)} className="hover:text-[#23211f] hover:underline">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-[#8c6239] mb-3">Shop by Recipient</p>
              <ul className="space-y-2 text-sm text-[#443e38]">
                {MEGA_MENU.recipients.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={() => setMegaOpen(false)} className="hover:text-[#23211f] hover:underline">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-[0.16em] text-[#8c6239] mb-3">By Budget &amp; Tools</p>
              <ul className="space-y-2 text-sm text-[#443e38]">
                {MEGA_MENU.budgets.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} onClick={() => setMegaOpen(false)} className="hover:text-[#23211f] hover:underline">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Live Search Panel with Suggestions & Popular Searches */}
        {searchOpen && (
          <div className="border-t border-[#e5ddd3] bg-white px-4 py-5 shadow-lg">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto space-y-3">
              <div className="flex items-center gap-2 border border-[#d6cbc0] rounded-full px-4 py-2 bg-[#faf8f5] focus-within:border-[#23211f]">
                <Search className="w-4 h-4 text-[#797068]" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Neem Karoli Baba, Radha Krishna, pooja decor, GTA 6, quotes..."
                  className="flex-1 bg-transparent text-sm outline-none text-[#23211f]"
                />
                <button
                  type="submit"
                  className="text-xs font-medium bg-[#23211f] text-white px-4 py-1.5 rounded-full hover:bg-[#3d3731]"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1 text-[#797068] hover:text-[#23211f]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Popular Searches */}
              {suggestions.length === 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-[#797068] inline-flex items-center gap-1 mr-1">
                    <TrendingUp className="w-3 h-3" /> Popular:
                  </span>
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(`/search?q=${encodeURIComponent(term)}`);
                      }}
                      className="text-xs px-3 py-1 rounded-full bg-[#f3efe9] text-[#443e38] hover:bg-[#e5ddd3]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}

              {suggestions.length > 0 && (
                <div className="divide-y divide-[#f0eae2] border border-[#e5ddd3] rounded-xl overflow-hidden bg-white">
                  {suggestions.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 p-2.5 hover:bg-[#faf8f5] transition-colors"
                    >
                      {p.media[0]?.url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.media[0].url}
                          alt={p.title}
                          className="w-11 h-11 rounded-lg object-cover bg-[#f3efe9]"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#23211f] truncate">{p.title}</p>
                        <p className="text-xs text-[#797068]">From {formatInr(p.salePrice || p.regularPrice)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-80 max-w-[85vw] h-full bg-[#faf8f5] p-6 overflow-y-auto shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-[#e5ddd3]">
              <span className="font-heading font-semibold tracking-[0.14em] uppercase">UPHARIQ</span>
              <button type="button" onClick={() => setMobileOpen(false)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2.5 text-sm font-medium">
              <Link href="/shop" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Shop All Frames</Link>
              <Link href="/collections" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">All Collections</Link>
              <Link href="/collections/personalized-gifts" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Personalised Gifts</Link>
              <Link href="/gift-finder" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Interactive Gift Finder</Link>
              <Link href="/corporate-gifting" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Corporate Gifting</Link>
              <Link href="/guides" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Buying Guides</Link>
              <Link href="/blog" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Journal</Link>
              <Link href="/help-center" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Help Center &amp; FAQs</Link>
              <Link href="/track-order" onClick={() => setMobileOpen(false)} className="py-1.5 border-b border-[#efe9e1]">Track Order</Link>
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="py-1.5 text-[#8c6239]">Admin Platform</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
