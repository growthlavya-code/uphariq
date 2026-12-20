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
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatInr } from "@/lib/commerce";

interface NavItem {
  label: string;
  href: string;
}

export function Navbar({
  announcement,
  navItems,
}: {
  announcement?: string;
  navItems?: NavItem[];
}) {
  const router = useRouter();
  const { cart, setCartOpen, wishlistIds } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<
    { id: string; slug: string; title: string; regularPrice: string; salePrice: string | null; media: { url: string }[] }[]
  >([]);

  const links: NavItem[] = navItems?.length
    ? navItems
    : [
        { label: "Home", href: "/" },
        { label: "Shop All", href: "/shop" },
        { label: "Collections", href: "/collections" },
        { label: "Best Sellers", href: "/best-sellers" },
        { label: "New Arrivals", href: "/new-arrivals" },
        { label: "Offers", href: "/offers" },
        { label: "Journal", href: "/blog" },
        { label: "Contact", href: "/contact-us" },
      ];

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
    }, 200);
    return () => clearTimeout(timer);
  }, [query, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 no-print">
      {/* Announcement Bar */}
      <div className="bg-[#23211f] text-[#f3efe9] text-xs tracking-wide py-2 px-4 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 flex-wrap">
          <Sparkles className="w-3.5 h-3.5 text-[#d4b08c]" />
          <span>
            {announcement ||
              "Free Shipping Across India on Orders Above ₹499 · Use Code WELCOME10 for 10% Off"}
          </span>
          <Link href="/shop" className="underline underline-offset-4 text-[#e7dfd5] hover:text-white ml-1">
            Shop Now
          </Link>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-[#faf8f5]/95 backdrop-blur-md border-b border-[#e5ddd3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 -ml-2 text-[#23211f] hover:bg-[#f3efe9] rounded-lg"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-full bg-[#23211f] text-[#faf8f5] flex items-center justify-center font-editorial text-lg font-semibold tracking-tight group-hover:bg-[#797068] transition-colors">
              U
            </span>
            <div className="leading-none">
              <span className="block font-heading text-lg font-semibold tracking-[0.14em] text-[#23211f] uppercase">
                UPHARIQ
              </span>
              <span className="block text-[10px] tracking-[0.18em] text-[#797068] uppercase">
                Art & Personalised Gifts
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-[#443e38] hover:text-[#23211f] font-medium transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Utility Icons */}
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
              title="Admin Platform"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-full border border-[#d9cfc3] text-[#443e38] hover:bg-[#23211f] hover:text-white hover:border-[#23211f] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>

            <button
              type="button"
              aria-label="Open Shopping Bag"
              onClick={() => setCartOpen(true)}
              className="relative p-2 text-[#23211f] hover:bg-[#f3efe9] rounded-full transition-colors flex items-center gap-1"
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

        {/* Live Search Dropdown */}
        {searchOpen && (
          <div className="border-t border-[#e5ddd3] bg-white px-4 py-4 shadow-lg">
            <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto">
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

              {suggestions.length > 0 && (
                <div className="mt-3 divide-y divide-[#f0eae2] border border-[#e5ddd3] rounded-xl overflow-hidden bg-white">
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
                        <p className="text-xs text-[#797068]">
                          From {formatInr(p.salePrice || p.regularPrice)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] h-full bg-[#faf8f5] p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#e5ddd3]">
                <span className="font-heading font-semibold tracking-[0.14em] uppercase">UPHARIQ</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-base font-medium text-[#23211f] py-1.5 border-b border-[#efe9e1]"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/track-order"
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-medium text-[#797068] py-1.5"
                >
                  Track Order
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-medium text-[#797068] py-1.5"
                >
                  Admin Console
                </Link>
              </div>
            </div>
            <div className="text-xs text-[#797068] space-y-1">
              <p>Jodhpur, Rajasthan 342005</p>
              <p>+91 9166279396 · Uphariq@gmail.com</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
