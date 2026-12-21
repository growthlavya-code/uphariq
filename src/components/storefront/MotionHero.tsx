"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, ShieldCheck, Truck, Sparkles, Award } from "lucide-react";

function optHeroImg(url: string, width = 1600): string {
  if (!url || !url.includes("cdn.shopify.com")) return url;
  if (/[?&]width=\d+/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
}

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
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        ease: "power2.out",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const bgUrl = optHeroImg(desktopBanner || "/brand/hero-desktop.jpg", 1600);

  return (
    <section
      ref={containerRef}
      className="relative w-full rounded-none overflow-hidden min-h-[560px] lg:min-h-[620px] flex items-center justify-center bg-[#12161c] text-white"
    >
      {/* Full-bleed edge-to-edge background artwork */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center scale-[1.01]"
        style={{ backgroundImage: `url('${bgUrl}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0c0f13]/65 via-[#0c0f13]/55 to-[#0c0f13]/85"
      />

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 py-20 text-center space-y-6">
        <span className="hero-stagger inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5dba0]">
          Handcrafted in Jodhpur · Pan-India Safe Delivery
        </span>

        <h1 className="hero-stagger font-editorial text-4xl sm:text-5xl lg:text-[58px] font-bold text-white leading-[1.08] tracking-tight drop-shadow-sm">
          {title}
        </h1>

        <p className="hero-stagger text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl mx-auto">
          {subtitle}
        </p>

        <div className="hero-stagger flex flex-wrap justify-center gap-3.5 pt-2">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#a66d35] to-[#83501f] border border-white/25 text-white px-7 py-3.5 rounded-full text-sm font-semibold hover:-translate-y-0.5 hover:brightness-110 transition-all shadow-[0_12px_28px_-6px_rgba(150,96,44,0.55)]"
          >
            {ctaText}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href={secondaryCtaHref}
            className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md text-white border border-white/35 px-7 py-3.5 rounded-full text-sm font-semibold hover:bg-white/25 hover:-translate-y-0.5 transition-all"
          >
            {secondaryCtaText}
          </Link>
        </div>

        <div className="hero-stagger pt-3 flex justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6 py-3 rounded-full bg-[#101318]/65 backdrop-blur-xl border border-white/20 text-xs text-white/90 shadow-lg">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#ffd37a]" /> Fast 24–48h Dispatch
            </span>
            <span className="opacity-35 hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#ffd37a]" /> Free Shipping ₹499+
            </span>
            <span className="opacity-35 hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#ffd37a]" /> Transit Damage Cover
            </span>
            <span className="opacity-35 hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[#ffd37a]" /> 300 GSM Matte Art
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
