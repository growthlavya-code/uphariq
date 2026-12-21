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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      <section
        ref={containerRef}
        className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#fbf8f2] via-[#f4ede2] to-[#eadfce] border border-white/90 shadow-[0_24px_56px_-22px_rgba(24,28,34,0.12)]"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#d4af37]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#96602c]/12 blur-3xl" />

        <div className="relative px-6 sm:px-10 lg:px-12 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="hero-stagger text-xs font-bold uppercase tracking-[0.22em] text-[#8c6239]">
              Handcrafted in Jodhpur · Pan-India Gifting
            </p>
            <h1 className="hero-stagger font-editorial text-4xl sm:text-5xl lg:text-[54px] font-bold text-[#181c22] leading-[1.08] tracking-tight">
              {title}
            </h1>
            <p className="hero-stagger text-base sm:text-lg text-[#544c44] leading-relaxed max-w-xl">
              {subtitle}
            </p>

            <div className="hero-stagger flex flex-wrap gap-3.5 pt-1">
              <Link
                href={ctaHref}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#a66d35] to-[#83501f] border border-white/25 text-white px-7 py-3.5 rounded-full text-sm font-semibold hover:-translate-y-0.5 hover:brightness-105 transition-all shadow-[0_10px_24px_-6px_rgba(150,96,44,0.45)]"
              >
                {ctaText}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={secondaryCtaHref}
                className="inline-flex items-center gap-2 bg-white/75 backdrop-blur-md text-[#7b4d21] border border-[#96602c]/35 px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-[#96602c] hover:text-white hover:-translate-y-0.5 transition-all shadow-sm"
              >
                {secondaryCtaText}
              </Link>
            </div>

            <div className="hero-stagger pt-2 flex flex-wrap gap-2.5 text-xs text-[#4b453f]">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/70 backdrop-blur-md border border-white/90 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#8c6239]" /> 300 GSM Matte Art
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/70 backdrop-blur-md border border-white/90 shadow-sm">
                <Truck className="w-3.5 h-3.5 text-[#8c6239]" /> Free Shipping ₹499+
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/70 backdrop-blur-md border border-white/90 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8c6239]" /> Corner-Safe Packing
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="hero-stagger relative rounded-[26px] overflow-hidden shadow-2xl border border-white/90 bg-white aspect-[4/3] group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={desktopBanner || "/brand/hero-desktop.jpg"}
                alt="Uphariq Personalised Photo Frames and Spiritual Wall Art"
                fetchPriority="high"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-[#161b22]/65 backdrop-blur-xl border border-white/20 text-[#faf8f5] rounded-2xl p-4 flex items-center justify-between gap-4 shadow-lg">
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#f0cb85] font-semibold">Ready to Hang</p>
                  <p className="text-sm font-medium">Glassfree Black Fiber Frames · 8×12 &amp; 12×18 in</p>
                </div>
                <Link
                  href="/best-sellers"
                  className="shrink-0 text-xs font-semibold bg-white/95 text-[#181c22] px-4 py-2 rounded-full hover:bg-white transition-all shadow-sm"
                >
                  Best Sellers
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
