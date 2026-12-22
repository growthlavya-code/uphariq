/* Uphariq Commerce Studio — Core (shell, navigation, storage, modal, save bar, universal table engine)
 * Static GitHub Pages edition: everything persists in this browser's localStorage.
 * The production Next.js + PostgreSQL build persists the same data server-side.
 */
(function () {
  const PREFIX = "uphariq_studio_v1:";
  const LS_EDITS = "uphariq_gh_admin_edits_v1";

  const Studio = (window.Studio = window.Studio || {});
  Studio.modules = Studio.modules || {};
  Studio.ui = Studio.ui || { params: {}, tables: {} };
  Studio.SITE = "https://uphariq.com";
  Studio.DEMO_SITE = "https://growthlavya-code.github.io/uphariq";

  /* ───────── basic utils ───────── */
  Studio.esc = (s) =>
    String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  Studio.uid = (p) => (p || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  Studio.slugify = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  Studio.inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  Studio.date = (d) => (d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");
  Studio.strip = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  Studio.toast = (m) => (window.toast ? window.toast(m) : console.log(m));
  Studio.clone = (o) => JSON.parse(JSON.stringify(o ?? null));

  /* ───────── storage ───────── */
  Studio.get = (key, def) => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw == null ? Studio.clone(def) : JSON.parse(raw);
    } catch {
      return Studio.clone(def);
    }
  };
  Studio.set = (key, val) => {
    localStorage.setItem(PREFIX + key, JSON.stringify(val));
    return val;
  };
  Studio.data = () => {
    const D = window.DATA || {};
    if (!D.__studioHydrated && window.DATA) {
      D.__studioHydrated = true;
      const pages = Studio.get("pages", null);
      if (Array.isArray(pages)) D.pages = pages;
      const discounts = Studio.get("discounts", null);
      if (Array.isArray(discounts)) D.discounts = discounts;
    }
    return D;
  };
  /** Persist catalog arrays the storefront (app.js) reads on boot: products, collections, blogs, customers. */
  Studio.persistCatalog = () => {
    const D = Studio.data();
    let edits = {};
    try { edits = JSON.parse(localStorage.getItem(LS_EDITS) || "{}"); } catch {}
    edits.products = D.products;
    edits.collections = D.collections;
    edits.blogs = D.blogs;
    if (D.seedCustomers) edits.customers = D.seedCustomers;
    localStorage.setItem(LS_EDITS, JSON.stringify(edits));
    if (D.pages) Studio.set("pages", D.pages);
    if (D.discounts) Studio.set("discounts", D.discounts);
  };
  Studio.log = (action, detail) => {
    const list = Studio.get("activity", []);
    list.unshift({ at: new Date().toISOString(), action, detail: detail || "" });
    Studio.set("activity", list.slice(0, 200));
  };

  /* ───────── callback registry (for inline handlers) ───────── */
  const cbs = new Map();
  let cbSeq = 0;
  Studio.cb = (fn) => {
    if (cbs.size > 4000) cbs.clear();
    const id = "c" + ++cbSeq;
    cbs.set(id, fn);
    return id;
  };
  /** Use in markup: onclick="${Studio.on(() => ...)}" */
  Studio.on = (fn) => `Studio.run('${Studio.cb(fn)}',event)`;
  Studio.run = (id, ev) => {
    const fn = cbs.get(id);
    if (fn) return fn(ev);
  };

  /* ───────── render & navigation ───────── */
  Studio.rerender = () => {
    const a = document.activeElement;
    const id = a && a.id;
    let s = null, e = null;
    try { s = a.selectionStart; e = a.selectionEnd; } catch {}
    const y = window.scrollY;
    const mainScroll = document.querySelector(".sh-main")?.scrollTop || 0;
    window.render();
    window.scrollTo(0, y);
    const m = document.querySelector(".sh-main");
    if (m) m.scrollTop = mainScroll;
    if (id) {
      const el = document.getElementById(id);
      if (el) {
        el.focus();
        try { if (s != null) el.setSelectionRange(s, e); } catch {}
      }
    }
  };
  Studio.ALIASES = {
    overview: "home",
    integrations: "apps",
    homepage: "theme-editor",
    operations: "production",
    bulk: "products",
    crm: "customers",
    draft_orders: "drafts",
    checkouts: "abandoned",
    purchase_orders: "po",
    gift_cards: "gift-cards",
    articles: "blogs",
  };
  Studio.ADMIN_PATHS = {
    home: "/admin",
    orders: "/admin/orders",
    drafts: "/admin/draft_orders",
    abandoned: "/admin/checkouts",
    returns: "/admin/returns",
    production: "/admin/production",
    products: "/admin/products",
    collections: "/admin/collections",
    inventory: "/admin/inventory",
    po: "/admin/purchase_orders",
    transfers: "/admin/transfers",
    "gift-cards": "/admin/gift_cards",
    reviews: "/admin/reviews",
    categories: "/admin/categories",
    customers: "/admin/customers",
    segments: "/admin/segments",
    campaigns: "/admin/marketing",
    automations: "/admin/automations",
    discounts: "/admin/discounts",
    blogs: "/admin/articles",
    "blog-manage": "/admin/blogs",
    comments: "/admin/comments",
    pages: "/admin/pages",
    files: "/admin/files",
    menus: "/admin/menus",
    metaobjects: "/admin/metaobjects",
    "custom-fields": "/admin/metafields",
    markets: "/admin/markets",
    analytics: "/admin/analytics",
    reports: "/admin/reports",
    themes: "/admin/themes",
    "theme-editor": "/admin/themes/current/editor",
    templates: "/admin/templates",
    "offer-display": "/admin/offers",
    checkout: "/admin/settings/checkout",
    releases: "/admin/releases",
    optimization: "/admin/seo/optimization",
    seo: "/admin/seo",
    redirects: "/admin/redirects",
    sitemap: "/admin/sitemap",
    "structured-data": "/admin/structured-data",
    "knowledge-base": "/admin/knowledge-base",
    "data-health": "/admin/data-health",
    "channel-google": "/admin/channels/google",
    "channel-meta": "/admin/channels/meta",
    "channel-ai": "/admin/channels/ai",
    apps: "/admin/apps",
    "app-embeds": "/admin/apps/embeds",
    "customer-events": "/admin/settings/customer_events",
    personalization: "/admin/personalization",
    settings: "/admin/settings",
    payments: "/admin/settings/payments",
    "shipping-docs": "/admin/settings/shipping",
  };
  Studio.pathFor = (tab, params) => {
    const resolved = Studio.resolve(tab);
    const p = params || {};
    if (resolved === "products" && p.edit) {
      return p.edit === "new" ? "/admin/products/new" : "/admin/products/" + encodeURIComponent(p.edit);
    }
    if (resolved === "collections" && p.edit) {
      return p.edit === "new" ? "/admin/collections/new" : "/admin/collections/" + encodeURIComponent(p.edit);
    }
    if (resolved === "blogs" && p.edit) {
      return p.edit === "new" ? "/admin/articles/new" : "/admin/articles/" + encodeURIComponent(p.edit);
    }
    if (resolved === "pages" && p.edit) {
      return p.edit === "new" ? "/admin/pages/new" : "/admin/pages/" + encodeURIComponent(p.edit);
    }
    return Studio.ADMIN_PATHS[resolved] || ("/admin/" + encodeURIComponent(resolved));
  };
  Studio.syncFromRoute = (subPath) => {
    const clean = String(subPath || "").replace(/^\/+|\/+$/g, "");
    if (!clean) {
      window.state.adminTab = window.state.adminTab || "home";
      return;
    }
    const parts = clean.split("/");
    const head = parts[0];
    const rest = parts[1] ? decodeURIComponent(parts.slice(1).join("/")) : "";
    if (head === "products") {
      window.state.adminTab = "products";
      Studio.ui.params = rest ? { edit: rest } : {};
      return;
    }
    if (head === "collections") {
      window.state.adminTab = "collections";
      Studio.ui.params = rest ? { edit: rest } : {};
      return;
    }
    if (head === "articles") {
      window.state.adminTab = "blogs";
      Studio.ui.params = rest ? { edit: rest } : {};
      return;
    }
    if (head === "pages") {
      window.state.adminTab = "pages";
      Studio.ui.params = rest ? { edit: rest } : {};
      return;
    }
    if (clean === "themes/current/editor") {
      window.state.adminTab = "theme-editor";
      Studio.ui.params = {};
      return;
    }
    const matched = Object.entries(Studio.ADMIN_PATHS).find(([, path]) => path === "/admin/" + clean);
    if (matched) {
      window.state.adminTab = matched[0];
      Studio.ui.params = {};
      return;
    }
    const fallback = Studio.resolve(head);
    if (Studio.modules[fallback]) {
      window.state.adminTab = fallback;
      Studio.ui.params = {};
    }
  };
  Studio.resolve = (tab) => Studio.ALIASES[tab] || tab;
  Studio.toggleMobileNav = (open) => {
    Studio.ui.mobileNavOpen = typeof open === "boolean" ? open : !Studio.ui.mobileNavOpen;
    Studio.rerender();
  };
  Studio.go = (tab, params) => {
    if (Studio.dirty && !window.confirm("You have unsaved changes. Leave this page and discard them?")) return;
    Studio.clearDirty();
    const resolved = Studio.resolve(tab);
    window.state.adminTab = resolved;
    Studio.ui.params = params || {};
    Studio.ui.mobileNavOpen = false;
    window.shProductEditorOpen = false;
    window.shBlogEditorOpen = false;
    const nextHash = "#" + Studio.pathFor(resolved, Studio.ui.params);
    if (location.hash !== nextHash) {
      Studio.__internalHashJump = true;
      location.hash = nextHash;
    }
    window.render();
    window.scrollTo(0, 0);
  };
  Studio.param = (k) => (Studio.ui.params || {})[k];
  Studio.setParam = (k, v) => {
    Studio.ui.params = { ...(Studio.ui.params || {}), [k]: v };
    const nextHash = "#" + Studio.pathFor(window.state.adminTab || "home", Studio.ui.params);
    if (location.hash !== nextHash) {
      Studio.__internalHashJump = true;
      location.hash = nextHash;
    }
    Studio.rerender();
  };
  Studio.register = (tab, def) => {
    Studio.modules[tab] = def;
  };

  Studio.ic = (name, size, style) => (window.ic ? window.ic(name, size, style) : "");

  /* ───────── navigation tree (spec §3 / UI 05) ───────── */
  Studio.NAV = [
    { id: "home", icon: "home", label: "Home" },
    { id: "orders", icon: "orders", label: "Orders", children: [["orders", "All orders"], ["drafts", "Draft orders"], ["abandoned", "Abandoned checkouts"], ["returns", "Returns & RTO"], ["production", "Production queue"]] },
    { id: "products", icon: "tag", label: "Products", children: [["products", "All products"], ["collections", "Collections"], ["inventory", "Inventory"], ["po", "Purchase orders"], ["transfers", "Transfers"], ["gift-cards", "Gift cards"], ["reviews", "Reviews"], ["categories", "Category attributes"]] },
    { id: "customers", icon: "users", label: "Customers", children: [["customers", "All customers"], ["segments", "Segments"]] },
    { id: "campaigns", icon: "mail", label: "Marketing", children: [["campaigns", "Campaigns"], ["automations", "Automations"]] },
    { id: "discounts", icon: "percent", label: "Discounts" },
    { id: "blogs", icon: "fileText", label: "Content", children: [["blogs", "Blog posts"], ["blog-manage", "Manage blogs"], ["comments", "Comments"], ["pages", "Pages"], ["files", "Files"], ["menus", "Menus"], ["metaobjects", "Reusable content"], ["custom-fields", "Custom fields"]] },
    { id: "markets", icon: "globe", label: "Markets" },
    { id: "analytics", icon: "barChart", label: "Analytics", children: [["analytics", "Overview"], ["reports", "Reports"]] },
    { section: "Online store" },
    { id: "themes", icon: "layout", label: "Online Store", children: [["themes", "Themes"], ["theme-editor", "Theme editor"], ["templates", "Templates"], ["offer-display", "Offer display"], ["checkout", "Checkout"], ["releases", "Releases"]] },
    { id: "seo", icon: "search", label: "SEO & AI Search", children: [["optimization", "15-Pillar SEO/AEO/GEO"], ["seo", "SEO overview"], ["redirects", "Redirects"], ["sitemap", "Sitemap & robots"], ["structured-data", "Structured data"], ["knowledge-base", "AI knowledge base"], ["data-health", "Data health"]] },
    { section: "Sales channels" },
    { id: "channel-google", icon: "globe", label: "Google & YouTube" },
    { id: "channel-meta", icon: "users", label: "Facebook & Instagram" },
    { id: "channel-ai", icon: "sparkles", label: "AI shopping channels" },
    { section: "Apps" },
    { id: "apps", icon: "grid", label: "Apps & integrations", children: [["apps", "All apps"], ["app-embeds", "App embeds"], ["customer-events", "Customer events"]] },
    { id: "personalization", icon: "gift", label: "Personalisation" },
    { section: "" },
    { id: "settings", icon: "settings", label: "Settings", children: [["settings", "General"], ["payments", "Payments"], ["shipping-docs", "Shipping documents"], ["checkout", "Checkout"]] },
  ];

  Studio.sidebar = (rawTab) => {
    const tab = Studio.resolve(rawTab);
    const esc = Studio.esc;
    const item = (id, icon, label, sub) =>
      `<button class="sh-nav-item ${sub ? "sh-nav-sub" : ""} ${tab === id ? "active" : ""}" onclick="Studio.go('${id}')"><span class="st-nav-ic">${sub ? "" : Studio.ic(icon, 15)}</span><span>${esc(label)}</span></button>`;
    const rows = Studio.NAV.map((n) => {
      if (n.section !== undefined) return n.section ? `<div class="sh-nav-label">${esc(n.section)}</div>` : `<div class="st-nav-gap"></div>`;
      const inGroup = n.id === tab || (n.children || []).some((c) => c[0] === tab);
      let html = item(n.id, n.icon, n.label, false);
      if (n.children && inGroup) html += n.children.filter((c) => c[0] !== n.id || n.children.length > 1).map((c) => item(c[0], "", c[1], true)).join("");
      return html;
    }).join("");
    return `<aside class="sh-sidebar ${Studio.ui.mobileNavOpen ? "is-open" : ""}">
      <div>
        <div class="sh-brand">
          <div style="display:flex;align-items:center;gap:8px;"><span class="sh-brand-mark">U</span><strong style="color:#fff;font-size:14px;">Uphariq Studio</strong></div>
          <div style="display:flex;align-items:center;gap:6px;">
            <a href="#/" style="color:#d3cec7;display:inline-flex;align-items:center;padding:4px;" title="View online store">${Studio.ic("external", 14)}</a>
            <button type="button" class="sh-sidebar-close" onclick="Studio.toggleMobileNav(false)" aria-label="Close navigation">${Studio.ic("close", 16)}</button>
          </div>
        </div>
        <button class="sh-search-pill" onclick="Studio.palette()"><span style="display:inline-flex;align-items:center;gap:6px;">${Studio.ic("search", 13)} Search admin</span><kbd>Ctrl+K</kbd></button>
        <nav class="sh-nav-group" aria-label="Admin navigation">${rows}</nav>
      </div>
      <div class="sh-store-foot">
        <span class="sh-avatar">UQ</span>
        <div style="min-width:0;"><div style="font-size:12.5px;font-weight:600;color:#fff;">Uphariq</div><div style="font-size:10.5px;color:#aba49b;">Owner · Jodhpur Studio</div></div>
      </div>
    </aside>`;
  };

  Studio.shell = (rawTab) => {
    const tab = Studio.resolve(rawTab);
    const mod = Studio.modules[tab];
    if (!mod) return null;
    let body = "";
    try {
      body = mod.render();
    } catch (err) {
      console.error(err);
      body = Studio.page({ title: mod.title || tab, body: `<div class="sh-card"><strong style="color:#B83838">This module failed to render.</strong><pre class="st-code">${Studio.esc(err && err.stack)}</pre></div>` });
    }
    const mobileBar = `
      <header class="sh-mobile-bar">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <button type="button" class="sh-mob-menu-btn" onclick="Studio.toggleMobileNav()" aria-label="Open Studio menu">${Studio.ic("menu", 18)}</button>
          <span class="sh-brand-mark" style="width:26px;height:26px;font-size:12px;">U</span>
          <strong style="color:#fff;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Uphariq Studio</strong>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="sh-mob-icon-btn" onclick="Studio.palette()" aria-label="Search Admin">${Studio.ic("search", 15)}</button>
          <a href="#/" class="sh-mob-store-pill">${Studio.ic("external", 12)} Store</a>
        </div>
      </header>
      ${Studio.ui.mobileNavOpen ? `<div class="sh-sidebar-backdrop" onclick="Studio.toggleMobileNav(false)"></div>` : ""}`;
    return `${mobileBar}<div class="sh-admin-shell ${tab === "theme-editor" ? "st-theme-full" : ""}">${Studio.sidebar(tab)}<div class="sh-main">${Studio.demoBanner()}${body}</div></div>
      <div class="sh-sidekick-bar"><span class="sh-sidekick-dot">${Studio.ic("sparkles", 13)}</span><span>Uphariq AI assistant</span><button class="sh-btn" style="padding:3px 10px;border-radius:999px;font-size:11.5px;" onclick="state.aiOpen=true;render();">Ask</button></div>`;
  };
  Studio.demoBanner = () =>
    Studio.get("hideDemoBanner", false)
      ? ""
      : `<div class="st-demo-banner"><span style="display:inline-flex;align-items:center;gap:6px;">${Studio.ic("info", 14)} <span>Static demo admin — changes are saved in <b>this browser</b> (localStorage). The production Next.js build saves to PostgreSQL and keeps secrets on the server.</span></span><button onclick="${Studio.on(() => { Studio.set("hideDemoBanner", true); Studio.rerender(); })}">Dismiss</button></div>`;

  /* ───────── layout helpers ───────── */
  Studio.page = ({ title, back, backLabel, badges, actions, body, subtitle }) => `
    <div class="sh-topbar">
      <div style="display:flex;align-items:center;gap:10px;min-width:0;">
        ${back ? `<button class="st-back" style="display:inline-flex;align-items:center;justify-content:center" title="${Studio.esc(backLabel || "Back")}" onclick="Studio.go('${back}')">${Studio.ic("arrowLeft", 15)}</button>` : ""}
        <div style="min-width:0;"><h1 class="sh-page-title">${Studio.esc(title)} ${badges || ""}</h1>${subtitle ? `<div class="st-muted" style="margin-top:2px;">${subtitle}</div>` : ""}</div>
      </div>
      <div class="st-actions">${actions || ""}</div>
    </div>${body || ""}`;
  Studio.card = (title, body, right) =>
    `<section class="sh-card st-card">${title ? `<div class="st-card-head"><h2>${Studio.esc(title)}</h2>${right ? `<div>${right}</div>` : ""}</div>` : ""}${body}</section>`;
  Studio.btn = (label, onclick, kind) => `<button type="button" class="sh-btn ${kind === "primary" ? "sh-btn-dark" : kind === "danger" ? "st-btn-danger" : kind === "plain" ? "st-btn-plain" : ""}" onclick="${onclick}">${label}</button>`;
  Studio.pill = (text, tone) => {
    const t = String(text || "").toLowerCase();
    const map = { active: "ok", published: "ok", verified: "ok", connected: "ok", paid: "ok", fulfilled: "ok", approved: "ok", enabled: "ok", received: "ok", draft: "neutral", archived: "muted", scheduled: "info", pending: "warn", unsaved: "warn", unfulfilled: "warn", "credentials saved": "info", "not connected": "muted", rejected: "err", spam: "err", error: "err", failed: "err", cancelled: "muted", partial: "warn", hidden: "muted" };
    return `<span class="st-pill st-pill-${tone || map[t] || "neutral"}">${Studio.esc(text)}</span>`;
  };
  Studio.liveNotice = (status) => {
    const s = String(status || "draft").toLowerCase();
    if (s === "active" || s === "published")
      return `<div class="st-notice st-notice-live">${Studio.ic("check", 14)} Live resource — saving changes updates the public website immediately.</div>`;
    if (s === "scheduled") return `<div class="st-notice st-notice-info">${Studio.ic("clock", 14)} Scheduled — becomes visible automatically at the publish time.</div>`;
    if (s === "archived") return `<div class="st-notice">Archived — hidden from the store and sales channels.</div>`;
    return `<div class="st-notice">Draft — saving does not affect the live website until you publish.</div>`;
  };

  /* ───────── form helpers ───────── */
  const attrs = (o) => `id="${o.id}" ${o.dirty === false ? "" : `oninput="Studio.markDirty()" onchange="Studio.markDirty()"`} ${o.disabled ? "disabled" : ""}`;
  Studio.input = (o) =>
    `<label class="st-field"><span class="sh-label">${Studio.esc(o.label || "")}${o.required ? " *" : ""}</span><input class="sh-input" type="${o.type || "text"}" ${attrs(o)} value="${Studio.esc(o.value ?? "")}" placeholder="${Studio.esc(o.placeholder || "")}" ${o.step ? `step="${o.step}"` : ""} ${o.min != null ? `min="${o.min}"` : ""}/>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  Studio.textarea = (o) =>
    `<label class="st-field"><span class="sh-label">${Studio.esc(o.label || "")}</span><textarea class="sh-input" rows="${o.rows || 3}" ${attrs(o)} placeholder="${Studio.esc(o.placeholder || "")}">${Studio.esc(o.value ?? "")}</textarea>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  Studio.select = (o) =>
    `<label class="st-field"><span class="sh-label">${Studio.esc(o.label || "")}</span><select class="sh-select" ${attrs(o)}>${(o.options || [])
      .map((op) => {
        const v = Array.isArray(op) ? op[0] : typeof op === "object" ? op.value : op;
        const l = Array.isArray(op) ? op[1] : typeof op === "object" ? op.label : op;
        return `<option value="${Studio.esc(v)}" ${String(v) === String(o.value ?? "") ? "selected" : ""}>${Studio.esc(l)}</option>`;
      })
      .join("")}</select>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  Studio.check = (o) =>
    `<label class="st-check"><input type="checkbox" ${attrs(o)} ${o.checked ? "checked" : ""}/> <span>${Studio.esc(o.label || "")}</span></label>${o.help ? `<small class="st-help">${o.help}</small>` : ""}`;
  Studio.val = (id) => {
    const el = document.getElementById(id);
    if (!el) return "";
    if (el.type === "checkbox") return el.checked;
    if (el.isContentEditable) return el.innerHTML;
    return el.value;
  };
  Studio.rte = (id, html, placeholder, minH) => {
    const out = window.shVisualEditorHtml ? window.shVisualEditorHtml(id, html, placeholder, minH) : `<div id="${id}" contenteditable="true" class="sh-rte-body">${html || ""}</div>`;
    return out.replace(`id="${id}" class="sh-rte-body"`, `id="${id}" class="sh-rte-body" oninput="Studio.markDirty()"`);
  };
  /** Sanitizer for HTML source mode: removes scripts, iframes, inline event handlers and javascript: URLs. */
  Studio.sanitize = (html) => {
    const tpl = document.createElement("template");
    tpl.innerHTML = String(html || "");
    tpl.content.querySelectorAll("script,iframe,object,embed,style,link,meta,form").forEach((n) => n.remove());
    tpl.content.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((a) => {
        if (/^on/i.test(a.name) || (/^(href|src|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
      });
    });
    return tpl.innerHTML;
  };
  Studio.copy = (text) => {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
      () => Studio.toast("Copied to clipboard"),
      () => window.prompt("Copy this value:", text)
    );
  };
  Studio.copyBox = (text, label) =>
    `<div class="st-copy">${label ? `<span class="sh-label">${Studio.esc(label)}</span>` : ""}<div class="st-copy-row"><code>${Studio.esc(text)}</code><button type="button" class="sh-btn" onclick="${Studio.on(() => Studio.copy(text))}">Copy</button></div></div>`;
  Studio.seoPreview = (title, desc, path) =>
    `<div class="st-serp"><div class="st-serp-url">uphariq.com › ${Studio.esc(String(path || "").replace(/^\//, "").split("/").join(" › "))}</div><div class="st-serp-title">${Studio.esc((title || "Untitled").slice(0, 70))}</div><div class="st-serp-desc">${Studio.esc((desc || "Add a meta description to control how this page appears in search results.").slice(0, 160))}</div><div class="st-muted" style="margin-top:6px;">Title ${String(title || "").length}/60 · Description ${String(desc || "").length}/160</div></div>`;

  /* ───────── modal & confirm ───────── */
  const root = () => {
    let r = document.getElementById("studio-modal-root");
    if (!r) {
      r = document.createElement("div");
      r.id = "studio-modal-root";
      document.body.appendChild(r);
    }
    return r;
  };
  /** Studio.modal({title, body, wide, actions:[{label, kind:'primary'|'danger', run: () => boolean|void}]}) — return false from run to keep open */
  Studio.modal = ({ title, body, wide, actions }) => {
    const acts = (actions || [{ label: "Close" }])
      .map((a) => `<button type="button" class="sh-btn ${a.kind === "primary" ? "sh-btn-dark" : a.kind === "danger" ? "st-btn-danger" : ""}" onclick="${Studio.on(() => { const keep = a.run ? a.run() === false : false; if (!keep) Studio.closeModal(); })}">${Studio.esc(a.label)}</button>`)
      .join("");
    root().innerHTML = `<div class="st-modal-back" onclick="if(event.target===this)Studio.closeModal()"><div class="st-modal ${wide ? "st-modal-wide" : ""}" role="dialog" aria-modal="true" aria-label="${Studio.esc(title)}"><div class="st-modal-head"><h3>${Studio.esc(title)}</h3><button class="st-x" onclick="Studio.closeModal()" aria-label="Close">×</button></div><div class="st-modal-body">${body || ""}</div><div class="st-modal-foot">${acts}</div></div></div>`;
    setTimeout(() => root().querySelector("input,select,textarea")?.focus(), 30);
  };
  Studio.closeModal = () => { root().innerHTML = ""; };
  Studio.confirm = (message, onYes, label) =>
    Studio.modal({ title: "Please confirm", body: `<p style="font-size:13.5px;line-height:1.55">${message}</p>`, actions: [{ label: "Cancel" }, { label: label || "Confirm", kind: "danger", run: onYes }] });
  Studio.ask = (title, label, def, onOk) =>
    Studio.modal({ title, body: `<label class="st-field"><span class="sh-label">${Studio.esc(label)}</span><input class="sh-input" id="st-ask-input" value="${Studio.esc(def || "")}"/></label>`, actions: [{ label: "Cancel" }, { label: "Save", kind: "primary", run: () => { const v = document.getElementById("st-ask-input").value.trim(); if (!v) return false; onOk(v); } }] });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") Studio.closeModal();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && window.state?.route === "/admin") { e.preventDefault(); Studio.palette(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && Studio.dirty) { e.preventDefault(); Studio.saveCurrent(); }
  });

  /* ───────── unsaved-changes save bar ───────── */
  Studio.dirty = false;
  Studio.editorHandlers = null;
  /** Call inside an editor render: Studio.editor({ save: () => {...}, discard: () => {...} }) */
  Studio.editor = (h) => { Studio.editorHandlers = h; return ""; };
  const bar = () => {
    let b = document.getElementById("studio-savebar");
    if (!b) { b = document.createElement("div"); b.id = "studio-savebar"; document.body.appendChild(b); }
    return b;
  };
  Studio.markDirty = () => {
    if (!Studio.editorHandlers) return;
    if (Studio.dirty) return;
    Studio.dirty = true;
    bar().innerHTML = `<div class="st-savebar"><span>● Unsaved changes</span><div style="display:flex;gap:8px;"><button class="sh-btn" onclick="Studio.discardCurrent()">Discard</button><button class="sh-btn sh-btn-dark" onclick="Studio.saveCurrent()">Save</button></div></div>`;
  };
  Studio.clearDirty = () => { Studio.dirty = false; bar().innerHTML = ""; };
  Studio.saveCurrent = () => {
    const h = Studio.editorHandlers;
    if (!h || !h.save) return;
    const ok = h.save();
    if (ok !== false) { Studio.clearDirty(); }
  };
  Studio.discardCurrent = () => {
    const h = Studio.editorHandlers;
    Studio.clearDirty();
    if (h && h.discard) h.discard(); else Studio.rerender();
  };
  window.addEventListener("beforeunload", (e) => { if (Studio.dirty) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("hashchange", () => { Studio.clearDirty(); Studio.closeModal(); });

  /* ───────── prev / next resource navigation ───────── */
  Studio.prevNext = (tab, keys, current, param) => {
    const i = keys.indexOf(current);
    const prev = i > 0 ? keys[i - 1] : null;
    const next = i >= 0 && i < keys.length - 1 ? keys[i + 1] : null;
    const goto = (k) => Studio.on(() => Studio.go(tab, { ...(Studio.ui.params || {}), [param]: k }));
    return `<span class="st-pn"><button class="sh-btn" ${prev ? `onclick="${goto(prev)}"` : "disabled"} title="Previous">‹</button><button class="sh-btn" ${next ? `onclick="${goto(next)}"` : "disabled"} title="Next">›</button></span>`;
  };
  /** More-actions dropdown: items [{label, run, danger}] */
  Studio.more = (items) =>
    `<details class="st-more"><summary class="sh-btn">More actions ▾</summary><div class="st-more-menu">${items
      .map((it) => `<button class="${it.danger ? "st-danger-text" : ""}" onclick="this.closest('details').open=false;${Studio.on(it.run)}">${Studio.esc(it.label)}</button>`)
      .join("")}</div></details>`;

  /* ───────── CSV export ───────── */
  Studio.csv = (filename, rows, cols) => {
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const out = [cols.map((c) => q(c.label)).join(","), ...rows.map((r) => cols.map((c) => q(c.csv ? c.csv(r) : c.text ? c.text(r) : r[c.key])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([out], { type: "text/csv" }));
    a.download = filename;
    a.click();
    Studio.toast(`Exported ${rows.length} rows`);
  };

  /* ───────── UNIVERSAL RESOURCE TABLE (spec §70) ─────────
   * Studio.table({
   *   id: 'products',                       // resource key, used for saved views
   *   rows: [...], rowKey: r => r.slug,
   *   columns: [{key,label,render?(r)->html,text?(r)->string,sort?(r)->value,hidden?:bool}],
   *   filters: [{key,label,options:[[value,label]...], test:(r,value)=>bool}],
   *   search: r => 'text to search',
   *   presetViews: [{name, filters:{key:value}, search:'', sort:{key,dir}}],
   *   bulkActions: [{label, danger?, run:(rows)=>void}],
   *   rowActions: r => [{label, run:()=>void}],
   *   onOpen: r => void, emptyText, exportName
   * })
   * Saved views store CONDITIONS (filters/search/sort/columns/order/pageSize) — rows are re-evaluated on every open.
   */
  Studio.tables = {};
  const tstate = (id) => {
    Studio.ui.tables[id] = Studio.ui.tables[id] || { search: "", filters: {}, sort: null, hidden: null, order: null, page: 1, pageSize: 25, selected: {}, view: "__all" };
    return Studio.ui.tables[id];
  };
  Studio.tableState = tstate;
  const T = (Studio.t = {});
  T.cfg = (id) => Studio.tables[id];
  T.views = (id) => Studio.get("views:" + id, []);
  T.saveViews = (id, v) => Studio.set("views:" + id, v);
  T.snapshot = (id) => {
    const s = tstate(id);
    return { search: s.search, filters: { ...s.filters }, sort: s.sort, hidden: s.hidden, order: s.order, pageSize: s.pageSize };
  };
  T.apply = (id, viewId) => {
    const s = tstate(id);
    const cfg = T.cfg(id);
    let v = null;
    if (viewId === "__all") v = { search: "", filters: {}, sort: null, hidden: null, order: null, pageSize: 25 };
    else if (String(viewId).startsWith("__preset")) v = (cfg.presetViews || [])[Number(String(viewId).slice(8))];
    else v = T.views(id).find((x) => x.id === viewId);
    if (!v) return;
    Object.assign(s, { search: v.search || "", filters: { ...(v.filters || {}) }, sort: v.sort || null, hidden: v.hidden || null, order: v.order || null, pageSize: v.pageSize || 25, page: 1, selected: {}, view: viewId });
    Studio.rerender();
  };
  T.saveAs = (id) =>
    Studio.ask("Save view", "View name (e.g. Products Missing SKU)", "", (name) => {
      const v = { id: Studio.uid("view"), name, ...T.snapshot(id) };
      T.saveViews(id, [...T.views(id), v]);
      tstate(id).view = v.id;
      Studio.toast(`Saved view “${name}” — it stores the conditions, not a copy of rows.`);
      Studio.rerender();
    });
  T.update = (id) => {
    const s = tstate(id);
    T.saveViews(id, T.views(id).map((v) => (v.id === s.view ? { ...v, ...T.snapshot(id) } : v)));
    Studio.toast("View updated");
    Studio.rerender();
  };
  T.rename = (id) => {
    const s = tstate(id);
    const v = T.views(id).find((x) => x.id === s.view);
    if (!v) return;
    Studio.ask("Rename view", "View name", v.name, (name) => { T.saveViews(id, T.views(id).map((x) => (x.id === v.id ? { ...x, name } : x))); Studio.rerender(); });
  };
  T.duplicate = (id) => {
    const s = tstate(id);
    const v = T.views(id).find((x) => x.id === s.view) || { name: "View", ...T.snapshot(id) };
    const copy = { ...Studio.clone(v), id: Studio.uid("view"), name: v.name + " copy" };
    T.saveViews(id, [...T.views(id), copy]);
    s.view = copy.id;
    Studio.rerender();
  };
  T.remove = (id) => {
    const s = tstate(id);
    Studio.confirm("Delete this saved view? Resources are not affected.", () => { T.saveViews(id, T.views(id).filter((x) => x.id !== s.view)); T.apply(id, "__all"); }, "Delete view");
  };
  T.reset = (id) => T.apply(id, tstate(id).view);
  T.setSearch = (id, v) => { const s = tstate(id); s.search = v; s.page = 1; Studio.rerender(); };
  T.setFilter = (id, k, v) => { const s = tstate(id); if (v === "") delete s.filters[k]; else s.filters[k] = v; s.page = 1; Studio.rerender(); };
  T.sortBy = (id, key) => { const s = tstate(id); s.sort = s.sort && s.sort.key === key ? { key, dir: s.sort.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }; Studio.rerender(); };
  T.page = (id, p) => { tstate(id).page = p; Studio.rerender(); };
  T.pageSize = (id, n) => { const s = tstate(id); s.pageSize = Number(n); s.page = 1; Studio.rerender(); };
  T.toggle = (id, key, on) => { const s = tstate(id); if (on) s.selected[key] = true; else delete s.selected[key]; Studio.rerender(); };
  T.togglePage = (id, keys, on) => { const s = tstate(id); keys.forEach((k) => (on ? (s.selected[k] = true) : delete s.selected[k])); Studio.rerender(); };
  T.clearSel = (id) => { tstate(id).selected = {}; Studio.rerender(); };
  T.compute = (id) => {
    const cfg = T.cfg(id);
    const s = tstate(id);
    let rows = (cfg.rows || []).slice();
    const q = (s.search || "").toLowerCase().trim();
    if (q) rows = rows.filter((r) => String(cfg.search ? cfg.search(r) : JSON.stringify(r)).toLowerCase().includes(q));
    Object.entries(s.filters || {}).forEach(([k, v]) => {
      const f = (cfg.filters || []).find((x) => x.key === k);
      if (f && v !== "") rows = rows.filter((r) => f.test(r, v));
    });
    if (s.sort) {
      const col = cfg.columns.find((c) => c.key === s.sort.key);
      if (col) {
        const g = col.sort || col.text || ((r) => r[col.key]);
        rows.sort((a, b) => {
          const x = g(a), y = g(b);
          const r = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), "en", { numeric: true });
          return s.sort.dir === "asc" ? r : -r;
        });
      }
    }
    return rows;
  };
  T.columnsModal = (id) => {
    const cfg = T.cfg(id);
    const s = tstate(id);
    const order = s.order || cfg.columns.map((c) => c.key);
    const hidden = s.hidden || cfg.columns.filter((c) => c.hidden).map((c) => c.key);
    const ordered = order.map((k) => cfg.columns.find((c) => c.key === k)).filter(Boolean).concat(cfg.columns.filter((c) => !order.includes(c.key)));
    const move = (k, d) => {
      const o = ordered.map((c) => c.key);
      const i = o.indexOf(k), j = i + d;
      if (j < 0 || j >= o.length) return;
      [o[i], o[j]] = [o[j], o[i]];
      s.order = o;
      T.columnsModal(id);
      Studio.rerender();
    };
    Studio.modal({
      title: "Show, hide and order columns",
      body: `<div class="st-list">${ordered
        .map((c) => `<div class="st-list-row"><label class="st-check"><input type="checkbox" ${hidden.includes(c.key) ? "" : "checked"} onchange="${Studio.on((e) => { const h = new Set(s.hidden || hidden); if (e.target.checked) h.delete(c.key); else h.add(c.key); s.hidden = [...h]; Studio.rerender(); })}"/> ${Studio.esc(c.label)}</label><span><button class="sh-btn" onclick="${Studio.on(() => move(c.key, -1))}">↑</button> <button class="sh-btn" onclick="${Studio.on(() => move(c.key, 1))}">↓</button></span></div>`)
        .join("")}</div><p class="st-muted">Column choices are kept when you save or update a view.</p>`,
      actions: [{ label: "Done", kind: "primary" }],
    });
  };
  T.exportCsv = (id, onlySelected) => {
    const cfg = T.cfg(id);
    const s = tstate(id);
    let rows = T.compute(id);
    if (onlySelected) rows = rows.filter((r) => s.selected[cfg.rowKey(r)]);
    Studio.csv((cfg.exportName || id) + ".csv", rows, cfg.columns.map((c) => ({ label: c.label, text: c.text || (c.render ? (r) => Studio.strip(c.render(r)) : (r) => r[c.key]) })));
  };
  T.preview = (id, key) => {
    const cfg = T.cfg(id);
    const r = (cfg.rows || []).find((x) => String(cfg.rowKey(x)) === String(key));
    if (!r) return;
    if (cfg.preview) return cfg.preview(r);
    Studio.modal({ title: "Preview", wide: true, body: `<table class="sh-table">${cfg.columns.map((c) => `<tr><th style="width:180px">${Studio.esc(c.label)}</th><td>${c.render ? c.render(r) : Studio.esc(c.text ? c.text(r) : r[c.key])}</td></tr>`).join("")}</table>`, actions: [{ label: "Close" }, ...(cfg.onOpen ? [{ label: "Open editor", kind: "primary", run: () => cfg.onOpen(r) }] : [])] });
  };

  Studio.table = (cfg) => {
    const id = cfg.id;
    Studio.tables[id] = cfg;
    const s = tstate(id);
    const esc = Studio.esc;
    const views = T.views(id);
    const presets = cfg.presetViews || [];
    const all = T.compute(id);
    const total = all.length;
    const pages = Math.max(1, Math.ceil(total / s.pageSize));
    if (s.page > pages) s.page = pages;
    const pageRows = all.slice((s.page - 1) * s.pageSize, s.page * s.pageSize);
    const order = s.order || cfg.columns.map((c) => c.key);
    const hidden = s.hidden || cfg.columns.filter((c) => c.hidden).map((c) => c.key);
    const cols = order.map((k) => cfg.columns.find((c) => c.key === k)).filter(Boolean).concat(cfg.columns.filter((c) => !order.includes(c.key))).filter((c) => !hidden.includes(c.key));
    const keys = pageRows.map((r) => String(cfg.rowKey(r)));
    const selKeys = Object.keys(s.selected);
    const selRows = (cfg.rows || []).filter((r) => s.selected[String(cfg.rowKey(r))]);
    const allOnPage = keys.length && keys.every((k) => s.selected[k]);
    const isCustom = views.some((v) => v.id === s.view);
    const tabBtn = (vid, name) => `<button class="st-viewtab ${s.view === vid ? "active" : ""}" onclick="Studio.t.apply('${id}','${vid}')">${esc(name)}</button>`;

    const filterBar = (cfg.filters || [])
      .map((f) => `<select class="st-mini-select" onchange="Studio.t.setFilter('${id}','${f.key}',this.value)" aria-label="${esc(f.label)}"><option value="">${esc(f.label)}: any</option>${f.options.map(([v, l]) => `<option value="${esc(v)}" ${String(s.filters[f.key] ?? "") === String(v) ? "selected" : ""}>${esc(f.label)}: ${esc(l)}</option>`).join("")}</select>`)
      .join("");
    const activeChips = Object.entries(s.filters).map(([k, v]) => {
      const f = (cfg.filters || []).find((x) => x.key === k);
      const l = f ? (f.options.find((o) => String(o[0]) === String(v)) || [v, v])[1] : v;
      return `<span class="st-chip">${esc(f ? f.label : k)}: ${esc(l)} <button onclick="Studio.t.setFilter('${id}','${k}','')" aria-label="Remove filter">×</button></span>`;
    }).join("");

    return `<div class="sh-card sh-card-flush st-table-card">
      <div class="st-viewtabs">
        ${tabBtn("__all", "All")}
        ${presets.map((p, i) => tabBtn("__preset" + i, p.name)).join("")}
        ${views.map((v) => tabBtn(v.id, v.name)).join("")}
        <button class="st-viewtab st-viewtab-add" onclick="Studio.t.saveAs('${id}')" title="Save current filters as a view">＋ Save view</button>
        ${isCustom ? `<span class="st-view-tools"><button onclick="Studio.t.update('${id}')">Update</button><button onclick="Studio.t.rename('${id}')">Rename</button><button onclick="Studio.t.duplicate('${id}')">Duplicate</button><button onclick="Studio.t.reset('${id}')">Reset</button><button class="st-danger-text" onclick="Studio.t.remove('${id}')">Delete</button></span>` : s.view !== "__all" ? `<span class="st-view-tools"><button onclick="Studio.t.reset('${id}')">Reset</button><button onclick="Studio.t.duplicate('${id}')">Duplicate as custom</button></span>` : ""}
      </div>
      <div class="sh-filter-bar">
        <input class="sh-filter-input" id="st-search-${id}" type="search" placeholder="Search ${esc(cfg.noun || "")}…" value="${esc(s.search)}" oninput="Studio.t.setSearch('${id}',this.value)"/>
        ${filterBar}
        <button class="sh-btn" onclick="Studio.t.columnsModal('${id}')" title="Show/hide columns">▥ Columns</button>
        <button class="sh-btn" onclick="Studio.t.exportCsv('${id}')">⇩ Export</button>
      </div>
      ${activeChips ? `<div class="st-chips">${activeChips}</div>` : ""}
      ${selKeys.length ? `<div class="st-bulkbar"><strong>${selKeys.length} selected</strong>${(cfg.bulkActions || []).map((b, i) => `<button class="sh-btn ${b.danger ? "st-btn-danger" : ""}" onclick="${Studio.on(() => b.run(selRows))}">${esc(b.label)}</button>`).join("")}<button class="sh-btn" onclick="Studio.t.exportCsv('${id}',true)">Export selected</button><button class="st-btn-plain" onclick="Studio.t.clearSel('${id}')">Clear</button></div>` : ""}
      <div class="st-table-wrap"><table class="sh-table">
        <thead><tr>
          <th style="width:34px"><input type="checkbox" aria-label="Select page" ${allOnPage ? "checked" : ""} onchange="${Studio.on((e) => T.togglePage(id, keys, e.target.checked))}"/></th>
          ${cols.map((c) => `<th><button class="st-th" onclick="Studio.t.sortBy('${id}','${c.key}')">${esc(c.label)} ${s.sort && s.sort.key === c.key ? (s.sort.dir === "asc" ? "▲" : "▼") : ""}</button></th>`).join("")}
          <th style="text-align:right">Actions</th>
        </tr></thead>
        <tbody>${pageRows.length ? pageRows.map((r) => {
          const k = String(cfg.rowKey(r));
          const acts = cfg.rowActions ? cfg.rowActions(r) : [];
          return `<tr class="${s.selected[k] ? "st-row-sel" : ""}">
            <td><input type="checkbox" aria-label="Select row" ${s.selected[k] ? "checked" : ""} onchange="${Studio.on((e) => T.toggle(id, k, e.target.checked))}"/></td>
            ${cols.map((c, ci) => `<td ${ci === 0 && cfg.onOpen ? `class="st-open-cell" onclick="${Studio.on(() => cfg.onOpen(r))}"` : ""}>${c.render ? c.render(r) : esc(c.text ? c.text(r) : r[c.key])}</td>`).join("")}
            <td style="text-align:right;white-space:nowrap"><button class="st-icon-btn" title="Preview" onclick="Studio.t.preview('${id}','${esc(k)}')">${Studio.ic("eye", 14)}</button>${cfg.onOpen ? `<button class="st-icon-btn" title="Open editor" onclick="${Studio.on(() => cfg.onOpen(r))}">${Studio.ic("edit", 14)}</button>` : ""}${acts.length ? Studio.more(acts).replace("More actions ▾", "⋯") : ""}</td>
          </tr>`;
        }).join("") : `<tr><td colspan="${cols.length + 2}"><div class="sh-empty"><strong>${esc(cfg.emptyText || "No results match these conditions")}</strong><span class="st-muted">Try clearing filters or search.</span></div></td></tr>`}</tbody>
      </table></div>
      <div class="st-pager">
        <span class="st-muted">${total} result${total === 1 ? "" : "s"} · page ${s.page} of ${pages}</span>
        <span style="display:flex;gap:6px;align-items:center;">
          <select class="st-mini-select" onchange="Studio.t.pageSize('${id}',this.value)">${[10, 25, 50, 100].map((n) => `<option ${n === s.pageSize ? "selected" : ""} value="${n}">${n} / page</option>`).join("")}</select>
          <button class="sh-btn" ${s.page <= 1 ? "disabled" : ""} onclick="Studio.t.page('${id}',${s.page - 1})">‹ Prev</button>
          <button class="sh-btn" ${s.page >= pages ? "disabled" : ""} onclick="Studio.t.page('${id}',${s.page + 1})">Next ›</button>
        </span>
      </div>
    </div>`;
  };

  /* ───────── command palette ───────── */
  Studio.palette = () => {
    const D = Studio.data();
    const entries = [];
    Studio.NAV.forEach((n) => { if (n.id) { entries.push([n.label, n.id, {}]); (n.children || []).forEach((c) => entries.push([n.label + " › " + c[1], c[0], {}])); } });
    (D.products || []).forEach((p) => entries.push(["Product: " + p.title, "products", { edit: p.slug }]));
    (D.collections || []).forEach((c) => entries.push(["Collection: " + c.title, "collections", { edit: c.slug }]));
    (D.blogs || []).forEach((b) => entries.push(["Blog post: " + b.title, "blogs", { edit: b.slug }]));
    (D.integrations || []).forEach((i) => entries.push(["App: " + i.name, "apps", { app: i.key }]));
    Studio.ui.paletteEntries = entries;
    const list = (q) => entries.filter((e) => e[0].toLowerCase().includes(q.toLowerCase())).slice(0, 12).map((e) => `<button class="st-pal-item" onclick="${Studio.on(() => { Studio.closeModal(); Studio.go(e[1], e[2]); })}">${Studio.esc(e[0])}</button>`).join("");
    Studio.modal({
      title: "Search Uphariq Studio",
      body: `<input class="sh-input" id="st-pal-q" placeholder="Search pages, products, collections, posts, apps…" oninput="document.getElementById('st-pal-list').innerHTML=Studio._palList(this.value)"/><div id="st-pal-list" class="st-pal-list">${list("")}</div>`,
      actions: [{ label: "Close" }],
    });
    Studio._palList = list;
  };
})();
