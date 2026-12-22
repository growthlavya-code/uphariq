/* Uphariq Live Static Storefront & Admin Engine (GitHub Pages Edition) */
let DATA = null;
const LS_CART = "uphariq_gh_cart_v1";
const LS_WISHLIST = "uphariq_gh_wl_v1";
const LS_ORDERS = "uphariq_gh_orders_v1";
const LS_CMS = "uphariq_gh_cms_v1";

const state = {
  route: "/",
  cartOpen: false,
  mobileMenuOpen: false,
  aiOpen: false,
  editingProdSlug: null,
  editingColSlug: null,
  editingBlogSlug: null,
  editingCustomerEmail: null,
  prodImgUpload: "",
  aiMessages: [
    {
      role: "assistant",
      text: "Namaste! I am the Uphariq Gift & Decor Concierge. Ask for pooja room frames, gifts under ₹600, Vastu office frames, or shipping & return policies.",
      recs: [],
    },
  ],
  cart: JSON.parse(localStorage.getItem(LS_CART) || "[]"),
  wishlist: JSON.parse(localStorage.getItem(LS_WISHLIST) || "[]"),
  orders: JSON.parse(localStorage.getItem(LS_ORDERS) || "[]"),
  coupon: "",
  giftCard: "",
  searchQ: "",
  filterCat: "",
  filterMaxPrice: 2000,
  sort: "featured",
  adminTab: "overview",
  pdpVariantIdx: 0,
  pdpImg: null,
  pdpGiftMsg: "",
  pdpCustomName: "",
  pdpPinResult: null,
};

function fmtInr(n) {
  const num = Number(n || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => el.classList.add("hidden"), 3000);
}

function saveState() {
  localStorage.setItem(LS_CART, JSON.stringify(state.cart));
  localStorage.setItem(LS_WISHLIST, JSON.stringify(state.wishlist));
  localStorage.setItem(LS_ORDERS, JSON.stringify(state.orders));
}

function checkPin(pin) {
  const c = String(pin || "").trim();
  if (!/^[1-9][0-9]{5}$/.test(c)) return { serviceable: false };
  const map = {
    "34": { state: "Rajasthan", city: "Jodhpur / Rajasthan", min: 2, max: 3, rate: 49 },
    "30": { state: "Rajasthan", city: "Jaipur / Rajasthan", min: 2, max: 4, rate: 49 },
    "38": { state: "Gujarat", city: "Ahmedabad / Gujarat", min: 3, max: 4, rate: 59 },
    "39": { state: "Gujarat", city: "Surat / Gujarat", min: 3, max: 4, rate: 59 },
    "11": { state: "Delhi NCR", city: "New Delhi / NCR", min: 3, max: 5, rate: 59 },
    "40": { state: "Maharashtra", city: "Mumbai / Thane", min: 3, max: 5, rate: 69 },
    "41": { state: "Maharashtra", city: "Pune / Maharashtra", min: 3, max: 5, rate: 69 },
    "56": { state: "Karnataka", city: "Bengaluru", min: 4, max: 6, rate: 79 },
    "50": { state: "Telangana", city: "Hyderabad", min: 4, max: 6, rate: 79 },
    "60": { state: "Tamil Nadu", city: "Chennai", min: 4, max: 6, rate: 79 },
    "70": { state: "West Bengal", city: "Kolkata", min: 4, max: 6, rate: 79 },
  };
  const z = map[c.slice(0, 2)] || { state: "India", city: "Pan-India Serviceable Zone", min: 4, max: 7, rate: 79 };
  return { serviceable: true, codAvailable: true, ...z };
}

function calcCart(paymentMethod = "UPI", shipState = "") {
  let subtotal = 0;
  let totalQty = 0;
  const items = state.cart
    .map((ci) => {
      const p = DATA.products.find((x) => x.slug === ci.slug);
      if (!p) return null;
      const v = p.variants.find((x) => x.sku === ci.sku) || p.variants[0];
      const extra = ci.customName ? 99 : 0;
      const unit = Number(v.price) + extra;
      const line = unit * ci.qty;
      subtotal += line;
      totalQty += ci.qty;
      return { ...ci, product: p, variant: v, unit, line };
    })
    .filter(Boolean);

  let discountTotal = 0;
  let appliedCode = null;
  const code = state.coupon.trim().toUpperCase();
  const explicit = code ? DATA.discounts.find((d) => d.code === code) : null;
  const candidates = explicit ? [explicit] : DATA.discounts.filter((d) => d.isAutomatic);
  for (const d of candidates) {
    if (d.minOrderAmount && subtotal < d.minOrderAmount) continue;
    if (d.minQuantity && totalQty < d.minQuantity) continue;
    if (d.type === "PERCENTAGE" || d.type === "BUY_MORE_SAVE_MORE") {
      const amt = Math.min(d.maxDiscountAmount || 1000, (subtotal * d.value) / 100);
      if (amt > discountTotal) { discountTotal = Math.round(amt * 100) / 100; appliedCode = d.code; }
    } else if (d.type === "FIXED_AMOUNT") {
      const amt = Math.min(subtotal, d.value);
      if (amt > discountTotal) { discountTotal = amt; appliedCode = d.code; }
    }
  }

  const afterDisc = Math.max(0, subtotal - discountTotal);
  const shipping = subtotal === 0 || afterDisc >= 499 ? 0 : 69;
  const codFee = paymentMethod === "COD" ? 49 : 0;
  let gcTotal = 0;
  if (state.giftCard.trim().toUpperCase() === "UPH-GIFT-500") {
    gcTotal = Math.min(afterDisc + shipping + codFee, 500);
  }
  const grandTotal = Math.max(0, afterDisc + shipping + codFee - gcTotal);
  const taxTotal = Math.round(((afterDisc * 12) / 112) * 100) / 100;
  const interstate = shipState && !shipState.toLowerCase().includes("rajasthan");

  return { items, subtotal, totalQty, discountTotal, appliedCode, shipping, codFee, gcTotal, grandTotal, taxTotal, interstate };
}

function addToCart(slug, sku, qty = 1, customName = "", giftMessage = "") {
  const idx = state.cart.findIndex((i) => i.slug === slug && i.sku === sku && i.customName === customName && i.giftMessage === giftMessage);
  if (idx >= 0) state.cart[idx].qty += qty;
  else state.cart.push({ slug, sku, qty, customName, giftMessage });
  saveState();
  state.cartOpen = true;
  toast("Added to your Uphariq bag");
  render();
}

function toggleWishlist(slug) {
  if (state.wishlist.includes(slug)) {
    state.wishlist = state.wishlist.filter((s) => s !== slug);
    toast("Removed from wishlist");
  } else {
    state.wishlist.push(slug);
    toast("Saved to wishlist");
  }
  saveState();
  render();
}

function navTo(hash) {
  window.location.hash = hash;
}

function getRoute() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const path = raw.split("?")[0] || "/";
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  return clean.startsWith("/") ? clean : "/" + clean;
}

