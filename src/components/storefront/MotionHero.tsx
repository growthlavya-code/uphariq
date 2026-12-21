"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, ShieldCheck, Truck, Sparkles } from "lucide-react";

export function MotionHero({
  title,
  subtitle,
  desktopBanner,
  ctaText,
  ctaHref,
  secondaryCtaText,
  secondaryCtaHref,
}: {
  title: string;
  subtitle: string;
  desktopBanner: string;
  ctaText: string;
  ctaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden bg-[#f3efe9] border-b border-[#e5ddd3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <p className="hero-stagger text-xs font-semibold uppercase tracking-[0.22em] text-[#8c6239]">
            Handcrafted in Jodhpur · Pan-India Gifting
          </p>
          <h1 className="hero-stagger font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#23211f] leading-[1.08] tracking-tight">
            {title}
          </h1>
          <p className="hero-stagger text-base sm:text-lg text-[#544c44] leading-relaxed max-w-xl">
            {subtitle}
          </p>

          <div className="hero-stagger flex flex-wrap gap-3 pt-2">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 bg-[#96602c] border-[1.5px] border-[#96602c] text-white px-7 py-3.5 rounded-md text-sm font-semibold hover:bg-[#7b4d21] hover:border-[#7b4d21] transition-all shadow-sm"
            >
              {ctaText}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={secondaryCtaHref}
              className="inline-flex items-center gap-2 bg-white text-[#96602c] border-[1.5px] border-[#96602c] px-6 py-3.5 rounded-md text-sm font-semibold hover:bg-[#96602c] hover:text-white transition-colors"
            >
              {secondaryCtaText}
            </Link>
          </div>

          <div className="hero-stagger pt-4 grid grid-cols-3 gap-4 border-t border-[#e2d8cc] max-w-lg text-xs text-[#544c44]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8c6239] shrink-0" />
              <span>300 GSM Matte Art</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#8c6239] shrink-0" />
              <span>Free Shipping ₹499+</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#8c6239] shrink-0" />
              <span>Corner-Safe Packing</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="hero-stagger relative rounded-3xl overflow-hidden shadow-xl border border-[#e5ddd3] bg-white aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={desktopBanner || "/brand/hero-desktop.jpg"}
              alt="Uphariq Personalised Photo Frames and Spiritual Wall Art"
              fetchPriority="high"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-[#23211f]/85 backdrop-blur-md text-[#faf8f5] rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#d4b08c]">Ready to Hang</p>
                <p className="text-sm font-medium">Glassfree Black Fiber Frames · 8×12 & 12×18 in</p>
              </div>
              <Link
                href="/best-sellers"
                className="shrink-0 text-xs font-semibold bg-[#faf8f5] text-[#23211f] px-3.5 py-2 rounded-full hover:bg-[#e7dfd5]"
              >
                Best Sellers
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
