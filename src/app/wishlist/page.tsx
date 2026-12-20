"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { ProductCard, ProductCardData } from "@/components/storefront/ProductCard";

export default function WishlistPage() {
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((d) => {
        setProducts((d.items || []).map((i: { product: ProductCardData }) => i.product));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f] mb-8">
          Your Saved Wishlist
        </h1>
        {loading ? (
          <p className="text-sm text-[#797068]">Loading wishlist...</p>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#e5ddd3] p-16 text-center space-y-4">
            <Heart className="w-10 h-10 text-[#b7aca2] mx-auto" />
            <p className="text-sm text-[#5b534b]">You have not saved any frames yet.</p>
            <Link href="/shop" className="inline-block bg-[#23211f] text-white text-sm px-6 py-2.5 rounded-full">
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
