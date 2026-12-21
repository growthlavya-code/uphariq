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
      showToast("Subscribed to the Uphariq gifting & art community!");
    }, 300);
  };

  return (
    <footer className="bg-[#23211f] text-[#e7dfd5] mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-9">
        {/* Brand Summary */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#faf8f5] text-[#23211f] flex items-center justify-center font-editorial text-lg font-bold">
              U
            </span>
            <span className="font-heading text-lg font-semibold tracking-[0.16em] text-white uppercase">
              UPHARIQ
            </span>
          </div>
          <p className="text-sm text-[#c7bdb3] leading-relaxed max-w-sm">
            Uphariq crafts personalised photo frames, Hindu devotional wall art, pooja room decor, and inspirational quote frames designed in Jodhpur for warm Indian homes and thoughtful gifting.
          </p>
          <div className="space-y-1.5 text-xs text-[#c7bdb3]">
            <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#d4b08c]" /> Jodhpur, Rajasthan 342005, India</p>
            <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#d4b08c]" /> +91 9166279396</p>
            <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#d4b08c]" /> Uphariq@gmail.com</p>
          </div>
          <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm pt-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for gifting ideas & offers"
              className="flex-1 px-3.5 py-2 rounded-lg bg-[#302c28] border border-[#4a433c] text-xs text-white placeholder-[#9f958b]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-md bg-[#96602c] border-[1.5px] border-[#96602c] text-white text-xs font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] transition-colors"
            >
              Join
            </button>
          </form>
        </div>

        {/* Main Categories */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">Categories</h3>
          <ul className="space-y-2 text-xs text-[#c7bdb3]">
            <li><Link href="/categories/hindu-god-photo-frames" className="hover:text-white">Hindu God Photo Frames</Link></li>
            <li><Link href="/categories/pooja-room-decor" className="hover:text-white">Pooja Room Decor</Link></li>
            <li><Link href="/categories/bird-nature-wall-art" className="hover:text-white">Bird &amp; Nature Wall Art</Link></li>
            <li><Link href="/categories/botanical-modern-art" className="hover:text-white">Botanical &amp; Modern Art</Link></li>
            <li><Link href="/categories/motivational-office-decor" className="hover:text-white">Office &amp; Vastu Frames</Link></li>
            <li><Link href="/categories/gaming-wall-art-posters" className="hover:text-white">Gaming Wall Art</Link></li>
            <li><Link href="/collections/personalized-gifts" className="hover:text-white">Personalised Gifts</Link></li>
          </ul>
        </div>

        {/* Popular Collections & Guides */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">Collections &amp; Tools</h3>
          <ul className="space-y-2 text-xs text-[#c7bdb3]">
            <li><Link href="/best-sellers" className="hover:text-white">Best Sellers</Link></li>
            <li><Link href="/collections/gifts-under-500" className="hover:text-white">Gifts Under ₹500</Link></li>
            <li><Link href="/collections/gifts-under-1000" className="hover:text-white">Gifts Under ₹1,000</Link></li>
            <li><Link href="/gift-finder" className="hover:text-white">Gift Finder</Link></li>
            <li><Link href="/corporate-gifting" className="hover:text-white">Corporate Gifting</Link></li>
            <li><Link href="/guides" className="hover:text-white">Buying Guide Hub</Link></li>
            <li><Link href="/international-gifting" className="hover:text-white">Send Gifts to India (NRI)</Link></li>
            <li><Link href="/cities" className="hover:text-white">Pan-India Delivery Guide</Link></li>
          </ul>
        </div>

        {/* Support & Policies */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white mb-4">Support &amp; Policies</h3>
          <ul className="space-y-2 text-xs text-[#c7bdb3]">
            <li><Link href="/help-center" className="hover:text-white">Help Center &amp; FAQs</Link></li>
            <li><Link href="/track-order" className="hover:text-white">Track Order</Link></li>
            <li><Link href="/about-us" className="hover:text-white">About Uphariq</Link></li>
            <li><Link href="/contact-us" className="hover:text-white">Contact Us</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
            <li><Link href="/return-and-refund-policy" className="hover:text-white">Return &amp; Refund Policy</Link></li>
            <li><Link href="/cancellation-policy" className="hover:text-white">Cancellation Policy</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li><Link href="/cookie-policy" className="hover:text-white">Cookie Policy</Link></li>
          </ul>
        </div>
      </div>

      {/* Valid Payment Methods & Bottom Copyright */}
      <div className="border-t border-[#36312d] py-5 px-4 text-xs text-[#9f958b]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Uphariq Enterprises, Jodhpur. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#c7bdb3]">
            {["UPI", "Visa", "Mastercard", "RuPay", "NetBanking", "Cash on Delivery"].map((pm) => (
              <span key={pm} className="px-2.5 py-0.5 rounded border border-[#4a433c] bg-[#2c2825]">
                {pm}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <a href="https://www.instagram.com/jain_sattva/" target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a>
            <a href="https://www.facebook.com/jainsattva" target="_blank" rel="noreferrer" className="hover:text-white">Facebook</a>
            <button type="button" onClick={() => setOpenConsentModal(true)} className="inline-flex items-center gap-1 hover:text-white">
              <Cookie className="w-3.5 h-3.5" /> Cookies
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
