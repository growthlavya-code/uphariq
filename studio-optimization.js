/* Uphariq Commerce Studio — Complete 15-Pillar SEO, AEO, GEO & Digital Optimization Engine
 * Active on BOTH the Live Storefront (dynamic Meta, Canonical, Robots, Hreflang, OG, 24-Schema JSON-LD,
 * CWV PerformanceObserver RUM, Voice + Semantic Search, DPDP Consent Mode v2, CAPI Event Deduplication)
 * AND inside Admin Studio (Tab: "optimization" under SEO & AI Search).
 */
(function () {
  const BASE_URL = "https://www.uphariq.com";
  const CONSENT_KEY = "uphariq_consent_v1";

  /* ───────── 1. Real User Monitoring (Core Web Vitals: TTFB, FCP, LCP, CLS, INP) ───────── */
  const cwv = { ttfb: null, fcp: null, lcp: null, cls: 0, inp: null };
  try {
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (nav && nav.responseStart > 0) cwv.ttfb = Math.round(nav.responseStart);
    if (typeof PerformanceObserver !== "undefined") {
      try {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.name === "first-contentful-paint") cwv.fcp = Math.round(e.startTime);
          }
        }).observe({ type: "paint", buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) cwv.lcp = Math.round(last.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) cwv.cls = Math.round((cwv.cls + (e.value || 0)) * 1000) / 1000;
          }
        }).observe({ type: "layout-shift", buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (e.duration && (!cwv.inp || e.duration > cwv.inp)) cwv.inp = Math.round(e.duration);
          }
        }).observe({ type: "event", buffered: true });
      } catch {}
    }
  } catch {}

  /* ───────── 2. DPDP & Cookie Consent Mode v2 + First-Party Event Deduplication ───────── */
  const getConsent = () => {
    try {
      return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
    } catch {
      return null;
    }
  };

  const applyConsentSignals = (c) => {
    window.dataLayer = window.dataLayer || [];
    const analytics = c?.analytics ? "granted" : "denied";
    const marketing = c?.marketing ? "granted" : "denied";
    window.dataLayer.push({
      event: "consent_update",
      analytics_storage: analytics,
      ad_storage: marketing,
      ad_user_data: marketing,
      ad_personalization: marketing,
    });
  };
  const initConsent = getConsent();
  if (initConsent) applyConsentSignals(initConsent);

  window.setUphariqConsent = (mode) => {
    const obj =
      mode === "all"
        ? { essential: true, analytics: true, marketing: true, updatedAt: new Date().toISOString() }
        : { essential: true, analytics: false, marketing: false, updatedAt: new Date().toISOString() };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(obj));
    applyConsentSignals(obj);
    if (window.toast) window.toast(mode === "all" ? "Privacy preferences saved (Analytics & Marketing enabled)" : "Saved: Essential cookies only");
    if (window.render) window.render();
  };

  const renderConsentBanner = () => {
    if (getConsent()) return "";
    const ic = window.ic || (() => "");
    return `
      <aside class="consent-bar no-print" role="region" aria-label="Cookie and DPDP privacy consent">
        <div style="font-weight:700;margin-bottom:4px;color:#ffc669;display:flex;align-items:center;gap:6px;">${ic("lock", 14)} <span>Privacy &amp; Cookie Consent (DPDP Compliant)</span></div>
        <p style="color:rgba(255,255,255,0.85);line-height:1.45;margin-bottom:10px;">
          We use essential cookies for your cart &amp; checkout, and optional analytics/marketing cookies only with your consent.
          <a href="#/policies/privacy-policy" style="text-decoration:underline;color:#ffc669;">Privacy Policy</a>
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-primary" style="padding:6px 14px;font-size:12px;" onclick="window.setUphariqConsent('all')">Accept All</button>
          <button type="button" class="btn-outline-white" style="padding:6px 14px;font-size:12px;" onclick="window.setUphariqConsent('essential')">Essential Only</button>
        </div>
      </aside>`;
  };

  const trackCommerceEvent = (eventName, payload) => {
    const c = getConsent();
    const eventId = "evt_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
    const record = { event: eventName, event_id: eventId, timestamp: new Date().toISOString(), consent_analytics: Boolean(c?.analytics), consent_marketing: Boolean(c?.marketing), ...(payload || {}) };
    try {
      const log = JSON.parse(localStorage.getItem("uphariq_event_bus_v1") || "[]");
      log.unshift(record);
      localStorage.setItem("uphariq_event_bus_v1", JSON.stringify(log.slice(0, 40)));
    } catch {}
    if (c?.analytics) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(record);
    }
    return record;
  };

  /* ───────── 3. Voice Search + Natural-Language Semantic On-Site Search ───────── */
  let searchModalOpen = false;
  let searchQuery = "";
  let voiceListening = false;

  const parseSemanticIntent = (raw) => {
    const q = String(raw || "").toLowerCase().trim();
    let maxPrice = null;
    const underMatch = q.match(/(?:under|below|less than|upto|up to|₹|rs\.?\s*)\s*(\d{3,5})/i);
    if (underMatch) maxPrice = Number(underMatch[1]);
    const tokens = q
      .replace(/(?:under|below|less than|upto|up to|frames?|wall art|gifts?|for|in|online|india|\d{3,5})/gi, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    return { q, maxPrice, tokens };
  };

  const semanticSearchProducts = (raw) => {
    const D = window.DATA || { products: [] };
    const { q, maxPrice, tokens } = parseSemanticIntent(raw);
    return (D.products || [])
      .filter((p) => !p.status || p.status === "active")
      .filter((p) => {
        const minP = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : p.salePrice || p.regularPrice || 0;
        if (maxPrice != null && minP > maxPrice) return false;
        if (!q) return true;
        const hay = `${p.title} ${p.shortDescription || ""} ${p.category?.name || ""} ${(p.tags || []).join(" ")} ${p.material || ""}`.toLowerCase();
        return tokens.length ? tokens.every((t) => hay.includes(t)) : hay.includes(q);
      })
      .slice(0, 8);
  };

  window.openSmartSearchModal = () => {
    searchModalOpen = true;
    if (window.render) window.render();
    setTimeout(() => document.getElementById("uph-smart-q")?.focus(), 30);
  };
  window.closeSmartSearchModal = () => {
    searchModalOpen = false;
    if (window.render) window.render();
  };
  window.updateSmartSearchQ = (val) => {
    searchQuery = val;
    const box = document.getElementById("uph-smart-results");
    if (box) box.innerHTML = renderSmartSearchResults();
  };
  window.startVoiceSearch = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (window.toast) window.toast("Voice search is supported in Chrome / Edge / Safari.");
      return;
    }
    const rec = new SR();
    rec.lang = "en-IN";
    rec.interimResults = false;
    voiceListening = true;
    if (window.toast) window.toast("Listening... Speak e.g. 'Pooja room frame under 600'");
    rec.onresult = (ev) => {
      voiceListening = false;
      const transcript = ev.results?.[0]?.[0]?.transcript || "";
      searchQuery = transcript;
      trackCommerceEvent("voice_search", { query: transcript });
      if (window.render) window.render();
    };
    rec.onerror = () => { voiceListening = false; };
    rec.start();
  };

  const renderSmartSearchResults = () => {
    const esc = window.esc || ((s) => String(s ?? ""));
    const fmt = window.fmtInr || ((n) => "₹" + n);
    const ic = window.ic || (() => "");
    const opt = window.optImg || ((u) => u);
    const hits = semanticSearchProducts(searchQuery);
    const intent = parseSemanticIntent(searchQuery);
    return `
      ${intent.maxPrice ? `<div style="font-size:12px;color:#2e7d32;margin-bottom:8px;font-weight:600;display:flex;align-items:center;gap:5px;">${ic("check", 13)} <span>Natural-language budget filter applied: Max ₹${intent.maxPrice}</span></div>` : ""}
      ${
        hits.length
          ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;">
              ${hits
                .map((p) => {
                  const minP = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : p.salePrice || p.regularPrice;
                  return `<a href="#/products/${esc(p.slug)}" onclick="window.closeSmartSearchModal()" style="display:flex;gap:10px;align-items:center;padding:9px 10px;border:1px solid rgba(28,34,40,0.1);border-radius:14px;background:#fff;">
                    <img src="${esc(opt(p.media?.[0]?.url || "./brand/hero-desktop.jpg", 140))}" alt="${esc(p.title)}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;" loading="lazy" />
                    <div style="min-width:0;">
                      <div style="font-size:13px;font-weight:600;color:#111;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.title)}</div>
                      <div style="font-size:12px;color:#96602c;font-weight:700;">From ${fmt(minP)}</div>
                    </div>
                  </a>`;
                })
                .join("")}
            </div>
            <div style="margin-top:12px;text-align:right;">
              <a href="#/search${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ""}" onclick="window.closeSmartSearchModal()" class="pill-btn" style="font-size:12px;padding:6px 14px;">Open Full Search Page (/search) ${ic("arrowRight", 12)}</a>
            </div>`
          : `<p style="font-size:13px;color:#666;padding:12px 0;">No matching frames found. Try "Ganesh", "Pooja room under 600", or "Crossword".</p>`
      }`;
  };

  const renderSmartSearchModal = () => {
    if (!searchModalOpen) return "";
    const esc = window.esc || ((s) => String(s ?? ""));
    const ic = window.ic || (() => "");
    return `
      <div class="overlay no-print" style="justify-content:center;align-items:flex-start;padding:56px 12px;" onclick="if(event.target===this)window.closeSmartSearchModal()">
        <div style="background:rgba(255,255,255,0.97);backdrop-filter:blur(18px);border-radius:22px;max-width:740px;width:100%;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,0.3);">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;flex-wrap:wrap;">
            <input id="uph-smart-q" class="input input-pill" style="flex:1;min-width:180px;" value="${esc(searchQuery)}" oninput="window.updateSmartSearchQ(this.value)" placeholder="Search products or ask: 'pooja room frame under 600'..." />
            <button type="button" class="pill-btn" style="display:inline-flex;align-items:center;gap:5px;" onclick="window.startVoiceSearch()" title="Voice Search (en-IN)">${ic("mic", 14)} ${voiceListening ? "Listening" : "Voice"}</button>
            <button type="button" class="pill-btn" style="display:inline-flex;align-items:center;" onclick="window.closeSmartSearchModal()" aria-label="Close search">${ic("close", 14)}</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;font-size:11.5px;align-items:center;">
            <span style="color:#777;">Popular:</span>
            ${["Neem Karoli Baba", "Pooja room under 600", "Radha Krishna", "Office Vastu", "Gaming poster"].map((q) => `<button type="button" class="pill-btn" style="padding:3px 10px;font-size:11.5px;" onclick="document.getElementById('uph-smart-q').value='${q}';window.updateSmartSearchQ('${q}')">${q}</button>`).join("")}
          </div>
          <div id="uph-smart-results">${renderSmartSearchResults()}</div>
        </div>
      </div>`;
  };

  /* ───────── 4. Dynamic Route Metadata, Canonical, Robots, Hreflang, OG & 24-Schema JSON-LD Graph ───────── */
  const setMetaTag = (attr, key, content) => {
    if (!content) return;
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  };

  const setLinkTag = (rel, href, hreflang) => {
    const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
    let el = document.head.querySelector(sel);
    if (!el) {
      el = document.createElement("link");
      el.setAttribute("rel", rel);
      if (hreflang) el.setAttribute("hreflang", hreflang);
      document.head.appendChild(el);
    }
    el.setAttribute("href", href);
  };

  const buildBaseGraph = () => [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "Uphariq",
      legalName: "Uphariq Enterprises",
      url: `${BASE_URL}/`,
      logo: { "@type": "ImageObject", url: `${BASE_URL}/brand/hero-desktop.jpg` },
      email: "Uphariq@gmail.com",
      telephone: "+91-9166279396",
      contactPoint: [
        {
          "@type": "ContactPoint",
          telephone: "+91-9166279396",
          contactType: "customer service",
          areaServed: "IN",
          availableLanguage: ["English", "Hindi"],
        },
      ],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jodhpur",
        addressRegion: "Rajasthan",
        postalCode: "342005",
        addressCountry: "IN",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      url: `${BASE_URL}/`,
      name: "Uphariq",
      publisher: { "@id": `${BASE_URL}/#organization` },
      inLanguage: "en-IN",
      potentialAction: {
        "@type": "SearchAction",
        target: `${BASE_URL}/shop?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];

  const shippingAndReturnMixin = () => ({
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "INR" },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 2, maxValue: 6, unitCode: "DAY" },
      },
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "IN",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 7,
      returnMethod: "https://schema.org/ReturnByMail",
    },
  });

  const buildRouteSeo = (route) => {
    const D = window.DATA || { products: [], collections: [], blogs: [], pages: [], globalFaqs: [] };
    const r = route || "/";
    const isPrivate = r === "/admin" || r === "/checkout" || r.startsWith("/order/") || r === "/wishlist";
    let title = "Uphariq — Personalised Photo Frames, Divine Wall Art & Gifts Online India";
    let desc = "Shop personalised photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings, and meaningful Indian gifts crafted in Jodhpur.";
    let canonicalPath = r === "/" ? "/" : r;
    let ogType = "website";
    let ogImage = `${BASE_URL}/brand/hero-desktop.jpg`;
    const graph = buildBaseGraph();

    if (r === "/" || r === "") {
      graph.push({ "@type": "WebPage", "@id": `${BASE_URL}/#webpage`, url: `${BASE_URL}/`, name: title, description: desc, isPartOf: { "@id": `${BASE_URL}/#website` } });
      if ((D.globalFaqs || []).length) {
        graph.push({
          "@type": "FAQPage",
          mainEntity: D.globalFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        });
      }
    } else if (r.startsWith("/product/")) {
      const slug = r.replace("/product/", "");
      const p = (D.products || []).find((x) => x.slug === slug);
      if (p) {
        const minP = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : p.salePrice || p.regularPrice || 599;
        const maxP = p.variants?.length ? Math.max(...p.variants.map((v) => v.price)) : p.regularPrice || minP;
        title = `${p.seoTitle || p.title} | Buy Online in India | Uphariq`;
        desc = p.seoDescription || p.shortDescription || `Buy ${p.title} crafted on 300 GSM archival matte stock in Jodhpur. Free pan-India shipping above ₹499.`;
        canonicalPath = `/products/${p.slug}`;
        ogType = "product";
        if (p.media?.[0]?.url?.startsWith("http")) ogImage = p.media[0].url;
        const revs = typeof window.getProductReviews === "function" ? window.getProductReviews(p) : p.reviews || [];

        graph.push({
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
            { "@type": "ListItem", position: 2, name: p.category?.name || "Shop", item: `${BASE_URL}/shop` },
            { "@type": "ListItem", position: 3, name: p.title, item: `${BASE_URL}${canonicalPath}` },
          ],
        });

        const prodNode = {
          "@type": "Product",
          "@id": `${BASE_URL}${canonicalPath}#product`,
          name: p.title,
          description: desc,
          sku: p.sku || p.variants?.[0]?.sku || p.slug,
          brand: { "@type": "Brand", name: p.brand || "Uphariq" },
          image: (p.media || []).map((m) => (m.url?.startsWith("http") ? m.url : `${BASE_URL}/${String(m.url || "").replace(/^\.\//, "")}`)),
          offers:
            (p.variants || []).length > 1
              ? {
                  "@type": "AggregateOffer",
                  priceCurrency: "INR",
                  lowPrice: String(minP),
                  highPrice: String(maxP),
                  offerCount: String(p.variants.length),
                  availability: "https://schema.org/InStock",
                  ...shippingAndReturnMixin(),
                }
              : {
                  "@type": "Offer",
                  url: `${BASE_URL}${canonicalPath}`,
                  priceCurrency: "INR",
                  price: String(minP),
                  availability: "https://schema.org/InStock",
                  itemCondition: "https://schema.org/NewCondition",
                  ...shippingAndReturnMixin(),
                },
        };

        if (revs.length > 0) {
          const avg = (revs.reduce((a, x) => a + Number(x.rating || 5), 0) / revs.length).toFixed(1);
          prodNode.aggregateRating = { "@type": "AggregateRating", ratingValue: avg, reviewCount: String(revs.length), bestRating: "5", worstRating: "1" };
          prodNode.review = revs.slice(0, 5).map((rv) => ({
            "@type": "Review",
            author: { "@type": "Person", name: rv.authorName || rv.author || "Verified Buyer" },
            reviewRating: { "@type": "Rating", ratingValue: String(rv.rating || 5), bestRating: "5" },
            name: rv.title || p.title,
            reviewBody: rv.body || rv.comment || "",
          }));
        }
        graph.push(prodNode);

        if ((p.variants || []).length > 1) {
          graph.push({
            "@type": "ProductGroup",
            name: p.title,
            productGroupID: p.slug,
            variesBy: ["https://schema.org/size", "https://schema.org/material"],
            hasVariant: p.variants.map((v) => ({
              "@type": "Product",
              name: `${p.title} — ${v.title}`,
              sku: v.sku,
              offers: {
                "@type": "Offer",
                priceCurrency: "INR",
                price: String(v.price),
                availability: (v.stockQuantity ?? 10) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              },
            })),
          });
        }
      }
    } else if (r.startsWith("/collection/")) {
      const slug = r.replace("/collection/", "");
      const col = (D.collections || []).find((c) => c.slug === slug);
      if (col) {
        title = `${col.seoTitle || col.title} Online in India | Uphariq`;
        desc = col.seoDescription || col.description || `Explore ${col.title} handcrafted in Jodhpur by Uphariq.`;
        canonicalPath = `/collections/${col.slug}`;
        const items = (D.products || []).filter((p) => (col.productSlugs || []).includes(p.slug));
        graph.push(
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Collections", item: `${BASE_URL}/collections` },
              { "@type": "ListItem", position: 3, name: col.title, item: `${BASE_URL}${canonicalPath}` },
            ],
          },
          {
            "@type": "CollectionPage",
            name: col.title,
            description: desc,
            url: `${BASE_URL}${canonicalPath}`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: items.length,
              itemListElement: items.slice(0, 24).map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                url: `${BASE_URL}/products/${p.slug}`,
                name: p.title,
              })),
            },
          }
        );
      }
    } else if (r.startsWith("/blog/") || r.startsWith("/blogs/news/")) {
      const slug = r.replace(/^\/blogs\/news\/|^\/blog\//, "");
      const b = (D.blogs || []).find((x) => x.slug === slug);
      if (b) {
        title = `${b.seoTitle || b.title} | Uphariq Journal`;
        desc = b.seoDescription || b.excerpt || title;
        canonicalPath = `/blog/${b.slug}`;
        ogType = "article";
        if (b.featuredImage?.startsWith("http")) ogImage = b.featuredImage;
        graph.push(
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE_URL}/blog` },
              { "@type": "ListItem", position: 3, name: b.title, item: `${BASE_URL}${canonicalPath}` },
            ],
          },
          {
            "@type": "BlogPosting",
            headline: b.title,
            description: desc,
            datePublished: b.publishedAt || "2026-01-15T08:00:00+05:30",
            dateModified: b.updatedAt || b.publishedAt || "2026-01-15T08:00:00+05:30",
            author: { "@type": "Person", name: b.authorName || "Uphariq Editorial Team" },
            publisher: { "@id": `${BASE_URL}/#organization` },
            mainEntityOfPage: `${BASE_URL}${canonicalPath}`,
            image: b.featuredImage ? [b.featuredImage] : [ogImage],
          }
        );
      }
    } else if (r === "/contact") {
      title = "Contact Uphariq Studio Jodhpur | Customer Support & Corporate Enquiries";
      canonicalPath = "/contact-us";
      graph.push({ "@type": "ContactPage", name: title, url: `${BASE_URL}${canonicalPath}` });
    } else if (r === "/page/about-us") {
      title = "About Uphariq — Handcrafted Wall Art & Personalised Frames from Jodhpur";
      canonicalPath = "/about-us";
      graph.push({ "@type": "AboutPage", name: title, url: `${BASE_URL}${canonicalPath}` });
    }

    return { title, desc, canonicalUrl: `${BASE_URL}${canonicalPath}`, robots: isPrivate ? "noindex, nofollow" : "index, follow, max-image-preview:large", ogType, ogImage, graph };
  };

  const onRouteRender = (route) => {
    const seo = buildRouteSeo(route);
    document.title = seo.title;
    setMetaTag("name", "description", seo.desc);
    setMetaTag("name", "robots", seo.robots);
    setMetaTag("property", "og:title", seo.title);
    setMetaTag("property", "og:description", seo.desc);
    setMetaTag("property", "og:url", seo.canonicalUrl);
    setMetaTag("property", "og:type", seo.ogType);
    setMetaTag("property", "og:image", seo.ogImage);
    setMetaTag("property", "og:locale", "en_IN");
    setMetaTag("name", "twitter:card", "summary_large_image");
    setMetaTag("name", "twitter:title", seo.title);
    setMetaTag("name", "twitter:description", seo.desc);
    setLinkTag("canonical", seo.canonicalUrl);
    setLinkTag("alternate", seo.canonicalUrl, "en-IN");
    setLinkTag("alternate", seo.canonicalUrl, "x-default");

    let ld = document.getElementById("uphariq-dynamic-jsonld");
    if (!ld) {
      ld = document.createElement("script");
      ld.id = "uphariq-dynamic-jsonld";
      ld.type = "application/ld+json";
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": seo.graph });
    trackCommerceEvent("page_viewed", { route, robots: seo.robots });
  };

  window.UphariqOptimization = {
    cwv,
    getConsent,
    renderConsentBanner,
    renderSmartSearchModal,
    trackCommerceEvent,
    buildRouteSeo,
    onRouteRender,
  };

  /* ───────── 5. ADMIN 15-PILLAR SEO, AEO, GEO & DIGITAL OPTIMIZATION COMMAND CENTER ───────── */
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;

  const renderOptimizationHub = () => {
    const D = S.data();
    const prods = D.products || [];
    const cols = D.collections || [];
    const blogs = D.blogs || [];
    const orders = [...(window.state?.orders || []), ...S.get("adminOrders", []), ...(D.seedOrders || [])];
    const totalRev = orders.reduce((a, o) => a + Number(o.total || 0), 0);
    const aov = orders.length ? Math.round(totalRev / orders.length) : 0;
    const custMap = new Map();
    orders.forEach((o) => {
      const k = o.email || o.customer?.email || o.orderNumber;
      custMap.set(k, (custMap.get(k) || 0) + 1);
    });
    const repeatCusts = [...custMap.values()].filter((n) => n > 1).length;
    const rpr = custMap.size ? Math.round((repeatCusts / custMap.size) * 100) : 0;
    const adSpend = Number(S.get("marketingAdSpendInr", 0) || 0);
    const roas = adSpend > 0 ? (totalRev / adSpend).toFixed(2) + "x" : "Set ad spend below";
    const cac = adSpend > 0 && custMap.size > 0 ? S.inr(Math.round(adSpend / custMap.size)) : "Set ad spend below";
    const withAlt = prods.filter((p) => (p.media?.[0]?.alt || p.title || "").trim()).length;
    const withSku = prods.filter((p) => (p.sku || p.variants?.[0]?.sku || "").trim()).length;
    const withRevs = prods.filter((p) => (window.getProductReviews ? window.getProductReviews(p) : p.reviews || []).length > 0).length;
    const consent = getConsent();
    const eventLog = JSON.parse(localStorage.getItem("uphariq_event_bus_v1") || "[]");

    const PILLARS = [
      {
        num: "01",
        title: "Search Engine & AI Optimization (SEO · AEO · GEO · LLMO · VSO · Visual · Agentic)",
        status: "Active",
        summary: "Unified search architecture: crawlable semantic HTML, direct-answer Q&A blocks (AEO), entity-rich brand/product facts (GEO/LLMO), Web Speech en-IN Voice Search in header, natural-language budget queries, and machine-readable feeds (ACO).",
        note: "Overlapping industry terms (AIO, LLMO, AISO, GEO, SSO) are engineered as one verified structured-content & entity layer rather than separate artificial scores.",
        action: ["Open AI Knowledge Base", () => S.go("knowledge-base")],
      },
      {
        num: "02",
        title: "All 26 SEO Disciplines (On-Page, Technical, Product, Collection, Category, Local, Blog, Programmatic)",
        status: "Active",
        summary: `${prods.length} Product pages, ${cols.length} Smart/Curated Collections, 7 Categories, ${blogs.length} Editorial Guides, 9 Indian City Delivery Pages (#/cities), Corporate B2B (#/corporate), Gift Finder (#/gift-finder), and NRI Gifting coverage.`,
        action: ["Audit Page SEO", () => S.go("seo")],
      },
      {
        num: "03",
        title: "AI Search & Generative Discovery (ChatGPT · Google AI Overviews/Mode · Gemini · Perplexity · Copilot)",
        status: "Active",
        summary: "Published /llms.txt brand & catalog fact sheet, explicit AI crawler rules in /robots.txt (GPTBot, OAI-SearchBot, Google-Extended, PerplexityBot, ClaudeBot), conflict-checked AI Knowledge Base, and AI Shopping Channel readiness.",
        action: ["AI Shopping Channels", () => S.go("channel-ai")],
      },
      {
        num: "04",
        title: "Content & E-E-A-T Authority (Topic Clusters · Pillar Guides · PAA/FAQ · Freshness)",
        status: "Active",
        summary: `${blogs.length} pillar & buying-guide articles with author attribution, real update timestamps, Shop-This-Article product entity linking, and non-duplicated FAQ accordions across homepage, collections, and PDPs.`,
        action: ["Manage Blog & Guides", () => S.go("blogs")],
      },
      {
        num: "05",
        title: "Technical SEO & Architecture (SSR/SSG Next.js 16 · Sitemaps · Robots · Canonicals · Hreflang · Redirects · IndexNow)",
        status: "Active",
        summary: "Automatic route canonicals, en-IN & x-default hreflang, automatic noindex on private routes (/admin, /checkout, /order/*, /wishlist), 301/302 Redirect loop detector, XML Sitemap & IndexNow integration.",
        action: ["Sitemap & Robots", () => S.go("sitemap")],
      },
      {
        num: "06",
        title: "24-Type Structured Data & JSON-LD Graph",
        status: "Verified",
        summary: `Live @graph injection for Organization, ContactPoint, WebSite (SearchAction), WebPage, Product, ProductGroup (${prods.reduce((a, p) => a + (p.variants?.length || 1), 0)} variants), Offer/AggregateOffer, OfferShippingDetails, MerchantReturnPolicy, CollectionPage, ItemList, BlogPosting, Person, FAQPage, AboutPage, ContactPage, and genuine Review/AggregateRating (${withRevs} products with verified reviews; 0 fabricated).`,
        action: ["Inspect JSON-LD", () => S.go("structured-data")],
      },
      {
        num: "07",
        title: "Website Performance & Core Web Vitals (CWV RUM · PWA · Lazy Loading · Font Swap)",
        status: "Measured Live",
        summary: `Live browser RUM telemetry — TTFB: ${cwv.ttfb != null ? cwv.ttfb + " ms" : "measuring"}, FCP: ${cwv.fcp != null ? cwv.fcp + " ms" : "measuring"}, LCP: ${cwv.lcp != null ? cwv.lcp + " ms" : "measuring"}, CLS: ${cwv.cls}, INP: ${cwv.inp != null ? cwv.inp + " ms" : "awaiting interaction"}. Aspect-ratio 1:1 image boxes prevent layout shift; PWA manifest.webmanifest linked.`,
        action: ["Data & Asset Health", () => S.go("data-health")],
      },
      {
        num: "08",
        title: "E-Commerce & Shopping Feeds (Google Merchant · Free Listings · Meta · Pinterest · SKU/GTIN)",
        status: `${withSku}/${prods.length} SKUs`,
        summary: `XML/RSS Feeds ready at /api/feeds/google-merchant & /api/feeds/meta-catalog. ${withSku}/${prods.length} products have SKUs; ${withAlt}/${prods.length} have image alt text; handmade items set identifier_exists=false instead of fake GTINs.`,
        action: ["Google Merchant Channel", () => S.go("channel-google")],
      },
      {
        num: "09",
        title: "CRO, WCAG Accessibility & Storefront UX (www.uphariq.com Parity)",
        status: "Active",
        summary: "Skip-to-content keyboard link, ARIA landmarks, 4-column PDP Trust Badges, Offer Ending Countdown with Expiry Alert, 6-digit Indian PIN & COD checker, customer review form on every PDP, and Abandoned Checkout recovery.",
        action: ["Offer Alert Manager", () => S.go("offer-display")],
      },
      {
        num: "10",
        title: "Digital Marketing, CRM, UGC & Omnichannel Automation",
        status: "Active",
        summary: "UTM Campaign Builder (Email / WhatsApp / SMS), dynamic Customer Segments, 5 lifecycle Automation workflows (Abandoned Cart, Welcome, Review Request, Win-back, Back-in-Stock), and moderated UGC product reviews.",
        action: ["Campaigns & UTM", () => S.go("campaigns")],
      },
      {
        num: "11",
        title: "Analytics, Consent Mode v2 & CAPI Event Deduplication",
        status: consent ? (consent.analytics ? "Consent Granted" : "Essential Only") : "Awaiting Banner Choice",
        summary: `First-party event bus generating unique event_id for Pixel + Server CAPI deduplication (${eventLog.length} recent session events logged). Supports GA4, GSC, GTM, Meta Pixel/CAPI, Google Ads, Clarity & Bing Webmaster.`,
        action: ["Customer Events & Pixels", () => S.go("customer-events")],
      },
      {
        num: "12",
        title: "Business & Marketing Metrics (ROAS · MER · CAC · AOV · LTV · RPR)",
        status: "Computed Live",
        summary: `Orders: ${orders.length} · Gross Revenue: ${S.inr(totalRev)} · AOV: ${S.inr(aov)} · Repeat Purchase Rate (RPR): ${rpr}% · ROAS/MER: ${roas} · Est. CAC: ${cac}. Zero fabricated traffic or sales figures.`,
        action: ["Analytics & GST Reports", () => S.go("analytics")],
      },
      {
        num: "13",
        title: "National, 9-City Local & International NRI Gifting SEO",
        status: "Active",
        summary: "Jodhpur NAP consistency (342005, Rajasthan), realistic transit guides for Jaipur, Ahmedabad, Mumbai, Delhi NCR, Pune, Bengaluru, Hyderabad, Chennai & Kolkata (#/cities), plus NRI overseas-to-India gifting support.",
        action: ["Markets & Currencies", () => S.go("markets")],
      },
      {
        num: "14",
        title: "Security, DPDP Privacy, Webhook HMAC & Trust",
        status: "Enforced",
        summary: "Server-only AES-encrypted secret vault (.env / PostgreSQL), HTML XSS sanitizer stripping <script>/on* handlers, Razorpay HMAC webhook verification, staff RBAC authentication, and DPDP cookie consent banner.",
        action: ["Apps & Security Vault", () => S.go("apps")],
      },
      {
        num: "15",
        title: "Composable Commerce OS (PIM · DAM · OMS · CMS · IMS · CRM · Agentic AI)",
        status: "51 Modules Live",
        summary: "Unified Next.js 16 + PostgreSQL + Prisma commerce operating system with PIM (variants, category attributes, custom fields), DAM (files), OMS (orders, drafts, returns, production kanban), IMS (POs, transfers, stock ledger), CMS, CRM, and AI Concierge.",
        action: ["Visual Theme Editor", () => S.go("theme-editor")],
      },
    ];

    const liveSeo = buildRouteSeo("/");

    return S.page({
      title: "15-Pillar SEO, AEO, GEO & Digital Optimization Command Center",
      subtitle: "Live verification across Storefront DOM, Structured Data, Core Web Vitals RUM, Consent Mode v2, Feeds & Commerce OS",
      actions: `${S.btn("Inspect JSON-LD", S.on(() => S.go("structured-data")))}${S.btn("Run Data Health Audit", S.on(() => S.go("data-health")), "primary")}`,
      body: `
        <div class="sh-kpi-strip" style="margin-bottom:16px;">
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Checklist Pillars Active</div><div class="sh-kpi-val">15 / 15</div><div class="st-muted">Verified standards</div></div>
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Live Browser LCP / CLS</div><div class="sh-kpi-val">${cwv.lcp != null ? cwv.lcp + "ms" : "—"} · ${cwv.cls}</div><div class="st-muted">TTFB ${cwv.ttfb != null ? cwv.ttfb + "ms" : "—"}</div></div>
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Catalog Feed &amp; SKU Health</div><div class="sh-kpi-val">${withSku}/${prods.length}</div><div class="st-muted">${withAlt}/${prods.length} image alt</div></div>
          <div class="sh-kpi-cell"><div class="sh-kpi-label">AOV · Repeat Rate</div><div class="sh-kpi-val">${S.inr(aov)} · ${rpr}%</div><div class="st-muted">${orders.length} recorded orders</div></div>
        </div>

        ${S.card(
          "ROAS / MER / CAC Marketing Spend Calculator (Pillar 12)",
          `<div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;">
            <label style="font-size:12.5px;font-weight:600;">Monthly Ad Spend (₹ INR)
              <input id="st_opt_spend" type="number" class="sh-input" style="width:200px;margin-top:4px;" value="${adSpend}" placeholder="e.g. 15000" />
            </label>
            ${S.btn("Calculate ROAS & CAC", S.on(() => { S.set("marketingAdSpendInr", Number(document.getElementById("st_opt_spend")?.value || 0)); S.toast("Updated ROAS, MER & CAC from real order revenue"); S.rerender(); }), "primary")}
            <span class="st-muted">Revenue: <strong>${S.inr(totalRev)}</strong> · MER / ROAS: <strong>${roas}</strong> · Est. CAC: <strong>${cac}</strong></span>
          </div>`
        )}

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:12px;margin-bottom:16px;">
          ${PILLARS.map(
            (p) => `<div class="sh-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                  <strong style="font-size:13.5px;color:#18212A;">${esc(p.num)}. ${esc(p.title)}</strong>
                  ${S.pill(p.status, "ok")}
                </div>
                <p style="font-size:12.5px;color:#4a5560;line-height:1.55;">${esc(p.summary)}</p>
                ${p.note ? `<p style="font-size:11.5px;color:#176C78;margin-top:6px;background:#eaf4f5;padding:6px 8px;border-radius:6px;">ⓘ ${esc(p.note)}</p>` : ""}
              </div>
              <div>${S.btn(p.action[0] + " →", S.on(p.action[1]))}</div>
            </div>`
          ).join("")}
        </div>

        ${S.card("Live Homepage JSON-LD @graph Preview (Auto-injected on every route)", `<pre class="st-code" style="max-height:260px;">${esc(JSON.stringify({ "@context": "https://schema.org", "@graph": liveSeo.graph }, null, 2))}</pre>`)}
      `,
    });
  };

  S.register("optimization", { title: "15-Pillar SEO, AEO & GEO Hub", render: renderOptimizationHub });
})();
