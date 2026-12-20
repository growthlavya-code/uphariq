"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface CartItemView {
  cartItemId: string;
  variantId: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  variantTitle: string;
  sku: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  personalizationFee: number;
  lineSubtotal: number;
  personalization?: { giftMessage?: string; customName?: string } | null;
}

export interface CartState {
  cartId: string | null;
  items: CartItemView[];
  subtotal: number;
  discountTotal: number;
  appliedDiscountCode: string | null;
  appliedDiscountTitle: string | null;
  giftCardTotal: number;
  appliedGiftCardCode: string | null;
  shippingTotal: number;
  codFee: number;
  taxTotal: number;
  grandTotal: number;
  totalQuantity: number;
  stockErrors: string[];
}

export interface QuickViewProduct {
  id: string;
  slug: string;
  title: string;
  shortDescription?: string | null;
  regularPrice: number | string;
  salePrice?: number | string | null;
  sizeSummary?: string | null;
  media: { url: string; altText?: string | null }[];
  variants: { id: string; title: string; sku: string; price: number | string; stockQuantity: number; isAvailable: boolean }[];
}

export interface ConsentPrefs {
  decided: boolean;
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
}

interface StoreContextValue {
  cart: CartState;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCart: (payload: {
    variantId: string;
    quantity?: number;
    personalization?: { giftMessage?: string; customName?: string } | null;
  }) => Promise<boolean>;
  updateCartQty: (cartItemId: string, quantity: number) => Promise<void>;
  applyCartCode: (payload: { discountCode?: string | null; giftCardCode?: string | null }) => Promise<void>;
  wishlistIds: Set<string>;
  toggleWishlist: (productId: string) => Promise<void>;
  quickView: QuickViewProduct | null;
  setQuickView: (p: QuickViewProduct | null) => void;
  recentlyViewed: string[];
  recordViewed: (slug: string) => void;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  consent: ConsentPrefs;
  saveConsent: (prefs: Omit<ConsentPrefs, "decided">) => void;
  openConsentModal: boolean;
  setOpenConsentModal: (v: boolean) => void;
  trackEvent: (name: string, payload?: { value?: number; contentIds?: string[]; orderNumber?: string; email?: string }) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const emptyCart: CartState = {
  cartId: null,
  items: [],
  subtotal: 0,
  discountTotal: 0,
  appliedDiscountCode: null,
  appliedDiscountTitle: null,
  giftCardTotal: 0,
  appliedGiftCardCode: null,
  shippingTotal: 0,
  codFee: 0,
  taxTotal: 0,
  grandTotal: 0,
  totalQuantity: 0,
  stockErrors: [],
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>(emptyCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [quickView, setQuickView] = useState<QuickViewProduct | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [openConsentModal, setOpenConsentModal] = useState(false);
  const [consent, setConsent] = useState<ConsentPrefs>({
    decided: true,
    essential: true,
    analytics: false,
    marketing: false,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCart({ ...emptyCart, ...data });
      }
    } catch {
      // ignore network error
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds(new Set((data.items || []).map((i: { productId: string }) => i.productId)));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshCart();
    refreshWishlist();
    try {
      const rv = JSON.parse(localStorage.getItem("uphariq_rv") || "[]");
      if (Array.isArray(rv)) setRecentlyViewed(rv);
      const savedConsent = localStorage.getItem("uphariq_consent");
      if (savedConsent) {
        setConsent(JSON.parse(savedConsent));
      } else {
        setConsent({ decided: false, essential: true, analytics: false, marketing: false });
      }
    } catch {
      // ignore
    }
  }, [refreshCart, refreshWishlist]);

  const saveConsent = useCallback((prefs: Omit<ConsentPrefs, "decided">) => {
    const next: ConsentPrefs = { ...prefs, essential: true, decided: true };
    setConsent(next);
    setOpenConsentModal(false);
    try {
      localStorage.setItem("uphariq_consent", JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const trackEvent = useCallback(
    (
      name: string,
      payload?: { value?: number; contentIds?: string[]; orderNumber?: string; email?: string }
    ) => {
      if (!consent.analytics && !consent.marketing) return;
      const eventId = `uph_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      // GA4 dataLayer push (if GTM/GA4 loaded)
      if (typeof window !== "undefined") {
        const w = window as unknown as { dataLayer?: unknown[]; fbq?: (...args: unknown[]) => void };
        if (consent.analytics && Array.isArray(w.dataLayer)) {
          w.dataLayer.push({ event: name, event_id: eventId, ecommerce: { currency: "INR", ...payload } });
        }
        if (consent.marketing && typeof w.fbq === "function") {
          w.fbq("track", name, { currency: "INR", value: payload?.value, content_ids: payload?.contentIds }, { eventID: eventId });
        }
      }

      // Server-side Meta CAPI bridge with shared eventId for deduplication
      if (consent.marketing) {
        fetch("/api/tracking/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventName: name,
            eventId,
            consentGranted: true,
            sourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
            ...payload,
          }),
        }).catch(() => {});
      }
    },
    [consent.analytics, consent.marketing]
  );

  const addToCart = useCallback(
    async (payload: {
      variantId: string;
      quantity?: number;
      personalization?: { giftMessage?: string; customName?: string } | null;
    }) => {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: payload.variantId,
          quantity: payload.quantity ?? 1,
          personalization: payload.personalization ?? null,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCart({ ...emptyCart, ...data });
        setCartOpen(true);
        showToast("Added to your Uphariq bag");
        trackEvent("AddToCart", { value: data.grandTotal, contentIds: [payload.variantId] });
        return true;
      }
      const err = await res.json().catch(() => ({}));
      showToast(err.error || "Could not add item to bag");
      return false;
    },
    [showToast, trackEvent]
  );

  const updateCartQty = useCallback(async (cartItemId: string, quantity: number) => {
    const res = await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartItemId, quantity }),
    });
    if (res.ok) {
      const data = await res.json();
      setCart({ ...emptyCart, ...data });
    }
  }, []);

  const applyCartCode = useCallback(
    async (payload: { discountCode?: string | null; giftCardCode?: string | null }) => {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setCart({ ...emptyCart, ...data });
        showToast("Promo updated");
      }
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((prev) => {
          const next = new Set(prev);
          if (data.wishlisted) next.add(productId);
          else next.delete(productId);
          return next;
        });
        showToast(data.wishlisted ? "Saved to Wishlist" : "Removed from Wishlist");
      }
    },
    [showToast]
  );

  const recordViewed = useCallback((slug: string) => {
    setRecentlyViewed((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 8);
      try {
        localStorage.setItem("uphariq_rv", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleCompare = useCallback(
    (slug: string) => {
      setCompareSlugs((prev) => {
        if (prev.includes(slug)) return prev.filter((s) => s !== slug);
        if (prev.length >= 3) {
          showToast("Compare up to 3 frames at a time");
          return prev;
        }
        showToast("Added to comparison");
        return [...prev, slug];
      });
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartOpen,
        setCartOpen,
        refreshCart,
        addToCart,
        updateCartQty,
        applyCartCode,
        wishlistIds,
        toggleWishlist,
        quickView,
        setQuickView,
        recentlyViewed,
        recordViewed,
        compareSlugs,
        toggleCompare,
        consent,
        saveConsent,
        openConsentModal,
        setOpenConsentModal,
        trackEvent,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] bg-[#23211f] text-[#faf8f5] text-sm px-5 py-2.5 rounded-full shadow-xl border border-[#3d3731]"
        >
          {toast}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
