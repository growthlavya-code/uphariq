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
  Sparkles,
  ChevronDown,
  TrendingUp,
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
      {/* Highlighted Offer Ending Announcement Bar */}
      <div className="bg-gradient-to-r from-[#7f1d1d] via-[#b91c1c] to-[#7f1d1d] text-white border-b-2 border-[#ffc669] shadow-[0_3px_12px_rgba(185,28,28,0.28)] text-xs tracking-wide py-2.5 px-4 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 flex-wrap">
          <Sparkles className="w-3.5 h-3.5 text-[#ffc669]" />
          <span className="font-semibold">
            {announcement ||
              "Extra 10% OFF with code WELCOME10 + Free Shipping ₹499+"}
          </span>
          <OfferCountdownTimer variant="bar" label="Offer Ending In" />
          <Link href="/offers" className="underline underline-offset-4 text-[#ffe082] font-bold hover:text-white ml-1">
            Claim Deal →
          </Link>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-[#faf8f5]/95 backdrop-blur-md border-b border-[#e5ddd3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-2 text-[#23211f] hover:bg-[#f3efe9] rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Uphariq Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-full bg-[#23211f] text-[#faf8f5] flex items-center justify-center font-editorial text-lg font-semibold group-hover:bg-[#797068] transition-colors">
              U
            </span>
            <div className="leading-none">
              <span className="block font-heading text-lg font-semibold tracking-[0.14em] text-[#23211f] uppercase">
                UPHARIQ
              </span>
              <span className="block text-[10px] tracking-[0.18em] text-[#797068] uppercase">
                Art &amp; Personalised Gifts
              </span>
            </div>
          </Link>

          {/* Desktop Crawlable Navigation + Mega Menu Trigger */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-5">
            <Link href="/shop" className="text-sm text-[#443e38] hover:text-[#23211f] font-medium">
              Shop All
            </Link>
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
            >
              <Link
                href="/collections"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1 text-sm text-[#443e38] hover:text-[#23211f] font-medium py-5"
              >
                Categories &amp; Gifts <ChevronDown className="w-3.5 h-3.5" />
              </Link>
            </div>
            <Link href="/customize" className="text-sm text-[#8c6239] hover:text-[#23211f] font-semibold">
              Personalise ✦
            </Link>
            <Link href="/best-sellers" className="text-sm text-[#443e38] hover:text-[#23211f] font-medium">
              Best Sellers
            </Link>
            <Link href="/gift-finder" className="text-sm text-[#443e38] hover:text-[#23211f] font-medium">
              Gift Finder
            </Link>
            <Link href="/corporate-gifting" className="text-sm text-[#443e38] hover:text-[#23211f] font-medium">
              Corporate
            </Link>
            <Link href="/blog" className="text-sm text-[#443e38] hover:text-[#23211f] font-medium">
              Journal
            </Link>
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              aria-label="Search Uphariq"
              onClick={() => setSearchOpen((s) => !s)}
              className="p-2 text-[#23211f] hover:bg-[#f3efe9] rounded-full transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 text-[#23211f] hover:bg-[#f3efe9] rounded-full transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.size > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#a67c52] text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlistIds.size}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="My Account"
              className="p-2 text-[#23211f] hover:bg-[#f3efe9] rounded-full transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-full border border-[#d9cfc3] text-[#443e38] hover:bg-[#23211f] hover:text-white transition-colors"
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
