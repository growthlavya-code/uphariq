import React from "react";
import Link from "next/link";

function optHeroBg(url: string, width = 1500): string {
  if (!url || !url.includes("cdn.shopify.com")) return url;
  if (/[?&]width=\d+/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
}

export function PageHero({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  bgImage = "/brand/hero-desktop.jpg",
  compact = false,
}: {
  breadcrumbs?: { label: string; href?: string }[];
  eyebrow?: string;
  title: string;
  subtitle?: string | null;
  bgImage?: string | null;
  compact?: boolean;
}) {
  const bg = optHeroBg(bgImage || "/brand/hero-desktop.jpg", 1500);

  return (
    <section
      className={`relative w-full rounded-none overflow-hidden flex items-center justify-center bg-[#12161c] text-white ${
        compact ? "min-h-[260px] py-12" : "min-h-[340px] py-16"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${bg}')` }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0c0f13]/72 via-[#0c0f13]/65 to-[#0c0f13]/88"
      />
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-3.5">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="inline-flex flex-wrap items-center justify-center gap-1.5 px-4 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11.5px] text-white/80"
          >
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={`${b.label}-${i}`}>
                {i > 0 && <span className="opacity-45">/</span>}
                {b.href ? (
                  <Link href={b.href} className="hover:text-white transition-colors">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-white font-medium truncate max-w-[240px]">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        {eyebrow && (
          <div>
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f5dba0]">
              {eyebrow}
            </span>
          </div>
        )}
        <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-white leading-[1.12] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
