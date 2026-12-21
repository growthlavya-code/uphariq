/* Uphariq Commerce Studio — Visual Theme Editor, Templates, Releases, Offer Display, Checkout & Shipping Docs
 * Tabs: themes, theme-editor, templates, offer-display, checkout, shipping-docs, releases
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;

  if (!document.getElementById("st-css-theme")) {
    const st = document.createElement("style");
    st.id = "st-css-theme";
    st.textContent = `
.st-theme-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid #DEE4EA;border-radius:8px;padding:8px 12px;margin-bottom:10px}
.st-theme-vp-mobile .st-preview-frame{max-width:390px}
.st-theme-vp-desktop .st-preview-frame{max-width:100%}
.st-theme-sec{padding:18px 20px;border-bottom:1px solid rgba(0,0,0,.06);transition:outline .1s}
.st-theme-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px}
.st-theme-pcard{border:1px solid rgba(0,0,0,.09);border-radius:8px;overflow:hidden;background:#fff;font-size:12px}
.st-theme-pcard img{width:100%;height:120px;object-fit:cover;display:block;background:#f3f5f7}
.st-theme-pcard div{padding:7px 9px}
.st-theme-block-pill{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px 5px 24px;font-size:12px;cursor:pointer;border-left:2px solid transparent}
.st-theme-block-pill:hover{background:#f4f7f9}
.st-theme-block-pill.sel{background:#eaf4f5;border-left-color:#176C78;font-weight:600}
.st-theme-doc{background:#fff;border:1px solid #DEE4EA;border-radius:8px;padding:24px;font-size:12.5px;color:#18212A;max-width:760px;margin:0 auto}
.st-theme-doc table{width:100%;border-collapse:collapse;margin:12px 0}
.st-theme-doc th,.st-theme-doc td{border:1px solid #DEE4EA;padding:7px 9px;text-align:left;font-size:12px}
.st-theme-timer{display:inline-flex;gap:8px;align-items:center;padding:8px 14px;border-radius:8px;font-weight:700;font-size:13.5px}
`;
    document.head.appendChild(st);
  }

  /* ───────── Section & block schemas (Layer 3) ───────── */
  const SECTION_LIBRARY = {
    "announcement-bar": {
      label: "Announcement bar",
      defaults: { text: "Handcrafted in Jodhpur · Free shipping across India on prepaid orders above ₹499", bg: "#17212B", color: "#FFFFFF" },
      schema: [
        { key: "text", label: "Announcement message", type: "text" },
        { key: "bg", label: "Background color", type: "color" },
        { key: "color", label: "Text color", type: "color" },
      ],
      blocks: [],
    },
    header: {
      label: "Header & mega menu",
      defaults: { brandName: "Uphariq", sticky: true, showSearch: true, menuHandle: "main-menu" },
      schema: [
        { key: "brandName", label: "Brand label", type: "text" },
        { key: "menuHandle", label: "Navigation menu handle", type: "text" },
        { key: "sticky", label: "Enable sticky header", type: "checkbox" },
        { key: "showSearch", label: "Show predictive search bar", type: "checkbox" },
      ],
      blocks: [],
    },
    "hero-banner": {
      label: "Hero banner",
      defaults: {
        heading: "Meaningful Frames, Divine Wall Art & Personalised Keepsakes",
        subheading: "300 GSM archival prints & handcrafted frames made in Jodhpur for Indian homes.",
        ctaLabel: "Explore collections",
        ctaLink: "#/shop",
        image: "./brand/hero-desktop.jpg",
        scheme: "scheme1",
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Subheading", type: "textarea" },
        { key: "ctaLabel", label: "Button label", type: "text" },
        { key: "ctaLink", label: "Button link", type: "text" },
        { key: "image", label: "Hero image URL", type: "text" },
        { key: "scheme", label: "Color scheme", type: "select", options: [["scheme1", "Scheme 1 — Light Gallery"], ["scheme2", "Scheme 2 — Warm Ivory"], ["scheme3", "Scheme 3 — Deep Slate"]] },
      ],
      blocks: ["badge", "button"],
    },
    "featured-collection": {
      label: "Featured collection",
      defaults: { heading: "Best Sellers & Customer Favourites", collectionSlug: "all", limit: 4 },
      schema: [
        { key: "heading", label: "Section heading", type: "text" },
        { key: "collectionSlug", label: "Collection handle", type: "collection" },
        { key: "limit", label: "Products to show", type: "number" },
      ],
      blocks: [],
    },
    "collection-list": {
      label: "Collection showcase",
      defaults: { heading: "Shop by Category & Occasion", count: 4 },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "count", label: "Collections to display", type: "number" },
      ],
      blocks: [],
    },
    "image-with-text": {
      label: "Image with text",
      defaults: {
        heading: "Crafted in Jodhpur with Archival Materials",
        body: "Every Uphariq frame is printed on 300 GSM matte laminated stock or OHP sheet and inspected before dispatch.",
        image: "./brand/hero-desktop.jpg",
        layout: "image-left",
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "body", label: "Body text", type: "textarea" },
        { key: "image", label: "Image URL", type: "text" },
        { key: "layout", label: "Image alignment", type: "select", options: [["image-left", "Image left"], ["image-right", "Image right"]] },
      ],
      blocks: [],
    },
    "rich-text": {
      label: "Rich text block",
      defaults: { heading: "About Uphariq", body: "Thoughtful devotional art, modern posters, and custom family keepsakes." },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "body", label: "Paragraph", type: "textarea" },
      ],
      blocks: [],
    },
    testimonials: {
      label: "Verified customer reviews",
      defaults: { heading: "Verified Buyer Feedback" },
      schema: [{ key: "heading", label: "Section heading", type: "text" }],
      blocks: [],
    },
    newsletter: {
      label: "Newsletter subscription",
      defaults: { heading: "Join the Uphariq Studio List", subheading: "New devotional collections, gift guides and verified festive offers." },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Supporting copy", type: "text" },
      ],
      blocks: [],
    },
    faq: {
      label: "FAQ accordion",
      defaults: { heading: "Frequently Asked Questions" },
      schema: [{ key: "heading", label: "Heading", type: "text" }],
      blocks: ["faq-item"],
    },
    "product-info": {
      label: "Custom Product Page (Main)",
      defaults: { galleryPosition: "left", stickyMedia: true },
      schema: [
        { key: "galleryPosition", label: "Gallery position", type: "select", options: [["left", "Left"], ["right", "Right"]] },
        { key: "stickyMedia", label: "Sticky gallery on desktop", type: "checkbox" },
      ],
      blocks: ["title", "price", "variant-picker", "personalisation", "offer-timer", "quantity", "buy-buttons", "trust-badges", "description", "collapsible-tab"],
    },
    "related-products": {
      label: "Related products",
      defaults: { heading: "You May Also Like", limit: 4 },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "limit", label: "Max products", type: "number" },
      ],
      blocks: [],
    },
    "main-collection-grid": {
      label: "Collection banner & sidebar grid",
      defaults: { showSidebar: true, showBanner: true, columnsDesktop: 4, perPage: 16 },
      schema: [
        { key: "showSidebar", label: "Enable Collection Sidebar Pro filters", type: "checkbox" },
        { key: "showBanner", label: "Show collection banner", type: "checkbox" },
        { key: "columnsDesktop", label: "Desktop columns (2–4)", type: "number" },
        { key: "perPage", label: "Products per page", type: "number" },
      ],
      blocks: [],
    },
    "main-article": {
      label: "Article hero & body",
      defaults: { showToc: true, showProgress: true, sidebar: "right", showAuthor: true, showDate: true },
      schema: [
        { key: "showToc", label: "Show table of contents", type: "checkbox" },
        { key: "showProgress", label: "Show reading progress bar", type: "checkbox" },
        { key: "showAuthor", label: "Show author", type: "checkbox" },
        { key: "showDate", label: "Show publish date", type: "checkbox" },
        { key: "sidebar", label: "Sidebar layout", type: "select", options: [["right", "Right sidebar (Relevant products)"], ["left", "Left sidebar"], ["none", "Full-width editorial"]] },
      ],
      blocks: [],
    },
    "contact-form": {
      label: "Contact & corporate enquiry form",
      defaults: { heading: "Get in Touch with Uphariq", showWhatsapp: true },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "showWhatsapp", label: "Show verified WhatsApp support link", type: "checkbox" },
      ],
      blocks: [],
    },
    footer: {
      label: "Global footer",
      defaults: { summary: "Uphariq Enterprises · Handcrafted wall art, devotional frames & personalised gifts from Jodhpur, Rajasthan.", showPolicies: true, showPayments: true },
      schema: [
        { key: "summary", label: "Brand summary", type: "textarea" },
        { key: "showPolicies", label: "Show policy links", type: "checkbox" },
        { key: "showPayments", label: "Show verified payment icons", type: "checkbox" },
      ],
      blocks: ["link-list", "text"],
    },
  };

  const BLOCK_LIBRARY = {
    title: { label: "Product title", defaults: { showVendor: true }, schema: [{ key: "showVendor", label: "Show brand caption", type: "checkbox" }] },
    price: { label: "Price & tax notice", defaults: { showTaxNote: true }, schema: [{ key: "showTaxNote", label: "Show inclusive of GST note", type: "checkbox" }] },
    "variant-picker": { label: "Variant selector (Size / Material / Frame)", defaults: { style: "pills" }, schema: [{ key: "style", label: "Selector style", type: "select", options: [["pills", "Variant pills"], ["dropdown", "Dropdown"]] }] },
    personalisation: { label: "Personalisation designer trigger", defaults: { label: "Personalise names, dates or photos" }, schema: [{ key: "label", label: "Prompt label", type: "text" }] },
    "offer-timer": { label: "Offer countdown block", defaults: { heading: "Active promotion ends in" }, schema: [{ key: "heading", label: "Label", type: "text" }] },
    quantity: { label: "Quantity selector", defaults: {}, schema: [] },
    "buy-buttons": { label: "Add to cart & Buy now", defaults: { showBuyNow: true, showWishlist: true }, schema: [{ key: "showBuyNow", label: "Show Buy Now button", type: "checkbox" }, { key: "showWishlist", label: "Show Wishlist button", type: "checkbox" }] },
    "trust-badges": {
      label: "Policy-backed trust badges",
      defaults: { badge1: "Archival 300 GSM Print", badge2: "Dispatched from Jodhpur", badge3: "Secure Razorpay & COD" },
      schema: [
        { key: "badge1", label: "Badge 1", type: "text" },
        { key: "badge2", label: "Badge 2", type: "text" },
        { key: "badge3", label: "Badge 3", type: "text" },
      ],
    },
    description: { label: "Product description & specs", defaults: {}, schema: [] },
    "collapsible-tab": { label: "Collapsible policy / care tab", defaults: { title: "Shipping & Care Instructions", content: "Packed in protective corners and corrugated sleeve. Wipe gently with a dry microfibre cloth." }, schema: [{ key: "title", label: "Tab heading", type: "text" }, { key: "content", label: "Tab content", type: "textarea" }] },
    badge: { label: "Hero badge", defaults: { text: "Handcrafted in India" }, schema: [{ key: "text", label: "Badge text", type: "text" }] },
    button: { label: "Secondary CTA", defaults: { text: "Personalised Frames", link: "#/customize" }, schema: [{ key: "text", label: "Button text", type: "text" }, { key: "link", label: "Link", type: "text" }] },
    "faq-item": { label: "FAQ entry", defaults: { q: "How are frames packed?", a: "Multi-layer bubble wrap and rigid edge guards for damage-free pan-India delivery." }, schema: [{ key: "q", label: "Question", type: "text" }, { key: "a", label: "Answer", type: "textarea" }] },
    "link-list": { label: "Footer link column", defaults: { heading: "Quick links", links: "Shop All, Personalised Gifts, Shipping Policy, Contact" }, schema: [{ key: "heading", label: "Heading", type: "text" }, { key: "links", label: "Comma-separated links", type: "text" }] },
    text: { label: "Text column", defaults: { heading: "Support", body: "Email: Uphariq@gmail.com · +91-9166279396" }, schema: [{ key: "heading", label: "Heading", type: "text" }, { key: "body", label: "Text", type: "textarea" }] },
  };

  const mkSec = (type, patch, blocks) => {
    const def = SECTION_LIBRARY[type] || SECTION_LIBRARY["rich-text"];
    return {
      id: S.uid("sec"),
      type,
      hidden: false,
      settings: { ...S.clone(def.defaults), ...(patch || {}) },
      blocks: blocks || [],
    };
  };
  const mkBlk = (type, patch) => {
    const def = BLOCK_LIBRARY[type] || { defaults: {} };
    return { id: S.uid("blk"), type, hidden: false, settings: { ...S.clone(def.defaults), ...(patch || {}) } };
  };

  const defaultProductBlocks = (personalised) => {
    const arr = [
      mkBlk("title"),
      mkBlk("price"),
      mkBlk("variant-picker"),
      ...(personalised ? [mkBlk("personalisation")] : []),
      mkBlk("quantity"),
      mkBlk("buy-buttons"),
      mkBlk("trust-badges"),
      mkBlk("description"),
      mkBlk("collapsible-tab"),
    ];
    return arr;
  };

  const buildSeedConfig = () => ({
    settings: {
      brandName: "Uphariq",
      logoWidth: 132,
      scheme1Bg: "#FFFFFF",
      scheme1Text: "#18212A",
      scheme1Accent: "#176C78",
      scheme2Bg: "#FAF6F0",
      scheme2Text: "#23211F",
      scheme3Bg: "#17212B",
      scheme3Text: "#F3F5F7",
      headingFont: "Cormorant Garamond",
      bodyFont: "DM Sans",
      baseFontSize: 15,
      pageWidth: 1240,
      buttonRadius: 6,
      cardRatio: "4:5",
      cartType: "drawer",
      customCss: "",
    },
    groups: {
      header: [mkSec("announcement-bar"), mkSec("header")],
      footer: [mkSec("footer", {}, [mkBlk("link-list"), mkBlk("text")])],
    },
    templates: {
      index: {
        id: "index",
        type: "index",
        name: "Homepage",
        description: "Primary Uphariq storefront homepage",
        basedOn: "",
        status: "published",
        sections: [
          mkSec("hero-banner", {}, [mkBlk("badge"), mkBlk("button")]),
          mkSec("featured-collection"),
          mkSec("collection-list"),
          mkSec("image-with-text"),
          mkSec("testimonials"),
          mkSec("newsletter"),
        ],
      },
      "product.default-product": {
        id: "product.default-product",
        handle: "default-product",
        type: "product",
        name: "Standard Product",
        description: "Default wall art & framed print layout",
        basedOn: "",
        status: "published",
        sections: [mkSec("product-info", {}, defaultProductBlocks(false)), mkSec("related-products")],
      },
      "product.personalised-product": {
        id: "product.personalised-product",
        handle: "personalised-product",
        type: "product",
        name: "Personalised Gift",
        description: "Includes live customiser & photo/name fields",
        basedOn: "product.default-product",
        status: "published",
        sections: [mkSec("product-info", {}, defaultProductBlocks(true)), mkSec("faq", {}, [mkBlk("faq-item")]), mkSec("related-products")],
      },
      "product.devotional-product": {
        id: "product.devotional-product",
        handle: "devotional-product",
        type: "product",
        name: "Religious & Devotional Wall Art",
        description: "Pooja room & spiritual decor layout with care tab",
        basedOn: "product.default-product",
        status: "published",
        sections: [mkSec("product-info", {}, defaultProductBlocks(false)), mkSec("image-with-text", { heading: "Sacred Spaces & Vastu Placement Care" }), mkSec("related-products")],
      },
      "collection.default": {
        id: "collection.default",
        handle: "default",
        type: "collection",
        name: "Collection With Sidebar Pro",
        description: "Collapsible filters, collection banner, product grid & bottom FAQs",
        basedOn: "",
        status: "published",
        sections: [mkSec("main-collection-grid"), mkSec("faq", {}, [mkBlk("faq-item")])],
      },
      "article.default-article": {
        id: "article.default-article",
        handle: "default-article",
        type: "article",
        name: "Standard Blog Article",
        description: "Clean editorial post with related products",
        basedOn: "",
        status: "published",
        sections: [mkSec("main-article", { sidebar: "none" })],
      },
      "article.resanskrit": {
        id: "article.resanskrit",
        handle: "resanskrit",
        type: "article",
        name: "Resanskrit Editorial (Premium)",
        description: "Reading progress bar, TOC & right-sidebar relevant products",
        basedOn: "article.default-article",
        status: "published",
        sections: [mkSec("main-article", { sidebar: "right", showToc: true, showProgress: true })],
      },
      "page.default": {
        id: "page.default",
        handle: "default",
        type: "page",
        name: "Default Page",
        description: "Standard rich content page",
        basedOn: "",
        status: "published",
        sections: [mkSec("rich-text")],
      },
      "page.about-us": {
        id: "page.about-us",
        handle: "about-us",
        type: "page",
        name: "About Uphariq",
        description: "Brand story & Jodhpur craftsmanship",
        basedOn: "page.default",
        status: "published",
        sections: [mkSec("image-with-text"), mkSec("rich-text")],
      },
      "page.contact": {
        id: "page.contact",
        handle: "contact",
        type: "page",
        name: "Contact & Support",
        description: "Customer support & corporate enquiry form",
        basedOn: "page.default",
        status: "published",
        sections: [mkSec("contact-form")],
      },
    },
  });

  const syncFlatTemplates = (themes) => {
    const live = (themes || []).find((t) => t.role === "live") || (themes || [])[0];
    if (!live) return;
    const flat = Object.values(live.config.templates || {}).map((t) => ({
      id: t.handle || t.id,
      fullId: t.id,
      handle: t.handle || t.id,
      type: t.type,
      name: t.name,
      status: t.status || "published",
    }));
    S.set("themeTemplates", flat);
  };

  const getThemes = () => {
    let list = S.get("themes", null);
    if (!Array.isArray(list) || !list.length) {
      const cfg = buildSeedConfig();
      list = [
        { id: "theme_live", name: "Uphariq Studio Origin", role: "live", updatedAt: new Date().toISOString(), config: cfg },
        { id: "theme_draft", name: "Festive Campaign Draft", role: "draft", updatedAt: new Date().toISOString(), config: S.clone(cfg) },
      ];
      S.set("themes", list);
    }
    syncFlatTemplates(list);
    return list;
  };

  const saveThemes = (list) => {
    S.set("themes", list);
    syncFlatTemplates(list);
  };

  const resolveTemplateKey = (cfg, raw) => {
    if (!raw) return "index";
    if (cfg.templates[raw]) return raw;
    const hit = Object.keys(cfg.templates).find((k) => cfg.templates[k].handle === raw || k.endsWith("." + raw));
    return hit || "index";
  };

  const assignmentCount = (tpl) => {
    const D = S.data();
    const h = tpl.handle || tpl.id;
    if (tpl.type === "index") return 1;
    if (tpl.type === "product") {
      return (D.products || []).filter((p) => (p.template || p.templateSuffix || "default-product") === h || p.template === tpl.id).length;
    }
    if (tpl.type === "collection") {
      return (D.collections || []).filter((c) => (c.template || "default") === h || c.template === tpl.id).length;
    }
    if (tpl.type === "article") {
      return (D.blogs || []).filter((b) => (b.template || "default-article") === h || b.template === tpl.id).length;
    }
    if (tpl.type === "page") {
      return (D.pages || []).filter((p) => (p.template || "default") === h || p.template === tpl.id).length;
    }
    return 0;
  };

  /* ───────── Editor runtime state ───────── */
  const ED = {
    themeId: null,
    working: null,
    tplKey: "index",
    mode: "sections", // sections | settings | embeds
    viewport: "desktop",
    inspect: true,
    selGroup: "template", // header | template | footer
    selSecId: null,
    selBlkId: null,
    previewSlug: "",
    history: [],
    future: [],
  };

  const ensureWorking = () => {
    const themes = getThemes();
    const paramTheme = S.param("theme");
    const target = themes.find((t) => t.id === (paramTheme || ED.themeId)) || themes.find((t) => t.role === "live") || themes[0];
    if (!ED.working || ED.themeId !== target.id) {
      ED.themeId = target.id;
      ED.working = S.clone(target.config);
      ED.history = [];
      ED.future = [];
    }
    if (S.param("template")) {
      const rk = resolveTemplateKey(ED.working, S.param("template"));
      if (rk !== ED.tplKey) {
        ED.tplKey = rk;
        ED.selSecId = null;
        ED.selBlkId = null;
      }
      delete S.ui.params.template;
    }
    if (!ED.working.templates[ED.tplKey]) ED.tplKey = "index";
    const tplSecs = ED.working.templates[ED.tplKey].sections || [];
    if (!ED.selSecId && tplSecs[0]) {
      ED.selGroup = "template";
      ED.selSecId = tplSecs[0].id;
    }
    return target;
  };

  const pushHistory = () => {
    ED.history.push(S.clone(ED.working));
    if (ED.history.length > 50) ED.history.shift();
    ED.future = [];
    S.markDirty();
  };

  const undoTheme = () => {
    if (!ED.history.length) return;
    ED.future.push(S.clone(ED.working));
    ED.working = ED.history.pop();
    S.rerender();
  };
  const redoTheme = () => {
    if (!ED.future.length) return;
    ED.history.push(S.clone(ED.working));
    ED.working = ED.future.pop();
    S.rerender();
  };

  const groupArr = (g) => (g === "header" ? ED.working.groups.header : g === "footer" ? ED.working.groups.footer : ED.working.templates[ED.tplKey].sections);

  const commitTheme = (publishLive) => {
    const themes = getThemes();
    const idx = themes.findIndex((t) => t.id === ED.themeId);
    if (idx < 0) return;
    if (publishLive) {
      ED.working.templates[ED.tplKey].status = "published";
      themes.forEach((t) => { t.role = t.id === ED.themeId ? "live" : "draft"; });
      // Sync hero & announcement to storefront LS_CMS so #/ updates live
      const ann = (ED.working.groups.header || []).find((s) => s.type === "announcement-bar");
      const hero = (ED.working.templates.index?.sections || []).find((s) => s.type === "hero-banner");
      const cms = JSON.parse(localStorage.getItem("uphariq_gh_cms_v1") || "{}");
      if (ann) cms.announcement = ann.settings.text;
      if (hero) {
        cms.heroTitle = hero.settings.heading;
        cms.heroSubtitle = hero.settings.subheading;
      }
      localStorage.setItem("uphariq_gh_cms_v1", JSON.stringify(cms));
    }
    themes[idx].config = S.clone(ED.working);
    themes[idx].updatedAt = new Date().toISOString();
    saveThemes(themes);
    S.clearDirty();
    S.log(publishLive ? "Theme published" : "Theme draft saved", `${themes[idx].name} (${ED.tplKey})`);
    S.toast(publishLive ? "Published to live storefront!" : "Theme changes saved");
    S.rerender();
  };

  const openCreateTemplateModal = () => {
    const tplList = Object.values(ED.working.templates);
    S.modal({
      title: "Create new template",
      body: `
        ${S.input({ id: "st_nt_name", label: "Template name", placeholder: "devotional-premium", required: true, dirty: false })}
        ${S.select({ id: "st_nt_type", label: "Template type", value: "product", dirty: false, options: [["product", "Product"], ["collection", "Collection"], ["article", "Blog article"], ["page", "Page"]] })}
        ${S.select({ id: "st_nt_base", label: "Based on existing template", dirty: false, options: tplList.map((t) => [t.id, `${t.name} (${t.type})`]) })}
        ${S.input({ id: "st_nt_desc", label: "Description", placeholder: "Layout purpose…", dirty: false })}
      `,
      actions: [
        { label: "Cancel" },
        {
          label: "Create template",
          kind: "primary",
          run: () => {
            const rawName = S.val("st_nt_name").trim();
            if (!rawName) { S.toast("Enter a template name"); return false; }
            const type = S.val("st_nt_type") || "product";
            const baseId = S.val("st_nt_base");
            const slug = S.slugify(rawName) || "custom";
            const fullId = `${type}.${slug}`;
            if (ED.working.templates[fullId]) { S.toast("A template with that handle already exists"); return false; }
            const base = ED.working.templates[baseId] || tplList.find((t) => t.type === type) || tplList[0];
            pushHistory();
            ED.working.templates[fullId] = {
              id: fullId,
              handle: slug,
              type,
              name: rawName,
              description: S.val("st_nt_desc").trim(),
              basedOn: base ? base.id : "",
              status: "draft",
              sections: S.clone(base ? base.sections : [mkSec("rich-text")]).map((s) => ({ ...s, id: S.uid("sec") })),
            };
            ED.tplKey = fullId;
            ED.selGroup = "template";
            ED.selSecId = ED.working.templates[fullId].sections[0]?.id || null;
            ED.selBlkId = null;
            commitTheme(false);
            S.toast(`Created template ${fullId}`);
          },
        },
      ],
    });
  };

  const openAddSectionModal = (group) => {
    const types = Object.entries(SECTION_LIBRARY).filter(([k]) => (group === "header" ? ["announcement-bar", "header"].includes(k) : group === "footer" ? ["footer", "newsletter"].includes(k) : !["announcement-bar", "header", "footer"].includes(k)));
    S.modal({
      title: `Add section to ${group}`,
      body: `<div class="st-list">${types
        .map(([k, def]) => `<div class="st-list-row"><div><strong>${esc(def.label)}</strong><div class="st-muted">${esc(k)}</div></div>${S.btn("Add", S.on(() => { pushHistory(); const sec = mkSec(k); groupArr(group).push(sec); ED.selGroup = group; ED.selSecId = sec.id; ED.selBlkId = null; S.closeModal(); S.rerender(); }), "primary")}</div>`)
        .join("")}</div>`,
      actions: [{ label: "Close" }],
    });
  };

  /* ───────── Render live preview canvas ───────── */
  const renderSectionPreview = (sec, group) => {
    if (sec.hidden) return "";
    const D = S.data();
    const cfg = ED.working.settings;
    const isSel = ED.selSecId === sec.id && !ED.selBlkId;
    const clickAttr = ED.inspect ? `onclick="${S.on((ev) => { ev.stopPropagation(); ED.mode = "sections"; ED.selGroup = group; ED.selSecId = sec.id; ED.selBlkId = null; S.rerender(); })}"` : "";
    const s = sec.settings || {};
    let inner = "";

    if (sec.type === "announcement-bar") {
      inner = `<div style="background:${esc(s.bg || "#17212B")};color:${esc(s.color || "#fff")};text-align:center;padding:7px 12px;font-size:12px;font-weight:600">${esc(s.text)}</div>`;
      return `<div data-st-section="${esc(sec.id)}" class="${isSel ? "st-sel" : ""}" ${clickAttr}>${inner}</div>`;
    }
    if (sec.type === "header") {
      inner = `<div style="display:flex;justify-content:space-between;align-items:center;padding:12px 20px;border-bottom:1px solid #DEE4EA;background:#fff"><strong style="font-size:18px;font-family:'${esc(cfg.headingFont)}',serif">${esc(s.brandName || cfg.brandName)}</strong><span class="st-muted">Shop · Collections · Personalised · Blog ${s.showSearch ? "· ⌕ Search" : ""}</span><span>♡ · 🛒</span></div>`;
      return `<div data-st-section="${esc(sec.id)}" class="${isSel ? "st-sel" : ""}" ${clickAttr}>${inner}</div>`;
    }
    if (sec.type === "hero-banner") {
      const bg = s.scheme === "scheme3" ? cfg.scheme3Bg : s.scheme === "scheme2" ? cfg.scheme2Bg : cfg.scheme1Bg;
      const fg = s.scheme === "scheme3" ? cfg.scheme3Text : s.scheme === "scheme2" ? cfg.scheme2Text : cfg.scheme1Text;
      const blks = (sec.blocks || []).filter((b) => !b.hidden);
      inner = `<div style="display:grid;grid-template-columns:1.2fr 1fr;gap:16px;align-items:center;background:${esc(bg)};color:${esc(fg)};padding:24px 22px">
        <div>
          ${blks.filter((b) => b.type === "badge").map((b) => `<span class="st-pill st-pill-info" style="margin-bottom:8px">${esc(b.settings.text)}</span>`).join(" ")}
          <h2 style="font-size:24px;line-height:1.2;margin:6px 0 8px;font-family:'${esc(cfg.headingFont)}',serif">${esc(s.heading)}</h2>
          <p style="font-size:13px;opacity:.85;margin-bottom:12px">${esc(s.subheading)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span style="background:${esc(cfg.scheme1Accent)};color:#fff;padding:7px 14px;border-radius:${Number(cfg.buttonRadius || 6)}px;font-size:12.5px;font-weight:600">${esc(s.ctaLabel)}</span>
            ${blks.filter((b) => b.type === "button").map((b) => `<span style="border:1px solid currentColor;padding:7px 14px;border-radius:${Number(cfg.buttonRadius || 6)}px;font-size:12.5px">${esc(b.settings.text)}</span>`).join("")}
          </div>
        </div>
        <img src="${esc(s.image || "./brand/hero-desktop.jpg")}" alt="${esc(s.heading)}" style="width:100%;height:180px;object-fit:cover;border-radius:8px"/>
      </div>`;
      return `<div data-st-section="${esc(sec.id)}" class="${isSel ? "st-sel" : ""}" ${clickAttr}>${inner}</div>`;
    }
    if (sec.type === "featured-collection") {
      const col = (D.collections || []).find((c) => c.slug === s.collectionSlug);
      const list = col && col.productSlugs?.length ? (D.products || []).filter((p) => col.productSlugs.includes(p.slug)) : D.products || [];
      const items = list.slice(0, Math.max(1, Number(s.limit) || 4));
      inner = `<h3 style="font-size:17px;font-family:'${esc(cfg.headingFont)}',serif">${esc(s.heading)}</h3>
        <div class="st-theme-grid">${items.map((p) => `<div class="st-theme-pcard"><img src="${esc(p.media?.[0]?.url || "./brand/hero-desktop.jpg")}" alt="${esc(p.title)}"/><div><strong>${esc(p.title.slice(0, 38))}</strong><div style="color:${esc(cfg.scheme1Accent)};font-weight:700;margin-top:3px">${S.inr(p.salePrice || p.regularPrice)}</div></div></div>`).join("")}</div>`;
    } else if (sec.type === "collection-list") {
      const cols = (D.collections || []).slice(0, Math.max(1, Number(s.count) || 4));
      inner = `<h3 style="font-size:17px;font-family:'${esc(cfg.headingFont)}',serif">${esc(s.heading)}</h3>
        <div class="st-theme-grid">${cols.map((c) => `<div class="st-theme-pcard"><div style="padding:14px"><strong>${esc(c.title)}</strong><div class="st-muted">${(c.productSlugs || []).length} products</div></div></div>`).join("")}</div>`;
    } else if (sec.type === "product-info") {
      const prod = (D.products || []).find((p) => p.slug === ED.previewSlug) || (D.products || [])[0] || { title: "Sample Frame", salePrice: 599, regularPrice: 799, variants: [] };
      const blks = (sec.blocks || []).filter((b) => !b.hidden);
      inner = `<div style="display:grid;grid-template-columns:1fr 1.15fr;gap:18px;align-items:start">
        <img src="${esc(prod.media?.[0]?.url || "./brand/hero-desktop.jpg")}" alt="${esc(prod.title)}" style="width:100%;height:240px;object-fit:cover;border-radius:8px"/>
        <div>${blks
          .map((b) => {
            const bSel = ED.selBlkId === b.id;
            const bClick = ED.inspect ? `onclick="${S.on((ev) => { ev.stopPropagation(); ED.mode = "sections"; ED.selGroup = group; ED.selSecId = sec.id; ED.selBlkId = b.id; S.rerender(); })}"` : "";
            let bh = "";
            if (b.type === "title") bh = `${b.settings.showVendor ? `<div class="st-muted" style="font-size:11px;text-transform:uppercase">Uphariq</div>` : ""}<h2 style="font-size:19px;margin:2px 0">${esc(prod.title)}</h2>`;
            else if (b.type === "price") bh = `<div style="font-size:17px;font-weight:700;color:${esc(cfg.scheme1Accent)}">${S.inr(prod.salePrice || prod.regularPrice)} <s class="st-muted" style="font-weight:400">${S.inr(prod.regularPrice)}</s> ${b.settings.showTaxNote ? `<span class="st-muted" style="font-size:11px">Incl. of all taxes</span>` : ""}</div>`;
            else if (b.type === "variant-picker") bh = `<div style="margin:6px 0"><span class="st-chip">8×12 inch</span><span class="st-chip">12×18 inch</span><span class="st-chip">With Frame</span></div>`;
            else if (b.type === "personalisation") bh = `<div class="st-notice st-notice-info" style="margin:6px 0">✧ ${esc(b.settings.label)}</div>`;
            else if (b.type === "offer-timer") bh = `<div class="st-notice st-notice-warn" style="margin:6px 0">◷ ${esc(b.settings.heading)}</div>`;
            else if (b.type === "quantity") bh = `<div style="font-size:12px;margin:4px 0">Qty: [ − 1 + ]</div>`;
            else if (b.type === "buy-buttons") bh = `<div style="display:flex;gap:8px;margin:8px 0"><span style="background:${esc(cfg.scheme1Accent)};color:#fff;padding:7px 14px;border-radius:${Number(cfg.buttonRadius || 6)}px;font-weight:600;font-size:12.5px">Add to cart</span>${b.settings.showBuyNow ? `<span style="border:1px solid #18212A;padding:7px 14px;border-radius:${Number(cfg.buttonRadius || 6)}px;font-size:12.5px">Buy now</span>` : ""}</div>`;
            else if (b.type === "trust-badges") bh = `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><span class="st-pill st-pill-ok">✓ ${esc(b.settings.badge1)}</span><span class="st-pill st-pill-neutral">${esc(b.settings.badge2)}</span><span class="st-pill st-pill-neutral">${esc(b.settings.badge3)}</span></div>`;
            else if (b.type === "description") bh = `<p class="st-muted" style="margin:6px 0">${esc(S.strip(prod.descriptionHtml || prod.shortDescription || "").slice(0, 140))}…</p>`;
            else if (b.type === "collapsible-tab") bh = `<details style="border-top:1px solid #DEE4EA;padding:6px 0;font-size:12px"><summary style="font-weight:600">${esc(b.settings.title)}</summary><p class="st-muted" style="margin-top:4px">${esc(b.settings.content)}</p></details>`;
            return `<div data-st-section="${esc(b.id)}" class="${bSel ? "st-sel" : ""}" style="padding:2px 4px;border-radius:4px" ${bClick}>${bh}</div>`;
          })
          .join("")}</div>
      </div>`;
    } else if (sec.type === "image-with-text") {
      inner = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:center">
        ${s.layout === "image-right" ? "" : `<img src="${esc(s.image || "./brand/hero-desktop.jpg")}" alt="${esc(s.heading)}" style="width:100%;height:140px;object-fit:cover;border-radius:8px"/>`}
        <div><h3 style="font-size:17px">${esc(s.heading)}</h3><p class="st-muted" style="margin-top:4px">${esc(s.body)}</p></div>
        ${s.layout === "image-right" ? `<img src="${esc(s.image || "./brand/hero-desktop.jpg")}" alt="${esc(s.heading)}" style="width:100%;height:140px;object-fit:cover;border-radius:8px"/>` : ""}
      </div>`;
    } else if (sec.type === "testimonials") {
      const revs = (D.products || []).flatMap((p) => (p.reviews || []).map((r) => ({ ...r, product: p.title }))).slice(0, 3);
      inner = `<h3 style="font-size:17px">${esc(s.heading)}</h3>${revs.length ? `<div class="st-grid-3" style="margin-top:8px">${revs.map((r) => `<div class="sh-card" style="padding:10px"><strong>★ ${esc(r.rating || 5)} · ${esc(r.author || "Verified Buyer")}</strong><p class="st-muted">${esc((r.comment || r.body || "").slice(0, 90))}</p></div>`).join("")}</div>` : `<p class="st-muted" style="margin-top:6px">Verified buyer reviews appear automatically once approved in Products → Reviews (no fabricated testimonials).</p>`}`;
    } else if (sec.type === "main-collection-grid") {
      const col = (D.collections || []).find((c) => c.slug === ED.previewSlug) || (D.collections || [])[0] || { title: "All Products" };
      inner = `${s.showBanner ? `<div style="background:#FAF6F0;padding:14px;border-radius:6px;margin-bottom:10px"><strong>${esc(col.title)}</strong><div class="st-muted">${esc(S.strip(col.description || "").slice(0, 120))}</div></div>` : ""}<div style="display:grid;grid-template-columns:${s.showSidebar ? "150px 1fr" : "1fr"};gap:12px">${s.showSidebar ? `<div style="border-right:1px solid #DEE4EA;padding-right:10px;font-size:12px"><strong>Filters</strong><div class="st-muted" style="margin-top:6px">☑ Price<br>☑ Size<br>☑ Frame<br>☑ Availability</div></div>` : ""}<div class="st-theme-grid">${(D.products || []).slice(0, 4).map((p) => `<div class="st-theme-pcard"><img src="${esc(p.media?.[0]?.url || "./brand/hero-desktop.jpg")}" alt="${esc(p.title)}"/><div><strong>${esc(p.title.slice(0, 30))}</strong><div>${S.inr(p.salePrice || p.regularPrice)}</div></div></div>`).join("")}</div></div>`;
    } else if (sec.type === "main-article") {
      const art = (D.blogs || []).find((b) => b.slug === ED.previewSlug) || (D.blogs || [])[0] || { title: "Editorial Guide", contentHtml: "<p>Article preview</p>" };
      inner = `${s.showProgress ? `<div style="height:3px;background:#176C78;width:45%;margin-bottom:10px"></div>` : ""}<div style="display:grid;grid-template-columns:${s.sidebar === "none" ? "1fr" : "1.6fr 1fr"};gap:14px"><div><h2 style="font-size:20px">${esc(art.title)}</h2><div class="st-muted" style="margin:4px 0 10px">${s.showAuthor ? esc(art.authorName || "Uphariq Editorial") : ""} ${s.showDate ? "· " + S.date(art.publishedAt) : ""}</div>${s.showToc ? `<div class="st-notice" style="font-size:11.5px">Table of contents (auto-generated from H2/H3)</div>` : ""}<p style="font-size:13px;line-height:1.6">${esc(S.strip(art.contentHtml).slice(0, 260))}…</p></div>${s.sidebar !== "none" ? `<div class="sh-card" style="padding:10px"><strong style="font-size:12.5px">Relevant Products</strong><p class="st-muted" style="margin-top:4px">Live-priced products connected to this article.</p></div>` : ""}</div>`;
    } else if (sec.type === "footer") {
      inner = `<div style="background:#17212B;color:#C9D2DC;padding:18px 20px;font-size:12px"><strong style="color:#fff">Uphariq</strong><p style="margin:6px 0;opacity:.85">${esc(s.summary)}</p>${s.showPolicies ? `<div style="opacity:.75">Shipping Policy · Return & Refund Policy · Privacy Policy · Terms</div>` : ""}</div>`;
      return `<div data-st-section="${esc(sec.id)}" class="${isSel ? "st-sel" : ""}" ${clickAttr}>${inner}</div>`;
    } else {
      inner = `<strong>${esc(s.heading || SECTION_LIBRARY[sec.type]?.label || sec.type)}</strong><p class="st-muted" style="margin-top:4px">${esc(s.body || s.subheading || "")}</p>`;
    }
    return `<div data-st-section="${esc(sec.id)}" class="st-theme-sec ${isSel ? "st-sel" : ""}" ${clickAttr}>${inner}</div>`;
  };

  /* ───────── Right-hand settings inspector ───────── */
  const renderSchemaFields = (schema, targetObj) => {
    const D = S.data();
    return (schema || [])
      .map((f) => {
        const val = targetObj[f.key];
        const onChg = S.on((e) => {
          pushHistory();
          targetObj[f.key] = f.type === "checkbox" ? e.target.checked : f.type === "number" ? Number(e.target.value || 0) : e.target.value;
          S.rerender();
        });
        if (f.type === "checkbox") return `<label class="st-check" style="margin-bottom:10px"><input type="checkbox" ${val ? "checked" : ""} onchange="${onChg}"/> <span>${esc(f.label)}</span></label>`;
        if (f.type === "textarea") return `<label class="st-field"><span class="sh-label">${esc(f.label)}</span><textarea class="sh-input" rows="3" oninput="${onChg}">${esc(val ?? "")}</textarea></label>`;
        if (f.type === "select") return `<label class="st-field"><span class="sh-label">${esc(f.label)}</span><select class="sh-select" onchange="${onChg}">${(f.options || []).map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
        if (f.type === "collection") {
          const opts = [["all", "All products"], ...(D.collections || []).map((c) => [c.slug, c.title])];
          return `<label class="st-field"><span class="sh-label">${esc(f.label)}</span><select class="sh-select" onchange="${onChg}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
        }
        return `<label class="st-field"><span class="sh-label">${esc(f.label)}</span><input class="sh-input" type="${f.type === "color" ? "color" : f.type === "number" ? "number" : "text"}" value="${esc(val ?? "")}" oninput="${onChg}"/></label>`;
      })
      .join("");
  };

  /* ───────── 1. VISUAL THEME EDITOR (Spec §80–85) ───────── */
  const renderThemeEditor = () => {
    const theme = ensureWorking();
    S.editor({
      save: () => commitTheme(false),
      discard: () => { ED.working = null; S.rerender(); },
    });
    const tpl = ED.working.templates[ED.tplKey];
    const assigned = assignmentCount(tpl);
    const D = S.data();

    const treeGroupHtml = (groupKey, label) => {
      const arr = groupArr(groupKey);
      const rows = arr
        .map((sec, idx) => {
          const def = SECTION_LIBRARY[sec.type] || { label: sec.type, blocks: [] };
          const sel = ED.selSecId === sec.id && !ED.selBlkId;
          const move = (d) => S.on((ev) => { ev.stopPropagation(); const j = idx + d; if (j < 0 || j >= arr.length) return; pushHistory(); [arr[idx], arr[j]] = [arr[j], arr[idx]]; S.rerender(); });
          const toggleHide = S.on((ev) => { ev.stopPropagation(); pushHistory(); sec.hidden = !sec.hidden; S.rerender(); });
          const dup = S.on((ev) => { ev.stopPropagation(); pushHistory(); const copy = S.clone(sec); copy.id = S.uid("sec"); (copy.blocks || []).forEach((b) => { b.id = S.uid("blk"); }); arr.splice(idx + 1, 0, copy); S.rerender(); });
          const del = S.on((ev) => { ev.stopPropagation(); S.confirm("Remove this section from the template?", () => { pushHistory(); arr.splice(idx, 1); if (ED.selSecId === sec.id) ED.selSecId = null; S.rerender(); }, "Remove"); });
          const blocksHtml =
            (sec.blocks || []).map((b, bi) => {
              const bDef = BLOCK_LIBRARY[b.type] || { label: b.type };
              return `<div class="st-theme-block-pill ${ED.selBlkId === b.id ? "sel" : ""} ${b.hidden ? "st-hidden-row" : ""}" onclick="${S.on(() => { ED.mode = "sections"; ED.selGroup = groupKey; ED.selSecId = sec.id; ED.selBlkId = b.id; S.rerender(); })}">
                <span>↳ ${esc(bDef.label)}</span>
                <span>
                  <button class="st-icon-btn" title="Hide/Show" onclick="${S.on((ev) => { ev.stopPropagation(); pushHistory(); b.hidden = !b.hidden; S.rerender(); })}">${b.hidden ? "🚫" : "👁"}</button>
                  <button class="st-icon-btn" title="Remove block" onclick="${S.on((ev) => { ev.stopPropagation(); pushHistory(); sec.blocks.splice(bi, 1); if (ED.selBlkId === b.id) ED.selBlkId = null; S.rerender(); })}">×</button>
                </span>
              </div>`;
            }).join("") +
            (def.blocks && def.blocks.length && ED.selSecId === sec.id
              ? `<div style="padding:4px 10px 6px 24px"><select class="st-mini-select" onchange="${S.on((e) => { if (!e.target.value) return; pushHistory(); sec.blocks = sec.blocks || []; const nb = mkBlk(e.target.value); sec.blocks.push(nb); ED.selBlkId = nb.id; e.target.value = ""; S.rerender(); })}"><option value="">+ Add block…</option>${def.blocks.map((bk) => `<option value="${esc(bk)}">${esc(BLOCK_LIBRARY[bk]?.label || bk)}</option>`).join("")}</select></div>`
              : "");

          return `<div class="st-tree-row ${sel ? "sel" : ""} ${sec.hidden ? "st-hidden-row" : ""}" onclick="${S.on(() => { ED.mode = "sections"; ED.selGroup = groupKey; ED.selSecId = sec.id; ED.selBlkId = null; S.rerender(); })}">
            <span>▣</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(def.label)}</span>
            <span class="st-tree-tools">
              <button title="Move up" onclick="${move(-1)}">↑</button>
              <button title="Move down" onclick="${move(1)}">↓</button>
              <button title="${sec.hidden ? "Show" : "Hide"}" onclick="${toggleHide}">${sec.hidden ? "🚫" : "👁"}</button>
              <button title="Duplicate" onclick="${dup}">⧉</button>
              <button title="Remove" onclick="${del}">×</button>
            </span>
          </div>${blocksHtml}`;
        })
        .join("");
      return `<div class="st-tree-group">${esc(label)}</div>${rows}<div style="padding:4px 10px 8px"><button class="st-btn-plain" onclick="${S.on(() => openAddSectionModal(groupKey))}">+ Add section</button></div>`;
    };

    // Preview resource picker options
    let previewResources = [];
    if (tpl.type === "product") previewResources = (D.products || []).map((p) => [p.slug, p.title]);
    else if (tpl.type === "collection") previewResources = (D.collections || []).map((c) => [c.slug, c.title]);
    else if (tpl.type === "article") previewResources = (D.blogs || []).map((b) => [b.slug, b.title]);
    else if (tpl.type === "page") previewResources = (D.pages || []).map((p) => [p.slug, p.title]);

    // Right inspector panel
    let rightHtml = "";
    if (ED.mode === "settings") {
      const gs = ED.working.settings;
      rightHtml = `<h3 style="font-size:14px;margin-bottom:10px">Global theme settings</h3>` +
        renderSchemaFields(
          [
            { key: "brandName", label: "Brand name", type: "text" },
            { key: "logoWidth", label: "Logo width (px)", type: "number" },
            { key: "scheme1Bg", label: "Scheme 1 background", type: "color" },
            { key: "scheme1Text", label: "Scheme 1 text", type: "color" },
            { key: "scheme1Accent", label: "Primary accent color", type: "color" },
            { key: "scheme2Bg", label: "Scheme 2 warm background", type: "color" },
            { key: "scheme3Bg", label: "Scheme 3 dark background", type: "color" },
            { key: "headingFont", label: "Heading font", type: "select", options: [["Cormorant Garamond", "Cormorant Garamond"], ["Georgia", "Georgia Serif"], ["DM Sans", "DM Sans"]] },
            { key: "bodyFont", label: "Body font", type: "select", options: [["DM Sans", "DM Sans"], ["Jost", "Jost"], ["Inter", "Inter"]] },
            { key: "buttonRadius", label: "Button corner radius (px)", type: "number" },
            { key: "cartType", label: "Cart presentation", type: "select", options: [["drawer", "Slide-out drawer"], ["page", "Dedicated cart page"]] },
            { key: "customCss", label: "Authorized Custom CSS", type: "textarea" },
          ],
          gs
        );
    } else if (ED.mode === "embeds") {
      const embeds = S.get("appEmbeds", {});
      const list = [
        ["razorpay", "Razorpay Checkout modal"],
        ["reviews", "Verified Product Reviews widget"],
        ["whatsapp_widget", "WhatsApp Customer Support button"],
        ["ga4", "Google Analytics 4 tag"],
        ["meta_pixel", "Meta Pixel"],
        ["clarity", "Microsoft Clarity"],
      ];
      rightHtml = `<h3 style="font-size:14px;margin-bottom:6px">App embeds</h3><p class="st-muted" style="margin-bottom:10px">Disabled modules load zero third-party scripts on the storefront. Manage credentials in <button class="st-btn-plain" onclick="Studio.go('app-embeds')">Apps → App embeds</button>.</p>` +
        list
          .map(([k, label]) => {
            const on = Boolean(embeds[k]?.enabled);
            return `<div class="st-list-row"><span>${esc(label)}</span><label class="st-switch"><input type="checkbox" ${on ? "checked" : ""} onchange="${S.on((e) => { if (S.appEmbeds && S.appEmbeds.setEnabled) { S.appEmbeds.setEnabled(k, e.target.checked); } else { const all = S.get("appEmbeds", {}); all[k] = { ...(all[k] || {}), enabled: e.target.checked }; S.set("appEmbeds", all); } S.rerender(); })}"><span></span></label></div>`;
          })
          .join("");
    } else {
      const sec = groupArr(ED.selGroup).find((s) => s.id === ED.selSecId);
      if (!sec) {
        rightHtml = `<p class="st-muted">Click any section in the left tree or inside the live preview to configure it.</p>`;
      } else if (ED.selBlkId) {
        const blk = (sec.blocks || []).find((b) => b.id === ED.selBlkId);
        const bDef = blk ? BLOCK_LIBRARY[blk.type] : null;
        rightHtml = blk
          ? `<div style="margin-bottom:10px"><button class="st-btn-plain" onclick="${S.on(() => { ED.selBlkId = null; S.rerender(); })}">← Back to section</button><h3 style="font-size:14px;margin-top:4px">${esc(bDef?.label || blk.type)}</h3></div>${renderSchemaFields(bDef?.schema || [], blk.settings)}`
          : `<p class="st-muted">Block not found.</p>`;
      } else {
        const def = SECTION_LIBRARY[sec.type] || { label: sec.type, schema: [] };
        rightHtml = `<h3 style="font-size:14px;margin-bottom:10px">${esc(def.label)}</h3>${renderSchemaFields(def.schema, sec.settings)}`;
      }
    }

    const previewHtml = [
      ...(ED.working.groups.header || []).map((s) => renderSectionPreview(s, "header")),
      ...(tpl.sections || []).map((s) => renderSectionPreview(s, "template")),
      ...(ED.working.groups.footer || []).map((s) => renderSectionPreview(s, "footer")),
    ].join("");

    return `
      <div class="st-theme-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="st-back" title="Back to themes" onclick="Studio.go('themes')">←</button>
          <strong>${esc(theme.name)}</strong>
          ${S.pill(theme.role === "live" ? "Live" : "Draft", theme.role === "live" ? "ok" : "neutral")}
          <select class="st-mini-select" aria-label="Template selector" onchange="${S.on((e) => { ED.tplKey = e.target.value; ED.selGroup = "template"; ED.selSecId = ED.working.templates[ED.tplKey]?.sections?.[0]?.id || null; ED.selBlkId = null; S.rerender(); })}">
            ${Object.values(ED.working.templates).map((t) => `<option value="${esc(t.id)}" ${t.id === ED.tplKey ? "selected" : ""}>${esc(t.type.toUpperCase())}: ${esc(t.name)}</option>`).join("")}
          </select>
          ${S.btn("+ New template", S.on(openCreateTemplateModal))}
          ${previewResources.length ? `<select class="st-mini-select" aria-label="Preview resource" onchange="${S.on((e) => { ED.previewSlug = e.target.value; S.rerender(); })}">${previewResources.map(([v, l]) => `<option value="${esc(v)}" ${v === ED.previewSlug ? "selected" : ""}>Preview: ${esc(l.slice(0, 34))}</option>`).join("")}</select>` : ""}
          <span class="st-muted">Assigned to ${assigned} resource(s)</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <button class="sh-btn ${ED.inspect ? "sh-btn-dark" : ""}" onclick="${S.on(() => { ED.inspect = !ED.inspect; S.rerender(); })}" title="Click sections in preview to inspect">⌖ Inspector ${ED.inspect ? "On" : "Off"}</button>
          <button class="sh-btn" onclick="${S.on(() => { ED.viewport = ED.viewport === "desktop" ? "mobile" : "desktop"; S.rerender(); })}">${ED.viewport === "desktop" ? "🖥 Desktop" : "📱 Mobile"}</button>
          <button class="sh-btn" ${ED.history.length ? "" : "disabled"} onclick="${S.on(undoTheme)}" title="Undo">↩</button>
          <button class="sh-btn" ${ED.future.length ? "" : "disabled"} onclick="${S.on(redoTheme)}" title="Redo">↪</button>
          ${S.btn("Save draft", S.on(() => commitTheme(false)))}
          ${S.btn("Publish", S.on(() => {
            if (assigned > 1) {
              S.confirm(`This template (${esc(tpl.name)}) is assigned to ${assigned} published resources. Publish changes live?`, () => commitTheme(true), "Publish live");
            } else {
              commitTheme(true);
            }
          }), "primary")}
        </div>
      </div>
      ${assigned > 1 ? `<div class="st-notice st-notice-warn">⚠ Shared template: changes to <strong>${esc(tpl.name)}</strong> apply to all <strong>${assigned}</strong> assigned ${esc(tpl.type)}s when published.</div>` : ""}
      <div class="st-tabs" style="margin-bottom:10px">
        <button class="st-tab ${ED.mode === "sections" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "sections"; S.rerender(); })}">Sections &amp; blocks</button>
        <button class="st-tab ${ED.mode === "settings" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "settings"; S.rerender(); })}">Theme settings</button>
        <button class="st-tab ${ED.mode === "embeds" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "embeds"; S.rerender(); })}">App embeds</button>
      </div>
      <div class="st-split st-theme-vp-${ED.viewport}">
        <div class="st-pane-l">
          ${treeGroupHtml("header", "Header group (shared)")}
          ${treeGroupHtml("template", `Template: ${tpl.name}`)}
          ${treeGroupHtml("footer", "Footer group (shared)")}
        </div>
        <div class="st-pane-c ${ED.inspect ? "st-inspect" : ""}">
          <div class="st-preview-frame" style="font-family:'${esc(ED.working.settings.bodyFont)}',sans-serif">${previewHtml}</div>
        </div>
        <div class="st-pane-r">${rightHtml}</div>
      </div>
    `;
  };

  /* ───────── 2. THEME LIBRARY ───────── */
  const renderThemes = () => {
    const themes = getThemes();
    return S.page({
      title: "Theme library",
      actions: `${S.btn("Releases & rollouts", S.on(() => S.go("releases")))}${S.btn("Import theme JSON", S.on(() => {
        S.modal({
          title: "Import theme configuration JSON",
          wide: true,
          body: `<textarea id="st_th_imp" class="sh-input" rows="8" placeholder='{"name":"Imported Theme","config":{...}}'></textarea>`,
          actions: [
            { label: "Cancel" },
            {
              label: "Import as draft",
              kind: "primary",
              run: () => {
                try {
                  const parsed = JSON.parse(document.getElementById("st_th_imp").value);
                  const cfg = parsed.config || parsed;
                  if (!cfg.templates || !cfg.groups) throw new Error("Missing templates or groups");
                  const list = getThemes();
                  list.push({ id: S.uid("theme"), name: parsed.name || "Imported Theme", role: "draft", updatedAt: new Date().toISOString(), config: cfg });
                  saveThemes(list);
                  S.toast("Theme imported as draft");
                  S.rerender();
                } catch (e) {
                  S.toast("Invalid theme JSON: " + e.message);
                  return false;
                }
              },
            },
          ],
        });
      }))}${S.btn("Open visual editor", S.on(() => S.go("theme-editor")), "primary")}`,
      body: `<div class="st-cards">${themes
        .map(
          (t) => `<div class="sh-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong style="font-size:15px">${esc(t.name)}</strong>
                ${S.pill(t.role === "live" ? "Live" : "Draft", t.role === "live" ? "ok" : "neutral")}
              </div>
              <div class="st-muted" style="margin-top:4px">Updated ${S.date(t.updatedAt)} · ${Object.keys(t.config.templates || {}).length} templates</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${S.btn("Customize", S.on(() => { ED.working = null; S.go("theme-editor", { theme: t.id }); }), "primary")}
              ${t.role !== "live" ? S.btn("Publish", S.on(() => S.confirm(`Publish “${esc(t.name)}” as the live storefront theme?`, () => { themes.forEach((x) => { x.role = x.id === t.id ? "live" : "draft"; }); saveThemes(themes); S.toast("Theme published"); S.rerender(); }, "Publish"))) : `<a class="sh-btn" href="#/">Preview store ↗</a>`}
              ${S.more([
                { label: "Rename", run: () => S.ask("Rename theme", "Theme name", t.name, (n) => { t.name = n; saveThemes(themes); S.rerender(); }) },
                { label: "Duplicate", run: () => { themes.push({ id: S.uid("theme"), name: t.name + " Copy", role: "draft", updatedAt: new Date().toISOString(), config: S.clone(t.config) }); saveThemes(themes); S.rerender(); } },
                { label: "Export JSON", run: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(t, null, 2)], { type: "application/json" })); a.download = S.slugify(t.name) + ".json"; a.click(); } },
                ...(t.role !== "live" ? [{ label: "Delete draft", danger: true, run: () => S.confirm("Delete this draft theme?", () => { saveThemes(themes.filter((x) => x.id !== t.id)); S.rerender(); }, "Delete") }] : []),
              ])}
            </div>
          </div>`
        )
        .join("")}</div>`,
    });
  };

  /* ───────── 3. PAGE TEMPLATES TABLE ───────── */
  const renderTemplates = () => {
    const live = getThemes().find((t) => t.role === "live") || getThemes()[0];
    const rows = Object.values(live.config.templates || {});
    return S.page({
      title: "Page templates",
      actions: S.btn("+ Create template", S.on(() => { ensureWorking(); openCreateTemplateModal(); }), "primary"),
      body: S.table({
        id: "templates",
        noun: "templates",
        rows,
        rowKey: (r) => r.id,
        columns: [
          { key: "name", label: "Template", render: (r) => `<strong>${esc(r.name)}</strong><div class="st-muted">${esc(r.id)}</div>`, text: (r) => r.name },
          { key: "type", label: "Resource type", render: (r) => S.pill(r.type, "neutral"), text: (r) => r.type },
          { key: "status", label: "Status", render: (r) => S.pill(r.status || "published"), text: (r) => r.status || "published" },
          { key: "assigned", label: "Assigned resources", render: (r) => `${assignmentCount(r)} assigned`, sort: (r) => assignmentCount(r) },
          { key: "basedOn", label: "Based on", render: (r) => esc(r.basedOn || "—") },
        ],
        filters: [
          { key: "type", label: "Type", options: [["index", "Homepage"], ["product", "Product"], ["collection", "Collection"], ["article", "Article"], ["page", "Page"]], test: (r, v) => r.type === v },
        ],
        rowActions: (r) => [
          { label: "Open in theme editor", run: () => S.go("theme-editor", { template: r.id }) },
          {
            label: "Duplicate",
            run: () => {
              const themes = getThemes();
              const lv = themes.find((t) => t.role === "live") || themes[0];
              const slug = S.slugify(r.name + "-copy");
              const nid = `${r.type}.${slug}`;
              lv.config.templates[nid] = { ...S.clone(r), id: nid, handle: slug, name: r.name + " Copy", status: "draft" };
              saveThemes(themes);
              ED.working = null;
              S.rerender();
            },
          },
          {
            label: "Delete",
            danger: true,
            run: () => {
              if (assignmentCount(r) > 0 || r.id === "index" || r.id === "product.default-product") {
                S.toast("Cannot delete a default template or a template assigned to resources.");
                return;
              }
              S.confirm(`Delete template ${r.name}?`, () => {
                const themes = getThemes();
                const lv = themes.find((t) => t.role === "live") || themes[0];
                delete lv.config.templates[r.id];
                saveThemes(themes);
                ED.working = null;
                S.rerender();
              }, "Delete");
            },
          },
        ],
        onOpen: (r) => S.go("theme-editor", { template: r.id }),
        exportName: "uphariq-templates",
      }),
    });
  };

  /* ───────── 4. COORDINATED RELEASES & ROLLOUTS (Spec §88) ───────── */
  const validateThemeForRelease = (theme) => {
    const cfg = theme.config;
    const checks = [];
    const hasHeader = (cfg.groups.header || []).some((s) => !s.hidden && s.type === "header");
    const hasFooter = (cfg.groups.footer || []).some((s) => !s.hidden && s.type === "footer");
    checks.push({ ok: hasHeader && hasFooter, label: "Header and footer groups are visible" });
    const prodTpl = cfg.templates["product.default-product"];
    const hasBuy = prodTpl && (prodTpl.sections || []).some((s) => !s.hidden && (s.blocks || []).some((b) => !b.hidden && b.type === "buy-buttons"));
    checks.push({ ok: Boolean(hasBuy), label: "Standard Product template contains visible Buy buttons" });
    const missingAlt = (S.data().products || []).filter((p) => !(p.media?.[0]?.alt || "").trim()).length;
    checks.push({ ok: missingAlt === 0, label: missingAlt === 0 ? "All featured product images have alt text" : `${missingAlt} product(s) have blank alt text (non-blocking warning)` });
    return checks;
  };

  const renderReleases = () => {
    const themes = getThemes();
    const releases = S.get("releases", []);
    const openCreate = () => {
      const D = S.data();
      S.modal({
        title: "Create coordinated campaign rollout",
        body: `
          ${S.input({ id: "st_rel_name", label: "Release name", placeholder: "Diwali Festive Rollout", required: true, dirty: false })}
          ${S.select({ id: "st_rel_theme", label: "Theme version", dirty: false, options: themes.map((t) => [t.id, `${t.name} (${t.role})`]) })}
          ${S.select({ id: "st_rel_disc", label: "Linked promotional discount (optional)", dirty: false, options: [["", "None"], ...(D.discounts || []).map((d) => [d.code || d.id, d.code || d.title])] })}
          ${S.input({ id: "st_rel_when", label: "Scheduled publish time (IST, optional)", type: "datetime-local", dirty: false })}
          ${S.textarea({ id: "st_rel_notes", label: "Checklist / rollout notes", dirty: false })}
        `,
        actions: [
          { label: "Cancel" },
          {
            label: "Save rollout",
            kind: "primary",
            run: () => {
              const name = S.val("st_rel_name").trim();
              if (!name) { S.toast("Enter a release name"); return false; }
              const when = S.val("st_rel_when");
              const rel = {
                id: S.uid("rel"),
                name,
                themeId: S.val("st_rel_theme"),
                discountCode: S.val("st_rel_disc"),
                scheduledAt: when || "",
                notes: S.val("st_rel_notes"),
                status: when ? "scheduled" : "draft",
                createdAt: new Date().toISOString(),
              };
              S.set("releases", [rel, ...releases]);
              S.rerender();
            },
          },
        ],
      });
    };

    const publishRelease = (rel) => {
      const target = themes.find((t) => t.id === rel.themeId);
      if (!target) { S.toast("Selected theme no longer exists"); return; }
      const livePrev = themes.find((t) => t.role === "live");
      rel.rollbackSnapshot = livePrev ? S.clone(livePrev) : null;
      themes.forEach((t) => { t.role = t.id === target.id ? "live" : "draft"; });
      saveThemes(themes);
      rel.status = "published";
      rel.publishedAt = new Date().toISOString();
      S.set("releases", releases);
      S.log("Release published", rel.name);
      S.toast(`Published release “${rel.name}”`);
      S.rerender();
    };

    const liveTheme = themes.find((t) => t.role === "live") || themes[0];
    const checks = validateThemeForRelease(liveTheme);

    return S.page({
      title: "Theme releases & coordinated rollouts",
      back: "themes",
      actions: S.btn("+ Create rollout", S.on(openCreate), "primary"),
      body: `
        ${S.card("Pre-flight validation (" + liveTheme.name + ")", `<div class="st-list">${checks.map((c) => `<div class="st-list-row"><span>${esc(c.label)}</span>${S.pill(c.ok ? "Passed" : "Review", c.ok ? "ok" : "warn")}</div>`).join("")}</div>`)}
        ${S.table({
          id: "releases",
          noun: "releases",
          rows: releases,
          rowKey: (r) => r.id,
          columns: [
            { key: "name", label: "Release", render: (r) => `<strong>${esc(r.name)}</strong><div class="st-muted">${esc(r.notes || "")}</div>`, text: (r) => r.name },
            { key: "theme", label: "Theme", render: (r) => esc((themes.find((t) => t.id === r.themeId) || { name: r.themeId }).name) },
            { key: "discountCode", label: "Discount", render: (r) => esc(r.discountCode || "—") },
            { key: "scheduledAt", label: "Schedule", render: (r) => esc(r.scheduledAt || "Manual") },
            { key: "status", label: "Status", render: (r) => S.pill(r.status), text: (r) => r.status },
          ],
          rowActions: (r) => [
            ...(r.status !== "published" ? [{ label: "Publish now", run: () => publishRelease(r) }] : []),
            ...(r.status === "published" && r.rollbackSnapshot
              ? [{
                  label: "Rollback to previous live theme",
                  danger: true,
                  run: () => S.confirm("Roll back to the previous theme snapshot?", () => {
                    const list = getThemes();
                    const prev = list.find((t) => t.id === r.rollbackSnapshot.id);
                    if (prev) prev.config = r.rollbackSnapshot.config;
                    list.forEach((t) => { t.role = t.id === r.rollbackSnapshot.id ? "live" : "draft"; });
                    saveThemes(list);
                    r.status = "rolled-back";
                    S.set("releases", releases);
                    S.toast("Rolled back to previous theme");
                    S.rerender();
                  }, "Rollback"),
                }]
              : []),
            ...(r.status === "scheduled" ? [{ label: "Cancel schedule", danger: true, run: () => { r.status = "cancelled"; S.set("releases", releases); S.rerender(); } }] : []),
          ],
          emptyText: "No coordinated releases yet — click Create rollout to bundle a draft theme and discount.",
          exportName: "uphariq-releases",
        })}
      `,
    });
  };

  /* ───────── 5. OFFER DISPLAY SYSTEM (Spec §86) ───────── */
  const defaultOfferCfg = () => ({
    mode: "live-promotion", // off | preview | live-promotion | rolling-30-min
    discountCode: (S.data().discounts?.[0]?.code) || "UPHARIQ10",
    headline: "Festive Wall Art Offer — Use code UPHARIQ10",
    startsAt: new Date(Date.now() - 3600000).toISOString().slice(0, 16),
    endsAt: new Date(Date.now() + 48 * 3600000).toISOString().slice(0, 16),
    timezone: "Asia/Kolkata",
    bgColor: "#17212B",
    textColor: "#FFFFFF",
    showInAnnouncement: true,
    showOnPdp: true,
    showInCart: true,
  });

  const syncOfferGlobal = (cfg) => {
    window.UphariqOfferConfig = cfg;
    localStorage.setItem("uphariq_studio_offer_v1", JSON.stringify(cfg));
  };
  syncOfferGlobal(S.get("offerDisplay", null) || defaultOfferCfg());

  const renderOfferDisplay = () => {
    const cfg = S.get("offerDisplay", null) || defaultOfferCfg();
    const save = () => {
      cfg.mode = S.val("st_of_mode");
      cfg.discountCode = S.val("st_of_disc");
      cfg.headline = S.val("st_of_head");
      cfg.startsAt = S.val("st_of_start");
      cfg.endsAt = S.val("st_of_end");
      cfg.bgColor = S.val("st_of_bg");
      cfg.textColor = S.val("st_of_fg");
      cfg.showInAnnouncement = Boolean(S.val("st_of_ann"));
      cfg.showOnPdp = Boolean(S.val("st_of_pdp"));
      cfg.showInCart = Boolean(S.val("st_of_cart"));
      S.set("offerDisplay", cfg);
      syncOfferGlobal(cfg);
      S.clearDirty();
      S.toast("Offer display configuration saved");
      S.rerender();
    };
    S.editor({ save, discard: () => S.rerender() });

    const discounts = S.data().discounts || [];
    const endMs = cfg.endsAt ? new Date(cfg.endsAt + ":00+05:30").getTime() : 0;
    const remMs = Math.max(0, endMs - Date.now());
    const hrs = Math.floor(remMs / 3600000);
    const mins = Math.floor((remMs % 3600000) / 60000);

    return S.page({
      title: "Uphariq offer display & countdown manager",
      actions: S.btn("Save settings", "Studio.saveCurrent()", "primary"),
      body: `<div class="st-layout">
        <div>
          ${cfg.mode === "rolling-30-min" ? `<div class="st-notice st-notice-warn">⚠ <strong>Compliance notice:</strong> An auto-resetting 30-minute timer was requested earlier, so it is preserved here as an explicit opt-in mode. Under India’s CCPA Guidelines for Prevention and Regulation of Dark Patterns (False Urgency), live storefronts should prefer <strong>Live promotion mode</strong> tied to a real discount expiry date.</div>` : ""}
          ${S.card("Offer mode", `
            ${S.select({
              id: "st_of_mode",
              label: "Countdown & banner mode",
              value: cfg.mode,
              options: [
                ["live-promotion", "Live promotion mode (Recommended — tied to real discount expiry, never restarts on reload)"],
                ["preview", "Design preview mode (Admin preview only — does not alter live storefront prices)"],
                ["rolling-30-min", "Legacy rolling 30-minute loop (Auto-resets every 30 min)"],
                ["off", "Disabled (Hide offer countdown everywhere)"],
              ],
            })}
            ${S.select({
              id: "st_of_disc",
              label: "Linked real discount",
              value: cfg.discountCode,
              options: discounts.length ? discounts.map((d) => [d.code || d.id, `${d.code || d.title} (${d.value || ""})`]) : [["UPHARIQ10", "UPHARIQ10"]],
              help: "Manage discount rules and dates in Discounts.",
            })}
            ${S.input({ id: "st_of_head", label: "Promotional banner copy", value: cfg.headline })}
            <div class="st-grid-2">
              ${S.input({ id: "st_of_start", label: "Start date & time (Asia/Kolkata)", type: "datetime-local", value: cfg.startsAt })}
              ${S.input({ id: "st_of_end", label: "End date & time (Asia/Kolkata)", type: "datetime-local", value: cfg.endsAt })}
            </div>
          `)}
          ${S.card("Appearance & placement", `
            <div class="st-grid-2">
              ${S.input({ id: "st_of_bg", label: "Banner background", type: "color", value: cfg.bgColor })}
              ${S.input({ id: "st_of_fg", label: "Banner text color", type: "color", value: cfg.textColor })}
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
              ${S.check({ id: "st_of_ann", label: "Display in global announcement bar", checked: cfg.showInAnnouncement })}
              ${S.check({ id: "st_of_pdp", label: "Display on eligible product pages", checked: cfg.showOnPdp })}
              ${S.check({ id: "st_of_cart", label: "Display inside shopping cart drawer", checked: cfg.showInCart })}
            </div>
          `)}
        </div>
        <div>
          ${S.card("Live banner preview", `
            <div class="st-theme-timer" style="background:${esc(cfg.bgColor)};color:${esc(cfg.textColor)};width:100%;justify-content:space-between">
              <span>${esc(cfg.headline)}</span>
              <span>${cfg.mode === "off" ? "Hidden" : cfg.mode === "rolling-30-min" ? "29m : 59s (loop)" : remMs > 0 ? `${hrs}h ${mins}m left` : "Expired — hidden on live store"}</span>
            </div>
            <p class="st-muted" style="margin-top:10px">When a live promotion expires, the countdown stops automatically and expired discount codes are rejected at checkout.</p>
          `)}
        </div>
      </div>`,
    });
  };

  /* ───────── 6. CHECKOUT CONFIGURATION BUILDER (Spec §89) ───────── */
  const defaultCheckout = () => ({
    contactMethod: "phone_or_email",
    accountMode: "guest_allowed",
    requireLastName: true,
    companyField: "optional",
    addressLine2: "optional",
    requireLandmark: false,
    collectGstin: true,
    pincodeCheck: true,
    enableCod: true,
    codFee: 49,
    codMaxOrder: 5000,
    prepaidDiscountPct: 5,
    minOrderQty: 1,
    maxOrderQty: 25,
    optInEmail: true,
    optInSms: false,
    optInWhatsapp: true,
    accentColor: "#176C78",
  });

  const renderCheckout = () => {
    const cfg = S.get("checkoutConfig", null) || defaultCheckout();
    const save = () => {
      cfg.contactMethod = S.val("st_ck_contact");
      cfg.accountMode = S.val("st_ck_acct");
      cfg.companyField = S.val("st_ck_comp");
      cfg.addressLine2 = S.val("st_ck_addr2");
      cfg.collectGstin = Boolean(S.val("st_ck_gst"));
      cfg.pincodeCheck = Boolean(S.val("st_ck_pin"));
      cfg.enableCod = Boolean(S.val("st_ck_cod"));
      cfg.codFee = Number(S.val("st_ck_codfee") || 0);
      cfg.codMaxOrder = Number(S.val("st_ck_codmax") || 5000);
      cfg.prepaidDiscountPct = Number(S.val("st_ck_prep") || 0);
      cfg.minOrderQty = Math.max(1, Number(S.val("st_ck_minq") || 1));
      cfg.maxOrderQty = Math.max(1, Number(S.val("st_ck_maxq") || 25));
      cfg.optInEmail = Boolean(S.val("st_ck_oe"));
      cfg.optInSms = Boolean(S.val("st_ck_os"));
      cfg.optInWhatsapp = Boolean(S.val("st_ck_ow"));
      cfg.accentColor = S.val("st_ck_acc") || "#176C78";
      S.set("checkoutConfig", cfg);
      S.clearDirty();
      S.toast("Checkout configuration saved");
      S.rerender();
    };
    S.editor({ save, discard: () => S.rerender() });

    return S.page({
      title: "Checkout configuration",
      actions: `${S.btn("Payment providers", S.on(() => S.go("payments")))}${S.btn("Save checkout", "Studio.saveCurrent()", "primary")}`,
      body: `<div class="st-layout">
        <div>
          ${S.card("Customer contact & accounts", `
            <div class="st-grid-2">
              ${S.select({ id: "st_ck_contact", label: "Contact method", value: cfg.contactMethod, options: [["phone_or_email", "Phone number or email"], ["email_only", "Email only"]] })}
              ${S.select({ id: "st_ck_acct", label: "Customer accounts", value: cfg.accountMode, options: [["guest_allowed", "Guest checkout enabled (Recommended)"], ["required", "Require sign-in before checkout"]] })}
            </div>
            <div class="st-grid-2">
              ${S.select({ id: "st_ck_comp", label: "Company name", value: cfg.companyField, options: [["hidden", "Hidden"], ["optional", "Optional (B2B / corporate orders)"], ["required", "Required"]] })}
              ${S.select({ id: "st_ck_addr2", label: "Apartment / Address line 2", value: cfg.addressLine2, options: [["optional", "Optional"], ["required", "Required"]] })}
            </div>
            ${S.check({ id: "st_ck_gst", label: "Allow optional buyer GSTIN input for B2B tax invoices", checked: cfg.collectGstin })}
          `)}
          ${S.card("Checkout rules, COD & serviceability (enforced on server)", `
            <div class="st-grid-3">
              ${S.input({ id: "st_ck_minq", label: "Min order quantity", type: "number", value: cfg.minOrderQty })}
              ${S.input({ id: "st_ck_maxq", label: "Max order quantity", type: "number", value: cfg.maxOrderQty })}
              ${S.input({ id: "st_ck_prep", label: "Prepaid instant discount (%)", type: "number", value: cfg.prepaidDiscountPct })}
            </div>
            <div style="margin:8px 0">${S.check({ id: "st_ck_pin", label: "Validate Indian 6-digit PIN code serviceability before payment", checked: cfg.pincodeCheck })}</div>
            <div style="margin:8px 0">${S.check({ id: "st_ck_cod", label: "Allow Cash on Delivery (COD)", checked: cfg.enableCod })}</div>
            <div class="st-grid-2">
              ${S.input({ id: "st_ck_codfee", label: "COD handling fee (₹)", type: "number", value: cfg.codFee })}
              ${S.input({ id: "st_ck_codmax", label: "Maximum order value for COD (₹)", type: "number", value: cfg.codMaxOrder })}
            </div>
          `)}
          ${S.card("Marketing consent (never mandatory to complete checkout)", `
            <div style="display:flex;flex-direction:column;gap:8px">
              ${S.check({ id: "st_ck_oe", label: "Show Email updates opt-in checkbox", checked: cfg.optInEmail })}
              ${S.check({ id: "st_ck_ow", label: "Show WhatsApp order & offer opt-in checkbox", checked: cfg.optInWhatsapp })}
              ${S.check({ id: "st_ck_os", label: "Show SMS marketing opt-in checkbox", checked: cfg.optInSms })}
            </div>
            <div style="margin-top:12px">${S.input({ id: "st_ck_acc", label: "Checkout primary button color", type: "color", value: cfg.accentColor })}</div>
          `)}
        </div>
        <div>
          ${S.card("Checkout experience preview", `
            <div style="border:1px solid #DEE4EA;border-radius:8px;padding:14px;background:#F8FAFB;font-size:12.5px">
              <strong>Uphariq Secure Checkout</strong>
              <div class="st-muted" style="margin:4px 0 10px">${cfg.accountMode === "guest_allowed" ? "Guest checkout active" : "Account login required"}</div>
              <div style="background:#fff;border:1px solid #DEE4EA;padding:7px 9px;border-radius:6px;margin-bottom:6px">${cfg.contactMethod === "phone_or_email" ? "Email or 10-digit Indian mobile" : "Email address"}</div>
              <div style="background:#fff;border:1px solid #DEE4EA;padding:7px 9px;border-radius:6px;margin-bottom:6px">Full name &amp; delivery PIN code ${cfg.pincodeCheck ? "(Serviceability verified)" : ""}</div>
              ${cfg.collectGstin ? `<div style="background:#fff;border:1px solid #DEE4EA;padding:7px 9px;border-radius:6px;margin-bottom:6px">GSTIN (optional for business buyers)</div>` : ""}
              <div style="margin:8px 0;font-size:11.5px;color:#626E79">
                ${cfg.optInEmail ? "☐ Email me order updates & new collections<br>" : ""}
                ${cfg.optInWhatsapp ? "☐ Send order tracking & offers on WhatsApp<br>" : ""}
              </div>
              <div style="background:${esc(cfg.accentColor)};color:#fff;text-align:center;padding:9px;border-radius:6px;font-weight:700">Pay via Razorpay UPI / Cards ${cfg.prepaidDiscountPct ? `(Save ${cfg.prepaidDiscountPct}%)` : ""}</div>
              ${cfg.enableCod ? `<div style="border:1px solid #DEE4EA;background:#fff;text-align:center;padding:7px;border-radius:6px;margin-top:6px">Cash on Delivery (+₹${cfg.codFee}, up to ₹${cfg.codMaxOrder})</div>` : ""}
            </div>
          `)}
        </div>
      </div>`,
    });
  };

  /* ───────── 7. SHIPPING DOCUMENT TEMPLATE BUILDER (Spec §91) ───────── */
  const defaultDocCfg = () => ({
    docType: "invoice", // invoice | slip | label
    showLogo: true,
    showGstin: true,
    sellerGstin: "08AAACU0000A1Z5 (update in Settings)",
    showHsn: true,
    defaultHsn: "4911",
    showPersonalisation: true,
    showTaxSplit: true,
    returnAddress: "Uphariq Studio, Jodhpur, Rajasthan — 342005, India · +91-9166279396",
    footerNote: "Thank you for supporting handcrafted Indian decor from Uphariq.",
  });

  const renderShippingDocs = () => {
    const cfg = S.get("shippingDocs", null) || defaultDocCfg();
    const D = S.data();
    const allOrders = [...(window.state?.orders || []), ...S.get("adminOrders", []), ...(D.seedOrders || [])];
    const paramOrder = (S.param("orders") || "").split(",")[0];
    const selNo = S.param("orderNo") || paramOrder || allOrders[0]?.orderNumber || "UPH-1001";
    const ord = allOrders.find((o) => (o.orderNumber || o.id) === selNo) || allOrders[0] || {
      orderNumber: "UPH-1001",
      createdAt: new Date().toISOString(),
      customerName: "Aarav Sharma",
      email: "aarav@example.com",
      address: { city: "Jaipur", state: "Rajasthan", postalCode: "302001" },
      total: 1198,
      items: [{ title: "Shree Ganesh Pooja Room Frame (12×18 inch, With Frame)", qty: 2, price: 599 }],
    };

    const items = (ord.items || []).map((i) => ({
      title: i.title || i.productTitle || "Frame",
      variant: i.variant || i.variantTitle || "",
      qty: Number(i.qty || i.quantity || 1),
      price: Number(i.price || 599),
      pers: i.personalization || i.customText || "",
    }));
    const gross = Number(ord.total || items.reduce((s, i) => s + i.qty * i.price, 0) || 599);
    const taxable = Math.round((gross / 1.12) * 100) / 100;
    const tax = Math.round((gross - taxable) * 100) / 100;
    const state = ord.address?.state || ord.shippingState || "Rajasthan";
    const intra = String(state).toLowerCase().includes("rajasthan");

    const docHtml =
      cfg.docType === "label"
        ? `<div class="st-theme-doc" style="max-width:420px;border:2px solid #18212A">
            <div style="display:flex;justify-content:space-between;border-bottom:2px solid #18212A;padding-bottom:8px">
              <strong>${cfg.showLogo ? "UPHARIQ" : "SHIPMENT"}</strong>
              <span>4×6 Thermal Label</span>
            </div>
            <div style="margin:10px 0">
              <div class="st-muted">DELIVER TO:</div>
              <strong style="font-size:15px">${esc(ord.customerName || ord.customer?.name || "Customer")}</strong>
              <div>${esc(ord.address?.line1 || "")} ${esc(ord.address?.city || "Jodhpur")}, ${esc(state)} — <strong>${esc(ord.address?.postalCode || "342005")}</strong></div>
            </div>
            <div style="border:1px dashed #18212A;padding:8px;text-align:center;font-family:monospace;letter-spacing:2px;margin:10px 0">||| ${esc(ord.orderNumber || "UPH-1001")} |||</div>
            <div style="font-size:11.5px"><strong>Return / Origin:</strong> ${esc(cfg.returnAddress)}</div>
          </div>`
        : `<div class="st-theme-doc" id="st-printable-doc">
            <div style="display:flex;justify-content:space-between;align-items:start;border-bottom:1px solid #DEE4EA;padding-bottom:12px">
              <div>
                ${cfg.showLogo ? `<strong style="font-size:20px;letter-spacing:.04em">UPHARIQ</strong>` : ""}
                <div style="font-size:11.5px;color:#626E79">${esc(cfg.returnAddress)}</div>
                ${cfg.showGstin && cfg.docType === "invoice" ? `<div style="font-size:11.5px"><strong>GSTIN:</strong> ${esc(cfg.sellerGstin)}</div>` : ""}
              </div>
              <div style="text-align:right">
                <strong style="font-size:15px">${cfg.docType === "invoice" ? "TAX INVOICE" : "PACKING SLIP"}</strong>
                <div>Order: <strong>${esc(ord.orderNumber || "UPH-1001")}</strong></div>
                <div>Date: ${S.date(ord.createdAt)}</div>
              </div>
            </div>
            <div style="margin:12px 0">
              <strong>Ship to:</strong> ${esc(ord.customerName || ord.customer?.name || "Customer")} · ${esc(ord.address?.city || "")} (${esc(state)}) ${esc(ord.address?.postalCode || "")}
            </div>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  ${cfg.showHsn && cfg.docType === "invoice" ? `<th>HSN</th>` : ""}
                  <th>Qty</th>
                  ${cfg.docType === "invoice" ? `<th>Unit (₹)</th><th>Total (₹)</th>` : ""}
                </tr>
              </thead>
              <tbody>
                ${items
                  .map(
                    (i) => `<tr>
                    <td><strong>${esc(i.title)}</strong>${i.variant ? `<div class="st-muted">${esc(i.variant)}</div>` : ""}${cfg.showPersonalisation && i.pers ? `<div style="font-size:11px;color:#176C78">Personalisation: ${esc(typeof i.pers === "string" ? i.pers : JSON.stringify(i.pers))}</div>` : ""}</td>
                    ${cfg.showHsn && cfg.docType === "invoice" ? `<td>${esc(cfg.defaultHsn)}</td>` : ""}
                    <td>${i.qty}</td>
                    ${cfg.docType === "invoice" ? `<td>${S.inr(i.price)}</td><td>${S.inr(i.qty * i.price)}</td>` : ""}
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
            ${
              cfg.docType === "invoice"
                ? `<div style="text-align:right;line-height:1.7">
                    <div>Taxable value: <strong>${S.inr(taxable)}</strong></div>
                    ${cfg.showTaxSplit ? (intra ? `<div>CGST (6%): ${S.inr(tax / 2)} · SGST (6%): ${S.inr(tax / 2)}</div>` : `<div>IGST (12%): ${S.inr(tax)}</div>`) : `<div>Included GST (12%): ${S.inr(tax)}</div>`}
                    <div style="font-size:15px"><strong>Invoice Total: ${S.inr(gross)}</strong></div>
                  </div>`
                : ""
            }
            <div style="margin-top:14px;padding-top:10px;border-top:1px solid #DEE4EA;font-size:11.5px;color:#626E79">${esc(cfg.footerNote)}</div>
          </div>`;

    const printDoc = () => {
      const w = window.open("", "_blank", "width=820,height=720");
      if (!w) { S.toast("Pop-up blocked — allow pop-ups to print"); return; }
      w.document.write(`<!DOCTYPE html><html><head><title>${esc(ord.orderNumber || "Document")}</title><style>body{font-family:sans-serif;padding:24px;color:#18212A}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #ccc;padding:8px;text-align:left;font-size:12px}</style></head><body>${docHtml}</body></html>`);
      w.document.close();
      w.focus();
      w.print();
    };

    const update = (k, v) => {
      cfg[k] = v;
      S.set("shippingDocs", cfg);
      S.rerender();
    };

    return S.page({
      title: "Shipping documents & GST invoice templates",
      actions: S.btn("Print / Save PDF", S.on(printDoc), "primary"),
      body: `<div class="st-layout">
        <div>${docHtml}</div>
        <div>
          ${S.card("Document settings", `
            <label class="st-field"><span class="sh-label">Document type</span>
              <select class="sh-select" onchange="${S.on((e) => update("docType", e.target.value))}">
                <option value="invoice" ${cfg.docType === "invoice" ? "selected" : ""}>GST Tax Invoice (A4)</option>
                <option value="slip" ${cfg.docType === "slip" ? "selected" : ""}>Packing Slip (no prices)</option>
                <option value="label" ${cfg.docType === "label" ? "selected" : ""}>4×6 Shipping Label</option>
              </select>
            </label>
            <label class="st-field"><span class="sh-label">Preview with order</span>
              <select class="sh-select" onchange="${S.on((e) => S.setParam("orderNo", e.target.value))}">
                ${allOrders.map((o) => `<option value="${esc(o.orderNumber)}" ${o.orderNumber === ord.orderNumber ? "selected" : ""}>${esc(o.orderNumber)} — ${esc(o.customerName || o.customer?.name || "Customer")}</option>`).join("")}
              </select>
            </label>
            <label class="st-field"><span class="sh-label">Seller GSTIN</span><input class="sh-input" value="${esc(cfg.sellerGstin)}" oninput="${S.on((e) => update("sellerGstin", e.target.value))}"/></label>
            <label class="st-field"><span class="sh-label">Default HSN code</span><input class="sh-input" value="${esc(cfg.defaultHsn)}" oninput="${S.on((e) => update("defaultHsn", e.target.value))}"/></label>
            <label class="st-field"><span class="sh-label">Return / origin address</span><textarea class="sh-input" rows="2" oninput="${S.on((e) => update("returnAddress", e.target.value))}">${esc(cfg.returnAddress)}</textarea></label>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
              <label class="st-check"><input type="checkbox" ${cfg.showLogo ? "checked" : ""} onchange="${S.on((e) => update("showLogo", e.target.checked))}"/> Show Uphariq wordmark</label>
              <label class="st-check"><input type="checkbox" ${cfg.showTaxSplit ? "checked" : ""} onchange="${S.on((e) => update("showTaxSplit", e.target.checked))}"/> Split CGST/SGST vs IGST by state</label>
              <label class="st-check"><input type="checkbox" ${cfg.showPersonalisation ? "checked" : ""} onchange="${S.on((e) => update("showPersonalisation", e.target.checked))}"/> Print customer personalisation fields</label>
            </div>
          `)}
        </div>
      </div>`,
    });
  };

  S.register("theme-editor", { title: "Visual theme editor", render: renderThemeEditor });
  S.register("themes", { title: "Themes", render: renderThemes });
  S.register("templates", { title: "Templates", render: renderTemplates });
  S.register("releases", { title: "Releases", render: renderReleases });
  S.register("offer-display", { title: "Offer display", render: renderOfferDisplay });
  S.register("checkout", { title: "Checkout", render: renderCheckout });
  S.register("shipping-docs", { title: "Shipping documents", render: renderShippingDocs });
})();