function getRouteQuery() {
  const raw = window.location.hash.replace(/^#/, "");
  const qIndex = raw.indexOf("?");
  return new URLSearchParams(qIndex >= 0 ? raw.slice(qIndex + 1) : "");
}

function getProductReviews(p) {
  if (!p) return [];
  let customMap = {};
  try {
    customMap = JSON.parse(localStorage.getItem("uphariq_product_reviews_v1") || "{}");
  } catch {}
  const custom = Array.isArray(customMap[p.slug]) ? customMap[p.slug] : [];
  return [...custom, ...(Array.isArray(p.reviews) ? p.reviews : [])];
}

function submitProductReview(e, slug) {
  e.preventDefault();
  const rating = Math.max(1, Math.min(5, Number(document.getElementById("revRating")?.value || 5)));
  const authorName = (document.getElementById("revName")?.value || "").trim();
  const authorCity = (document.getElementById("revCity")?.value || "India").trim();
  const title = (document.getElementById("revTitle")?.value || "").trim();
  const body = (document.getElementById("revBody")?.value || "").trim();
  if (!authorName || !body) return;
  let customMap = {};
  try {
    customMap = JSON.parse(localStorage.getItem("uphariq_product_reviews_v1") || "{}");
  } catch {}
  const rev = { id: "rev_" + Date.now(), rating, authorName, authorCity, title, body, verifiedPurchase: true, createdAt: new Date().toISOString() };
  customMap[slug] = [rev, ...(customMap[slug] || [])];
  localStorage.setItem("uphariq_product_reviews_v1", JSON.stringify(customMap));
  const prod = DATA?.products?.find((x) => x.slug === slug);
  if (prod) prod.reviews = [rev, ...(prod.reviews || [])];
  state.showWriteReview = false;
  state.pdpReviewTab = "product";
  toast("Thank you! Your review has been added.");
  render();
}

function productCardHtml(p, idx) {
  const minPrice = p.variants.length ? Math.min(...p.variants.map((v) => v.price)) : p.regularPrice;
  const hasSave = p.regularPrice > minPrice;
  const pct = hasSave ? Math.round(((p.regularPrice - minPrice) / p.regularPrice) * 100) : 0;
  const wl = state.wishlist.includes(p.slug);
  const firstSku = p.variants[0]?.sku || p.sku;
  const opt = window.optImg || ((u) => u);
  const img = opt(p.media[0]?.url || "./brand/hero-desktop.jpg", 540);
  const revs = getProductReviews(p);
  const avg = revs.length ? (revs.reduce((a, r) => a + Number(r.rating || 5), 0) / revs.length).toFixed(1) : null;
  const staggerIndex = typeof idx === "number" ? idx % 8 : 0;

  const ic = window.ic || (() => "");
  const singleBadge =
    hasSave && pct >= 5
      ? `<span class="badge-sale">−${pct}% OFF</span>`
      : p.isBestSeller
      ? `<span class="badge-dark">Bestseller</span>`
      : "";

  return `
    <article class="prod-card uph-stagger-item" style="--stagger-i:${staggerIndex}" itemscope itemtype="https://schema.org/Product">
      <div class="prod-img-wrap">
        <a href="#/products/${esc(p.slug)}">
          <img itemprop="image" src="${esc(img)}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
        </a>
        ${singleBadge ? `<div class="prod-badges">${singleBadge}</div>` : ""}
        <div class="prod-actions">
          <button class="mini-round ${wl ? "active" : ""}" onclick="toggleWishlist('${esc(p.slug)}')" title="Wishlist" aria-label="Save to wishlist">${ic(wl ? "heartFill" : "heart", 15)}</button>
        </div>
      </div>
      <div class="prod-body">
        <div>
          <div class="prod-meta-top">
            <p class="prod-cat">${esc(p.category?.name || "Wall Art")}</p>
            ${
              avg
                ? `<span class="prod-rating-pill" aria-label="${avg} out of 5 stars"><span class="stars-gold">${ic("starFill", 11)}</span> ${avg} <span style="opacity:0.7;font-weight:500;">(${revs.length})</span></span>`
                : `<a href="#/products/${esc(p.slug)}" style="font-size:11px;color:#847a70;font-weight:600;">New</a>`
            }
          </div>
          <a href="#/products/${esc(p.slug)}" class="prod-title" itemprop="name">${esc(p.title)}</a>
        </div>
        <div>
          <div class="prod-price-row">
            <span class="price-now">${p.variants.length > 1 ? "From " : ""}${fmtInr(minPrice)}</span>
            ${hasSave ? `<span class="price-old">${fmtInr(p.regularPrice)}</span>` : ""}
          </div>
          <div class="prod-cta-row">
            <a href="#/products/${esc(p.slug)}" class="btn-view-prod">View Product</a>
            <button type="button" class="btn-quick-bag" onclick="addToCart('${esc(p.slug)}','${esc(firstSku)}',1)" title="Quick Add to Bag" aria-label="Quick Add to Bag">${ic("cart", 15)}</button>
          </div>
        </div>
      </div>
    </article>
  `;
}

const OFFER_CYCLE_MS = 30 * 60 * 1000;
const OFFER_TIMER_KEY = "uphariq_offer_timer_end_v1";

function toggleOfferExpiryAlert() {
  const armed = localStorage.getItem("uphariq_offer_alert_armed_v1") === "1";
  localStorage.setItem("uphariq_offer_alert_armed_v1", armed ? "0" : "1");
  if (!armed) {
    state.offerAlertBanner = true;
    toast("Offer Expiry Alert enabled! You will be alerted before the timer expires.");
  } else {
    state.offerAlertBanner = false;
    toast("Offer expiry alert muted.");
  }
  render();
}

function getOfferTimerParts() {
  const now = Date.now();
  try {
    const cfg = JSON.parse(localStorage.getItem("uphariq_studio_offer_v1") || "null");
    if (cfg && (cfg.mode === "off" || cfg.mode === "preview")) {
      return { hh: "", mm: "00", ss: "00", formatted: "Ended", secsTotal: 0, expired: true };
    }
    if (cfg && cfg.mode === "live-promotion" && cfg.endsAt) {
      const endLive = new Date(cfg.endsAt + (cfg.endsAt.length === 16 ? ":00+05:30" : "")).getTime();
      if (!endLive || endLive <= now) return { hh: "", mm: "00", ss: "00", formatted: "00:00", secsTotal: 0, expired: true };
      const secs = Math.max(0, Math.floor((endLive - now) / 1000));
      const hhNum = Math.floor(secs / 3600);
      const hh = hhNum > 0 ? String(hhNum).padStart(2, "0") : "";
      const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
      const ss = String(secs % 60).padStart(2, "0");
      return { hh, mm, ss, formatted: hh ? `${hh}h ${mm}m ${ss}s` : `${mm}:${ss}`, secsTotal: secs, expired: false };
    }
  } catch {}
  let end = 0;
  try {
    end = Number(localStorage.getItem(OFFER_TIMER_KEY) || "0");
    if (!end || end <= now || end - now > OFFER_CYCLE_MS) {
      const hadPrev = end > 0;
      end = now + OFFER_CYCLE_MS;
      localStorage.setItem(OFFER_TIMER_KEY, String(end));
      if (hadPrev && state.route !== "/admin") {
        toast("Offer window refreshed for 30 minutes — Apply WELCOME10 before expiry!");
      }
    }
  } catch {
    end = now + OFFER_CYCLE_MS;
  }
  const secsTotal = Math.min(1800, Math.max(1, Math.ceil((end - now) / 1000)));
  const mm = String(Math.floor(secsTotal / 60)).padStart(2, "0");
  const ss = String(secsTotal % 60).padStart(2, "0");
  return { hh: "", mm, ss, formatted: `${mm}:${ss}`, secsTotal, expired: false };
}

function tickOfferTimers() {
  const { hh, mm, ss, formatted, secsTotal, expired } = getOfferTimerParts();
  document.querySelectorAll(".uphariq-timer-mmss").forEach((el) => { el.textContent = formatted; });
  document.querySelectorAll(".uphariq-timer-hh").forEach((el) => { el.textContent = hh; });
  document.querySelectorAll(".uphariq-timer-mm").forEach((el) => { el.textContent = mm; });
  document.querySelectorAll(".uphariq-timer-ss").forEach((el) => { el.textContent = ss; });
  if (!expired && secsTotal === 300 && state.route !== "/admin") {
    state.offerAlertBanner = true;
    toast("HURRY! Only 5 minutes left on your offer — Use code WELCOME10!");
    render();
  } else if (!expired && secsTotal === 60 && state.route !== "/admin") {
    toast("FINAL MINUTE! 60 seconds left on WELCOME10 flash offer!");
  }
}

if (!window.__uphariqOfferTimerStarted) {
  window.__uphariqOfferTimerStarted = true;
  setInterval(tickOfferTimers, 1000);
}

function renderHeader() {
  if (window.UphariqTheme && typeof window.UphariqTheme.renderHeader === "function") {
    return window.UphariqTheme.renderHeader();
  }
  const c = calcCart();
  const t = getOfferTimerParts();
  const cmsOverride = JSON.parse(localStorage.getItem(LS_CMS) || "{}");
  const ann = cmsOverride.announcement || DATA.sections.find((s) => s.key === "announcement-bar")?.title || "Extra 10% OFF with code WELCOME10 + Free Shipping ₹499+";
  const r = state.route;
  const ic = window.ic || (() => "");

  return `
    <div class="site-sticky-header no-print">
    <div class="announce">
      <div class="announce-inner">
        <div class="announce-left">
          <span class="offer-alert-badge">${ic("flame", 12)} OFFER ENDING</span>
          <span>${esc(ann)}</span>
          <span class="offer-code-chip">WELCOME10</span>
        </div>
        <div class="announce-right">
          <span class="offer-timer-pill"><strong class="uphariq-timer-mmss">${t.formatted}</strong></span>
          <a href="#/collections/offers">Claim Deal →</a>
        </div>
      </div>
    </div>
    <header class="header">
      <div class="container header-inner">
        <a href="#/" class="brand">
          <span class="brand-mark">U</span>
          <span>
            <span class="brand-name">UPHARIQ</span>
            <span class="brand-sub">Art &amp; Personalised Gifts</span>
          </span>
        </a>
        <nav class="nav">
          <a href="#/" class="${r === "/" ? "active" : ""}">Home</a>
          <a href="#/collections/all" class="${r === "/collections/all" || r === "/shop" ? "active" : ""}">Shop All</a>
          <a href="#/pages/customize" class="${r.includes("customize") ? "active" : ""}" style="color:var(--accent);font-weight:700;display:inline-flex;align-items:center;gap:4px;">Personalise ${ic("sparkles", 13)}</a>
          <a href="#/collections" class="${r === "/collections" ? "active" : ""}">Collections</a>
          <a href="#/pages/gift-finder" class="${r === "/pages/gift-finder" ? "active" : ""}">Gift Finder</a>
          <a href="#/pages/corporate-gifting" class="${r === "/pages/corporate-gifting" ? "active" : ""}">Corporate</a>
          <a href="#/blogs/news" class="${r.startsWith("/blogs") ? "active" : ""}">Journal</a>
          <a href="#/pages/about-us" class="${r === "/pages/about-us" || r === "/pages/about" || r === "/about-us" || r === "/about" ? "active" : ""}">About</a>
        </nav>
        <div class="header-actions">
          <a href="#/pages/wishlist" class="icon-btn header-wish-btn" title="Wishlist">${ic(state.wishlist.length ? "heartFill" : "heart", 15)} ${state.wishlist.length ? `<span class="badge-count">${state.wishlist.length}</span>` : ""}</a>
          <a href="#/admin" class="pill-btn header-admin-btn">Admin CMS</a>
          <button class="icon-btn" onclick="state.cartOpen=true;render();" title="Shopping Bag">
            ${ic("bag", 15)} <span class="hdr-btn-label">Bag</span> ${c.totalQty ? `<span class="badge-count">${c.totalQty}</span>` : ""}
          </button>
          <button class="icon-btn mobile-menu-btn" onclick="state.mobileMenuOpen=true;render();" aria-label="Open menu">${ic("menu", 18)}</button>
        </div>
      </div>
    </header>
    </div>
  `;
}

function renderMobileDrawer() {
  if (!state.mobileMenuOpen) return "";
  const r = state.route;
  const ic = window.ic || (() => "");
  const links = [
    ["/", "Home"],
    ["/collections/all", "Catalog — All Frames"],
    ["/collections", "All Collections"],
    ["/pages/customize", "Personalise Studio (Crossword / Calendar / LOVE)"],
    ["/collections/best-sellers", "Best Sellers"],
    ["/collections/offers", "Offers & Flash Deals"],
    ["/pages/gift-finder", "Gift Finder"],
    ["/pages/corporate-gifting", "Corporate Gifting"],
    ["/blogs/news", "Uphariq Journal (Blog)"],
    ["/pages/about-us", "About Uphariq"],
    ["/search", "Search Catalog"],
    ["/cart", "Shopping Cart"],
    ["/pages/wishlist", "Saved Wishlist"],
    ["/pages/track-order", "Track Order"],
    ["/pages/contact", "Contact Us"],
    ["/admin", "Uphariq Studio Admin"],
  ];
  return `
    <div class="overlay no-print" onclick="if(event.target===this){state.mobileMenuOpen=false;render();}">
      <div class="drawer" style="max-width:320px;">
        <div class="drawer-head">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="brand-mark" style="width:28px;height:28px;font-size:13px;">U</span>
            <strong>UPHARIQ Menu</strong>
          </div>
          <button class="icon-btn" onclick="state.mobileMenuOpen=false;render();" aria-label="Close menu">${ic("close", 16)}</button>
        </div>
        <nav class="mobile-nav-links">
          ${links.map(([href, label]) => `<a href="#${href}" class="${r === href ? "active" : ""}" onclick="state.mobileMenuOpen=false;">${label}</a>`).join("")}
        </nav>
      </div>
    </div>
  `;
}

function renderFooter() {
  if (window.UphariqTheme && typeof window.UphariqTheme.renderFooter === "function") {
    return window.UphariqTheme.renderFooter();
  }
  const ic = window.ic || (() => "");
  return `
    <footer class="footer no-print">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="margin-bottom:14px;">
              <span class="brand-mark" style="background:#faf8f5;color:#23211f;">U</span>
              <span class="brand-name" style="color:#fff;">UPHARIQ</span>
            </div>
            <p style="font-size:13px;line-height:1.65;margin-bottom:14px;">
              Uphariq creates personalised photo frames, divine wall art, pooja room decor, and inspirational quote frames crafted in Jodhpur for Indian homes.
            </p>
            <p style="font-size:12px;">${ic("pin", 12)} Jodhpur, Rajasthan 342005, India<br/>${ic("phone", 12)} +91 9166279396<br/>${ic("mail", 12)} Uphariq@gmail.com</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href="#/collections/all">Shop All Frames</a></li>
              <li><a href="#/collections">All Collections</a></li>
              <li><a href="#/collections/best-sellers">Best Sellers</a></li>
              <li><a href="#/collections/offers">Offers &amp; Bundles</a></li>
              <li><a href="#/blogs/news">Uphariq Journal</a></li>
              <li><a href="#/pages/track-order">Track Order</a></li>
            </ul>
          </div>
          <div>
            <h4>Policies &amp; Care</h4>
            <ul>
              <li><a href="#/pages/about-us">About Us</a></li>
              <li><a href="#/pages/contact">Contact Us</a></li>
              <li><a href="#/pages/faqs">FAQs</a></li>
              <li><a href="#/policies/shipping-policy">Shipping Policy</a></li>
              <li><a href="#/policies/refund-policy">Return &amp; Refund Policy</a></li>
              <li><a href="#/policies/cancellation-policy">Cancellation Policy</a></li>
              <li><a href="#/policies/privacy-policy">Privacy Policy</a></li>
              <li><a href="#/policies/terms-of-service">Terms &amp; Conditions</a></li>
            </ul>
          </div>
          <div>
            <h4>Platform &amp; SEO</h4>
            <ul>
              <li><a href="#/admin">Uphariq Studio Admin</a></li>
              <li><a href="./sitemap.xml" target="_blank">XML Sitemap ↗</a></li>
              <li><a href="./robots.txt" target="_blank">robots.txt ↗</a></li>
              <li><a href="./llms.txt" target="_blank">llms.txt (AI Search) ↗</a></li>
              <li><a href="https://github.com/growthlavya-code/uphariq" target="_blank">Full-Stack Next.js + Postgres Repo ↗</a></li>
            </ul>
          </div>
        </div>
        <div style="border-top:1px solid #36312d;padding-top:18px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:12px;color:#9f958b;">
          <span>© 2026 Uphariq Enterprises, Jodhpur. All rights reserved.</span>
          <span>Live GitHub Pages Storefront · Full PostgreSQL/Next.js 16 Stack in main branch</span>
        </div>
      </div>
    </footer>
  `;
}

function renderHome() {
  if (window.UphariqTheme && typeof window.UphariqTheme.renderHome === "function") {
    return window.UphariqTheme.renderHome();
  }
  const cmsOverride = JSON.parse(localStorage.getItem(LS_CMS) || "{}");
  const hero = DATA.sections.find((s) => s.key === "hero-banner") || {};
  const trust = DATA.sections.find((s) => s.key === "trust-pillars") || {};
  const story = DATA.sections.find((s) => s.key === "brand-story") || {};
  const spaces = DATA.sections.find((s) => s.key === "space-guide") || {};
  const featuredCols = DATA.collections.filter((c) => c.isFeatured).slice(0, 6);
  const featuredProds = DATA.products.slice(0, 8);
  const reviews = DATA.products.flatMap((p) => p.reviews).slice(0, 3);

  return `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow">Handcrafted in Jodhpur · Pan-India Gifting</p>
          <h1 class="editorial">${esc(cmsOverride.heroTitle || hero.title)}</h1>
          <p class="lead">${esc(cmsOverride.heroSubtitle || hero.subtitle)}</p>
          <div class="hero-ctas">
            <a href="#/shop" class="btn-primary">Shop Personalised Gifts →</a>
            <a href="#/collections" class="btn-outline">Explore Collections</a>
          </div>
          <div class="hero-trust">
            <div>${(window.ic || (() => ""))("award", 14)} 300 GSM Matte Art</div>
            <div>${(window.ic || (() => ""))("truck", 14)} Free Shipping ₹499+</div>
            <div>${(window.ic || (() => ""))("shield", 14)} Corner-Safe Packing</div>
          </div>
        </div>
        <div class="hero-media">
          <img src="./brand/hero-desktop.jpg" alt="Uphariq Personalised Photo Frames and Wall Art" />
          <div class="hero-caption">
            <div>
              <div style="font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#d4b08c;">Ready to Hang</div>
              <div style="font-size:13px;font-weight:500;">Glassfree Black Fiber Frames · 8×12 &amp; 12×18 in</div>
            </div>
            <a href="#/best-sellers" style="background:#faf8f5;color:#23211f;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;">Best Sellers</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Curated Categories</p>
            <h2 class="editorial">Explore Uphariq Art &amp; Gift Collections</h2>
          </div>
          <a href="#/collections" style="font-size:14px;font-weight:600;">View All 12 Collections →</a>
        </div>
        <div class="grid-3">
          ${featuredCols
            .map(
              (c) => `
            <a href="#/collection/${esc(c.slug)}" class="col-card">
              <img src="${esc(c.heroImage)}" alt="${esc(c.title)}" loading="lazy" />
              <div class="col-card-body">
                <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#e1c3a5;">${c.productSlugs.length} Designs</div>
                <h3 style="font-size:20px;font-weight:600;margin-top:2px;">${esc(c.title)}</h3>
              </div>
            </a>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section section-white">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Most Loved Across India</p>
            <h2 class="editorial">Spiritual &amp; Personalised Wall Frames</h2>
          </div>
          <a href="#/shop" style="font-size:14px;font-weight:600;">Browse All ${DATA.products.length} Designs →</a>
        </div>
        <div class="grid-4">${featuredProds.map(productCardHtml).join("")}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div style="text-align:center;max-width:620px;margin:0 auto 34px;">
          <h2 class="editorial" style="font-size:36px;">${esc(trust.title || "Why Customers Trust Uphariq")}</h2>
          <p style="color:#5b534b;margin-top:6px;">${esc(trust.subtitle || "")}</p>
        </div>
        <div class="grid-3">
          ${(trust.config?.items || [])
            .map(
              (it) => `
            <div class="card">
              <h3 style="font-size:16px;margin-bottom:6px;display:flex;align-items:center;gap:6px;"><span style="color:var(--green)">${(window.ic || (() => ""))("check", 15)}</span> ${esc(it.title)}</h3>
              <p style="font-size:13.5px;color:#5b534b;">${esc(it.desc)}</p>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section section-dark">
      <div class="container hero-grid">
        <div>
          <p class="eyebrow" style="color:#d4b08c;">Our Philosophy</p>
          <h2 class="editorial" style="font-size:44px;color:#fff;line-height:1.1;margin-bottom:16px;">${esc(story.title || "More Than Gifts, Pieces With Meaning")}</h2>
          <p style="color:#d9cfc3;margin-bottom:16px;">${esc(story.config?.body || "")}</p>
          <p class="editorial" style="font-style:italic;font-size:22px;color:#e1c3a5;margin-bottom:24px;">${esc(story.subtitle || "")}</p>
          <a href="#/page/about-us" class="btn-outline">Read Our Story →</a>
        </div>
        <div class="hero-media" style="border-color:#3d3731;">
          <img src="${esc(story.config?.image || "./brand/hero-desktop.jpg")}" alt="Uphariq Living Room Wall Art" loading="lazy" />
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div style="text-align:center;margin-bottom:34px;">
          <p class="eyebrow">Shop By Room</p>
          <h2 class="editorial" style="font-size:36px;">${esc(spaces.title || "Perfect For Every Space")}</h2>
        </div>
        <div class="grid-3">
          ${(spaces.config?.spaces || [])
            .map(
              (sp) => `
            <a href="#/shop" class="prod-card">
              <div style="aspect-ratio:16/10;overflow:hidden;background:#f3efe9;">
                <img src="${esc(sp.image)}" alt="${esc(sp.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" />
              </div>
              <div style="padding:16px;">
                <h3 style="font-size:16px;margin-bottom:4px;">${esc(sp.title)}</h3>
                <p style="font-size:13px;color:#5b534b;">${esc(sp.desc)}</p>
              </div>
            </a>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section section-white">
      <div class="container">
        <div style="text-align:center;margin-bottom:34px;">
          <p class="eyebrow">Verified Stories</p>
          <h2 class="editorial" style="font-size:36px;">What Our Customers Say</h2>
        </div>
        <div class="grid-3">
          ${reviews
            .map(
              (r) => `
            <blockquote class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
              <div>
                <div style="color:#c48b3b;margin-bottom:8px;">${window.starsSvg ? window.starsSvg(r.rating || 5, 13) : ""}</div>
                <p style="font-size:14px;color:#443e38;">“${esc(r.body)}”</p>
              </div>
              <footer style="border-top:1px solid #f0eae2;padding-top:10px;">
                <strong style="font-size:14px;">${esc(r.authorName)}</strong>
                <div style="font-size:12px;color:#797068;">${esc(r.authorCity || "India")}</div>
              </footer>
            </blockquote>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Guides &amp; Inspiration</p>
            <h2 class="editorial">Latest From the Uphariq Journal</h2>
          </div>
          <a href="#/blog" style="font-size:14px;font-weight:600;">All ${DATA.blogs.length} Articles →</a>
        </div>
        <div class="grid-3">
          ${DATA.blogs
            .slice(0, 3)
            .map(
              (b) => `
            <a href="#/blog/${esc(b.slug)}" class="prod-card">
              ${b.featuredImage ? `<div style="aspect-ratio:16/10;overflow:hidden;"><img src="${esc(b.featuredImage)}" alt="${esc(b.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" /></div>` : ""}
              <div style="padding:18px;display:flex;flex-direction:column;gap:8px;">
                <span style="font-size:11px;color:#8c6239;font-weight:600;">${esc(b.category)} · ${b.readingTimeMin} min read</span>
                <h3 style="font-size:16px;line-height:1.35;">${esc(b.title)}</h3>
                <p style="font-size:12.5px;color:#5b534b;">${esc((b.excerpt || "").slice(0, 120))}...</p>
              </div>
            </a>
          `
            )
            .join("")}
        </div>
      </div>
    </section>

    <section class="section section-white">
      <div class="container" style="max-width:820px;">
        <h2 class="editorial" style="font-size:36px;text-align:center;margin-bottom:28px;">Frequently Asked Questions</h2>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${DATA.globalFaqs
            .map(
              (f) => `
            <details class="card" style="padding:18px;">
              <summary style="font-weight:600;font-size:15px;cursor:pointer;">${esc(f.q)}</summary>
              <p style="margin-top:10px;font-size:14px;color:#544c44;">${esc(f.a)}</p>
            </details>
          `
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function renderCatalog(title, subtitle, list, opts) {
  const cfg = opts || {};
  const pageHero = window.renderPageHero || (() => "");
  const q = state.searchQ.trim().toLowerCase();
  let filtered = list.filter((p) => {
    if (state.filterCat && p.category?.slug !== state.filterCat) return false;
    const minP = Math.min(...p.variants.map((v) => v.price));
    if (minP > state.filterMaxPrice) return false;
    if (q) {
      const hay = `${p.title} ${p.shortDescription || ""} ${p.tags.join(" ")}`.toLowerCase();
      return q.split(/\s+/).every((t) => hay.includes(t));
    }
    return true;
  });
  if (state.sort === "price_asc") filtered.sort((a, b) => Math.min(...a.variants.map((v) => v.price)) - Math.min(...b.variants.map((v) => v.price)));
  if (state.sort === "price_desc") filtered.sort((a, b) => Math.min(...b.variants.map((v) => v.price)) - Math.min(...a.variants.map((v) => v.price)));

  return `
    ${
      cfg.hideHero
        ? ""
        : pageHero({
            breadcrumbs: [["Home", "#/"], [title]],
            eyebrow: cfg.eyebrow || `Jodhpur Studio Catalog · ${filtered.length} Designs`,
            title,
            subtitle,
            bgImage: cfg.bgImage || "./brand/hero-desktop.jpg",
            compact: Boolean(cfg.compact),
          })
    }
    <div class="container section" style="padding-top:32px;">
      <div class="card" style="padding:16px 20px;margin-bottom:24px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;">
        <input class="input input-pill" style="max-width:280px;" placeholder="Search frames, deities, quotes..." value="${esc(state.searchQ)}" oninput="state.searchQ=this.value;render();" />
        <select class="select" style="max-width:220px;border-radius:9999px;" onchange="state.filterCat=this.value;render();">
          <option value="">All Categories</option>
          ${DATA.categories.map((c) => `<option value="${esc(c.slug)}" ${state.filterCat === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
        </select>
        <label style="font-size:12.5px;display:flex;align-items:center;gap:8px;">
          Max: <strong>${fmtInr(state.filterMaxPrice)}</strong>
          <input type="range" min="200" max="2000" step="50" value="${state.filterMaxPrice}" onchange="state.filterMaxPrice=Number(this.value);render();" />
        </label>
        <select class="select" style="max-width:190px;border-radius:9999px;" onchange="state.sort=this.value;render();">
          <option value="featured" ${state.sort === "featured" ? "selected" : ""}>Sort: Featured</option>
          <option value="price_asc" ${state.sort === "price_asc" ? "selected" : ""}>Price: Low to High</option>
          <option value="price_desc" ${state.sort === "price_desc" ? "selected" : ""}>Price: High to Low</option>
        </select>
      </div>
      <p style="font-size:12.5px;color:#797068;margin-bottom:16px;">Showing ${filtered.length} product(s)</p>
      <div class="grid-4">${filtered.map(productCardHtml).join("")}</div>
    </div>
  `;
}

function renderPdp(slug) {
  if (window.UphariqTheme && typeof window.UphariqTheme.renderProductPage === "function") {
    return window.UphariqTheme.renderProductPage(slug);
  }
  const p = DATA.products.find((x) => x.slug === slug);
  if (!p) return `<div class="container section"><h1>Product not found</h1><a href="#/shop" class="btn-primary">Back to Shop</a></div>`;
  const v = p.variants[state.pdpVariantIdx] || p.variants[0];
  const opt = window.optImg || ((u) => u);
  const pageHero = window.renderPageHero || (() => "");
  const img = state.pdpImg || v.imageUrl || p.media[0]?.url || "./brand/hero-desktop.jpg";
  const unitPrice = Number(v.price) + (state.pdpCustomName.trim() ? 99 : 0);
  const related = DATA.products.filter((x) => x.slug !== p.slug && x.category?.slug === p.category?.slug).slice(0, 4);
  const ic = window.ic || (() => "");

  return `
    ${pageHero({
      breadcrumbs: [["Home", "#/"], ["Catalog", "#/shop"], [p.title]],
      eyebrow: `${p.brand} · ${p.category?.name || "Wall Art"} · SKU ${v.sku}`,
      title: p.title,
      subtitle: p.shortDescription || "",
      bgImage: img,
      compact: true,
    })}
    <div class="container section" style="padding-top:28px;">
      <div class="pdp-grid">
        <div>
          <div class="pdp-main-img" onmousemove="this.firstElementChild.style.transform='scale(1.6)';this.firstElementChild.style.transformOrigin=((event.offsetX/this.offsetWidth)*100)+'% '+((event.offsetY/this.offsetHeight)*100)+'%'" onmouseleave="this.firstElementChild.style.transform='scale(1)'">
            <img src="${esc(opt(img, 1100))}" alt="${esc(p.title)}" decoding="async" />
          </div>
          ${p.media.length > 1 ? `<div class="pdp-thumbs">${p.media.slice(0, 6).map((m) => `<button class="pdp-thumb ${img === m.url ? "active" : ""}" onclick="state.pdpImg='${esc(m.url)}';render();"><img src="${esc(opt(m.url, 220))}" alt="" loading="lazy" /></button>`).join("")}</div>` : ""}
        </div>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div>
            <p class="eyebrow">${esc(p.brand)} · ${esc(p.category?.name || "Wall Art")} · SKU ${esc(v.sku)}</p>
            <h2 style="font-size:28px;line-height:1.25;">${esc(p.title)}</h2>
          </div>
          <div style="border-bottom:1px solid var(--border);padding-bottom:14px;">
            <span style="font-size:28px;font-weight:700;">${fmtInr(unitPrice)}</span>
            ${v.compareAtPrice ? `<span class="price-old" style="font-size:16px;">${fmtInr(v.compareAtPrice)}</span>` : ""}
            <span style="font-size:12px;color:#797068;margin-left:10px;">Incl. GST · Buy 2+ for 15% auto-off</span>
          </div>
          <div>
            <p style="font-size:12px;font-weight:700;text-transform:uppercase;color:#5b534b;margin-bottom:8px;">Select Size / Finish (${esc(v.title)})</p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${p.variants
                .map(
                  (vr, idx) => `
                <button class="variant-chip ${idx === state.pdpVariantIdx ? "active" : ""}" onclick="state.pdpVariantIdx=${idx};state.pdpImg=${vr.imageUrl ? `'${esc(vr.imageUrl)}'` : "null"};render();">
                  ${esc(vr.title)} · ${fmtInr(vr.price)}
                </button>
              `
                )
                .join("")}
            </div>
            <p style="font-size:12px;color:var(--green);margin-top:8px;">${ic("check", 13)} In Stock (${v.stockQuantity} units ready in Jodhpur)</p>
          </div>

          <div class="card" style="background:#f7f3ed;padding:16px;display:flex;flex-direction:column;gap:10px;">
            <strong style="font-size:13px;">${ic("gift", 14)} Optional Personalisation &amp; Gift Note</strong>
            <input class="input" placeholder="Complimentary gift message card (Free)" value="${esc(state.pdpGiftMsg)}" oninput="state.pdpGiftMsg=this.value;" />
            <input class="input" placeholder="Custom engraved name / date plaque (+₹99)" value="${esc(state.pdpCustomName)}" oninput="state.pdpCustomName=this.value;render();" />
          </div>

          <div style="display:flex;gap:10px;">
            <button class="btn-primary" style="flex:1;" onclick="addToCart('${esc(p.slug)}','${esc(v.sku)}',1,state.pdpCustomName,state.pdpGiftMsg)">
              Add to Bag · ${fmtInr(unitPrice)}
            </button>
            <button class="btn-outline" onclick="toggleWishlist('${esc(p.slug)}')">${state.wishlist.includes(p.slug) ? `${ic("heartFill", 14)} Saved` : `${ic("heart", 14)} Save`}</button>
          </div>

          <div class="card" style="padding:14px;">
            <p style="font-size:12px;font-weight:600;margin-bottom:8px;">${ic("truck", 14)} Check Indian PIN Code Delivery &amp; COD</p>
            <div style="display:flex;gap:8px;">
              <input id="pinInput" class="input" maxlength="6" placeholder="Enter 6-digit PIN (e.g. 400050)" />
              <button class="pill-btn" onclick="state.pdpPinResult=checkPin(document.getElementById('pinInput').value);render();">Check</button>
            </div>
            ${state.pdpPinResult ? (state.pdpPinResult.serviceable ? `<p style="font-size:12px;color:var(--green);margin-top:8px;">${ic("check", 13)} Delivers to <strong>${esc(state.pdpPinResult.city)}</strong> in <strong>${state.pdpPinResult.min}–${state.pdpPinResult.max} business days</strong> · UPI &amp; COD Available</p>` : `<p style="font-size:12px;color:#b91c1c;margin-top:8px;">Enter a valid 6-digit Indian PIN code.</p>`) : ""}
          </div>
        </div>
      </div>

      <div class="pdp-grid" style="margin-top:48px;border-top:1px solid var(--border);padding-top:36px;">
        <div class="prose">
          <h2>About This Piece</h2>
          ${p.descriptionHtml}
        </div>
        <div style="display:flex;flex-direction:column;gap:18px;">
          ${p.specifications ? `<div class="card"><h3 style="margin-bottom:12px;">Specifications</h3>${Object.entries(p.specifications).map(([k, val]) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #f0eae2;font-size:13px;"><span style="color:#797068;">${esc(k)}</span><span style="text-align:right;">${esc(val)}</span></div>`).join("")}</div>` : ""}
          <div class="card">
            <h3 style="margin-bottom:12px;">Product Q&amp;A</h3>
            ${p.faqs.map((f) => `<details style="padding:8px 0;border-bottom:1px solid #f0eae2;"><summary style="font-size:13px;font-weight:600;cursor:pointer;">${esc(f.q)}</summary><p style="font-size:12.5px;color:#544c44;margin-top:6px;">${esc(f.a)}</p></details>`).join("")}
          </div>
        </div>
      </div>

      ${related.length ? `<div style="margin-top:52px;"><h2 class="editorial" style="font-size:30px;margin-bottom:20px;">You May Also Love</h2><div class="grid-4">${related.map(productCardHtml).join("")}</div></div>` : ""}
    </div>
  `;
}

function renderCheckout() {
  const pageHero = window.renderPageHero || (() => "");
  const pm = document.getElementById("chkPm")?.value || "UPI";
  const st = document.getElementById("chkState")?.value || "";
  const c = calcCart(pm, st);
  if (c.items.length === 0) {
    return `
      ${pageHero({ breadcrumbs: [["Home", "#/"], ["Checkout"]], eyebrow: "256-Bit SSL Encrypted", title: "Secure Checkout", subtitle: "Your shopping bag is currently empty.", bgImage: "./brand/hero-desktop.jpg", compact: true })}
      <div class="container section"><div class="card" style="text-align:center;padding:60px;"><h2>Your shopping bag is empty</h2><p style="color:#797068;margin:10px 0 20px;">Add a photo frame before checking out.</p><a href="#/shop" class="btn-primary">Browse Frames</a></div></div>`;
  }
  return `
    ${pageHero({ breadcrumbs: [["Home", "#/"], ["Catalog", "#/shop"], ["Checkout"]], eyebrow: "256-Bit SSL · Razorpay, UPI & COD", title: "Secure Checkout", subtitle: "Fast 24–48h dispatch from Jodhpur with corner-protected transit insurance.", bgImage: "./brand/hero-desktop.jpg", compact: true })}
    <div class="container section" style="padding-top:32px;max-width:1040px;">
      <form onsubmit="submitOrder(event)" class="pdp-grid" style="grid-template-columns:1.25fr 1fr;align-items:start;">
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <h3>1. Contact &amp; Delivery Address</h3>
          <div class="grid-2" style="gap:10px;">
            <input required id="chkEmail" type="email" class="input" placeholder="Email Address *" />
            <input required id="chkPhone" class="input" placeholder="Phone (+91) *" />
          </div>
          <input required id="chkName" class="input" placeholder="Recipient Full Name *" />
          <input required id="chkLine1" class="input" placeholder="Flat / Street / Locality *" />
          <div class="grid-3" style="gap:10px;">
            <input required id="chkPin" maxlength="6" class="input" placeholder="6-Digit PIN *" />
            <input required id="chkCity" class="input" placeholder="City *" />
            <input required id="chkState" class="input" placeholder="State *" />
          </div>
          <h3 style="margin-top:8px;">2. Payment Method</h3>
          <select id="chkPm" class="select">
            <option value="UPI">UPI (GPay / PhonePe / Paytm) — Free</option>
            <option value="RAZORPAY">Razorpay (Cards / NetBanking)</option>
            <option value="CASHFREE">Cashfree Payments</option>
            <option value="COD">Cash on Delivery (+₹49)</option>
          </select>
          <button type="submit" class="btn-primary" style="margin-top:8px;">Place Order · ${fmtInr(c.grandTotal)}</button>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <h3>Order Summary (${c.totalQty} items)</h3>
          ${c.items.map((i) => `<div style="display:flex;justify-content:space-between;font-size:13px;border-bottom:1px solid #f0eae2;padding-bottom:8px;"><span>${esc(i.product.title.slice(0, 36))}... × ${i.qty}</span><strong>${fmtInr(i.line)}</strong></div>`).join("")}
          <div style="display:flex;justify-content:space-between;font-size:13px;"><span>Subtotal</span><span>${fmtInr(c.subtotal)}</span></div>
          ${c.discountTotal ? `<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--green);"><span>Discount (${esc(c.appliedCode)})</span><span>−${fmtInr(c.discountTotal)}</span></div>` : ""}
          ${c.gcTotal ? `<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--green);"><span>Gift Card (UPH-GIFT-500)</span><span>−${fmtInr(c.gcTotal)}</span></div>` : ""}
          <div style="display:flex;justify-content:space-between;font-size:13px;"><span>Shipping</span><span>${c.shipping === 0 ? "FREE" : fmtInr(c.shipping)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#797068;"><span>GST Included (12%)</span><span>${fmtInr(c.taxTotal)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;border-top:1px solid var(--border);padding-top:10px;"><span>Total</span><span>${fmtInr(c.grandTotal)}</span></div>
        </div>
      </form>
    </div>
  `;
}

window.submitOrder = function (e) {
  e.preventDefault();
  const pm = document.getElementById("chkPm").value;
  const st = document.getElementById("chkState").value;
  const c = calcCart(pm, st);
  const orderNum = "UPH-2026-" + Math.floor(100000 + Math.random() * 900000);
  const order = {
    orderNumber: orderNum,
    invoiceNumber: "INV-" + orderNum,
    guestEmail: document.getElementById("chkEmail").value,
    status: pm === "COD" ? "CONFIRMED" : "CONFIRMED",
    paymentMethod: pm,
    paymentStatus: pm === "COD" ? "PENDING" : "PAID",
    subtotal: c.subtotal,
    discountTotal: c.discountTotal,
    shippingTotal: c.shipping + c.codFee,
    taxTotal: c.taxTotal,
    grandTotal: c.grandTotal,
    isInterstateGst: c.interstate,
    shippingAddress: {
      fullName: document.getElementById("chkName").value,
      phone: document.getElementById("chkPhone").value,
      line1: document.getElementById("chkLine1").value,
      city: document.getElementById("chkCity").value,
      state: st,
      postalCode: document.getElementById("chkPin").value,
    },
    createdAt: new Date().toISOString(),
    items: c.items.map((i) => ({ productTitle: i.product.title, variantTitle: i.variant.title, sku: i.variant.sku, quantity: i.qty, totalPrice: i.line })),
    timeline: [{ status: "CONFIRMED", title: "Order confirmed & queued at Jodhpur studio", createdAt: new Date().toISOString() }],
  };
  state.orders.unshift(order);
  state.cart = [];
  saveState();
  toast(`Order ${orderNum} confirmed!`);
  navTo(`/order/${orderNum}`);
};

function renderOrderReceipt(orderNum) {
  const pageHero = window.renderPageHero || (() => "");
  const allOrders = [...state.orders, ...DATA.seedOrders];
  const o = allOrders.find((x) => x.orderNumber === orderNum);
  if (!o) {
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Order Status"]], eyebrow: "Order Tracking", title: "Order Not Found", subtitle: "Check your order reference number and try again.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="text-align:center;"><a href="#/track-order" class="btn-primary">Back to Order Tracker</a></div>`;
  }
  const a = o.shippingAddress || {};
  return `
    ${pageHero({ breadcrumbs: [["Home", "#/"], ["Track Order", "#/track-order"], [`#${o.orderNumber}`]], eyebrow: "Thank You For Shopping With Uphariq", title: `Order #${o.orderNumber} Confirmed`, subtitle: `Status: ${o.status} · Payment: ${o.paymentMethod}`, bgImage: "./brand/hero-desktop.jpg", compact: true })}
    <div class="container section" style="max-width:780px;padding-top:32px;">
      <div class="card" style="text-align:center;margin-bottom:20px;">
        <div style="color:var(--green);margin-bottom:6px;">${(window.ic || (() => ""))("check", 34)}</div>
        <div style="display:flex;justify-content:center;gap:10px;" class="no-print">
          <button class="btn-primary" onclick="window.print()">Print GST Invoice</button>
          <a href="#/shop" class="btn-outline">Continue Shopping</a>
        </div>
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--border);padding-bottom:14px;margin-bottom:14px;">
          <div><strong>Tax Invoice #${esc(o.invoiceNumber || o.orderNumber)}</strong><div style="font-size:12px;color:#797068;">Date: ${new Date(o.createdAt).toLocaleDateString("en-IN")}</div></div>
          <div style="text-align:right;font-size:12px;"><strong>Uphariq Enterprises</strong><br/>Jodhpur, Rajasthan 342005</div>
        </div>
        <p style="font-size:13px;margin-bottom:16px;"><strong>Ship To:</strong> ${esc(a.fullName)}, ${esc(a.line1)}, ${esc(a.city)}, ${esc(a.state)} — ${esc(a.postalCode)}</p>
        ${o.items.map((i) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0eae2;font-size:13px;"><span>${esc(i.productTitle)} (${esc(i.variantTitle)}) × ${i.quantity}</span><strong>${fmtInr(i.totalPrice)}</strong></div>`).join("")}
        <div style="margin-top:14px;font-size:13px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;"><span>GST (${o.isInterstateGst ? "IGST 12%" : "CGST 6% + SGST 6%"}) Included</span><span>${fmtInr(o.taxTotal)}</span></div>
          <div style="display:flex;justify-content:space-between;font-size:17px;font-weight:700;"><span>Grand Total</span><span>${fmtInr(o.grandTotal)}</span></div>
        </div>
      </div>
    </div>
  `;
}

function renderAdmin() {
  if (typeof window.renderShopifyAdmin === "function") return window.renderShopifyAdmin();
  const allOrders = [...state.orders, ...DATA.seedOrders];
  const rev = allOrders.reduce((s, o) => s + Number(o.grandTotal), 0);
  const cmsOverride = JSON.parse(localStorage.getItem(LS_CMS) || "{}");
  const LS_CUSTOM = "uphariq_gh_admin_edits_v1";
  const edits = JSON.parse(localStorage.getItem(LS_CUSTOM) || "{}");
  const persistEdits = (next) => { localStorage.setItem(LS_CUSTOM, JSON.stringify(next)); };

  window.handleProdImgFile = function (input) {
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.prodImgUpload = String(reader.result || "");
      const urlField = document.getElementById("apImg");
      if (urlField) urlField.value = state.prodImgUpload;
      const prev = document.getElementById("apImgPreview");
      if (prev) prev.src = state.prodImgUpload;
      toast("Image attached ready for publishing!");
    };
    reader.readAsDataURL(file);
  };

  window.autoFillProdSlug = function (val) {
    if (state.editingProdSlug) return;
    const el = document.getElementById("apSlug");
    if (el) el.value = val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  };

  window.saveGhProduct = function (e) {
    e.preventDefault();
    const title = document.getElementById("apTitle").value.trim();
    const slug = (document.getElementById("apSlug").value.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
    const existingIdx = DATA.products.findIndex((p) => p.slug === (state.editingProdSlug || slug));
    const price = Number(document.getElementById("apPrice").value || 599);
    const mrp = Number(document.getElementById("apMrp").value || Math.round(price * 1.25));
    const stock = Number(document.getElementById("apStock").value || 25);
    const skuInput = document.getElementById("apSku").value.trim() || ("UPH-" + slug.slice(0, 6).toUpperCase());
    const catSlug = document.getElementById("apCat").value;
    const catObj = DATA.categories.find((c) => c.slug === catSlug) || { name: "Personalised Gifts", slug: "personalised-occasion-gifts" };
    const imgUrl = document.getElementById("apImg").value.trim() || state.prodImgUpload || "./brand/hero-desktop.jpg";
    const variantsRaw = document.getElementById("apVariants").value.trim();
    const parsedVariants = variantsRaw
      ? variantsRaw.split(",").map((chunk, i) => {
          const [vTitle, vPrice] = chunk.split(":").map((s) => s.trim());
          return {
            id: `v_${Date.now()}_${i}`,
            sku: `${skuInput}-${i + 1}`,
            title: vTitle || "Standard Frame",
            price: Number(vPrice) || price,
            compareAtPrice: mrp > (Number(vPrice) || price) ? mrp : null,
            stockQuantity: stock,
          };
        })
      : [{ id: "v_" + Date.now(), sku: skuInput, title: "8x12 inch Matte Frame", price, compareAtPrice: mrp > price ? mrp : null, stockQuantity: stock }];
    const tags = (document.getElementById("apTags").value || "Uphariq").split(",").map((s) => s.trim()).filter(Boolean);
    const selectedCols = Array.from(document.querySelectorAll(".apColChk:checked")).map((el) => el.value);

    const prodObj = {
      id: existingIdx >= 0 ? DATA.products[existingIdx].id : "prod_" + Date.now(),
      slug,
      title,
      shortDescription: document.getElementById("apShort").value.trim(),
      descriptionHtml: document.getElementById("apDesc").value.trim() || "<p>300 GSM matte laminated gallery frame handcrafted in Jodhpur.</p>",
      brand: "Uphariq",
      sku: skuInput,
      regularPrice: Math.max(mrp, price),
      salePrice: price,
      isBestSeller: document.getElementById("apBest").checked,
      tags,
      category: { name: catObj.name, slug: catObj.slug },
      media: [{ url: imgUrl, alt: title }],
      variants: parsedVariants,
      faqs: existingIdx >= 0 ? DATA.products[existingIdx].faqs : [],
      reviews: existingIdx >= 0 ? DATA.products[existingIdx].reviews : [],
    };
    if (existingIdx >= 0) DATA.products[existingIdx] = prodObj;
    else DATA.products.unshift(prodObj);

    // Sync collection memberships
    DATA.collections.forEach((col) => {
      const has = col.productSlugs.includes(slug);
      const want = selectedCols.includes(col.slug);
      if (want && !has) col.productSlugs.unshift(slug);
      if (!want && has && existingIdx >= 0) col.productSlugs = col.productSlugs.filter((s) => s !== slug);
    });

    edits.products = DATA.products;
    edits.collections = DATA.collections;
    persistEdits(edits);
    state.editingProdSlug = null;
    state.prodImgUpload = "";
    toast(`"${title}" saved & published live!`);
    render();
  };

  window.duplicateGhProduct = function (slug) {
    const src = DATA.products.find((p) => p.slug === slug);
    if (!src) return;
    const copySlug = `${src.slug}-copy-${Date.now().toString().slice(-4)}`;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = "prod_" + Date.now();
    copy.slug = copySlug;
    copy.title = `${src.title} (Copy)`;
    copy.sku = `${src.sku}-COPY`;
    DATA.products.unshift(copy);
    edits.products = DATA.products;
    persistEdits(edits);
    toast("Product duplicated!");
    render();
  };

  window.deleteGhProduct = function (slug) {
    DATA.products = DATA.products.filter((p) => p.slug !== slug);
    DATA.collections.forEach((col) => { col.productSlugs = col.productSlugs.filter((s) => s !== slug); });
    edits.products = DATA.products;
    edits.collections = DATA.collections;
    persistEdits(edits);
    if (state.editingProdSlug === slug) state.editingProdSlug = null;
    toast("Product removed from catalog");
    render();
  };

  window.saveGhCollection = function (e) {
    e.preventDefault();
    const title = document.getElementById("acTitle").value.trim();
    const slug = document.getElementById("acSlug").value.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const desc = document.getElementById("acDesc").value.trim();
    const checked = Array.from(document.querySelectorAll(".acProdChk:checked")).map((el) => el.value);
    const idx = DATA.collections.findIndex((c) => c.slug === slug);
    const colObj = {
      slug,
      title,
      description: desc,
      collectionType: document.getElementById("acType").value,
      isFeatured: document.getElementById("acFeat").checked,
      heroImage: idx >= 0 ? DATA.collections[idx].heroImage : "./brand/hero-desktop.jpg",
      productSlugs: checked,
    };
    if (idx >= 0) DATA.collections[idx] = colObj;
    else DATA.collections.unshift(colObj);
    edits.collections = DATA.collections;
    persistEdits(edits);
    state.editingColSlug = null;
    toast("Collection & assigned products saved live!");
    render();
  };

  window.saveGhBlog = function (e) {
    e.preventDefault();
    const title = document.getElementById("abTitle").value.trim();
    const slug = document.getElementById("abSlug").value.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const idx = DATA.blogs.findIndex((b) => b.slug === slug);
    const blogObj = {
      slug,
      title,
      category: document.getElementById("abCat").value.trim() || "Guides",
      excerpt: document.getElementById("abExcerpt").value.trim(),
      contentHtml: document.getElementById("abHtml").value.trim(),
      featuredImage: document.getElementById("abImg").value.trim() || (idx >= 0 ? DATA.blogs[idx].featuredImage : ""),
      readingTimeMin: Math.max(2, Math.round(document.getElementById("abHtml").value.replace(/<[^>]+>/g, " ").split(/\s+/).length / 200)),
      authorName: "Uphariq Editorial",
      publishedAt: new Date().toISOString(),
    };
    if (idx >= 0) DATA.blogs[idx] = blogObj;
    else DATA.blogs.unshift(blogObj);
    edits.blogs = DATA.blogs;
    persistEdits(edits);
    state.editingBlogSlug = null;
    toast("Blog article published to Uphariq Journal!");
    render();
  };

  window.saveGhCustomer = function (e) {
    e.preventDefault();
    const email = document.getElementById("crmEmail").value.trim().toLowerCase();
    const idx = DATA.seedCustomers.findIndex((c) => c.email === email);
    const note = document.getElementById("crmNote")?.value?.trim();
    const obj = {
      email,
      firstName: document.getElementById("crmFirst").value.trim(),
      lastName: document.getElementById("crmLast").value.trim(),
      phone: document.getElementById("crmPhone").value.trim(),
      segment: document.getElementById("crmSeg").value,
      ordersCount: idx >= 0 ? DATA.seedCustomers[idx].ordersCount : 0,
      totalSpent: idx >= 0 ? DATA.seedCustomers[idx].totalSpent : 0,
      acceptsEmailMkt: document.getElementById("crmOptEmail").checked,
      acceptsWhatsappMkt: document.getElementById("crmOptWa").checked,
      notes: idx >= 0 ? [...(DATA.seedCustomers[idx].notes || []), ...(note ? [note] : [])] : (note ? [note] : []),
    };
    if (idx >= 0) DATA.seedCustomers[idx] = obj;
    else DATA.seedCustomers.unshift(obj);
    edits.customers = DATA.seedCustomers;
    persistEdits(edits);
    state.editingCustomerEmail = null;
    toast("Customer 360° CRM profile saved!");
    render();
  };

  const fullTabs = [
    ["overview", "Overview & Analytics"],
    ["products", "Products & Add Product CMS"],
    ["personalization", "Personalization & Queue"],
    ["operations", "POs, Transfers & Draft Orders"],
    ["bulk", "Bulk Editor & Metaobjects"],
    ["collections", `Smart Collections (${DATA.collections.length})`],
    ["blogs", `Blog CMS (${DATA.blogs.length})`],
    ["orders", "Orders & GST Invoices"],
    ["crm", "Customers & 360° CRM"],
    ["homepage", "Theme & Visual Customizer"],
    ["seo", "SEO, Sitemaps & Feeds"],
    ["integrations", "App & Integration Hub (18)"],
  ];

  const LS_INTG = "uphariq_gh_integrations_v1";
  const savedIntg = JSON.parse(localStorage.getItem(LS_INTG) || "{}");
  const LS_META = "uphariq_gh_metaobjects_v1";
  const defaultMeta = [
    { id: "mo_care", type: "Care Guide", title: "300 GSM Matte Laminated Frame Care", detail: "Wipe with dry microfiber cloth. Moisture-sealed engineered wood + shatterproof acrylic." },
    { id: "mo_size8", type: "Size Chart", title: "8×12 Inch Classic Frame", detail: "20.3 × 30.5 cm · 420 g · Ideal for Home Mandir, Study Desk & Gift Boxes." },
    { id: "mo_size12", type: "Size Chart", title: "12×18 Inch Gallery Frame", detail: "30.5 × 45.7 cm · 780 g · Ideal for Living Room & Office Vastu Walls." },
    { id: "mo_trust", type: "Trust Pillar", title: "Crafted & Dispatched from Jodhpur (24–48h)", detail: "Corner-protected packaging with pan-India delivery & 7-day damage replacement." },
  ];
  const metaList = JSON.parse(localStorage.getItem(LS_META) || "null") || defaultMeta;

  const GH_INTG_GUIDES = {
    razorpay: { essential: true, mins: 2, tag: "UPI · Cards · NetBanking", url: "https://dashboard.razorpay.com/app/website-app-settings/api-keys", urlLabel: "Open Razorpay API Keys ↗", copyLabel: "Webhook URL", copyVal: "https://your-domain.com/api/webhooks/payments?provider=razorpay", fields: [{ k: "keyId", l: "Key ID (rzp_test_ / rzp_live_)", p: "rzp_live_xxxxxxxxxxxx", req: true }, { k: "keySecret", l: "Key Secret", p: "Enter Key Secret", sec: true, req: true }], steps: ["Open Razorpay Dashboard → Settings → API Keys → Generate Key.", "Paste Key ID & Secret below and choose Test or Production.", "Add the Webhook URL in Razorpay Webhooks for instant order confirmation."] },
    shiprocket: { essential: true, mins: 3, tag: "Pan-India Courier + AWB + COD", url: "https://app.shiprocket.in/company-settings/api-user", urlLabel: "Create Shiprocket API User ↗", fields: [{ k: "apiEmail", l: "API User Email", p: "api@uphariq.com", req: true }, { k: "pickup", l: "Pickup Location", p: "Jodhpur Warehouse" }, { k: "apiPass", l: "API Password", p: "Enter API Password", sec: true, req: true }], steps: ["In Shiprocket → Settings → API → Create an API User.", "Enter your API User email, password, and Jodhpur pickup location.", "Click Save & Connect to activate AWB & shipping label generation."] },
    ga4: { essential: true, mins: 1, tag: "Google Analytics 4 E-Commerce", url: "https://analytics.google.com/", urlLabel: "Open GA4 Data Streams ↗", fields: [{ k: "measurementId", l: "GA4 Measurement ID", p: "G-XXXXXXXXXX", req: true }], steps: ["Open GA4 → Admin → Data Streams → Web Stream.", "Paste your G-XXXXXXXXXX Measurement ID below.", "All GA4 e-commerce events fire automatically."] },
    meta_ads: { essential: true, mins: 3, tag: "Meta Pixel + Server CAPI + Catalog", url: "https://business.facebook.com/events_manager2", urlLabel: "Open Meta Events Manager ↗", copyLabel: "Meta Product Catalog Feed", copyVal: "https://your-domain.com/api/feeds/meta-catalog", fields: [{ k: "pixelId", l: "Meta Pixel ID (15–16 digits)", p: "123456789012345", req: true }, { k: "capiToken", l: "Conversions API Token", p: "EAAB...", sec: true, req: true }], steps: ["Open Meta Events Manager → Settings → copy Pixel ID.", "Generate a Conversions API Access Token and paste below.", "Paste the Catalog Feed URL into Meta Commerce Manager."] },
    google_merchant_center: { essential: true, mins: 2, tag: "Free Google Shopping + PMax Feed", url: "https://merchants.google.com/mc/products/sources", urlLabel: "Open Google Merchant Center ↗", copyLabel: "Google Shopping XML Feed", copyVal: "https://your-domain.com/api/feeds/google-merchant", fields: [{ k: "merchantId", l: "Google Merchant ID", p: "5342198765", req: true }], steps: ["Copy the Google Shopping XML Feed URL below.", "Add it as a Scheduled Fetch data source inside Google Merchant Center.", "Enter your numeric Merchant ID below to enable sync tracking."] },
    whatsapp: { essential: true, mins: 3, tag: "Order Alerts · COD Confirm · Recovery", url: "https://developers.facebook.com/apps/", urlLabel: "Open WhatsApp Cloud API ↗", fields: [{ k: "phoneId", l: "Phone Number ID", p: "109283746512345", req: true }, { k: "token", l: "Permanent Access Token", p: "EAAG...", sec: true, req: true }], steps: ["Open Meta Developers → WhatsApp → API Setup.", "Copy Phone Number ID and Permanent System Token.", "Enables opt-in order, tracking, and cart recovery WhatsApp alerts."] },
  };

  window.applySmartColRule = function () {
    const maxP = Number(document.getElementById("srMaxPrice")?.value || 0);
    const kw = (document.getElementById("srTag")?.value || "").trim().toLowerCase();
    const onlyBest = Boolean(document.getElementById("srBest")?.checked);
    let count = 0;
    document.querySelectorAll(".acProdChk").forEach((el) => {
      const prod = DATA.products.find((p) => p.slug === el.value);
      if (!prod) return;
      const minP = Math.min(...prod.variants.map((v) => v.price));
      let match = true;
      if (maxP > 0 && minP > maxP) match = false;
      if (onlyBest && !prod.isBestSeller) match = false;
      if (kw && !`${prod.title} ${(prod.tags || []).join(" ")} ${prod.category?.name || ""}`.toLowerCase().includes(kw)) match = false;
      el.checked = match;
      if (match) count += 1;
    });
    toast(`Smart Collection Rule matched ${count} products!`);
  };

  window.saveGhBulkSpreadsheet = function () {
    let updated = 0;
    DATA.products.forEach((p, idx) => {
      const tEl = document.getElementById(`bkT_${idx}`);
      const pEl = document.getElementById(`bkP_${idx}`);
      const mEl = document.getElementById(`bkM_${idx}`);
      const sEl = document.getElementById(`bkS_${idx}`);
      const bEl = document.getElementById(`bkB_${idx}`);
      if (!tEl) return;
      p.title = tEl.value.trim() || p.title;
      const np = Number(pEl.value || p.salePrice || p.regularPrice);
      const nm = Number(mEl.value || p.regularPrice);
      const ns = Math.max(0, Number(sEl.value || 0));
      p.salePrice = np;
      p.regularPrice = Math.max(nm, np);
      p.isBestSeller = bEl.checked;
      if (p.variants[0]) { p.variants[0].price = np; p.variants[0].stockQuantity = ns; }
      updated += 1;
    });
    edits.products = DATA.products;
    persistEdits(edits);
    toast(`Bulk saved ${updated} products live!`);
    render();
  };

  window.saveGhMetaobject = function (e) {
    e.preventDefault();
    const next = [...metaList];
    next.unshift({
      id: "mo_" + Date.now(),
      type: document.getElementById("moType").value,
      title: document.getElementById("moTitle").value.trim(),
      detail: document.getElementById("moDetail").value.trim(),
    });
    localStorage.setItem(LS_META, JSON.stringify(next));
    toast("Shopify Metaobject block saved!");
    render();
  };

  window.deleteGhMetaobject = function (id) {
    const next = metaList.filter((m) => m.id !== id);
    localStorage.setItem(LS_META, JSON.stringify(next));
    toast("Metaobject removed");
    render();
  };

  window.saveGhIntegration = function (key, action) {
    const guide = GH_INTG_GUIDES[key] || { fields: [{ k: "publicId", l: "Account / App ID", req: true }, { k: "secret", l: "API Secret", sec: true }] };
    if (action === "disconnect") {
      delete savedIntg[key];
      localStorage.setItem(LS_INTG, JSON.stringify(savedIntg));
      state.activeIntgKey = null;
      toast("Integration disconnected");
      render();
      return;
    }
    const vals = {};
    for (const f of guide.fields) {
      const v = (document.getElementById(`igf_${f.k}`)?.value || "").trim();
      if (f.req && !v && !savedIntg[key]?.vals?.[f.k]) {
        toast(`Please fill required field: ${f.l}`);
        return;
      }
      vals[f.k] = v || savedIntg[key]?.vals?.[f.k] || "";
    }
    const mode = document.getElementById("igMode")?.value || "TEST";
    savedIntg[key] = { connected: true, mode, vals, updatedAt: new Date().toISOString() };
    localStorage.setItem(LS_INTG, JSON.stringify(savedIntg));
    state.activeIntgKey = null;
    toast(`Connected (${mode})! Settings saved.`);
    render();
  };

  const ic = window.ic || (() => "");
  let body = "";
  if (state.adminTab === "overview") {
    body = `
      <div class="kpi-grid">
        <div class="card"><div style="font-size:12px;color:#797068;">Total Revenue</div><div style="font-size:26px;font-weight:700;">${fmtInr(rev)}</div></div>
        <div class="card"><div style="font-size:12px;color:#797068;">Total Orders</div><div style="font-size:26px;font-weight:700;">${allOrders.length}</div></div>
        <div class="card"><div style="font-size:12px;color:#797068;">Active Products</div><div style="font-size:26px;font-weight:700;">${DATA.products.length}</div></div>
        <div class="card"><div style="font-size:12px;color:#797068;">Apps Connected</div><div style="font-size:26px;font-weight:700;">${Object.values(savedIntg).filter((x) => x.connected).length} / ${DATA.integrations.length}</div></div>
      </div>
      <div class="card" style="margin-bottom:20px;">
        <h3 style="margin-bottom:12px;">Shopify CMS, Bulk Editor &amp; 1-Click Integration Quick Actions</h3>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button class="btn-primary" onclick="state.adminTab='products';state.editingProdSlug=null;render();">+ Add New Product</button>
          <button class="btn-outline" onclick="state.adminTab='integrations';render();">${ic("zap", 13)} Connect Razorpay / Shiprocket / Meta</button>
          <button class="btn-outline" onclick="state.adminTab='bulk';render();">Bulk Price/Stock Editor &amp; Metaobjects</button>
          <button class="btn-outline" onclick="state.adminTab='collections';state.editingColSlug=null;render();">+ Smart Collection</button>
          <button class="btn-outline" onclick="state.adminTab='blogs';state.editingBlogSlug=null;render();">+ Write Blog</button>
          <button class="btn-outline" onclick="state.adminTab='homepage';render();">Visual Theme Customizer</button>
        </div>
      </div>
      <div class="card">
        <h3 style="margin-bottom:12px;">Recent Store Orders</h3>
        <table class="data-table"><thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Status</th><th>Total</th></tr></thead><tbody>
        ${allOrders.map((o) => `<tr><td><a href="#/order/${esc(o.orderNumber)}" style="text-decoration:underline;font-weight:600;">${esc(o.orderNumber)}</a></td><td>${esc(o.guestEmail)}</td><td>${esc(o.shippingAddress?.city || "India")}</td><td>${esc(o.status)}</td><td><strong>${fmtInr(o.grandTotal)}</strong></td></tr>`).join("")}
        </tbody></table>
      </div>`;
  } else if (state.adminTab === "products") {
    const ep = state.editingProdSlug ? DATA.products.find((p) => p.slug === state.editingProdSlug) : null;
    const previewImg = state.prodImgUpload || ep?.media[0]?.url || "./brand/hero-desktop.jpg";
    const variantsStr = ep?.variants?.length ? ep.variants.map((v) => `${v.title}:${v.price}`).join(", ") : "8x12 inch:599, 12x18 inch:899";
    body = `
      <form onsubmit="saveGhProduct(event)" class="card" style="margin-bottom:18px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <p class="eyebrow" style="margin-bottom:2px;">Shopify Product Editor</p>
            <h3>${ep ? "Edit Product: " + esc(ep.title.slice(0, 50)) : "+ Add New Product to Live Storefront"}</h3>
          </div>
          ${ep ? `<button type="button" class="pill-btn" onclick="state.editingProdSlug=null;state.prodImgUpload='';render();">+ New Product Instead</button>` : ""}
        </div>
        <div class="grid-3" style="gap:10px;">
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Product Title *<input required id="apTitle" class="input" oninput="autoFillProdSlug(this.value)" placeholder="e.g. Shree Ganesh Gold Foil Frame" value="${esc(ep?.title || "")}" /></label>
          <label style="font-size:11px;font-weight:600;color:#5b534b;">URL Handle (auto)<input id="apSlug" class="input" placeholder="shree-ganesh-gold-foil-frame" value="${esc(ep?.slug || "")}" /></label>
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Category<select id="apCat" class="select">${DATA.categories.map((c) => `<option value="${esc(c.slug)}" ${ep?.category?.slug === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
        </div>
        <div class="grid-4" style="gap:10px;">
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Sale Price (₹) *<input required id="apPrice" type="number" class="input" value="${esc(ep ? (ep.variants[0]?.price || ep.regularPrice) : 599)}" /></label>
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Compare-at MRP (₹)<input id="apMrp" type="number" class="input" value="${esc(ep?.regularPrice || 799)}" /></label>
          <label style="font-size:11px;font-weight:600;color:#5b534b;">SKU Code<input id="apSku" class="input" placeholder="UPH-NEW-01" value="${esc(ep?.sku || "")}" /></label>
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Stock Qty<input id="apStock" type="number" class="input" value="${esc(ep?.variants[0]?.stockQuantity ?? 30)}" /></label>
        </div>
        <div class="grid-2" style="gap:12px;align-items:center;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label style="font-size:11px;font-weight:600;color:#5b534b;">Upload Product Image (Phone / PC)<input type="file" accept="image/*" class="input" onchange="handleProdImgFile(this)" /></label>
            <label style="font-size:11px;font-weight:600;color:#5b534b;">Or Paste Image URL<input id="apImg" class="input" placeholder="https://... or ./brand/hero-desktop.jpg" value="${esc(state.prodImgUpload || ep?.media[0]?.url || "")}" /></label>
          </div>
          <div style="display:flex;align-items:center;gap:12px;background:var(--linen);padding:10px;border-radius:12px;border:1px solid var(--border);">
            <img id="apImgPreview" src="${esc(previewImg)}" style="width:72px;height:72px;border-radius:10px;object-fit:cover;border:1px solid var(--border);" />
            <div style="font-size:12px;color:#5b534b;">
              <strong>Live Media Preview</strong>
              <div style="margin-top:4px;"><label><input type="checkbox" id="apBest" ${ep?.isBestSeller ? "checked" : ""} /> Show Best Seller Badge</label></div>
            </div>
          </div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Sizes / Variants (format: Size:Price) <button type="button" style="border:none;background:none;color:var(--accent);text-decoration:underline;font-size:11px;" onclick="document.getElementById('apVariants').value='8x12 Black:599, 8x12 Teak:649, 12x18 Black:849, 12x18 Teak:899';toast('4 Size x Finish matrix generated!');">${ic("zap", 11)} Auto-Matrix</button><input id="apVariants" class="input" value="${esc(variantsStr)}" /></label>
          <label style="font-size:11px;font-weight:600;color:#5b534b;">Product Tags (comma separated)<input id="apTags" class="input" value="${esc((ep?.tags || ["Uphariq", "Wall Frame"]).join(", "))}" /></label>
        </div>
        <label style="font-size:11px;font-weight:600;color:#5b534b;">Short Summary<input id="apShort" class="input" placeholder="Museum-grade 300 GSM matte wall frame handcrafted in Jodhpur." value="${esc(ep?.shortDescription || "")}" /></label>
        <label style="font-size:11px;font-weight:600;color:#5b534b;">Full Product Description (HTML / Text)<textarea id="apDesc" rows="3" class="textarea" placeholder="Full product story, dimensions, and gifting details...">${esc(ep?.descriptionHtml || "")}</textarea></label>
        <div>
          <p style="font-size:11px;font-weight:600;color:#5b534b;margin-bottom:6px;">Assign to Collections</p>
          <div style="max-height:110px;overflow-y:auto;border:1px solid var(--border);border-radius:10px;padding:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11.5px;">
            ${DATA.collections.slice(0, 15).map((col) => `<label style="display:flex;gap:5px;align-items:center;"><input type="checkbox" class="apColChk" value="${esc(col.slug)}" ${ep && col.productSlugs.includes(ep.slug) ? "checked" : ""} /> ${esc(col.title.slice(0, 26))}</label>`).join("")}
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="submit" class="btn-primary">${ep ? "Update Product Live" : "+ Publish New Product Live"}</button>
          <button type="button" class="btn-outline" onclick="exportCatalogCsv()">Export Catalog CSV</button>
        </div>
      </form>
      <div class="card" style="overflow-x:auto;">
        <h3 style="margin-bottom:12px;">Live Catalog (${DATA.products.length} Products)</h3>
        <table class="data-table"><thead><tr><th>Product</th><th>Price</th><th>Variants</th><th>Actions</th></tr></thead><tbody>
        ${DATA.products.map((p) => `<tr><td style="display:flex;align-items:center;gap:10px;"><img src="${esc(p.media[0]?.url || "./brand/hero-desktop.jpg")}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;" /><a href="#/product/${esc(p.slug)}" style="font-weight:600;">${esc(p.title.slice(0, 56))}</a></td><td>${fmtInr(p.variants[0]?.price || p.regularPrice)}</td><td>${p.variants.length}</td><td style="white-space:nowrap;"><button class="pill-btn" onclick="state.editingProdSlug='${esc(p.slug)}';state.prodImgUpload='';render();window.scrollTo(0,0);">Edit</button> <button class="pill-btn" onclick="duplicateGhProduct('${esc(p.slug)}')">Copy</button> <button class="pill-btn" style="color:#b91c1c;" onclick="deleteGhProduct('${esc(p.slug)}')">Del</button></td></tr>`).join("")}
        </tbody></table>
      </div>`;
  } else if (state.adminTab === "personalization") {
    body = typeof window.renderGhAdminPersonalization === "function" ? window.renderGhAdminPersonalization() : "";
  } else if (state.adminTab === "operations") {
    body = typeof window.renderGhAdminOperations === "function" ? window.renderGhAdminOperations() : "";
  } else if (state.adminTab === "bulk") {
    body = `
      <div class="card" style="margin-bottom:20px;overflow-x:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <p class="eyebrow" style="margin-bottom:2px;">Shopify Bulk Spreadsheet Editor</p>
            <h3>Edit Prices, MRPs, Stock &amp; Best Seller Badges in Bulk</h3>
          </div>
          <button class="btn-primary" onclick="saveGhBulkSpreadsheet()">Save All Bulk Changes Live</button>
        </div>
        <table class="data-table">
          <thead><tr><th>Product Title</th><th>Sale ₹</th><th>MRP ₹</th><th>Stock</th><th>Best Seller</th></tr></thead>
          <tbody>
            ${DATA.products.slice(0, 15).map((p, idx) => `<tr>
              <td><input id="bkT_${idx}" class="input" value="${esc(p.title)}" style="min-width:220px;" /></td>
              <td><input id="bkP_${idx}" type="number" class="input" value="${p.variants[0]?.price || p.regularPrice}" style="width:90px;" /></td>
              <td><input id="bkM_${idx}" type="number" class="input" value="${p.regularPrice}" style="width:90px;" /></td>
              <td><input id="bkS_${idx}" type="number" class="input" value="${p.variants[0]?.stockQuantity ?? 25}" style="width:76px;" /></td>
              <td style="text-align:center;"><input id="bkB_${idx}" type="checkbox" ${p.isBestSeller ? "checked" : ""} /></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <p class="eyebrow" style="margin-bottom:2px;">Shopify Metaobjects CMS</p>
          <h3>Reusable Structured Content Blocks (Care Guides, Size Charts, Trust Pillars)</h3>
        </div>
        <form onsubmit="saveGhMetaobject(event)" style="display:grid;grid-template-columns:160px 1fr 1.5fr auto;gap:8px;align-items:center;">
          <select id="moType" class="select"><option>Care Guide</option><option>Size Chart</option><option>Trust Pillar</option><option>Promo Strip</option><option>Artisan Story</option></select>
          <input required id="moTitle" class="input" placeholder="Block Title *" />
          <input required id="moDetail" class="input" placeholder="Reusable structured content *" />
          <button type="submit" class="btn-primary" style="padding:10px 16px;">+ Add Block</button>
        </form>
        <table class="data-table"><thead><tr><th>Type</th><th>Title</th><th>Content</th><th>Del</th></tr></thead><tbody>
          ${metaList.map((m) => `<tr><td><span class="badge-save">${esc(m.type)}</span></td><td><strong>${esc(m.title)}</strong></td><td style="font-size:12px;color:#5b534b;">${esc(m.detail)}</td><td><button class="pill-btn" style="color:#b91c1c;" onclick="deleteGhMetaobject('${esc(m.id)}')">Del</button></td></tr>`).join("")}
        </tbody></table>
      </div>`;
  } else if (state.adminTab === "collections") {
    const ec = state.editingColSlug ? DATA.collections.find((c) => c.slug === state.editingColSlug) : null;
    body = `
      <form onsubmit="saveGhCollection(event)" class="card" style="margin-bottom:18px;display:flex;flex-direction:column;gap:10px;">
        <h3>${ec ? "Edit Collection: " + esc(ec.title) : "Create Manual or Smart Collection"}</h3>
        <div class="grid-3" style="gap:10px;">
          <input required id="acTitle" class="input" placeholder="Collection Title *" value="${esc(ec?.title || "")}" />
          <input id="acSlug" class="input" placeholder="Slug (auto)" value="${esc(ec?.slug || "")}" />
          <select id="acType" class="select">${["CURATED", "OCCASION", "RECIPIENT", "BUDGET", "PERSONALIZED"].map((t) => `<option value="${t}" ${ec?.collectionType === t ? "selected" : ""}>${t}</option>`).join("")}</select>
        </div>
        <textarea id="acDesc" rows="2" class="textarea" placeholder="Collection Description">${esc(ec?.description || "")}</textarea>
        <div style="background:#f7f2eb;border:1px solid #e3d6c6;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong style="font-size:12px;">${ic("zap", 13)} Shopify Smart Collection Auto-Rules</strong>
            <button type="button" class="pill-btn" style="background:var(--ink);color:#fff;" onclick="applySmartColRule()">Apply Smart Rule</button>
          </div>
          <div class="grid-3" style="gap:8px;align-items:center;">
            <input id="srMaxPrice" type="number" class="input" placeholder="Max Price ₹ (e.g. 500)" />
            <input id="srTag" class="input" placeholder="Tag / Keyword (e.g. pooja, krishna)" />
            <label style="font-size:12px;"><input type="checkbox" id="srBest" /> Best Sellers only</label>
          </div>
        </div>
        <label style="font-size:12px;"><input type="checkbox" id="acFeat" ${ec?.isFeatured ? "checked" : ""} /> Featured on Homepage</label>
        <div style="max-height:160px;overflow-y:auto;border:1px solid var(--border);border-radius:10px;padding:10px;display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:12px;">
          ${DATA.products.map((p) => `<label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" class="acProdChk" value="${esc(p.slug)}" ${ec?.productSlugs?.includes(p.slug) ? "checked" : ""} /> ${esc(p.title.slice(0, 42))}</label>`).join("")}
        </div>
        <button type="submit" class="btn-primary" style="align-self:flex-start;">Save Collection &amp; Products</button>
      </form>
      <div class="card" style="overflow-x:auto;">
        <table class="data-table"><thead><tr><th>Collection</th><th>Type</th><th>Products</th><th>Edit</th></tr></thead><tbody>
        ${DATA.collections.map((c) => `<tr><td><strong>${esc(c.title)}</strong></td><td>${esc(c.collectionType || "CURATED")}</td><td>${c.productSlugs.length}</td><td><button class="pill-btn" onclick="state.editingColSlug='${esc(c.slug)}';render();">Edit &amp; Assign</button></td></tr>`).join("")}
        </tbody></table>
      </div>`;
  } else if (state.adminTab === "blogs") {
    const eb = state.editingBlogSlug ? DATA.blogs.find((b) => b.slug === state.editingBlogSlug) : null;
    body = `
      <form onsubmit="saveGhBlog(event)" class="card" style="margin-bottom:18px;display:flex;flex-direction:column;gap:10px;">
        <h3>${eb ? "Edit Blog Post" : "Write New Uphariq Journal Article"}</h3>
        <div class="grid-3" style="gap:10px;">
          <input required id="abTitle" class="input" placeholder="Article Headline *" value="${esc(eb?.title || "")}" />
          <input id="abSlug" class="input" placeholder="URL Slug (auto)" value="${esc(eb?.slug || "")}" />
          <input id="abCat" class="input" placeholder="Category" value="${esc(eb?.category || "Devotional & Spiritual Guides")}" />
        </div>
        <input id="abImg" class="input" placeholder="Featured Image URL" value="${esc(eb?.featuredImage || "")}" />
        <input id="abExcerpt" class="input" placeholder="Short Meta Description / Excerpt" value="${esc(eb?.excerpt || "")}" />
        <textarea required id="abHtml" rows="5" class="textarea" placeholder="Article HTML Content">${esc(eb?.contentHtml || "<p>Write your guide here...</p>")}</textarea>
        <button type="submit" class="btn-primary" style="align-self:flex-start;">Publish Article Live</button>
      </form>
      <div class="card"><table class="data-table"><thead><tr><th>Article</th><th>Category</th><th>Edit</th></tr></thead><tbody>
        ${DATA.blogs.map((b) => `<tr><td><a href="#/blog/${esc(b.slug)}" style="font-weight:600;">${esc(b.title)}</a></td><td>${esc(b.category)}</td><td><button class="pill-btn" onclick="state.editingBlogSlug='${esc(b.slug)}';render();">Edit</button></td></tr>`).join("")}
      </tbody></table></div>`;
  } else if (state.adminTab === "orders") {
    body = `<div class="card"><h3 style="margin-bottom:12px;">Order Management &amp; GST Invoices</h3><table class="data-table"><thead><tr><th>Order #</th><th>Email</th><th>Payment</th><th>Total</th><th>Receipt</th></tr></thead><tbody>${allOrders.map((o) => `<tr><td><strong>${esc(o.orderNumber)}</strong></td><td>${esc(o.guestEmail)}</td><td>${esc(o.paymentMethod)} (${esc(o.paymentStatus)})</td><td>${fmtInr(o.grandTotal)}</td><td><a href="#/order/${esc(o.orderNumber)}" class="pill-btn">View Invoice</a></td></tr>`).join("")}</tbody></table></div>`;
  } else if (state.adminTab === "crm") {
    const ecu = state.editingCustomerEmail ? DATA.seedCustomers.find((c) => c.email === state.editingCustomerEmail) : null;
    body = `
      <form onsubmit="saveGhCustomer(event)" class="card" style="margin-bottom:18px;display:flex;flex-direction:column;gap:10px;">
        <h3>${ecu ? "Customer 360° Profile: " + esc(ecu.firstName) : "Add Customer to CRM"}</h3>
        <div class="grid-4" style="gap:10px;">
          <input required id="crmFirst" class="input" placeholder="First Name *" value="${esc(ecu?.firstName || "")}" />
          <input id="crmLast" class="input" placeholder="Last Name" value="${esc(ecu?.lastName || "")}" />
          <input required type="email" id="crmEmail" class="input" placeholder="Email *" value="${esc(ecu?.email || "")}" />
          <input id="crmPhone" class="input" placeholder="Phone (+91)" value="${esc(ecu?.phone || "")}" />
        </div>
        <div class="grid-3" style="gap:10px;align-items:center;">
          <select id="crmSeg" class="select">${["NEW", "REPEAT", "HIGH_VALUE", "VIP", "INACTIVE"].map((s) => `<option value="${s}" ${ecu?.segment === s ? "selected" : ""}>Segment: ${s}</option>`).join("")}</select>
          <input id="crmNote" class="input" placeholder="Add Support / CRM Timeline Note" />
          <div style="font-size:12px;display:flex;gap:12px;">
            <label><input type="checkbox" id="crmOptEmail" ${ecu?.acceptsEmailMkt !== false ? "checked" : ""} /> Email Opt-in</label>
            <label><input type="checkbox" id="crmOptWa" ${ecu?.acceptsWhatsappMkt ? "checked" : ""} /> WhatsApp</label>
          </div>
        </div>
        ${ecu?.notes?.length ? `<div style="font-size:12px;background:var(--linen);padding:10px;border-radius:10px;"><strong>CRM Notes:</strong> ${ecu.notes.map((n) => `<div>• ${esc(n)}</div>`).join("")}</div>` : ""}
        <button type="submit" class="btn-primary" style="align-self:flex-start;">Save Customer CRM</button>
      </form>
      <div class="card"><h3 style="margin-bottom:12px;">Customer CRM Directory (${DATA.seedCustomers.length})</h3><table class="data-table"><thead><tr><th>Customer</th><th>Segment</th><th>Orders</th><th>LTV</th><th>360°</th></tr></thead><tbody>${DATA.seedCustomers.map((c) => `<tr><td><strong>${esc(c.firstName)} ${esc(c.lastName || "")}</strong><div style="font-size:11px;color:#797068;">${esc(c.email)}</div></td><td>${esc(c.segment)}</td><td>${c.ordersCount}</td><td>${fmtInr(c.totalSpent)}</td><td><button class="pill-btn" onclick="state.editingCustomerEmail='${esc(c.email)}';render();">Edit / Notes</button></td></tr>`).join("")}</tbody></table></div>`;
  } else if (state.adminTab === "homepage") {
    body = `
      <div class="grid-2" style="gap:18px;align-items:start;">
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <p class="eyebrow" style="margin-bottom:0;">Online Store 2.0 Visual Customizer</p>
          <h3>Homepage Banners, Offer Bar &amp; CTAs</h3>
          <label style="font-size:12px;font-weight:600;">Announcement Bar Text<input id="cmsAnn" class="input" value="${esc(cmsOverride.announcement || DATA.sections[0]?.title || "")}" /></label>
          <label style="font-size:12px;font-weight:600;">Hero Headline<input id="cmsHeroT" class="input" value="${esc(cmsOverride.heroTitle || DATA.sections[1]?.title || "")}" /></label>
          <label style="font-size:12px;font-weight:600;">Hero Subtitle<textarea id="cmsHeroS" rows="3" class="textarea">${esc(cmsOverride.heroSubtitle || DATA.sections[1]?.subtitle || "")}</textarea></label>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button class="btn-primary" onclick="localStorage.setItem('${LS_CMS}',JSON.stringify({announcement:document.getElementById('cmsAnn').value,heroTitle:document.getElementById('cmsHeroT').value,heroSubtitle:document.getElementById('cmsHeroS').value}));toast('Homepage published live!');render();">Publish Theme Live</button>
            <a href="#/" class="btn-outline">Open Full Live Storefront →</a>
          </div>
        </div>
        <div class="card" style="padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:12px;">
            <strong>Live Storefront Preview</strong>
            <span style="color:#797068;">Updates instantly on Publish</span>
          </div>
          <iframe src="./#/" style="width:100%;height:420px;border:1px solid var(--border);border-radius:12px;background:#fff;"></iframe>
        </div>
      </div>`;
  } else if (state.adminTab === "seo") {
    body = `
      <div class="card" style="display:flex;flex-direction:column;gap:14px;">
        <h3>Technical SEO, Sitemaps &amp; AI Discovery</h3>
        <p style="font-size:13px;color:var(--green);">${ic("check", 14)} SEO Health Score: <strong>98/100</strong> · ${DATA.products.length} indexable products · ${DATA.collections.length} collections · ${DATA.blogs.length} published guides</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <a href="./sitemap.xml" target="_blank" class="pill-btn">sitemap.xml ↗</a>
          <a href="./robots.txt" target="_blank" class="pill-btn">robots.txt ↗</a>
          <a href="./llms.txt" target="_blank" class="pill-btn">llms.txt ↗</a>
          <a href="https://github.com/growthlavya-code/uphariq" target="_blank" class="pill-btn">Full Postgres + Google Merchant XML Repo ↗</a>
        </div>
      </div>`;
  } else if (state.adminTab === "integrations") {
    const essKeys = Object.keys(GH_INTG_GUIDES);
    const essDone = essKeys.filter((k) => savedIntg[k]?.connected).length;
    const activeIt = state.activeIntgKey ? DATA.integrations.find((x) => x.key === state.activeIntgKey) : null;
    const activeGuide = activeIt ? (GH_INTG_GUIDES[activeIt.key] || { mins: 2, tag: activeIt.category, url: "https://github.com/growthlavya-code/uphariq", urlLabel: "Setup Docs ↗", fields: [{ k: "publicId", l: "Public Account / Pixel ID", p: "Enter ID", req: true }, { k: "secret", l: "API Secret / Token", p: "Enter secret", sec: true }], steps: ["Copy your API credentials from the provider dashboard.", "Paste them below and click Save & Connect."] }) : null;
    const activeSaved = activeIt ? savedIntg[activeIt.key] : null;
    body = `
      <div class="card" style="background:var(--ink);color:var(--bg);margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <p class="eyebrow" style="color:var(--gold);margin-bottom:4px;">${ic("zap", 13)} Guided 1-Click Integration Hub</p>
            <h2 style="font-size:20px;">Connect India D2C Stack in Minutes — Zero Developer Needed</h2>
            <p style="font-size:12.5px;color:#cfc5ba;">Click any essential app below for direct API-key links, 1-click Webhook/Feed copy &amp; instant validation.</p>
          </div>
          <div style="background:#332e2a;border:1px solid #4a433d;border-radius:14px;padding:10px 16px;text-align:right;">
            <div style="font-size:10px;color:var(--gold);text-transform:uppercase;letter-spacing:.1em;">India Launch Stack</div>
            <div style="font-size:20px;font-weight:700;">${essDone}/6 <span style="font-size:12px;font-weight:400;color:#cfc5ba;">Connected</span></div>
          </div>
        </div>
        <div class="grid-3" style="gap:10px;">
          ${essKeys.map((k) => {
            const it = DATA.integrations.find((x) => x.key === k);
            const st = savedIntg[k];
            if (!it) return "";
            return `<button onclick="state.activeIntgKey='${esc(k)}';render();" style="text-align:left;padding:12px;border-radius:14px;border:1px solid ${st?.connected ? "#4c9a64" : "#453e38"};background:${st?.connected ? "rgba(44,94,59,.3)" : "#2e2a26"};color:#fff;">
              <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--gold);margin-bottom:4px;"><span>~${GH_INTG_GUIDES[k].mins} min</span><span>${st?.connected ? `${ic("check", 11)} Connected` : "Setup →"}</span></div>
              <div style="font-weight:700;font-size:13px;">${esc(it.name)}</div>
              <div style="font-size:11px;color:#cfc5ba;margin-top:2px;">${esc(GH_INTG_GUIDES[k].tag)}</div>
            </button>`;
          }).join("")}
        </div>
      </div>

      ${activeIt && activeGuide ? `
        <div class="card" style="border:2px solid var(--accent);margin-bottom:20px;display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <p class="eyebrow" style="margin-bottom:2px;">Guided Setup Wizard · ~${activeGuide.mins} Min</p>
              <h3>${esc(activeIt.name)}</h3>
            </div>
            <div style="display:flex;gap:8px;">
              <a href="${esc(activeGuide.url)}" target="_blank" class="btn-primary" style="padding:8px 14px;font-size:12px;">${esc(activeGuide.urlLabel)}</a>
              <button class="pill-btn" onclick="state.activeIntgKey=null;render();">${ic("close", 12)} Close</button>
            </div>
          </div>
          <ol style="margin-left:18px;font-size:12.5px;color:#443e38;line-height:1.7;background:#f7f2eb;padding:12px 16px 12px 28px;border-radius:12px;">
            ${activeGuide.steps.map((s) => `<li>${esc(s)}</li>`).join("")}
          </ol>
          ${activeGuide.copyVal ? `<div style="display:flex;gap:8px;align-items:center;"><input readonly class="input" value="${esc(activeGuide.copyVal)}" /><button type="button" class="pill-btn" onclick="navigator.clipboard?.writeText('${esc(activeGuide.copyVal)}');toast('${esc(activeGuide.copyLabel)} copied!');">Copy ${esc(activeGuide.copyLabel)}</button></div>` : ""}
          <div class="grid-3" style="gap:10px;">
            ${activeGuide.fields.map((f) => `<label style="font-size:11.5px;font-weight:600;color:#5b534b;">${esc(f.l)}${f.req ? " *" : ""}<input id="igf_${esc(f.k)}" type="${f.sec ? "password" : "text"}" class="input" placeholder="${esc(f.p || "")}" value="${esc(f.sec ? "" : (activeSaved?.vals?.[f.k] || ""))}" /></label>`).join("")}
            <label style="font-size:11.5px;font-weight:600;color:#5b534b;">Mode<select id="igMode" class="select"><option value="TEST" ${activeSaved?.mode !== "PRODUCTION" ? "selected" : ""}>Test / Sandbox</option><option value="PRODUCTION" ${activeSaved?.mode === "PRODUCTION" ? "selected" : ""}>Live Production</option></select></label>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            ${activeSaved?.connected ? `<button class="pill-btn" style="color:#b91c1c;" onclick="saveGhIntegration('${esc(activeIt.key)}','disconnect')">Disconnect App</button>` : `<span style="font-size:11px;color:#797068;">In full Next.js deployment, secrets encrypt with AES-256-GCM on PostgreSQL server.</span>`}
            <button class="btn-primary" onclick="saveGhIntegration('${esc(activeIt.key)}','connect')">${ic("check", 13)} Save &amp; Connect ${esc(activeIt.name)}</button>
          </div>
        </div>` : ""}

      <div class="grid-3" style="gap:14px;">
        ${DATA.integrations.map((it) => {
          const st = savedIntg[it.key];
          const g = GH_INTG_GUIDES[it.key];
          return `<div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
                <div>
                  <span style="font-size:10px;font-weight:700;color:var(--accent);text-transform:uppercase;">${esc(it.category)}${g ? ` · ~${g.mins}m` : ""}</span>
                  <h4 style="font-size:14px;margin-top:2px;">${esc(it.name)}</h4>
                </div>
                <span class="badge-save" style="background:${st?.connected ? "#2c5e3b" : "var(--linen)"};color:${st?.connected ? "#fff" : "#5b534b"};">${st?.connected ? `Connected (${st.mode})` : "Ready"}</span>
              </div>
              <p style="font-size:12px;color:#5b534b;">${esc(it.description)}</p>
            </div>
            <button class="${st?.connected ? "btn-outline" : "btn-primary"}" style="padding:8px 14px;font-size:12px;" onclick="state.activeIntgKey='${esc(it.key)}';render();window.scrollTo(0,0);">${st?.connected ? "Manage Settings" : "Guided Setup →"}</button>
          </div>`;
        }).join("")}
      </div>`;
  }

  return `
    <div class="admin-layout">
      <aside class="admin-side">
        <p class="eyebrow" style="padding:4px 10px;">Uphariq Shopify Admin</p>
        ${fullTabs.map(([id, label]) => `<button class="admin-tab ${state.adminTab === id ? "active" : ""}" onclick="state.adminTab='${id}';render();">${esc(label)}</button>`).join("")}
      </aside>
      <div style="padding:28px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:20px;">
          <h1 style="font-size:22px;">${esc(fullTabs.find((t) => t[0] === state.adminTab)?.[1] || "Admin")}</h1>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="btn-primary" style="padding:8px 16px;font-size:12.5px;" onclick="state.adminTab='products';state.editingProdSlug=null;state.prodImgUpload='';render();">+ Add Product</button>
            <button class="pill-btn" onclick="state.adminTab='integrations';render();">${ic("zap", 12)} Integrations</button>
            <a href="#/" class="pill-btn">${ic("arrowLeft", 12)} Storefront</a>
          </div>
        </div>
        ${body}
      </div>
    </div>
  `;
}

window.exportCatalogCsv = function () {
  const header = "SKU,Title,Variant,PriceINR,Stock\n";
  const rows = DATA.products.flatMap((p) => p.variants.map((v) => `"${v.sku}","${p.title.replace(/"/g, '""')}","${v.title}",${v.price},${v.stockQuantity}`)).join("\n");
  const blob = new Blob([header + rows], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "uphariq-catalog.csv";
  a.click();
  toast("Catalog CSV downloaded");
};

function renderCartDrawer() {
  if (!state.cartOpen) return "";
  const c = calcCart();
  const rem = Math.max(0, 499 - (c.subtotal - c.discountTotal));
  const t = getOfferTimerParts();
  return `
    <div class="overlay no-print" onclick="if(event.target===this){state.cartOpen=false;render();}">
      <div class="drawer">
        <div class="drawer-head">
          <strong>Your Uphariq Bag (${c.totalQty})</strong>
          <button class="icon-btn" onclick="state.cartOpen=false;render();" aria-label="Close bag">${ic("close", 16)}</button>
        </div>
        <div style="background:var(--linen);padding:10px 20px;font-size:12px;border-bottom:1px solid var(--border);">
          ${rem === 0 && c.totalQty > 0 ? `<span style="color:var(--green);font-weight:600;display:inline-flex;align-items:center;gap:5px;">${ic("check", 13)} You unlocked FREE pan-India shipping!</span>` : `Add <strong>${fmtInr(rem)}</strong> more for FREE shipping`}
        </div>
        ${!t.expired ? `
        <div style="padding:10px 16px;background:linear-gradient(135deg,#fff1f2,#ffe4e6);border-bottom:2px solid #e11d48;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="font-size:11.5px;font-weight:700;color:#881337;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="offer-ending-tag" style="display:inline-flex;align-items:center;gap:4px;">${ic("flame", 12)} OFFER ENDING</span>
            <span>Use <strong>WELCOME10</strong> (10% OFF)</span>
          </div>
          <div class="offer-timer-box" style="font-size:12px;">
            <span class="offer-timer-tile" style="padding:3px 7px;min-width:34px;font-size:12px;"><span class="uphariq-timer-mm">${t.mm}</span>m</span>
            <span style="color:#be123c;font-weight:800;">:</span>
            <span class="offer-timer-tile" style="padding:3px 7px;min-width:34px;font-size:12px;"><span class="uphariq-timer-ss">${t.ss}</span>s</span>
          </div>
        </div>` : ""}
        <div class="drawer-body">
          ${c.items.length === 0 ? `<p style="text-align:center;color:#797068;margin-top:40px;">Your shopping bag is empty.</p>` : c.items.map((item, idx) => `
            <div class="card" style="padding:12px;display:flex;gap:12px;">
              <img src="${esc((window.optImg || ((u) => u))(item.product.media[0]?.url || "./brand/hero-desktop.jpg", 160))}" style="width:68px;height:68px;border-radius:12px;object-fit:cover;" loading="lazy" />
              <div style="flex:1;min-width:0;">
                <div style="font-size:13px;font-weight:600;">${esc(item.product.title.slice(0, 46))}</div>
                <div style="font-size:11px;color:#797068;">${esc(item.variant.title)}</div>
                ${item.customName ? `<div style="font-size:11px;color:var(--accent);">Plaque: ${esc(item.customName)} (+₹99)</div>` : ""}
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                  <div>
                    <button class="pill-btn" style="padding:2px 8px;" onclick="state.cart[${idx}].qty<=1?state.cart.splice(${idx},1):state.cart[${idx}].qty--;saveState();render();">−</button>
                    <span style="padding:0 8px;font-size:12px;">${item.qty}</span>
                    <button class="pill-btn" style="padding:2px 8px;" onclick="state.cart[${idx}].qty++;saveState();render();">+</button>
                  </div>
                  <strong style="font-size:13px;">${fmtInr(item.line)}</strong>
                </div>
              </div>
            </div>`).join("")}
        </div>
        ${c.items.length ? `
          <div class="drawer-foot">
            <div style="display:flex;gap:6px;margin-bottom:10px;">
              <input id="cartCoupon" class="input" placeholder="Coupon (WELCOME10)" value="${esc(state.coupon)}" />
              <button class="pill-btn" onclick="state.coupon=document.getElementById('cartCoupon').value;toast('Coupon applied');render();">Apply</button>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;"><span>Subtotal</span><span>${fmtInr(c.subtotal)}</span></div>
            ${c.discountTotal ? `<div style="display:flex;justify-content:space-between;font-size:13px;color:var(--green);margin-bottom:4px;"><span>Discount (${esc(c.appliedCode)})</span><span>−${fmtInr(c.discountTotal)}</span></div>` : ""}
            <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:700;margin:8px 0 12px;"><span>Total (incl. GST)</span><span>${fmtInr(c.grandTotal)}</span></div>
            <button class="btn-primary" style="width:100%;" onclick="state.cartOpen=false;navTo('/checkout');">Proceed to Checkout →</button>
          </div>` : ""}
      </div>
    </div>
  `;
}

window.sendAi = function (text) {
  const q = (text || document.getElementById("aiInp")?.value || "").trim();
  if (!q) return;
  state.aiMessages.push({ role: "user", text: q, recs: [] });
  const low = q.toLowerCase();
  const bm = low.match(/(?:under|below|within|upto)\s*(?:rs\.?|₹)?\s*(\d{3,5})/);
  const maxB = bm ? parseInt(bm[1], 10) : null;
  let reply = "";
  let recs = [];

  if (/(ship|deliver|return|refund|cod)/.test(low) && low.length < 40) {
    reply = "Orders dispatch from Jodhpur within 24–48 hrs and deliver pan-India in 3–7 business days. Free shipping above ₹499; 7-day replacement for damaged deliveries.";
  } else {
    const scored = DATA.products
      .map((p) => {
        const minP = Math.min(...p.variants.map((v) => v.price));
        if (maxB && minP > maxB) return null;
        const hay = `${p.title} ${p.category?.name || ""} ${p.tags.join(" ")}`.toLowerCase();
        let sc = p.isBestSeller ? 1 : 0;
        low.split(/\s+/).forEach((t) => { if (t.length > 2 && hay.includes(t)) sc += 3; });
        if (/(pooja|god|temple|spiritual)/.test(low) && /(krishna|hanuman|neem|gita|ganesh)/.test(hay)) sc += 5;
        if (/(office|desk|vastu|motivat)/.test(low) && /(office|motivat|believe|ganesh)/.test(hay)) sc += 5;
        return { p, minP, sc };
      })
      .filter(Boolean)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 3);
    recs = scored.map((s) => ({ slug: s.p.slug, title: s.p.title, price: s.minP, img: (window.optImg || ((u) => u))(s.p.media[0]?.url, 160) }));
    reply = recs.length ? `Here are verified in-stock Uphariq picks${maxB ? ` under ${fmtInr(maxB)}` : ""}:` : "No products matched that budget. Our frames start at ₹159!";
  }
  state.aiMessages.push({ role: "assistant", text: reply, recs });
  render();
};

function renderAiWidget() {
  if (!state.aiOpen) {
    return `<button class="ai-fab no-print" onclick="state.aiOpen=true;render();" style="display:inline-flex;align-items:center;gap:6px;">${ic("sparkles", 14)} Gift Concierge</button>`;
  }
  return `
    <div class="ai-box no-print">
      <div style="background:var(--ink);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
        <div><strong style="font-size:13px;">Uphariq Gift Concierge</strong><div style="font-size:10px;color:#c7bdb3;">Live 24-product catalog assistant</div></div>
        <button style="background:none;border:none;color:#fff;display:inline-flex;align-items:center;" onclick="state.aiOpen=false;render();" aria-label="Close Gift Concierge">${ic("close", 15)}</button>
      </div>
      <div style="flex:1;overflow-y:auto;padding:12px;background:var(--bg);display:flex;flex-direction:column;gap:10px;">
        ${state.aiMessages.map((m) => `
          <div style="align-self:${m.role === "user" ? "flex-end" : "flex-start"};max-width:90%;">
            <div style="padding:9px 12px;border-radius:14px;font-size:12px;background:${m.role === "user" ? "var(--ink)" : "#fff"};color:${m.role === "user" ? "#fff" : "var(--ink)"};border:1px solid var(--border);">${esc(m.text)}</div>
            ${m.recs?.map((r) => `<a href="#/products/${esc(r.slug)}" onclick="state.aiOpen=false;" style="display:flex;gap:8px;align-items:center;background:#fff;padding:7px;border-radius:10px;border:1px solid var(--border);margin-top:6px;"><img src="${esc(r.img)}" style="width:36px;height:36px;border-radius:6px;object-fit:cover;" /><div style="font-size:11px;"><strong>${esc(r.title.slice(0, 38))}</strong><div style="color:var(--accent);">From ${fmtInr(r.price)}</div></div></a>`).join("") || ""}
          </div>`).join("")}
      </div>
      <div style="padding:8px 10px;background:#fff;border-top:1px solid var(--border);display:flex;gap:6px;overflow-x:auto;">
        <button class="pill-btn" style="font-size:11px;white-space:nowrap;" onclick="sendAi('Pooja room frames under 600')">Pooja under ₹600</button>
        <button class="pill-btn" style="font-size:11px;white-space:nowrap;" onclick="sendAi('Office Vastu art')">Office Vastu</button>
        <button class="pill-btn" style="font-size:11px;white-space:nowrap;" onclick="sendAi('Shipping and returns')">Shipping</button>
      </div>
      <form onsubmit="event.preventDefault();sendAi();" style="padding:8px 10px;background:#fff;border-top:1px solid var(--border);display:flex;gap:6px;">
        <input id="aiInp" class="input" placeholder="Ask about gifts, frames, budget..." />
        <button type="submit" class="btn-primary" style="padding:8px 14px;font-size:12px;">Send</button>
      </form>
    </div>
  `;
}

function renderCartPage() {
  const pageHero = window.renderPageHero || (() => "");
  const opt = window.optImg || ((u) => u);
  const c = calcCart();
  return `
    ${pageHero({
      breadcrumbs: [["Home", "#/"], ["Cart"]],
      eyebrow: `Shopping Bag · ${c.totalQty} Item(s)`,
      title: "Your Shopping Cart",
      subtitle: "Free pan-India shipping above ₹499 · Corner-protected Jodhpur packaging.",
      bgImage: "./brand/hero-desktop.jpg",
      compact: true,
    })}
    <div class="container section" style="max-width:980px;padding-top:32px;">
      ${
        c.items.length === 0
          ? `<div class="card" style="text-align:center;padding:52px 24px;"><h2>Your cart is empty</h2><p style="color:#797068;margin:10px 0 22px;">Explore handcrafted frames, devotional wall art, and custom keepsakes.</p><a href="#/collections/all" class="btn-primary">Continue Shopping</a></div>`
          : `<div class="pdp-grid" style="grid-template-columns:1.35fr 1fr;align-items:start;">
              <div style="display:flex;flex-direction:column;gap:12px;">
                ${c.items
                  .map(
                    (item, idx) => `
                  <div class="card" style="padding:14px;display:flex;gap:14px;align-items:center;">
                    <img src="${esc(opt(item.product.media[0]?.url || "./brand/hero-desktop.jpg", 180))}" style="width:82px;height:82px;border-radius:14px;object-fit:cover;flex-shrink:0;" loading="lazy" />
                    <div style="flex:1;min-width:0;">
                      <a href="#/products/${esc(item.product.slug)}" style="font-size:14.5px;font-weight:600;display:block;">${esc(item.product.title)}</a>
                      <div style="font-size:12px;color:#797068;margin-top:2px;">${esc(item.variant.title)}</div>
                      ${item.customName ? `<div style="font-size:11.5px;color:var(--accent);margin-top:2px;">Plaque: ${esc(item.customName)} (+₹99)</div>` : ""}
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px;flex-wrap:wrap;">
                        <div style="display:inline-flex;align-items:center;gap:6px;">
                          <button class="pill-btn" style="padding:3px 10px;" onclick="state.cart[${idx}].qty<=1?state.cart.splice(${idx},1):state.cart[${idx}].qty--;saveState();render();">−</button>
                          <span style="padding:0 6px;font-size:13px;font-weight:600;">${item.qty}</span>
                          <button class="pill-btn" style="padding:3px 10px;" onclick="state.cart[${idx}].qty++;saveState();render();">+</button>
                        </div>
                        <strong style="font-size:15px;">${fmtInr(item.line)}</strong>
                      </div>
                    </div>
                  </div>`
                  )
                  .join("")}
              </div>
              <div class="card" style="display:flex;flex-direction:column;gap:12px;">
                <h3>Order Summary</h3>
                <div style="display:flex;gap:8px;">
                  <input id="cartPageCoupon" class="input input-pill" placeholder="Coupon (WELCOME10)" value="${esc(state.coupon)}" />
                  <button class="pill-btn" onclick="state.coupon=document.getElementById('cartPageCoupon').value;toast('Coupon applied');render();">Apply</button>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:13.5px;"><span>Subtotal</span><span>${fmtInr(c.subtotal)}</span></div>
                ${c.discountTotal ? `<div style="display:flex;justify-content:space-between;font-size:13.5px;color:var(--green);"><span>Discount (${esc(c.appliedCode)})</span><span>−${fmtInr(c.discountTotal)}</span></div>` : ""}
                <div style="display:flex;justify-content:space-between;font-size:13.5px;"><span>Shipping</span><span>${c.shipping === 0 ? "FREE" : fmtInr(c.shipping)}</span></div>
                <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:700;border-top:1px solid var(--border);padding-top:10px;"><span>Total (incl. GST)</span><span>${fmtInr(c.grandTotal)}</span></div>
                <a href="#/checkout" class="btn-primary" style="width:100%;">Proceed to Checkout →</a>
              </div>
            </div>`
      }
    </div>`;
}

function renderSearchPage() {
  const qp = getRouteQuery();
  const initialQ = qp.get("q");
  if (initialQ != null && initialQ !== state.searchQ && !window.__searchSyncedOnce) {
    state.searchQ = initialQ;
    window.__searchSyncedOnce = true;
  }
  return renderCatalog("Search Uphariq Catalog", "Search photo frames, Hindu deities, Vastu art, motivational quotes, and custom gifts.", DATA.products, {
    eyebrow: "Shopify-Compatible Search (/search)",
    compact: true,
  });
}

function renderPolicyPage(policySlug) {
  const pageHero = window.renderPageHero || (() => "");
  const aliasMap = {
    "refund-policy": "return-and-refund-policy",
    "terms-of-service": "terms-and-conditions",
    "shipping-policy": "shipping-policy",
    "privacy-policy": "privacy-policy",
    "cancellation-policy": "cancellation-policy",
  };
  const resolvedSlug = aliasMap[policySlug] || policySlug;
  if (window.UphariqTheme?.renderStaticPage) {
    const h = window.UphariqTheme.renderStaticPage(resolvedSlug);
    if (h) return h;
  }
  const pg = DATA.pages.find((x) => x.slug === resolvedSlug || x.slug === policySlug);
  if (pg) {
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Policies", "#/policies/privacy-policy"], [pg.title]], eyebrow: "Official Uphariq Store Policy", title: pg.title, bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="max-width:880px;padding-top:36px;"><div class="card prose">${pg.contentHtml}</div></div>`;
  }
  return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Policies"]], eyebrow: "Store Policies", title: "Policy Not Found", bgImage: "./brand/hero-desktop.jpg", compact: true })}`;
}

function renderOffersView() {
  const pageHero = window.renderPageHero || (() => "");
  const t = getOfferTimerParts();
  return `
    ${pageHero({
      breadcrumbs: [["Home", "#/"], ["Collections", "#/collections"], ["Offers & Flash Deals"]],
      eyebrow: "Limited Window · Verified Discounts",
      title: "Offers & Bundle Savings",
      subtitle: "Use WELCOME10 for 10% off, FESTIVE150 for ₹150 off ₹999+, or buy 2+ frames for automatic 15% off.",
      bgImage: "./brand/hero-desktop.jpg",
      compact: true,
    })}
    <div class="container" style="padding-top:28px;">
      <div class="offer-timer-banner">
        <div>
          <div style="margin-bottom:8px;"><span class="offer-alert-badge" style="display:inline-flex;align-items:center;gap:5px;">${ic("flame", 12)} OFFER ENDING SOON</span></div>
          <h2 class="editorial" style="font-size:28px;line-height:1.15;margin-bottom:6px;">Save 10% + 15% Bundle Off Before Timer Ends</h2>
          <p style="font-size:13.5px;color:#ffe4e6;">Use code <strong style="color:#ffc669;">WELCOME10</strong> at checkout or buy 2+ frames for automatic 15% off.</p>
        </div>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
          <div class="offer-timer-banner-tile">
            <div class="uphariq-timer-mm" style="font-size:24px;font-weight:700;font-family:monospace;color:#ffc669;">${t.mm}</div>
            <div style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#ffffff;">Min</div>
          </div>
          <span style="font-size:22px;font-weight:700;color:#ffc669;">:</span>
          <div class="offer-timer-banner-tile">
            <div class="uphariq-timer-ss" style="font-size:24px;font-weight:700;font-family:monospace;color:#ffc669;">${t.ss}</div>
            <div style="font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#ffffff;">Sec</div>
          </div>
          <button class="btn-primary" onclick="navigator.clipboard?.writeText('WELCOME10');toast('Coupon WELCOME10 copied!');">Copy WELCOME10</button>
        </div>
      </div>
    </div>
    ${renderCatalog("Offers & Bundle Savings", "", DATA.products, { hideHero: true })}`;
}

function renderMain() {
  const r = state.route;
  const pageHero = window.renderPageHero || (() => "");
  const opt = window.optImg || ((u) => u);

  if (r === "/" || r === "") return renderHome();
  if (r === "/admin" || r.startsWith("/admin/")) return renderAdmin();

  // Shopify /cart & /search & /checkout & /orders/:num
  if (r === "/cart") return renderCartPage();
  if (r === "/search") return renderSearchPage();
  if (r === "/checkout") return renderCheckout();
  if (r.startsWith("/orders/")) return renderOrderReceipt(r.replace("/orders/", ""));
  if (r.startsWith("/order/")) return renderOrderReceipt(r.replace("/order/", ""));

  // Shopify /collections/:col/products/:handle & /products/:handle (plus legacy /product/:handle)
  const colProdMatch = r.match(/^\/collections\/[^/]+\/products\/([^/]+)$/);
  if (colProdMatch) return renderPdp(decodeURIComponent(colProdMatch[1]));
  if (r.startsWith("/products/")) return renderPdp(decodeURIComponent(r.replace("/products/", "")));
  if (r.startsWith("/product/")) return renderPdp(decodeURIComponent(r.replace("/product/", "")));

  // Shopify /collections/all, /collections/best-sellers, /collections/offers, /collections, /collections/:handle
  if (r === "/collections/all" || r === "/shop" || r === "/products") {
    return renderCatalog("Shop All Uphariq Designs", "All real photo frames, devotional wall art & personalised keepsakes handcrafted in Jodhpur.", DATA.products);
  }
  if (r === "/collections/best-sellers" || r === "/best-sellers") {
    return renderCatalog("Best Sellers", "Most loved devotional and gifting frames across India.", DATA.products.filter((p) => p.isBestSeller));
  }
  if (r === "/collections/offers" || r === "/offers") return renderOffersView();
  if (r === "/collections") {
    return `
      ${pageHero({
        breadcrumbs: [["Home", "#/"], ["Collections"]],
        eyebrow: `Curated Galleries · ${DATA.collections.length} Collections`,
        title: "All Uphariq Collections",
        subtitle: "Explore devotional art, personalised family frames, botanical prints, and celebratory gifts handcrafted in Jodhpur.",
        bgImage: "./brand/hero-desktop.jpg",
      })}
      <div class="sec-band uph-reveal">
        <section class="sec-island sec-island-glass">
          <div class="grid-3 grid-cols-mobile-2">${DATA.collections.map((c, idx) => `<a href="#/collections/${esc(c.slug)}" class="col-card uph-stagger-item" style="--stagger-i:${idx % 6}"><div class="col-card-img"><img src="${esc(opt(c.heroImage, 600))}" alt="${esc(c.title)}" loading="lazy" decoding="async" /></div><div class="col-card-body"><div><h3>${esc(c.title)}</h3><div class="col-count">${c.productSlugs.length} Curated Designs</div></div><span class="col-card-arrow">${ic("arrowRight", 14)}</span></div></a>`).join("")}</div>
        </section>
      </div>`;
  }
  if (r.startsWith("/collections/") || r.startsWith("/collection/")) {
    const slug = decodeURIComponent(r.replace(/^\/collections?\//, ""));
    if (window.UphariqTheme?.renderCollectionPage) {
      const h = window.UphariqTheme.renderCollectionPage(slug);
      if (h) return h;
    }
    const col = DATA.collections.find((c) => c.slug === slug);
    const prods = col ? DATA.products.filter((p) => col.productSlugs.includes(p.slug)) : DATA.products;
    return renderCatalog(col?.title || "Collection", col?.description || "", prods, { bgImage: col?.heroImage });
  }

  // Shopify /blogs, /blogs/:blogHandle, /blogs/:blogHandle/:slug (plus legacy /blog & /blog/:slug)
  if (r === "/blogs" || r === "/blogs/news" || r === "/blog") {
    return `
      ${pageHero({
        breadcrumbs: [["Home", "#/"], ["Journal"]],
        eyebrow: "Editorial, Vastu & Framing Guides",
        title: "The Uphariq Journal",
        subtitle: "Practical guides on pooja room Vastu, archival framing, living room styling, and thoughtful Indian gifting.",
        bgImage: DATA.blogs[0]?.featuredImage || "./brand/hero-desktop.jpg",
      })}
      <div class="sec-band uph-reveal">
        <section class="sec-island sec-island-glass">
          <div class="grid-3">${DATA.blogs.map((b, idx) => `<a href="#/blogs/${esc(b.blogHandle || "news")}/${esc(b.slug)}" class="prod-card uph-stagger-item" style="--stagger-i:${idx % 6}">${b.featuredImage ? `<div style="aspect-ratio:16/10;overflow:hidden;margin:8px 8px 0;border-radius:16px;"><img src="${esc(opt(b.featuredImage, 640))}" alt="${esc(b.title)}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;" /></div>` : ""}<div style="padding:18px 20px 20px;"><span style="font-size:11px;color:var(--accent);font-weight:600;text-transform:uppercase;letter-spacing:.08em;">${esc(b.category)} · ${b.readingTimeMin} min read</span><h3 style="font-size:17px;margin:6px 0;">${esc(b.title)}</h3><p style="font-size:13.5px;color:#5b534b;">${esc((b.excerpt || "").slice(0, 120))}...</p></div></a>`).join("")}</div>
        </section>
      </div>`;
  }
  const blogArticleMatch = r.match(/^\/blogs\/[^/]+\/([^/]+)$/);
  if (blogArticleMatch || r.startsWith("/blog/")) {
    const slug = decodeURIComponent(blogArticleMatch ? blogArticleMatch[1] : r.replace("/blog/", ""));
    if (window.UphariqTheme?.renderArticlePage) {
      const h = window.UphariqTheme.renderArticlePage(slug);
      if (h) return h;
    }
    const b = DATA.blogs.find((x) => x.slug === slug);
    if (!b) return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Journal", "#/blogs/news"]], eyebrow: "Journal", title: "Article Not Found", bgImage: "./brand/hero-desktop.jpg", compact: true })}`;
    const relProds = DATA.products.slice(0, 3);
    return `
      ${pageHero({ breadcrumbs: [["Home", "#/"], ["Journal", "#/blogs/news"], [b.title]], eyebrow: `${b.category} · ${b.readingTimeMin} min read`, title: b.title, subtitle: b.excerpt || "", bgImage: b.featuredImage || "./brand/hero-desktop.jpg" })}
      <article class="container section" style="max-width:880px;padding-top:36px;">${b.featuredImage ? `<img src="${esc(opt(b.featuredImage, 1100))}" style="border-radius:20px;margin-bottom:24px;width:100%;" loading="lazy" />` : ""}<div class="card prose">${b.contentHtml}</div></article>
      <section class="container" style="padding-bottom:56px;overflow:visible;"><div class="sec-island sec-island-linen"><div class="section-head"><div><span class="eyebrow">Featured In This Guide</span><h2>Shop This Story — Recommended Frames</h2></div></div><div class="grid-3">${relProds.map(productCardHtml).join("")}</div></div></section>`;
  }

  // Shopify /policies/:slug
  if (r.startsWith("/policies/")) return renderPolicyPage(decodeURIComponent(r.replace("/policies/", "")));

  // Shopify /pages/:slug (handles customizers, contact, faqs, wishlist, track-order, gift-finder, corporate-gifting, guides, cities & CMS pages)
  const pageSlug = r.startsWith("/pages/") ? decodeURIComponent(r.replace("/pages/", "")) : r.startsWith("/page/") ? decodeURIComponent(r.replace("/page/", "")) : null;

  if (pageSlug === "wishlist" || r === "/wishlist") {
    return renderCatalog("Your Saved Wishlist", "Frames you saved for later.", DATA.products.filter((p) => state.wishlist.includes(p.slug)), { compact: true });
  }
  if (pageSlug === "customize" || r === "/customize") {
    return typeof window.renderGhCustomizeHub === "function" ? window.renderGhCustomizeHub() : renderHome();
  }
  if (pageSlug === "crossword" || r === "/customize/crossword") {
    return typeof window.renderGhCrosswordCustomizer === "function" ? window.renderGhCrosswordCustomizer() : renderHome();
  }
  if (pageSlug === "birthday-calendar" || r === "/customize/birthday-calendar") {
    return typeof window.renderGhCalendarCustomizer === "function" ? window.renderGhCalendarCustomizer() : renderHome();
  }
  if (pageSlug === "love-collage" || r === "/customize/love-collage") {
    return typeof window.renderGhLoveCustomizer === "function" ? window.renderGhLoveCustomizer() : renderHome();
  }
  if (pageSlug === "faqs" || r === "/faqs") {
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["FAQs"]], eyebrow: "Helpful Answers · Ordering, Shipping & Framing", title: "Frequently Asked Questions", subtitle: "Clear, verified answers on Jodhpur dispatch, framing specs, personalisation, and returns.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="max-width:860px;padding-top:36px;"><div style="display:flex;flex-direction:column;gap:12px;">${DATA.globalFaqs.map((f, idx) => `<details class="faq-glass-item uph-stagger-item" style="--stagger-i:${idx}"><summary style="font-weight:600;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;"><span>${esc(f.q)}</span><span class="faq-plus-pill">+</span></summary><p style="margin-top:10px;color:#544c44;">${esc(f.a)}</p></details>`).join("")}</div></div>`;
  }
  if (pageSlug === "track-order" || r === "/track-order") {
    const allOrders = [...state.orders, ...DATA.seedOrders];
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Track Order"]], eyebrow: "Live Jodhpur Dispatch Tracker", title: "Track Your Order", subtitle: "Enter your Uphariq order reference number to view real-time status and GST invoice.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="max-width:740px;padding-top:36px;"><div class="card" style="margin-bottom:20px;"><form onsubmit="event.preventDefault();navTo('/orders/'+document.getElementById('trkNum').value.trim().toUpperCase());" style="display:flex;gap:10px;flex-wrap:wrap;"><input id="trkNum" class="input input-pill" style="flex:1;min-width:200px;" value="${esc(allOrders[0]?.orderNumber || "UPH-2026-1001")}" placeholder="Order # (e.g. UPH-2026-1001)" /><button class="btn-primary">Track</button></form></div></div>`;
  }
  if (pageSlug === "gift-finder" || r === "/gift-finder") {
    const budget = state.filterMaxPrice || 1000;
    const picks = DATA.products.filter((p) => Math.min(...p.variants.map((v) => v.price)) <= budget).slice(0, 8);
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Gift Finder"]], eyebrow: "Interactive Discovery", title: "Uphariq Gift & Frame Finder", subtitle: "Filter verified Uphariq frames by budget, occasion, or recipient.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="padding-top:32px;"><div class="card" style="margin-bottom:24px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;"><label style="font-size:13px;">Max Budget: <strong>${fmtInr(budget)}</strong> <input type="range" min="200" max="1500" step="100" value="${budget}" onchange="state.filterMaxPrice=Number(this.value);render();" /></label><a href="#/collections/gifts-for-parents" class="pill-btn">For Parents</a><a href="#/collections/gifts-for-couples" class="pill-btn">For Couples</a><a href="#/collections/gifts-for-him" class="pill-btn">For Him</a><a href="#/collections/gifts-for-her" class="pill-btn">For Her</a><a href="#/collections/gifts-under-500" class="pill-btn">Under ₹500</a></div><div class="grid-4">${picks.map(productCardHtml).join("")}</div></div>`;
  }
  if (pageSlug === "corporate-gifting" || pageSlug === "bulk-order" || r === "/corporate") {
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Corporate Gifting"]], eyebrow: "Uphariq B2B · Pan-India Dispatch", title: "Corporate & Bulk Gifting Solutions", subtitle: "Order Diwali gifts, employee onboarding desk frames, and Vastu office decor with custom logo cards, MOQ from 10 units, and GST invoicing.", bgImage: "./brand/hero-desktop.jpg" })}<div class="container section" style="max-width:960px;padding-top:36px;"><div class="grid-2" style="margin-bottom:24px;"><div class="card"><h3>Why Companies Choose Uphariq</h3><ul style="margin:12px 0 0 18px;font-size:13.5px;color:#544c44;line-height:1.9;"><li>MOQ starting at 10 framed pieces</li><li>Compliant B2B GST invoicing (HSN 4414)</li><li>Custom company logo inserts &amp; recipient name plaques</li><li>Direct multi-address shipping to Indian employees</li></ul></div><form class="card" style="display:flex;flex-direction:column;gap:10px;" onsubmit="event.preventDefault();toast('Corporate quotation request received! Our Jodhpur B2B team will contact you within 24h.');this.reset();"><h3>Request Bulk GST Quotation</h3><input required class="input" placeholder="Company Name *" /><input required type="email" class="input" placeholder="Work Email *" /><input required type="number" min="10" class="input" placeholder="Estimated Quantity (Min 10) *" /><button class="btn-primary">Submit Corporate Enquiry</button></form></div></div>`;
  }
  if (pageSlug === "guides" || r === "/guides") {
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Buying Guides"]], eyebrow: "Buying Research & Vastu", title: "Uphariq Buying Guide Hub", subtitle: "Compare archival frame finishes, Vastu placement tips, and budget gifting options.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="padding-top:36px;"><div class="grid-3" style="margin-bottom:32px;"><a href="#/collections/gifts-under-500" class="card"><h3>Gifts Under ₹500 Guide</h3><p style="font-size:13px;color:#544c44;margin-top:6px;">Compare 300 GSM matte posters and budget wall frames.</p></a><a href="#/collections/personalized-gifts" class="card"><h3>Personalised Frame Guide</h3><p style="font-size:13px;color:#544c44;margin-top:6px;">Free gift message cards &amp; +₹99 custom engraved plaques.</p></a><a href="#/pages/cities" class="card"><h3>Pan-India Delivery Guide</h3><p style="font-size:13px;color:#544c44;margin-top:6px;">Realistic Jodhpur-to-city transit timelines across India.</p></a></div><div class="grid-3">${DATA.blogs.slice(0, 6).map((b) => `<a href="#/blogs/${esc(b.blogHandle || "news")}/${esc(b.slug)}" class="card"><span style="font-size:11px;color:var(--accent);font-weight:600;">${esc(b.category)}</span><h3 style="font-size:15px;margin-top:6px;">${esc(b.title)}</h3></a>`).join("")}</div></div>`;
  }
  if (pageSlug === "cities" || r === "/cities") {
    const cities = [["Jaipur", "2–4 days", "302xxx"], ["Ahmedabad", "3–4 days", "380xxx"], ["Mumbai", "3–5 days", "400xxx"], ["Delhi NCR", "3–5 days", "110xxx"], ["Pune", "3–5 days", "411xxx"], ["Bengaluru", "4–6 days", "560xxx"], ["Hyderabad", "4–6 days", "500xxx"], ["Chennai", "4–6 days", "600xxx"], ["Kolkata", "4–6 days", "700xxx"]];
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Pan-India Delivery"]], eyebrow: "Dispatched From Jodhpur, Rajasthan", title: "Pan-India Delivery & City Guide", subtitle: "All Uphariq orders ship in corner-protected packaging from Jodhpur within 24–48 hours. Free shipping above ₹499.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="padding-top:36px;"><div class="grid-3">${cities.map(([c, t, p]) => `<div class="card"><h3>${c}</h3><p style="font-size:12px;color:var(--accent);font-weight:600;margin:4px 0;">Estimated Transit: ${t}</p><p style="font-size:12px;color:#797068;">Serviceable PINs: ${p} · UPI &amp; COD Supported</p></div>`).join("")}</div></div>`;
  }
  if (pageSlug === "about-us" || pageSlug === "about" || r === "/about-us" || r === "/about") {
    const prodCount = DATA.products.length;
    const colCount = DATA.collections.length;
    const featuredCols = DATA.collections.slice(0, 4);
    const aboutSchema = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Uphariq",
      url: "https://www.uphariq.com/pages/about-us",
      description: "Learn about Uphariq — handcrafted personalised photo frames, Hindu devotional wall art, and pooja room decor crafted in Jodhpur, Rajasthan.",
      mainEntity: {
        "@type": "Organization",
        name: "Uphariq",
        legalName: "Uphariq Enterprises",
        url: "https://www.uphariq.com",
        email: "Uphariq@gmail.com",
        telephone: "+91-9166279396",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Jodhpur",
          addressRegion: "Rajasthan",
          postalCode: "342005",
          addressCountry: "IN",
        },
      },
    });
    return `
      <script type="application/ld+json">${aboutSchema}</script>
      ${pageHero({
        breadcrumbs: [["Home", "#/"], ["About Uphariq"]],
        eyebrow: "Handcrafted in Jodhpur, Rajasthan · Pan-India Delivery",
        title: "About Uphariq — Pieces With Meaning",
        subtitle: "We craft personalised photo frames, Hindu devotional wall art, pooja room decor, and thoughtful keepsakes designed to make Indian homes feel closer, calmer, and more personal.",
        bgImage: "./brand/hero-desktop.jpg",
      })}

      <section class="container sec">
        <div class="sec-island sec-island-cream uph-reveal">
          <div class="grid-2" style="gap:32px;align-items:center;">
            <div>
              <span class="eyebrow">Our Story</span>
              <h2 class="sec-title" style="margin-top:8px;">More Than Gifts — Art &amp; Keepsakes Made With Intention</h2>
              <p style="font-size:15px;color:#4a433c;line-height:1.8;margin-top:14px;">
                Uphariq was started in <strong>Jodhpur, Rajasthan</strong> with a straightforward belief: the art you hang on your wall and the gifts you give your family should feel personal — never random, never rushed.
              </p>
              <p style="font-size:15px;color:#4a433c;line-height:1.8;margin-top:12px;">
                Whether it is a Neem Karoli Baba or Radha Krishna frame for your pooja room, a personalised family crossword or birthday calendar for a milestone, or a clean botanical or motivational print for a work desk, every Uphariq piece is prepared to order with consistent archival print and framing standards.
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px;">
                <a href="#/collections/all" class="btn btn-primary">Explore ${prodCount} Designs ${ic("arrowRight", 14)}</a>
                <a href="#/pages/customize" class="btn btn-outline">Open Personalise Studio</a>
              </div>
            </div>
            <div style="position:relative;">
              <img src="./brand/hero-mobile.jpg" alt="Uphariq Jodhpur framing and devotional wall art craft" loading="lazy" style="width:100%;border-radius:22px;aspect-ratio:4/3;object-fit:cover;box-shadow:0 18px 42px rgba(24,28,34,0.12);" />
              <div class="card" style="margin-top:14px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center;padding:16px;">
                <div><div style="font-size:20px;font-weight:700;color:var(--accent-deep);">${prodCount}+</div><div style="font-size:11.5px;color:#6b635b;">Curated Designs</div></div>
                <div><div style="font-size:20px;font-weight:700;color:var(--accent-deep);">300 GSM</div><div style="font-size:11.5px;color:#6b635b;">Matte Art Print</div></div>
                <div><div style="font-size:20px;font-weight:700;color:var(--accent-deep);">24–48h</div><div style="font-size:11.5px;color:#6b635b;">Jodhpur Dispatch</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="container sec" style="padding-top:0;">
        <div class="sec-island sec-island-linen uph-reveal">
          <div class="sec-head">
            <div>
              <span class="eyebrow">Brand Values &amp; Craftsmanship</span>
              <h2 class="sec-title">How Every Uphariq Frame Is Made</h2>
              <p class="sec-sub">Honest materials, glare-free matte finishes, and protective packaging built for pan-India transit.</p>
            </div>
          </div>
          <div class="grid-4 grid-cols-mobile-2">
            <div class="card" style="padding:22px;">
              <div style="width:40px;height:40px;border-radius:9999px;background:rgba(150,96,44,0.12);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:12px;">${ic("layers", 18)}</div>
              <h3 style="font-size:15.5px;margin-bottom:6px;">300 GSM Matte Prints</h3>
              <p style="font-size:13px;color:#544c44;line-height:1.6;">Rich archival-grade matte laminated paper that keeps devotional and photo artwork crisp without harsh reflections.</p>
            </div>
            <div class="card" style="padding:22px;">
              <div style="width:40px;height:40px;border-radius:9999px;background:rgba(150,96,44,0.12);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:12px;">${ic("shield", 18)}</div>
              <h3 style="font-size:15.5px;margin-bottom:6px;">Glassfree Fiber Frames</h3>
              <p style="font-size:13px;color:#544c44;line-height:1.6;">Lightweight, shatter-safe sleek black fiber frames that arrive ready to hang and stay safe in transit and family homes.</p>
            </div>
            <div class="card" style="padding:22px;">
              <div style="width:40px;height:40px;border-radius:9999px;background:rgba(150,96,44,0.12);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:12px;">${ic("sparkles", 18)}</div>
              <h3 style="font-size:15.5px;margin-bottom:6px;">Thoughtful Personalisation</h3>
              <p style="font-size:13px;color:#544c44;line-height:1.6;">Interactive live previews for Family Crossword, Birthday Calendar, and LOVE Collage frames before you place your order.</p>
            </div>
            <div class="card" style="padding:22px;">
              <div style="width:40px;height:40px;border-radius:9999px;background:rgba(150,96,44,0.12);color:var(--accent);display:flex;align-items:center;justify-content:center;margin-bottom:12px;">${ic("truck", 18)}</div>
              <h3 style="font-size:15.5px;margin-bottom:6px;">Corner-Safe Delivery</h3>
              <p style="font-size:13px;color:#544c44;line-height:1.6;">Multi-layer protective dispatch from Jodhpur within 24–48 business hours, backed by our 7-day damage replacement cover.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="container sec" style="padding-top:0;">
        <div class="sec-island sec-island-cream uph-reveal">
          <div class="sec-head">
            <div>
              <span class="eyebrow">What We Create · ${colCount} Collections</span>
              <h2 class="sec-title">Our Product Philosophy</h2>
            </div>
            <a href="#/collections" class="btn btn-outline">View All Collections ${ic("arrowRight", 14)}</a>
          </div>
          <div class="grid-4 grid-cols-mobile-2">
            ${featuredCols.map((c) => `
              <a href="#/collections/${esc(c.slug)}" class="col-card">
                <div class="col-card-img"><img src="${esc(opt(c.image || "./brand/hero-desktop.jpg", 640))}" alt="${esc(c.title)}" loading="lazy" /></div>
                <div class="col-card-info">
                  <div class="col-card-title">${esc(c.title)}</div>
                  <div class="col-card-sub">${esc((c.description || "Explore curated Uphariq designs").slice(0, 72))}</div>
                </div>
              </a>
            `).join("")}
          </div>
        </div>
      </section>

      <section class="container sec" style="padding-top:0;">
        <div class="sec-island sec-island-linen uph-reveal">
          <div class="grid-2" style="gap:24px;">
            <div class="card" style="padding:24px;">
              <span class="eyebrow">Verified Business Details</span>
              <h3 style="font-size:19px;margin:8px 0 14px;">Uphariq Enterprises</h3>
              <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;color:#4a433c;">
                <div style="display:flex;align-items:center;gap:10px;">${ic("pin", 15, "color:#96602c;")} <span>Jodhpur, Rajasthan 342005, India</span></div>
                <div style="display:flex;align-items:center;gap:10px;">${ic("phone", 15, "color:#96602c;")} <a href="tel:+919166279396" style="color:inherit;font-weight:600;">+91 9166279396</a></div>
                <div style="display:flex;align-items:center;gap:10px;">${ic("mail", 15, "color:#96602c;")} <a href="mailto:Uphariq@gmail.com" style="color:inherit;font-weight:600;">Uphariq@gmail.com</a></div>
                <div style="display:flex;align-items:center;gap:10px;">${ic("clock", 15, "color:#96602c;")} <span>Support Hours: Mon–Sat, 10:00 AM – 7:00 PM IST</span></div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;">
                <a href="#/pages/contact" class="btn btn-primary">Contact Studio</a>
                <a href="#/pages/corporate-gifting" class="btn btn-outline">Corporate &amp; Bulk Orders</a>
              </div>
            </div>
            <div class="card" style="padding:24px;">
              <span class="eyebrow">Customer Commitments</span>
              <h3 style="font-size:19px;margin:8px 0 14px;">Our Promise On Every Order</h3>
              <ul style="margin:0 0 16px 18px;font-size:14px;color:#4a433c;line-height:1.9;">
                <li><strong>Transparent Pricing:</strong> Clear INR pricing on every size and finish, with no hidden charges at checkout.</li>
                <li><strong>Free Shipping ₹499+:</strong> Fast pan-India delivery in 3–7 business days from Jodhpur.</li>
                <li><strong>Safe Transit Guarantee:</strong> Free replacement within 7 days if any frame arrives damaged.</li>
                <li><strong>Real Support:</strong> Direct human assistance from our Jodhpur studio via phone and email.</li>
              </ul>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <a href="#/policies/shipping-policy" class="pill-btn">Shipping Policy</a>
                <a href="#/policies/refund-policy" class="pill-btn">Return &amp; Refund Policy</a>
                <a href="#/pages/faqs" class="pill-btn">Read FAQs</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }
  if (pageSlug === "contact" || pageSlug === "contact-us" || r === "/contact") {
    if (window.UphariqTheme?.renderContactPage) {
      const h = window.UphariqTheme.renderContactPage();
      if (h) return h;
    }
    return `${pageHero({ breadcrumbs: [["Home", "#/"], ["Contact"]], eyebrow: "Jodhpur Studio · Customer Care", title: "Contact Uphariq", subtitle: "Reach our Jodhpur framing & gifting studio Monday to Saturday, 10 AM – 7 PM IST.", bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="max-width:760px;padding-top:36px;"><div class="card" style="line-height:2;"><p><strong>Uphariq Enterprises</strong></p><p style="display:flex;align-items:center;gap:8px;">${ic("pin", 14, "color:#96602c;")} Jodhpur, Rajasthan 342005, India</p><p style="display:flex;align-items:center;gap:8px;">${ic("phone", 14, "color:#96602c;")} +91 9166279396</p><p style="display:flex;align-items:center;gap:8px;">${ic("mail", 14, "color:#96602c;")} Uphariq@gmail.com</p><p style="display:flex;align-items:center;gap:8px;">${ic("clock", 14, "color:#96602c;")} Mon–Sat, 10:00 AM – 7:00 PM IST</p></div></div>`;
  }
  if (pageSlug) {
    if (window.UphariqTheme?.renderStaticPage) {
      const h = window.UphariqTheme.renderStaticPage(pageSlug);
      if (h) return h;
    }
    const pg = DATA.pages.find((x) => x.slug === pageSlug);
    if (!pg) return `${pageHero({ breadcrumbs: [["Home", "#/"]], eyebrow: "Information", title: "Page Not Found", bgImage: "./brand/hero-desktop.jpg", compact: true })}`;
    return `${pageHero({ breadcrumbs: [["Home", "#/"], [pg.title]], eyebrow: "Uphariq Official Information", title: pg.title, bgImage: "./brand/hero-desktop.jpg", compact: true })}<div class="container section" style="max-width:880px;padding-top:36px;"><div class="card prose">${pg.contentHtml}</div></div>`;
  }
  return renderHome();
}

function initUphariqMotion() {
  const nodes = document.querySelectorAll(".uph-reveal, .uph-stagger-item");
  if (!nodes.length) return;
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  if (window.__uphariqMotionObs) {
    window.__uphariqMotionObs.disconnect();
  }
  const vh = window.innerHeight || 900;
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
  );
  window.__uphariqMotionObs = obs;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.94) {
      el.classList.add("is-visible");
    } else {
      obs.observe(el);
    }
  });
}

function render() {
  if (!DATA) return;
  window.DATA = DATA;
  window.state = state;
  const app = document.getElementById("app");
  const isAdmin = state.route === "/admin" || state.route.startsWith("/admin/");
  if (isAdmin && window.Studio && typeof window.Studio.syncFromRoute === "function" && !window.Studio.__internalHashJump) {
    window.Studio.syncFromRoute(state.route.replace(/^\/admin\/?/, ""));
  }
  if (window.Studio) window.Studio.__internalHashJump = false;
  document.body.classList.toggle("admin-mode", isAdmin);
  const consentBar = !isAdmin && window.UphariqOptimization?.renderConsentBanner ? window.UphariqOptimization.renderConsentBanner() : "";
  const searchModal = !isAdmin && window.UphariqOptimization?.renderSmartSearchModal ? window.UphariqOptimization.renderSmartSearchModal() : "";
  app.innerHTML = `<a href="#main-content" class="skip-link">Skip to main content</a>${isAdmin ? "" : renderHeader()}<main id="main-content">${renderMain()}</main>${isAdmin ? "" : renderFooter()}${renderMobileDrawer()}${renderCartDrawer()}${isAdmin ? "" : renderAiWidget()}${consentBar}${searchModal}`;
  if (!isAdmin) {
    requestAnimationFrame(initUphariqMotion);
  }
  if (window.UphariqOptimization && typeof window.UphariqOptimization.onRouteRender === "function") {
    window.UphariqOptimization.onRouteRender(state.route);
  }
}

window.esc = esc;
window.toast = toast;
window.addToCart = addToCart;
window.productCardHtml = productCardHtml;
window.getProductReviews = getProductReviews;
window.submitProductReview = submitProductReview;
window.toggleOfferExpiryAlert = toggleOfferExpiryAlert;
window.fmtInr = fmtInr;
window.calcCart = calcCart;
window.getOfferTimerParts = getOfferTimerParts;
window.checkPin = typeof checkPin === "function" ? checkPin : undefined;
window.render = render;
window.state = state;

window.addEventListener("hashchange", () => {
  state.route = getRoute();
  window.__searchSyncedOnce = false;
  state.pdpVariantIdx = 0;
  state.pdpImg = null;
  state.pdpPinResult = null;
  state.showWriteReview = false;
  if (state.route.startsWith("/admin") && window.Studio?.syncFromRoute && !window.Studio.__internalHashJump) {
    window.Studio.syncFromRoute(state.route.replace(/^\/admin\/?/, ""));
  }
  window.scrollTo(0, 0);
  render();
});

(window.__UPH_DATA_PROMISE || fetch("./data/catalog.json").then((r) => r.json()))
  .then((json) => {
    DATA = json;
    window.DATA = DATA;
    try {
      const saved = JSON.parse(localStorage.getItem("uphariq_gh_admin_edits_v1") || "{}");
      if (Array.isArray(saved.products) && saved.products.length) DATA.products = saved.products;
      if (Array.isArray(saved.collections) && saved.collections.length) DATA.collections = saved.collections;
      if (Array.isArray(saved.blogs) && saved.blogs.length) DATA.blogs = saved.blogs;
      if (Array.isArray(saved.customers) && saved.customers.length) DATA.seedCustomers = saved.customers;
    } catch {}
    state.route = getRoute();
    if (state.route.startsWith("/admin") && window.Studio?.syncFromRoute) {
      window.Studio.syncFromRoute(state.route.replace(/^\/admin\/?/, ""));
    }
    render();
  });
