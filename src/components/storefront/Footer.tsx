"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Cookie } from "lucide-react";
import { useStore } from "./StoreProvider";

export function Footer() {
  const { setOpenConsentModal, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setEmail("");
      showToast("Subscribed to Uphariq spiritual & gifting community!");
    }, 350);
  };

  return (
    <footer className="bg-[#23211f] text-[#e7dfd5] mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#faf8f5] text-[#23211f] flex items-center justify-center font-editorial text-lg font-bold">
              U
            </span>
            <span className="font-heading text-lg font-semibold tracking-[0.16em] text-white uppercase">
              UPHARIQ
            </span>
          </div>
          <p className="text-sm text-[#c7bdb3] leading-relaxed">
            Uphariq creates personalised photo frames, divine wall art, pooja room decor, and inspirational quote frames to make Indian homes and offices feel calmer and more personal.
          </p>
          <div className="space-y-2 text-xs text-[#c7bdb3]">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#d4b08c]" />
              Jodhpur, Rajasthan 342005, India
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#d4b08c]" />
              +91 9166279396
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#d4b08c]" />
              Uphariq@gmail.com
            </p>
          </div>
        </div>

        {/* Shop & Explore */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-4">
            Explore Uphariq
          </h3>
          <ul className="space-y-2.5 text-sm text-[#c7bdb3]">
            <li><Link href="/shop" className="hover:text-white transition-colors">Shop All Frames</Link></li>
            <li><Link href="/collections" className="hover:text-white transition-colors">All Collections</Link></li>
            <li><Link href="/best-sellers" className="hover:text-white transition-colors">Best Sellers</Link></li>
            <li><Link href="/new-arrivals" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link href="/offers" className="hover:text-white transition-colors">Offers & Bundles</Link></li>
            <li><Link href="/blog" className="hover:text-white transition-colors">Uphariq Journal</Link></li>
            <li><Link href="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
          </ul>
        </div>

        {/* Customer Care & Policies */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white mb-4">
            Policies & Help
          </h3>
          <ul className="space-y-2.5 text-sm text-[#c7bdb3]">
            <li><Link href="/about-us" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/contact-us" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link href="/faqs" className="hover:text-white transition-colors">FAQs</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-white transition-colors">Shipping Policy</Link></li>
            <li><Link href="/return-and-refund-policy" className="hover:text-white transition-colors">Return & Refund Policy</Link></li>
            <li><Link href="/cancellation-policy" className="hover:text-white transition-colors">Cancellation Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            <li><Link href="/cookie-policy" className="hover:text-white transition-colors">Cookie Policy</Link></li>
          </ul>
        </div>

        {/* Community Newsletter */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white">
            Join Our Community
          </h3>
          <p className="text-sm text-[#c7bdb3]">
            Receive new devotional artwork drops, festival gifting guides, and subscriber-only offers.
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full px-4 py-2.5 rounded-lg bg-[#302c28] border border-[#4a433c] text-sm text-white placeholder-[#9f958b] focus:outline-none focus:border-[#d4b08c]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-[#d4b08c] text-[#23211f] text-sm font-semibold hover:bg-[#e1c3a5] transition-colors"
            >
              {submitting ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
          <div className="pt-2 flex items-center gap-4 text-xs text-[#b7aca2]">
            <a href="https://www.instagram.com/jain_sattva/" target="_blank" rel="noreferrer" className="hover:text-white">
              Instagram
            </a>
            <a href="https://www.facebook.com/jainsattva" target="_blank" rel="noreferrer" className="hover:text-white">
              Facebook
            </a>
            <button
              type="button"
              onClick={() => setOpenConsentModal(true)}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Cookie className="w-3.5 h-3.5" />
              Cookies
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[#36312d] py-5 px-4 text-center text-xs text-[#9f958b]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Uphariq Enterprises, Jodhpur. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-white">XML Sitemap</Link>
            <Link href="/llms.txt" className="hover:text-white">AI Discovery</Link>
            <Link href="/admin" className="hover:text-white">Merchant Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
