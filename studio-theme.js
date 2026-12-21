/* Uphariq Commerce Studio — Unified Storefront & Visual Theme Editor Engine
 * Exposes window.UphariqTheme so BOTH the Live Store (app.js) and the Visual Theme Editor
 * render through the EXACT SAME sections, blocks, styles.css classes, and design tokens.
 * Tabs: themes, theme-editor, templates, offer-display, checkout, shipping-docs, releases
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;
  const THEMES_KEY = "themes_v2";

  if (!document.getElementById("st-css-theme")) {
    const st = document.createElement("style");
    st.id = "st-css-theme";
    st.textContent = `
.st-theme-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid #DEE4EA;border-radius:8px;padding:8px 12px;margin-bottom:10px}
.st-theme-full .sh-main{max-width:100%!important;padding:14px 18px 70px!important}
.st-split-expanded{grid-template-columns:0px minmax(0,1fr) 0px!important}
.st-split-expanded .st-pane-l,.st-split-expanded .st-pane-r{display:none!important}
.st-pane-c-store{background:#dfe4e9;padding:16px;overflow:auto;max-height:80vh;display:flex;justify-content:center;align-items:flex-start}
.st-store-viewport-desktop{width:1240px;zoom:0.57;background:var(--bg,#faf8f5);color:var(--ink,#23211f);border-radius:10px;box-shadow:0 12px 36px rgba(15,23,32,.16);overflow:hidden;flex-shrink:0}
.st-split-expanded .st-store-viewport-desktop{zoom:0.88}
.st-store-viewport-mobile{width:390px;zoom:1;background:var(--bg,#faf8f5);color:var(--ink,#23211f);border-radius:20px;border:6px solid #17212B;box-shadow:0 14px 40px rgba(15,23,32,.22);overflow:hidden;flex-shrink:0}
.st-store-viewport-mobile .nav,.st-store-viewport-mobile .brand-sub{display:none!important}
.st-store-viewport-mobile .mobile-menu-btn{display:inline-flex!important}
.st-store-viewport-mobile .hero-grid,.st-store-viewport-mobile .pdp-grid,.st-store-viewport-mobile .grid-4,.st-store-viewport-mobile .grid-3,.st-store-viewport-mobile .grid-2,.st-store-viewport-mobile .footer-grid{grid-template-columns:1fr!important}
.st-store-viewport-mobile .hero{padding:28px 0!important}
.st-store-viewport-mobile .hero h1{font-size:30px!important}
.st-store-viewport-mobile .section{padding:36px 0!important}
.st-inspect [data-st-section]{position:relative;cursor:pointer}
.st-inspect [data-st-section]:hover{outline:2px dashed #176C78;outline-offset:-2px}
[data-st-section].st-sel{outline:3px solid #176C78!important;outline-offset:-3px}
[data-st-section].st-sel::before{content:attr(data-st-label);position:absolute;top:6px;left:6px;z-index:40;background:#176C78;color:#fff;font-family:'Inter','DM Sans',sans-serif;font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,.2)}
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

  /* ───────── Section & Block Library matching LIVE Storefront 1:1 ───────── */
  const SECTION_LIBRARY = {
    "announcement-bar": {
      label: "Announcement bar",
      defaults: {
        text: "Free Shipping Across India Above ₹499 · Code WELCOME10 for 10% Off",
        showTimer: true,
        ctaText: "Claim Offer",
        ctaHref: "#/offers",
        bg: "#23211f",
        color: "#f3efe9",
      },
      schema: [
        { key: "text", label: "Announcement message", type: "text" },
        { key: "showTimer", label: "Show countdown pill", type: "checkbox" },
        { key: "ctaText", label: "Link label", type: "text" },
        { key: "ctaHref", label: "Link target", type: "text" },
        { key: "bg", label: "Background color", type: "color" },
        { key: "color", label: "Text color", type: "color" },
      ],
      blocks: [],
    },
    header: {
      label: "Header & main navigation",
      defaults: {
        brandName: "UPHARIQ",
        brandSub: "Art & Personalised Gifts",
        sticky: true,
        showPersonaliseLink: true,
        showGiftFinder: true,
        showCorporate: true,
        showAdminBtn: true,
      },
      schema: [
        { key: "brandName", label: "Brand wordmark", type: "text" },
        { key: "brandSub", label: "Brand subtitle", type: "text" },
        { key: "sticky", label: "Sticky header on scroll", type: "checkbox" },
        { key: "showPersonaliseLink", label: "Show Personalise ✦ link", type: "checkbox" },
        { key: "showGiftFinder", label: "Show Gift Finder link", type: "checkbox" },
        { key: "showCorporate", label: "Show Corporate link", type: "checkbox" },
        { key: "showAdminBtn", label: "Show Admin CMS shortcut", type: "checkbox" },
      ],
      blocks: [],
    },
    "hero-banner": {
      label: "Hero banner",
      defaults: {
        eyebrow: "Handcrafted in Jodhpur · Pan-India Gifting",
        heading: "Personalised Gifts & Spiritual Wall Art Made to Stay",
        subheading: "Shop custom photo frames, divine pooja room art, botanical wall decor, and meaningful keepsakes crafted for Indian homes, festivals, and family milestones.",
        ctaLabel: "Shop Personalised Gifts →",
        ctaLink: "#/shop",
        secondaryLabel: "Explore Collections",
        secondaryLink: "#/collections",
        image: "./brand/hero-desktop.jpg",
        captionTag: "Ready to Hang",
        captionText: "Glassfree Black Fiber Frames · 8×12 & 12×18 in",
        trust1: "✦ 300 GSM Matte Art",
        trust2: "🚚 Free Shipping ₹499+",
        trust3: "🛡 Corner-Safe Packing",
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow text", type: "text" },
        { key: "heading", label: "Primary H1 heading", type: "text" },
        { key: "subheading", label: "Lead description", type: "textarea" },
        { key: "ctaLabel", label: "Primary CTA label", type: "text" },
        { key: "ctaLink", label: "Primary CTA link", type: "text" },
        { key: "secondaryLabel", label: "Secondary CTA label", type: "text" },
        { key: "secondaryLink", label: "Secondary CTA link", type: "text" },
        { key: "image", label: "Hero image URL", type: "text" },
        { key: "captionTag", label: "Image caption badge", type: "text" },
        { key: "captionText", label: "Image caption text", type: "text" },
        { key: "trust1", label: "Trust highlight 1", type: "text" },
        { key: "trust2", label: "Trust highlight 2", type: "text" },
        { key: "trust3", label: "Trust highlight 3", type: "text" },
      ],
      blocks: ["badge", "button"],
    },
    "collection-list": {
      label: "Curated collections grid",
      defaults: {
        eyebrow: "Curated Categories",
        heading: "Explore Uphariq Art & Gift Collections",
        linkText: "View All Collections →",
        count: 6,
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Section heading", type: "text" },
        { key: "linkText", label: "Right link label", type: "text" },
        { key: "count", label: "Collections to display", type: "number" },
      ],
      blocks: [],
    },
    "featured-collection": {
      label: "Featured products grid",
      defaults: {
        eyebrow: "Most Loved Across India",
        heading: "Spiritual & Personalised Wall Frames",
        collectionSlug: "all",
        limit: 8,
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Section heading", type: "text" },
        { key: "collectionSlug", label: "Source collection", type: "collection" },
        { key: "limit", label: "Products to show", type: "number" },
      ],
      blocks: [],
    },
    "trust-pillars": {
      label: "Why customers trust Uphariq",
      defaults: {
        heading: "Why Customers Trust Uphariq",
        subheading: "Gifts and decor should feel personal. Not random. Not rushed.",
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Subheading", type: "textarea" },
      ],
      blocks: ["pillar"],
    },
    "brand-story": {
      label: "Our philosophy (dark split)",
      defaults: {
        eyebrow: "Our Philosophy",
        heading: "More Than Gifts, Pieces With Meaning",
        body: "Uphariq is for people who like giving something personal. A Krishna artwork for the pooja room. A name gift for a birthday. A quote for a work desk. A blessing piece for a new home. We create personalised gifts, spiritual wall art, home decor, and custom keepsakes for Indian families who want their spaces to feel closer, calmer, and more personal.",
        quote: "Some gifts are opened once and forgotten. These are meant to stay.",
        ctaLabel: "Read Our Story →",
        ctaLink: "#/page/about-us",
        image: "./brand/hero-desktop.jpg",
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Heading", type: "text" },
        { key: "body", label: "Story paragraph", type: "textarea" },
        { key: "quote", label: "Italic quote", type: "text" },
        { key: "ctaLabel", label: "Button label", type: "text" },
        { key: "ctaLink", label: "Button link", type: "text" },
        { key: "image", label: "Right image URL", type: "text" },
      ],
      blocks: [],
    },
    "space-guide": {
      label: "Shop by room / space guide",
      defaults: {
        eyebrow: "Shop By Room",
        heading: "Perfect For Every Space",
        count: 6,
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Heading", type: "text" },
        { key: "count", label: "Room cards count", type: "number" },
      ],
      blocks: [],
    },
    testimonials: {
      label: "Verified customer reviews",
      defaults: {
        eyebrow: "Verified Stories",
        heading: "What Our Customers Say",
        count: 3,
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Section heading", type: "text" },
        { key: "count", label: "Reviews to display", type: "number" },
      ],
      blocks: [],
    },
    "blog-posts": {
      label: "Journal / blog articles",
      defaults: {
        eyebrow: "Guides & Inspiration",
        heading: "Latest From the Uphariq Journal",
        count: 3,
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Section heading", type: "text" },
        { key: "count", label: "Articles to display", type: "number" },
      ],
      blocks: [],
    },
    faq: {
      label: "Frequently asked questions",
      defaults: { heading: "Frequently Asked Questions" },
      schema: [{ key: "heading", label: "Section heading", type: "text" }],
      blocks: ["faq-item"],
    },
    "image-with-text": {
      label: "Image with text",
      defaults: {
        eyebrow: "Jodhpur Craftsmanship",
        heading: "Crafted with 300 GSM Archival Materials",
        body: "Every Uphariq frame is printed on glare-free matte laminated stock or OHP sheet and inspected before dispatch.",
        image: "./brand/hero-desktop.jpg",
        layout: "image-left",
      },
      schema: [
        { key: "eyebrow", label: "Eyebrow", type: "text" },
        { key: "heading", label: "Heading", type: "text" },
        { key: "body", label: "Body text", type: "textarea" },
        { key: "image", label: "Image URL", type: "text" },
        { key: "layout", label: "Image position", type: "select", options: [["image-left", "Image left"], ["image-right", "Image right"]] },
      ],
      blocks: [],
    },
    "rich-text": {
      label: "Rich text banner",
      defaults: { heading: "About Uphariq", body: "Thoughtful devotional art, modern posters, and custom family keepsakes." },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "body", label: "Paragraph", type: "textarea" },
      ],
      blocks: [],
    },
    newsletter: {
      label: "Newsletter subscription",
      defaults: { heading: "Join the Uphariq Studio List", subheading: "Receive new devotional collections, gift guides and verified festive offers." },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Supporting copy", type: "text" },
      ],
      blocks: [],
    },
    "product-info": {
      label: "Custom Product Page (Main PDP)",
      defaults: { galleryPosition: "left", showBreadcrumbs: true, showSpecsAndFaqs: true },
      schema: [
        { key: "galleryPosition", label: "Gallery position", type: "select", options: [["left", "Left"], ["right", "Right"]] },
        { key: "showBreadcrumbs", label: "Show breadcrumbs", type: "checkbox" },
        { key: "showSpecsAndFaqs", label: "Show description, specs & Q&A below fold", type: "checkbox" },
      ],
      blocks: ["title", "price", "offer-timer", "variant-picker", "personalisation", "buy-buttons", "pincode-checker", "trust-badges", "collapsible-tab"],
    },
    "related-products": {
      label: "Related products (You May Also Love)",
      defaults: { heading: "You May Also Love", limit: 4 },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "limit", label: "Max products", type: "number" },
      ],
      blocks: [],
    },
    "main-collection-grid": {
      label: "Collection catalog & filters",
      defaults: { showFilterBar: true, showCount: true, columnsDesktop: 4 },
      schema: [
        { key: "showFilterBar", label: "Show search, category, price & sort bar", type: "checkbox" },
        { key: "showCount", label: "Show product count", type: "checkbox" },
        { key: "columnsDesktop", label: "Desktop columns (3 or 4)", type: "select", options: [["4", "4 columns"], ["3", "3 columns"]] },
      ],
      blocks: [],
    },
    "main-article": {
      label: "Blog article body",
      defaults: { showProgress: true, showImage: true, sidebar: "none" },
      schema: [
        { key: "showProgress", label: "Show top reading accent bar", type: "checkbox" },
        { key: "showImage", label: "Show featured hero image", type: "checkbox" },
        { key: "sidebar", label: "Layout", type: "select", options: [["none", "Editorial centered (860px)"], ["right", "Two-column with Relevant Products sidebar"]] },
      ],
      blocks: [],
    },
    "main-page": {
      label: "Page content body",
      defaults: { showTitle: true },
      schema: [{ key: "showTitle", label: "Show page H1 title", type: "checkbox" }],
      blocks: [],
    },
    "contact-form": {
      label: "Contact & Jodhpur studio details",
      defaults: { heading: "Contact Uphariq", hours: "Mon–Sat, 10:00 AM – 7:00 PM IST" },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "hours", label: "Support hours", type: "text" },
      ],
      blocks: [],
    },
    footer: {
      label: "Global footer",
      defaults: {
        summary: "Uphariq creates personalised photo frames, divine wall art, pooja room decor, and inspirational quote frames crafted in Jodhpur for Indian homes.",
        address: "Jodhpur, Rajasthan 342005, India",
        phone: "+91 9166279396",
        email: "Uphariq@gmail.com",
        copyright: "© 2026 Uphariq Enterprises, Jodhpur. All rights reserved.",
        showPolicies: true,
        showSeoLinks: true,
      },
      schema: [
        { key: "summary", label: "Brand summary", type: "textarea" },
        { key: "address", label: "Location", type: "text" },
        { key: "phone", label: "Support phone", type: "text" },
        { key: "email", label: "Support email", type: "text" },
        { key: "copyright", label: "Copyright line", type: "text" },
        { key: "showPolicies", label: "Show Policies & Care column", type: "checkbox" },
        { key: "showSeoLinks", label: "Show Platform & SEO column", type: "checkbox" },
      ],
      blocks: [],
    },
  };

  const BLOCK_LIBRARY = {
    title: { label: "Product title & SKU eyebrow", defaults: { showVendor: true }, schema: [{ key: "showVendor", label: "Show brand, category & SKU eyebrow", type: "checkbox" }] },
    price: { label: "Price & GST note", defaults: { taxNote: "Incl. GST · Buy 2+ for 15% auto-off" }, schema: [{ key: "taxNote", label: "Tax / bundle note", type: "text" }] },
    "offer-timer": { label: "Offer countdown strip", defaults: { code: "WELCOME10", subtext: "Free shipping above ₹499" }, schema: [{ key: "code", label: "Highlighted coupon code", type: "text" }, { key: "subtext", label: "Supporting text", type: "text" }] },
    "variant-picker": { label: "Size / finish variant pills", defaults: { showStock: true }, schema: [{ key: "showStock", label: "Show Jodhpur stock availability", type: "checkbox" }] },
    personalisation: { label: "Personalisation & gift note box", defaults: { heading: "🎁 Optional Personalisation & Gift Note" }, schema: [{ key: "heading", label: "Box title", type: "text" }] },
    "buy-buttons": { label: "Add to Bag & Save Wishlist", defaults: { showWishlist: true }, schema: [{ key: "showWishlist", label: "Show Save to Wishlist button", type: "checkbox" }] },
    "pincode-checker": { label: "Indian PIN code & COD checker", defaults: { heading: "🚚 Check Indian PIN Code Delivery & COD" }, schema: [{ key: "heading", label: "Heading", type: "text" }] },
    "trust-badges": {
      label: "Policy-backed trust badges",
      defaults: { badge1: "300 GSM Matte Finish", badge2: "Dispatched from Jodhpur", badge3: "Corner-Safe Packaging" },
      schema: [
        { key: "badge1", label: "Badge 1", type: "text" },
        { key: "badge2", label: "Badge 2", type: "text" },
        { key: "badge3", label: "Badge 3", type: "text" },
      ],
    },
    "collapsible-tab": { label: "Collapsible care / shipping note", defaults: { title: "Care & Packaging Info", content: "Multi-layer bubble wrap with rigid corner guards. Wipe gently with a dry microfibre cloth." }, schema: [{ key: "title", label: "Heading", type: "text" }, { key: "content", label: "Content", type: "textarea" }] },
    pillar: { label: "Trust pillar card", defaults: { title: "Made for Indian Homes", desc: "Designs that suit pooja rooms, living rooms, bedrooms, offices, and family spaces." }, schema: [{ key: "title", label: "Title", type: "text" }, { key: "desc", label: "Description", type: "textarea" }] },
    badge: { label: "Extra hero badge", defaults: { text: "India-Wide Delivery" }, schema: [{ key: "text", label: "Badge text", type: "text" }] },
    button: { label: "Extra CTA button", defaults: { text: "Personalise Studio ✦", link: "#/customize" }, schema: [{ key: "text", label: "Button text", type: "text" }, { key: "link", label: "Link", type: "text" }] },
    "faq-item": { label: "Custom FAQ entry", defaults: { q: "How are frames packed?", a: "Corner-protected multi-layer packaging dispatched safely from Jodhpur." }, schema: [{ key: "q", label: "Question", type: "text" }, { key: "a", label: "Answer", type: "textarea" }] },
  };

  const mkSec = (type, patch, blocks) => {
    const def = SECTION_LIBRARY[type] || SECTION_LIBRARY["rich-text"];
    return { id: S.uid("sec"), type, hidden: false, settings: { ...S.clone(def.defaults), ...(patch || {}) }, blocks: blocks || [] };
  };
  const mkBlk = (type, patch) => {
    const def = BLOCK_LIBRARY[type] || { defaults: {} };
    return { id: S.uid("blk"), type, hidden: false, settings: { ...S.clone(def.defaults), ...(patch || {}) } };
  };

  const defaultProductBlocks = (personalised) => [
    mkBlk("title"),
    mkBlk("price"),
    mkBlk("offer-timer"),
    mkBlk("variant-picker"),
    ...(personalised ? [mkBlk("personalisation")] : [mkBlk("personalisation")]),
    mkBlk("buy-buttons"),
    mkBlk("pincode-checker"),
    ...(personalised ? [mkBlk("trust-badges")] : []),
  ];

  const buildSeedConfig = () => {
    const D = window.DATA || {};
    const cms = JSON.parse(localStorage.getItem("uphariq_gh_cms_v1") || "{}");
    const sHero = (D.sections || []).find((s) => s.key === "hero-banner") || {};
    const sTrust = (D.sections || []).find((s) => s.key === "trust-pillars") || {};
    const sStory = (D.sections || []).find((s) => s.key === "brand-story") || {};
    const sSpaces = (D.sections || []).find((s) => s.key === "space-guide") || {};
    const sAnn = (D.sections || []).find((s) => s.key === "announcement-bar") || {};

    const pillarBlocks = (sTrust.config?.items || [
      { title: "Made for Indian Homes", desc: "Designs that suit pooja rooms, living rooms, bedrooms, offices, and family spaces." },
      { title: "Personal Touch", desc: "Add names, dates, blessings, or gift messages to eligible photo frames." },
      { title: "300 GSM Matte Finish", desc: "Glare-free matte laminated prints in lightweight, durable black fiber frames." },
    ]).map((it) => mkBlk("pillar", { title: it.title, desc: it.desc }));

    return {
      settings: {
        brandName: "UPHARIQ",
        bg: "#faf8f5",
        surface: "#ffffff",
        linen: "#f3efe9",
        border: "#e5ddd3",
        ink: "#23211f",
        accent: "#8c6239",
        gold: "#d4b08c",
        headingFont: "Cormorant Garamond",
        bodyFont: "Jost",
        buttonRadius: 999,
        cartType: "drawer",
        customCss: "",
      },
      groups: {
        header: [
          mkSec("announcement-bar", { text: cms.announcement || sAnn.title || SECTION_LIBRARY["announcement-bar"].defaults.text }),
          mkSec("header"),
        ],
        footer: [mkSec("footer")],
      },
      templates: {
        index: {
          id: "index",
          type: "index",
          name: "Homepage",
          description: "Live Uphariq storefront homepage",
          basedOn: "",
          status: "published",
          sections: [
            mkSec("hero-banner", {
              heading: cms.heroTitle || sHero.title || SECTION_LIBRARY["hero-banner"].defaults.heading,
              subheading: cms.heroSubtitle || sHero.subtitle || SECTION_LIBRARY["hero-banner"].defaults.subheading,
            }),
            mkSec("collection-list"),
            mkSec("featured-collection"),
            mkSec("trust-pillars", { heading: sTrust.title || "Why Customers Trust Uphariq", subheading: sTrust.subtitle || "Gifts and decor should feel personal. Not random. Not rushed." }, pillarBlocks),
            mkSec("brand-story", {
              heading: sStory.title || "More Than Gifts, Pieces With Meaning",
              body: sStory.config?.body || SECTION_LIBRARY["brand-story"].defaults.body,
              quote: sStory.subtitle || "Some gifts are opened once and forgotten. These are meant to stay.",
              image: sStory.config?.image || "./brand/hero-desktop.jpg",
            }),
            mkSec("space-guide", { heading: sSpaces.title || "Perfect For Every Space" }),
            mkSec("testimonials"),
            mkSec("blog-posts"),
            mkSec("faq"),
          ],
        },
        "product.default-product": {
          id: "product.default-product",
          handle: "default-product",
          type: "product",
          name: "Standard Product",
          description: "Default wall art & framed print PDP",
          basedOn: "",
          status: "published",
          sections: [mkSec("product-info", {}, defaultProductBlocks(false)), mkSec("related-products")],
        },
        "product.personalised-product": {
          id: "product.personalised-product",
          handle: "personalised-product",
          type: "product",
          name: "Personalised Gift",
          description: "Personalised frame PDP with trust badges & FAQs",
          basedOn: "product.default-product",
          status: "published",
          sections: [mkSec("product-info", {}, defaultProductBlocks(true)), mkSec("faq"), mkSec("related-products")],
        },
        "product.devotional-product": {
          id: "product.devotional-product",
          handle: "devotional-product",
          type: "product",
          name: "Religious & Devotional Wall Art",
          description: "Pooja room & spiritual decor PDP",
          basedOn: "product.default-product",
          status: "published",
          sections: [mkSec("product-info", {}, defaultProductBlocks(false)), mkSec("image-with-text", { heading: "Sacred Spaces & Vastu Placement Care" }), mkSec("related-products")],
        },
        "collection.default": {
          id: "collection.default",
          handle: "default",
          type: "collection",
          name: "Collection With Filters",
          description: "Search, category, max-price & sort bar + product grid",
          basedOn: "",
          status: "published",
          sections: [mkSec("main-collection-grid"), mkSec("faq")],
        },
        "article.default-article": {
          id: "article.default-article",
          handle: "default-article",
          type: "article",
          name: "Standard Blog Article",
          description: "Clean editorial post",
          basedOn: "",
          status: "published",
          sections: [mkSec("main-article", { sidebar: "none", showProgress: false })],
        },
        "article.resanskrit": {
          id: "article.resanskrit",
          handle: "resanskrit",
          type: "article",
          name: "Resanskrit Editorial (Premium)",
          description: "Reading progress bar & right-sidebar relevant products",
          basedOn: "article.default-article",
          status: "published",
          sections: [mkSec("main-article", { sidebar: "right", showProgress: true })],
        },
        "page.default": {
          id: "page.default",
          handle: "default",
          type: "page",
          name: "Default Page",
          description: "Standard content page",
          basedOn: "",
          status: "published",
          sections: [mkSec("main-page")],
        },
        "page.about-us": {
          id: "page.about-us",
          handle: "about-us",
          type: "page",
          name: "About Uphariq",
          description: "Page content + brand story split",
          basedOn: "page.default",
          status: "published",
          sections: [mkSec("main-page"), mkSec("brand-story")],
        },
        "page.contact": {
          id: "page.contact",
          handle: "contact",
          type: "page",
          name: "Contact & Support",
          description: "Jodhpur studio details & support hours",
          basedOn: "page.default",
          status: "published",
          sections: [mkSec("contact-form")],
        },
      },
    };
  };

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
    let list = S.get(THEMES_KEY, null);
    if (!Array.isArray(list) || !list.length) {
      const cfg = buildSeedConfig();
      list = [
        { id: "theme_live", name: "Uphariq Jodhpur Heritage (Live)", role: "live", updatedAt: new Date().toISOString(), config: cfg },
        { id: "theme_draft", name: "Festive Campaign Draft", role: "draft", updatedAt: new Date().toISOString(), config: S.clone(cfg) },
      ];
      S.set(THEMES_KEY, list);
    }
    syncFlatTemplates(list);
    return list;
  };

  const saveThemes = (list) => {
    S.set(THEMES_KEY, list);
    syncFlatTemplates(list);
  };

  const getLiveConfig = () => {
    const list = getThemes();
    const live = list.find((t) => t.role === "live") || list[0];
    return live ? live.config : buildSeedConfig();
  };

  const themeCssString = (settings, scopeSel) => {
    const s = settings || {};
    const sel = scopeSel || ":root";
    const rad = s.buttonRadius != null ? Number(s.buttonRadius) + "px" : "999px";
    return `
      ${sel} {
        --bg: ${s.bg || "#faf8f5"};
        --surface: ${s.surface || "#ffffff"};
        --linen: ${s.linen || "#f3efe9"};
        --border: ${s.border || "#e5ddd3"};
        --ink: ${s.ink || "#23211f"};
        --accent: ${s.accent || "#8c6239"};
        --gold: ${s.gold || "#d4b08c"};
      }
      ${scopeSel ? `${scopeSel}` : "body:not(.admin-mode)"} {
        font-family: '${s.bodyFont || "Jost"}', system-ui, sans-serif;
      }
      ${scopeSel || ""} .editorial {
        font-family: '${s.headingFont || "Cormorant Garamond"}', Georgia, serif;
      }
      ${scopeSel || ""} .btn-primary, ${scopeSel || ""} .btn-outline {
        border-radius: ${rad};
      }
      ${s.customCss || ""}
    `;
  };

  const applyLiveThemeVars = () => {
    const cfg = getLiveConfig();
    let el = document.getElementById("uphariq-live-theme-vars");
    if (!el) {
      el = document.createElement("style");
      el.id = "uphariq-live-theme-vars";
      document.head.appendChild(el);
    }
    el.textContent = themeCssString(cfg.settings, "");
  };

  /* ───────── UNIFIED STOREFRONT SECTION RENDERER (Used by BOTH Live Store & Theme Editor) ───────── */
  const renderCardFallback = (p) => {
    if (typeof window.productCardHtml === "function") return window.productCardHtml(p);
    const minP = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : p.salePrice || p.regularPrice;
    return `<article class="prod-card"><div class="prod-img-wrap"><img src="${esc(p.media?.[0]?.url || "./brand/hero-desktop.jpg")}" alt="${esc(p.title)}"/></div><div class="prod-body"><a class="prod-title" href="#/product/${esc(p.slug)}">${esc(p.title)}</a><span class="price-now">${S.inr(minP)}</span></div></article>`;
  };

  const wrapHook = (sec, group, label, html, hooks) => {
    if (!hooks) return html;
    const isSel = hooks.selSecId === sec.id && !hooks.selBlkId;
    const click = hooks.onSelect ? `onclick="${S.on((ev) => hooks.onSelect(ev, group, sec.id, null))}"` : "";
    return `<div data-st-section="${esc(sec.id)}" data-st-label="${esc(label)}" class="${isSel ? "st-sel" : ""}" ${click}>${html}</div>`;
  };

  const wrapBlockHook = (sec, blk, group, label, html, hooks) => {
    if (!hooks) return html;
    const isSel = hooks.selBlkId === blk.id;
    const click = hooks.onSelect ? `onclick="${S.on((ev) => hooks.onSelect(ev, group, sec.id, blk.id))}"` : "";
    return `<div data-st-section="${esc(blk.id)}" data-st-label="${esc(label)}" class="${isSel ? "st-sel" : ""}" style="border-radius:8px" ${click}>${html}</div>`;
  };

  const renderStoreSection = (sec, group, ctx) => {
    if (!sec || sec.hidden) return "";
    const D = window.DATA || { products: [], collections: [], blogs: [], pages: [], sections: [], globalFaqs: [], categories: [] };
    const st = window.state || { route: "/", wishlist: [], cart: [], pdpVariantIdx: 0, pdpGiftMsg: "", pdpCustomName: "", searchQ: "", filterCat: "", filterMaxPrice: 2000, sort: "featured" };
    const s = sec.settings || {};
    const hooks = ctx.hooks || null;
    const label = SECTION_LIBRARY[sec.type]?.label || sec.type;
    const fmt = window.fmtInr || S.inr;
    const timer = typeof window.getOfferTimerParts === "function" ? window.getOfferTimerParts() : { mm: "29", ss: "59", formatted: "29:59" };

    if (sec.type === "announcement-bar") {
      const html = `
        <div class="announce no-print" style="background:${esc(s.bg || "var(--ink)")};color:${esc(s.color || "var(--linen)")};">
          ✦ ${esc(s.text)}
          ${s.showTimer !== false && !timer.expired ? `<span class="offer-timer-pill">⏱ Offer Ending In: <strong class="uphariq-timer-mmss">${esc(timer.formatted)}</strong></span>` : ""}
          ${s.ctaText ? `<a href="${esc(s.ctaHref || "#/offers")}">${esc(s.ctaText)}</a>` : ""}
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "header") {
      const c = typeof window.calcCart === "function" ? window.calcCart() : { totalQty: (st.cart || []).length };
      const r = st.route || "/";
      const html = `
        <header class="header no-print" style="${s.sticky === false ? "position:relative" : ""}">
          <div class="container header-inner">
            <a href="#/" class="brand">
              <span class="brand-mark">${esc((s.brandName || "U")[0])}</span>
              <span>
                <span class="brand-name">${esc(s.brandName || "UPHARIQ")}</span>
                <span class="brand-sub">${esc(s.brandSub || "Art & Personalised Gifts")}</span>
              </span>
            </a>
            <nav class="nav">
              <a href="#/" class="${r === "/" ? "active" : ""}">Home</a>
              <a href="#/shop" class="${r === "/shop" ? "active" : ""}">Shop All</a>
              ${s.showPersonaliseLink !== false ? `<a href="#/customize" class="${r.startsWith("/customize") ? "active" : ""}" style="color:var(--accent);font-weight:700;">Personalise ✦</a>` : ""}
              <a href="#/collections" class="${r.startsWith("/collection") ? "active" : ""}">Collections</a>
              ${s.showGiftFinder !== false ? `<a href="#/gift-finder" class="${r === "/gift-finder" ? "active" : ""}">Gift Finder</a>` : ""}
              ${s.showCorporate !== false ? `<a href="#/corporate" class="${r === "/corporate" ? "active" : ""}">Corporate</a>` : ""}
              <a href="#/blog" class="${r.startsWith("/blog") ? "active" : ""}">Journal</a>
            </nav>
            <div class="header-actions">
              <a href="#/wishlist" class="icon-btn" title="Wishlist">♡ ${(st.wishlist || []).length ? `<span class="badge-count">${st.wishlist.length}</span>` : ""}</a>
              ${s.showAdminBtn !== false ? `<a href="#/admin" class="pill-btn">Admin CMS</a>` : ""}
              <button class="icon-btn" onclick="state.cartOpen=true;render();" title="Shopping Bag">
                🛍 Bag ${c.totalQty ? `<span class="badge-count">${c.totalQty}</span>` : ""}
              </button>
              <button class="icon-btn mobile-menu-btn" onclick="state.mobileMenuOpen=true;render();" aria-label="Open menu">☰</button>
            </div>
          </div>
        </header>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "hero-banner") {
      const blks = (sec.blocks || []).filter((b) => !b.hidden);
      const html = `
        <section class="hero">
          <div class="container hero-grid">
            <div>
              <p class="eyebrow">${esc(s.eyebrow || "Handcrafted in Jodhpur · Pan-India Gifting")}</p>
              ${blks.filter((b) => b.type === "badge").map((b) => `<span class="badge-save" style="display:inline-block;margin-bottom:10px">${esc(b.settings.text)}</span>`).join(" ")}
              <h1 class="editorial">${esc(s.heading)}</h1>
              <p class="lead">${esc(s.subheading)}</p>
              <div class="hero-ctas">
                ${s.ctaLabel ? `<a href="${esc(s.ctaLink || "#/shop")}" class="btn-primary">${esc(s.ctaLabel)}</a>` : ""}
                ${s.secondaryLabel ? `<a href="${esc(s.secondaryLink || "#/collections")}" class="btn-outline">${esc(s.secondaryLabel)}</a>` : ""}
                ${blks.filter((b) => b.type === "button").map((b) => `<a href="${esc(b.settings.link || "#/customize")}" class="btn-outline">${esc(b.settings.text)}</a>`).join("")}
              </div>
              <div class="hero-trust">
                <div>${esc(s.trust1 || "✦ 300 GSM Matte Art")}</div>
                <div>${esc(s.trust2 || "🚚 Free Shipping ₹499+")}</div>
                <div>${esc(s.trust3 || "🛡 Corner-Safe Packing")}</div>
              </div>
            </div>
            <div class="hero-media">
              <img src="${esc(s.image || "./brand/hero-desktop.jpg")}" alt="${esc(s.heading)}" />
              <div class="hero-caption">
                <div>
                  <div style="font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);">${esc(s.captionTag || "Ready to Hang")}</div>
                  <div style="font-size:13px;font-weight:500;">${esc(s.captionText || "Glassfree Black Fiber Frames · 8×12 & 12×18 in")}</div>
                </div>
                <a href="#/best-sellers" style="background:#faf8f5;color:#23211f;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;">Best Sellers</a>
              </div>
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "collection-list") {
      const featuredCols = (D.collections || []).filter((c) => c.isFeatured);
      const list = (featuredCols.length ? featuredCols : D.collections || []).slice(0, Math.max(1, Number(s.count) || 6));
      const html = `
        <section class="section">
          <div class="container">
            <div class="section-head">
              <div>
                <p class="eyebrow">${esc(s.eyebrow || "Curated Categories")}</p>
                <h2 class="editorial">${esc(s.heading)}</h2>
              </div>
              <a href="#/collections" style="font-size:14px;font-weight:600;">${esc(s.linkText || "View All Collections →")}</a>
            </div>
            <div class="grid-3">
              ${list
                .map(
                  (c) => `
                <a href="#/collection/${esc(c.slug)}" class="col-card">
                  <img src="${esc(c.heroImage || "./brand/hero-desktop.jpg")}" alt="${esc(c.title)}" loading="lazy" />
                  <div class="col-card-body">
                    <div style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#e1c3a5;">${(c.productSlugs || []).length} Designs</div>
                    <h3 style="font-size:20px;font-weight:600;margin-top:2px;">${esc(c.title)}</h3>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "featured-collection") {
      const col = s.collectionSlug && s.collectionSlug !== "all" ? (D.collections || []).find((c) => c.slug === s.collectionSlug) : null;
      const pool = col && col.productSlugs?.length ? (D.products || []).filter((p) => col.productSlugs.includes(p.slug)) : D.products || [];
      const activePool = pool.filter((p) => !p.status || p.status === "active");
      const items = (activePool.length ? activePool : pool).slice(0, Math.max(1, Number(s.limit) || 8));
      const html = `
        <section class="section section-white">
          <div class="container">
            <div class="section-head">
              <div>
                <p class="eyebrow">${esc(s.eyebrow || "Most Loved Across India")}</p>
                <h2 class="editorial">${esc(s.heading)}</h2>
              </div>
              <a href="${col ? `#/collection/${esc(col.slug)}` : "#/shop"}" style="font-size:14px;font-weight:600;">Browse All ${(D.products || []).length} Designs →</a>
            </div>
            <div class="grid-4">${items.map(renderCardFallback).join("")}</div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "trust-pillars") {
      const blks = (sec.blocks || []).filter((b) => !b.hidden && b.type === "pillar");
      const fallbackItems = ((D.sections || []).find((x) => x.key === "trust-pillars")?.config?.items) || [];
      const cards = blks.length
        ? blks.map((b) => wrapBlockHook(sec, b, group, "Trust pillar", `<div class="card"><h3 style="font-size:16px;margin-bottom:6px;">✓ ${esc(b.settings.title)}</h3><p style="font-size:13.5px;color:#5b534b;">${esc(b.settings.desc)}</p></div>`, hooks)).join("")
        : fallbackItems.map((it) => `<div class="card"><h3 style="font-size:16px;margin-bottom:6px;">✓ ${esc(it.title)}</h3><p style="font-size:13.5px;color:#5b534b;">${esc(it.desc)}</p></div>`).join("");
      const html = `
        <section class="section">
          <div class="container">
            <div style="text-align:center;max-width:620px;margin:0 auto 34px;">
              <h2 class="editorial" style="font-size:36px;">${esc(s.heading)}</h2>
              <p style="color:#5b534b;margin-top:6px;">${esc(s.subheading || "")}</p>
            </div>
            <div class="grid-3">${cards}</div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "brand-story") {
      const html = `
        <section class="section section-dark">
          <div class="container hero-grid">
            <div>
              <p class="eyebrow" style="color:var(--gold);">${esc(s.eyebrow || "Our Philosophy")}</p>
              <h2 class="editorial" style="font-size:44px;color:#fff;line-height:1.1;margin-bottom:16px;">${esc(s.heading)}</h2>
              <p style="color:#d9cfc3;margin-bottom:16px;">${esc(s.body || "")}</p>
              ${s.quote ? `<p class="editorial" style="font-style:italic;font-size:22px;color:#e1c3a5;margin-bottom:24px;">${esc(s.quote)}</p>` : ""}
              ${s.ctaLabel ? `<a href="${esc(s.ctaLink || "#/page/about-us")}" class="btn-outline">${esc(s.ctaLabel)}</a>` : ""}
            </div>
            <div class="hero-media" style="border-color:#3d3731;">
              <img src="${esc(s.image || "./brand/hero-desktop.jpg")}" alt="${esc(s.heading)}" loading="lazy" />
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "space-guide") {
      const spaces = ((D.sections || []).find((x) => x.key === "space-guide")?.config?.spaces || []).slice(0, Math.max(1, Number(s.count) || 6));
      const html = `
        <section class="section">
          <div class="container">
            <div style="text-align:center;margin-bottom:34px;">
              <p class="eyebrow">${esc(s.eyebrow || "Shop By Room")}</p>
              <h2 class="editorial" style="font-size:36px;">${esc(s.heading)}</h2>
            </div>
            <div class="grid-3">
              ${spaces
                .map(
                  (sp) => `
                <a href="#/shop" class="prod-card">
                  <div style="aspect-ratio:16/10;overflow:hidden;background:var(--linen);">
                    <img src="${esc(sp.image)}" alt="${esc(sp.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" />
                  </div>
                  <div style="padding:16px;">
                    <h3 style="font-size:16px;margin-bottom:4px;">${esc(sp.title)}</h3>
                    <p style="font-size:13px;color:#5b534b;">${esc(sp.desc)}</p>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "testimonials") {
      const reviews = (D.products || []).flatMap((p) => p.reviews || []).slice(0, Math.max(1, Number(s.count) || 3));
      const html = `
        <section class="section section-white">
          <div class="container">
            <div style="text-align:center;margin-bottom:34px;">
              <p class="eyebrow">${esc(s.eyebrow || "Verified Stories")}</p>
              <h2 class="editorial" style="font-size:36px;">${esc(s.heading)}</h2>
            </div>
            ${
              reviews.length
                ? `<div class="grid-3">${reviews
                    .map(
                      (r) => `
                  <blockquote class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
                    <div>
                      <div style="color:#c48b3b;margin-bottom:8px;">★★★★★</div>
                      <p style="font-size:14px;color:#443e38;">“${esc(r.body || r.comment || "")}”</p>
                    </div>
                    <footer style="border-top:1px solid #f0eae2;padding-top:10px;">
                      <strong style="font-size:14px;">${esc(r.authorName || r.author || "Verified Buyer")}</strong>
                      <div style="font-size:12px;color:#797068;">${esc(r.authorCity || "India")}</div>
                    </footer>
                  </blockquote>`
                    )
                    .join("")}</div>`
                : `<p style="text-align:center;color:#797068;">Verified customer reviews appear automatically once approved in Products → Reviews.</p>`
            }
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "blog-posts") {
      const posts = (D.blogs || []).filter((b) => b.status !== "hidden" && b.status !== "draft").slice(0, Math.max(1, Number(s.count) || 3));
      const html = `
        <section class="section">
          <div class="container">
            <div class="section-head">
              <div>
                <p class="eyebrow">${esc(s.eyebrow || "Guides & Inspiration")}</p>
                <h2 class="editorial">${esc(s.heading)}</h2>
              </div>
              <a href="#/blog" style="font-size:14px;font-weight:600;">All ${(D.blogs || []).length} Articles →</a>
            </div>
            <div class="grid-3">
              ${posts
                .map(
                  (b) => `
                <a href="#/blog/${esc(b.slug)}" class="prod-card">
                  ${b.featuredImage ? `<div style="aspect-ratio:16/10;overflow:hidden;"><img src="${esc(b.featuredImage)}" alt="${esc(b.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;" /></div>` : ""}
                  <div style="padding:18px;display:flex;flex-direction:column;gap:8px;">
                    <span style="font-size:11px;color:var(--accent);font-weight:600;">${esc(b.category || "Journal")} · ${b.readingTimeMin || 4} min read</span>
                    <h3 style="font-size:16px;line-height:1.35;">${esc(b.title)}</h3>
                    <p style="font-size:12.5px;color:#5b534b;">${esc(S.strip(b.excerpt || b.contentHtml || "").slice(0, 120))}...</p>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "faq") {
      const customBlocks = (sec.blocks || []).filter((b) => !b.hidden && b.type === "faq-item");
      const colFaqs = ctx.collection?.faqs?.filter((f) => f.visible !== false) || [];
      const entries = customBlocks.length
        ? customBlocks.map((b) => ({ q: b.settings.q, a: b.settings.a, blk: b }))
        : colFaqs.length
        ? colFaqs
        : D.globalFaqs || [];
      if (!entries.length) return "";
      const html = `
        <section class="section section-white">
          <div class="container" style="max-width:820px;">
            <h2 class="editorial" style="font-size:36px;text-align:center;margin-bottom:28px;">${esc(s.heading || "Frequently Asked Questions")}</h2>
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${entries
                .map((f) => {
                  const row = `<details class="card" style="padding:18px;"><summary style="font-weight:600;font-size:15px;cursor:pointer;">${esc(f.q || f.question)}</summary><p style="margin-top:10px;font-size:14px;color:#544c44;">${esc(S.strip(f.a || f.answer))}</p></details>`;
                  return f.blk ? wrapBlockHook(sec, f.blk, group, "FAQ item", row, hooks) : row;
                })
                .join("")}
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "image-with-text") {
      const media = `<div class="hero-media"><img src="${esc(s.image || "./brand/hero-desktop.jpg")}" alt="${esc(s.heading)}" loading="lazy"/></div>`;
      const copy = `<div>${s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : ""}<h2 class="editorial" style="font-size:38px;margin-bottom:14px;">${esc(s.heading)}</h2><p style="font-size:15px;color:#544c44;">${esc(s.body)}</p></div>`;
      const html = `<section class="section"><div class="container hero-grid">${s.layout === "image-right" ? copy + media : media + copy}</div></section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "rich-text") {
      const html = `<section class="section section-white"><div class="container" style="max-width:820px;text-align:center"><h2 class="editorial" style="font-size:36px;margin-bottom:12px">${esc(s.heading)}</h2><p style="color:#544c44;font-size:15px">${esc(s.body)}</p></div></section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "newsletter") {
      const html = `<section class="section"><div class="container" style="max-width:680px"><div class="card" style="text-align:center;background:var(--linen)"><h2 class="editorial" style="font-size:32px;margin-bottom:8px">${esc(s.heading)}</h2><p style="color:#544c44;font-size:14px;margin-bottom:16px">${esc(s.subheading)}</p><form onsubmit="event.preventDefault();toast('Subscribed to Uphariq updates!');this.reset();" style="display:flex;gap:10px;max-width:460px;margin:0 auto"><input required type="email" class="input" placeholder="Enter your email address" /><button class="btn-primary">Subscribe</button></form></div></div></section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "product-info") {
      const p = ctx.product || (D.products || [])[0];
      if (!p) return "";
      const variants = p.variants?.length ? p.variants : [{ title: "Standard", price: p.salePrice || p.regularPrice || 599, stockQuantity: 25, sku: p.sku || "UPH" }];
      const v = variants[st.pdpVariantIdx] || variants[0];
      const img = st.pdpImg || v.imageUrl || p.media?.[0]?.url || "./brand/hero-desktop.jpg";
      const unitPrice = Number(v.price) + ((st.pdpCustomName || "").trim() ? 99 : 0);
      const blks = (sec.blocks || []).filter((b) => !b.hidden);

      const galleryCol = `
        <div>
          <div class="pdp-main-img" onmousemove="this.firstElementChild.style.transform='scale(1.6)';this.firstElementChild.style.transformOrigin=((event.offsetX/this.offsetWidth)*100)+'% '+((event.offsetY/this.offsetHeight)*100)+'%'" onmouseleave="this.firstElementChild.style.transform='scale(1)'">
            <img src="${esc(img)}" alt="${esc(p.title)}" />
          </div>
          ${(p.media || []).length > 1 ? `<div class="pdp-thumbs">${p.media.slice(0, 6).map((m) => `<button class="pdp-thumb ${img === m.url ? "active" : ""}" onclick="state.pdpImg='${esc(m.url)}';render();"><img src="${esc(m.url)}" alt="" /></button>`).join("")}</div>` : ""}
        </div>`;

      const infoBlocks = blks
        .map((b) => {
          const bs = b.settings || {};
          let bh = "";
          if (b.type === "title") {
            bh = `<div>${bs.showVendor !== false ? `<p class="eyebrow">${esc(p.brand || "Uphariq")} · ${esc(p.category?.name || "Wall Art")} · SKU ${esc(v.sku || p.sku || "")}</p>` : ""}<h1 style="font-size:28px;line-height:1.25;">${esc(p.title)}</h1></div>`;
          } else if (b.type === "price") {
            bh = `<div style="border-bottom:1px solid var(--border);padding-bottom:14px;"><span style="font-size:28px;font-weight:700;">${fmt(unitPrice)}</span>${v.compareAtPrice ? `<span class="price-old" style="font-size:16px;">${fmt(v.compareAtPrice)}</span>` : ""}<span style="font-size:12px;color:#797068;margin-left:10px;">${esc(bs.taxNote || "Incl. GST")}</span></div>`;
          } else if (b.type === "offer-timer") {
            if (timer.expired) return "";
            bh = `<div class="offer-timer-strip"><div><div style="font-size:12.5px;font-weight:700;color:var(--ink);">⏱ Offer Ending In · Extra Savings with <span style="color:var(--accent);">${esc(bs.code || "WELCOME10")}</span></div><div style="font-size:11px;color:#797068;">${esc(bs.subtext || "Free shipping above ₹499")}</div></div><div style="display:flex;align-items:center;gap:8px;"><div class="offer-timer-box"><span class="offer-timer-tile"><span class="uphariq-timer-mm">${esc(timer.mm)}</span>m</span><span style="color:var(--accent);">:</span><span class="offer-timer-tile"><span class="uphariq-timer-ss">${esc(timer.ss)}</span>s</span></div><button class="pill-btn" onclick="navigator.clipboard?.writeText('${esc(bs.code || "WELCOME10")}');toast('Coupon copied!');">Copy Code</button></div></div>`;
          } else if (b.type === "variant-picker") {
            bh = `<div><p style="font-size:12px;font-weight:700;text-transform:uppercase;color:#5b534b;margin-bottom:8px;">Select Size / Finish (${esc(v.title)})</p><div style="display:flex;flex-wrap:wrap;gap:8px;">${variants.map((vr, idx) => `<button class="variant-chip ${idx === st.pdpVariantIdx ? "active" : ""}" onclick="state.pdpVariantIdx=${idx};state.pdpImg=${vr.imageUrl ? `'${esc(vr.imageUrl)}'` : "null"};render();">${esc(vr.title)} · ${fmt(vr.price)}</button>`).join("")}</div>${bs.showStock !== false ? `<p style="font-size:12px;color:var(--green);margin-top:8px;">✓ In Stock (${v.stockQuantity ?? 20} units ready in Jodhpur)</p>` : ""}</div>`;
          } else if (b.type === "personalisation") {
            bh = `<div class="card" style="background:#f7f3ed;padding:16px;display:flex;flex-direction:column;gap:10px;"><strong style="font-size:13px;">${esc(bs.heading || "🎁 Optional Personalisation & Gift Note")}</strong><input class="input" placeholder="Complimentary gift message card (Free)" value="${esc(st.pdpGiftMsg || "")}" oninput="state.pdpGiftMsg=this.value;" /><input class="input" placeholder="Custom engraved name / date plaque (+₹99)" value="${esc(st.pdpCustomName || "")}" oninput="state.pdpCustomName=this.value;render();" /></div>`;
          } else if (b.type === "buy-buttons") {
            bh = `<div style="display:flex;gap:10px;"><button class="btn-primary" style="flex:1;" onclick="addToCart('${esc(p.slug)}','${esc(v.sku)}',1,state.pdpCustomName,state.pdpGiftMsg)">Add to Bag · ${fmt(unitPrice)}</button>${bs.showWishlist !== false ? `<button class="btn-outline" onclick="toggleWishlist('${esc(p.slug)}')">${(st.wishlist || []).includes(p.slug) ? "♥ Saved" : "♡ Save"}</button>` : ""}</div>`;
          } else if (b.type === "pincode-checker") {
            bh = `<div class="card" style="padding:14px;"><p style="font-size:12px;font-weight:600;margin-bottom:8px;">${esc(bs.heading || "🚚 Check Indian PIN Code Delivery & COD")}</p><div style="display:flex;gap:8px;"><input id="pinInput" class="input" maxlength="6" placeholder="Enter 6-digit PIN (e.g. 400050)" /><button class="pill-btn" onclick="if(window.checkPin){state.pdpPinResult=checkPin(document.getElementById('pinInput').value);render();}">Check</button></div>${st.pdpPinResult ? (st.pdpPinResult.serviceable ? `<p style="font-size:12px;color:var(--green);margin-top:8px;">✓ Delivers to <strong>${esc(st.pdpPinResult.city)}</strong> in <strong>${st.pdpPinResult.min}–${st.pdpPinResult.max} business days</strong> · UPI &amp; COD Available</p>` : `<p style="font-size:12px;color:#b91c1c;margin-top:8px;">Enter a valid 6-digit Indian PIN code.</p>`) : ""}</div>`;
          } else if (b.type === "trust-badges") {
            bh = `<div style="display:flex;gap:8px;flex-wrap:wrap">${[bs.badge1, bs.badge2, bs.badge3].filter(Boolean).map((txt) => `<span class="badge-save" style="padding:5px 11px;font-size:11.5px">✓ ${esc(txt)}</span>`).join("")}</div>`;
          } else if (b.type === "collapsible-tab") {
            bh = `<details class="card" style="padding:14px"><summary style="font-weight:600;font-size:13px;cursor:pointer">${esc(bs.title)}</summary><p style="font-size:12.5px;color:#544c44;margin-top:8px">${esc(bs.content)}</p></details>`;
          }
          return bh ? wrapBlockHook(sec, b, group, BLOCK_LIBRARY[b.type]?.label || b.type, bh, hooks) : "";
        })
        .join("");

      const infoCol = `<div style="display:flex;flex-direction:column;gap:18px;">${infoBlocks}</div>`;
      const belowFold =
        s.showSpecsAndFaqs !== false
          ? `<div class="pdp-grid" style="margin-top:48px;border-top:1px solid var(--border);padding-top:36px;">
              <div class="prose"><h2>About This Piece</h2>${p.descriptionHtml || ""}</div>
              <div style="display:flex;flex-direction:column;gap:18px;">
                ${p.specifications && Object.keys(p.specifications).length ? `<div class="card"><h3 style="margin-bottom:12px;">Specifications</h3>${Object.entries(p.specifications).map(([k, val]) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #f0eae2;font-size:13px;"><span style="color:#797068;">${esc(k)}</span><span style="text-align:right;">${esc(val)}</span></div>`).join("")}</div>` : ""}
                ${(p.faqs || []).length ? `<div class="card"><h3 style="margin-bottom:12px;">Product Q&amp;A</h3>${p.faqs.filter((f) => f.visible !== false).map((f) => `<details style="padding:8px 0;border-bottom:1px solid #f0eae2;"><summary style="font-size:13px;font-weight:600;cursor:pointer;">${esc(f.q)}</summary><p style="font-size:12.5px;color:#544c44;margin-top:6px;">${esc(f.a)}</p></details>`).join("")}</div>` : ""}
              </div>
            </div>`
          : "";

      const html = `
        <div class="container section" style="padding-top:28px;">
          ${s.showBreadcrumbs !== false ? `<p style="font-size:12px;color:#797068;margin-bottom:20px;"><a href="#/">Home</a> / <a href="#/shop">Shop</a> / <strong>${esc(p.title)}</strong></p>` : ""}
          <div class="pdp-grid">${s.galleryPosition === "right" ? infoCol + galleryCol : galleryCol + infoCol}</div>
          ${belowFold}
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "related-products") {
      const p = ctx.product || (D.products || [])[0];
      const related = (D.products || []).filter((x) => !p || (x.slug !== p.slug && x.category?.slug === p.category?.slug)).slice(0, Math.max(1, Number(s.limit) || 4));
      if (!related.length) return "";
      const html = `<div class="container" style="padding-bottom:48px;"><h2 class="editorial" style="font-size:30px;margin-bottom:20px;">${esc(s.heading || "You May Also Love")}</h2><div class="grid-4">${related.map(renderCardFallback).join("")}</div></div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "main-collection-grid") {
      const col = ctx.collection || (D.collections || [])[0] || { title: "Shop All Uphariq Designs", description: "" };
      const baseList = col.productSlugs?.length ? (D.products || []).filter((p) => col.productSlugs.includes(p.slug)) : D.products || [];
      const q = (st.searchQ || "").trim().toLowerCase();
      let filtered = baseList.filter((p) => {
        if (p.status && p.status !== "active") return false;
        if (st.filterCat && p.category?.slug !== st.filterCat) return false;
        const minP = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : p.salePrice || p.regularPrice || 0;
        if (minP > (st.filterMaxPrice || 5000)) return false;
        if (q) {
          const hay = `${p.title} ${p.shortDescription || ""} ${(p.tags || []).join(" ")}`.toLowerCase();
          return q.split(/\s+/).every((t) => hay.includes(t));
        }
        return true;
      });
      if (st.sort === "price_asc") filtered.sort((a, b) => Math.min(...a.variants.map((v) => v.price)) - Math.min(...b.variants.map((v) => v.price)));
      if (st.sort === "price_desc") filtered.sort((a, b) => Math.min(...b.variants.map((v) => v.price)) - Math.min(...a.variants.map((v) => v.price)));
      const gridClass = String(s.columnsDesktop) === "3" ? "grid-3" : "grid-4";

      const html = `
        <div class="container section" style="padding-top:36px;">
          <div style="border-bottom:1px solid var(--border);padding-bottom:20px;margin-bottom:24px;">
            <h1 class="editorial" style="font-size:40px;">${esc(col.title)}</h1>
            <p style="color:#5b534b;margin-top:4px;">${esc(S.strip(col.descriptionHtml || col.description || ""))}</p>
          </div>
          ${
            s.showFilterBar !== false
              ? `<div class="card" style="padding:16px;margin-bottom:26px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;">
                  <input class="input" style="max-width:280px;" placeholder="Search frames, deities, quotes..." value="${esc(st.searchQ || "")}" oninput="state.searchQ=this.value;render();" />
                  <select class="select" style="max-width:220px;" onchange="state.filterCat=this.value;render();">
                    <option value="">All Categories</option>
                    ${(D.categories || []).map((c) => `<option value="${esc(c.slug)}" ${st.filterCat === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
                  </select>
                  <label style="font-size:12px;display:flex;align-items:center;gap:8px;">
                    Max: <strong>${fmt(st.filterMaxPrice || 2000)}</strong>
                    <input type="range" min="200" max="2000" step="50" value="${st.filterMaxPrice || 2000}" onchange="state.filterMaxPrice=Number(this.value);render();" />
                  </label>
                  <select class="select" style="max-width:190px;" onchange="state.sort=this.value;render();">
                    <option value="featured" ${st.sort === "featured" ? "selected" : ""}>Sort: Featured</option>
                    <option value="price_asc" ${st.sort === "price_asc" ? "selected" : ""}>Price: Low to High</option>
                    <option value="price_desc" ${st.sort === "price_desc" ? "selected" : ""}>Price: High to Low</option>
                  </select>
                </div>`
              : ""
          }
          ${s.showCount !== false ? `<p style="font-size:12px;color:#797068;margin-bottom:16px;">Showing ${filtered.length} product(s)</p>` : ""}
          <div class="${gridClass}">${filtered.map(renderCardFallback).join("")}</div>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "main-article") {
      const b = ctx.article || (D.blogs || [])[0];
      if (!b) return "";
      const relSlugs = b.relevantProducts || [];
      const relProds = (relSlugs.length ? (D.products || []).filter((p) => relSlugs.includes(p.slug)) : (D.products || []).slice(0, 3)).slice(0, 3);
      const articleBody = `
        <div>
          ${s.showProgress ? `<div style="height:4px;background:var(--accent);border-radius:999px;width:100%;margin-bottom:18px;"></div>` : ""}
          <p class="eyebrow">${esc(b.category || "Journal")} · ${b.readingTimeMin || 4} min read</p>
          <h1 class="editorial" style="font-size:40px;line-height:1.15;margin-bottom:20px;">${esc(b.title)}</h1>
          ${s.showImage !== false && b.featuredImage ? `<img src="${esc(b.featuredImage)}" alt="${esc(b.title)}" style="border-radius:20px;margin-bottom:24px;width:100%;" />` : ""}
          <div class="card prose">${b.contentHtml || ""}</div>
        </div>`;
      const html =
        s.sidebar === "right"
          ? `<article class="container section"><div class="pdp-grid" style="grid-template-columns:1.65fr 1fr;align-items:start">${articleBody}<aside class="card"><h3 class="editorial" style="font-size:24px;margin-bottom:14px;">Shop This Story</h3><div style="display:flex;flex-direction:column;gap:14px;">${relProds.map(renderCardFallback).join("")}</div></aside></div></article>`
          : `<article class="container section" style="max-width:860px;">${articleBody}</article>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "main-page") {
      const pg = ctx.page || (D.pages || [])[0] || { title: "Page", contentHtml: "" };
      if (!pg.contentHtml && !s.showTitle) return "";
      const html = `<div class="container section" style="max-width:860px;">${s.showTitle !== false ? `<h1 class="editorial" style="font-size:40px;margin-bottom:20px;">${esc(pg.title)}</h1>` : ""}${pg.contentHtml ? `<div class="card prose">${pg.contentHtml}</div>` : ""}</div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "contact-form") {
      const html = `<div class="container section" style="max-width:760px;"><h1 class="editorial" style="font-size:40px;margin-bottom:18px;">${esc(s.heading || "Contact Uphariq")}</h1><div class="card" style="line-height:2;"><p><strong>Uphariq Enterprises</strong></p><p>📍 Jodhpur, Rajasthan 342005, India</p><p>📞 +91 9166279396</p><p>✉ Uphariq@gmail.com</p><p>🕒 ${esc(s.hours || "Mon–Sat, 10:00 AM – 7:00 PM IST")}</p></div></div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "footer") {
      const html = `
        <footer class="footer no-print">
          <div class="container">
            <div class="footer-grid">
              <div>
                <div class="brand" style="margin-bottom:14px;">
                  <span class="brand-mark" style="background:#faf8f5;color:#23211f;">U</span>
                  <span class="brand-name" style="color:#fff;">UPHARIQ</span>
                </div>
                <p style="font-size:13px;line-height:1.65;margin-bottom:14px;">${esc(s.summary)}</p>
                <p style="font-size:12px;">📍 ${esc(s.address || "Jodhpur, Rajasthan 342005, India")}<br/>📞 ${esc(s.phone || "+91 9166279396")}<br/>✉ ${esc(s.email || "Uphariq@gmail.com")}</p>
              </div>
              <div>
                <h4>Explore</h4>
                <ul>
                  <li><a href="#/shop">Shop All ${(D.products || []).length} Frames</a></li>
                  <li><a href="#/collections">All Collections</a></li>
                  <li><a href="#/best-sellers">Best Sellers</a></li>
                  <li><a href="#/offers">Offers &amp; Bundles</a></li>
                  <li><a href="#/blog">Uphariq Journal</a></li>
                  <li><a href="#/track-order">Track Order</a></li>
                </ul>
              </div>
              ${
                s.showPolicies !== false
                  ? `<div>
                      <h4>Policies &amp; Care</h4>
                      <ul>
                        <li><a href="#/page/about-us">About Us</a></li>
                        <li><a href="#/contact">Contact Us</a></li>
                        <li><a href="#/faqs">FAQs</a></li>
                        <li><a href="#/page/shipping-policy">Shipping Policy</a></li>
                        <li><a href="#/page/return-and-refund-policy">Return &amp; Refund Policy</a></li>
                        <li><a href="#/page/cancellation-policy">Cancellation Policy</a></li>
                        <li><a href="#/page/privacy-policy">Privacy Policy</a></li>
                        <li><a href="#/page/terms-and-conditions">Terms &amp; Conditions</a></li>
                      </ul>
                    </div>`
                  : "<div></div>"
              }
              ${
                s.showSeoLinks !== false
                  ? `<div>
                      <h4>Platform &amp; SEO</h4>
                      <ul>
                        <li><a href="#/admin">Uphariq Studio Admin</a></li>
                        <li><a href="./sitemap.xml" target="_blank">XML Sitemap ↗</a></li>
                        <li><a href="./robots.txt" target="_blank">robots.txt ↗</a></li>
                        <li><a href="./llms.txt" target="_blank">llms.txt (AI Search) ↗</a></li>
                      </ul>
                    </div>`
                  : "<div></div>"
              }
            </div>
            <div style="border-top:1px solid #36312d;padding-top:18px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:12px;color:#9f958b;">
              <span>${esc(s.copyright || "© 2026 Uphariq Enterprises, Jodhpur. All rights reserved.")}</span>
              <span>Powered by Uphariq Commerce Studio</span>
            </div>
          </div>
        </footer>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    return "";
  };

  const resolveTemplateKey = (cfg, raw, fallback) => {
    if (raw && cfg.templates[raw]) return raw;
    if (raw) {
      const hit = Object.keys(cfg.templates).find((k) => cfg.templates[k].handle === raw || k.endsWith("." + raw));
      if (hit) return hit;
    }
    return fallback || "index";
  };

  /* ───────── Public Storefront API consumed by app.js ───────── */
  window.UphariqTheme = {
    getLiveConfig,
    applyLiveThemeVars,
    renderHeader: () => {
      applyLiveThemeVars();
      const cfg = getLiveConfig();
      return (cfg.groups.header || []).map((sec) => renderStoreSection(sec, "header", {})).join("");
    },
    renderFooter: () => {
      const cfg = getLiveConfig();
      return (cfg.groups.footer || []).map((sec) => renderStoreSection(sec, "footer", {})).join("");
    },
    renderHome: () => {
      applyLiveThemeVars();
      const cfg = getLiveConfig();
      const tpl = cfg.templates.index;
      return (tpl?.sections || []).map((sec) => renderStoreSection(sec, "template", {})).join("");
    },
    renderProductPage: (slug) => {
      applyLiveThemeVars();
      const D = window.DATA || {};
      const p = (D.products || []).find((x) => x.slug === slug);
      if (!p) return `<div class="container section"><h1>Product not found</h1><a href="#/shop" class="btn-primary">Back to Shop</a></div>`;
      const cfg = getLiveConfig();
      const tk = resolveTemplateKey(cfg, p.template || p.templateSuffix, "product.default-product");
      const tpl = cfg.templates[tk] || cfg.templates["product.default-product"];
      return (tpl?.sections || []).map((sec) => renderStoreSection(sec, "template", { product: p })).join("");
    },
    renderCollectionPage: (slug) => {
      applyLiveThemeVars();
      const D = window.DATA || {};
      const col = (D.collections || []).find((c) => c.slug === slug);
      if (!col) return null;
      const cfg = getLiveConfig();
      const tk = resolveTemplateKey(cfg, col.template, "collection.default");
      const tpl = cfg.templates[tk] || cfg.templates["collection.default"];
      return (tpl?.sections || []).map((sec) => renderStoreSection(sec, "template", { collection: col })).join("");
    },
    renderArticlePage: (slug) => {
      applyLiveThemeVars();
      const D = window.DATA || {};
      const art = (D.blogs || []).find((b) => b.slug === slug);
      if (!art) return null;
      const cfg = getLiveConfig();
      const tk = resolveTemplateKey(cfg, art.template, "article.default-article");
      const tpl = cfg.templates[tk] || cfg.templates["article.default-article"];
      return (tpl?.sections || []).map((sec) => renderStoreSection(sec, "template", { article: art })).join("");
    },
    renderStaticPage: (slug) => {
      applyLiveThemeVars();
      const D = window.DATA || {};
      const pg = (D.pages || []).find((p) => p.slug === slug);
      if (!pg) return null;
      const cfg = getLiveConfig();
      const tk = resolveTemplateKey(cfg, pg.template || slug, "page.default");
      const tpl = cfg.templates[tk] || cfg.templates["page.default"];
      return (tpl?.sections || []).map((sec) => renderStoreSection(sec, "template", { page: pg })).join("");
    },
  };

  /* ───────── Assignment counts ───────── */
  const assignmentCount = (tpl) => {
    const D = S.data();
    const h = tpl.handle || tpl.id;
    if (tpl.type === "index") return 1;
    if (tpl.type === "product") return (D.products || []).filter((p) => (p.template || p.templateSuffix || "default-product") === h || p.template === tpl.id).length;
    if (tpl.type === "collection") return (D.collections || []).filter((c) => (c.template || "default") === h || c.template === tpl.id).length;
    if (tpl.type === "article") return (D.blogs || []).filter((b) => (b.template || "default-article") === h || b.template === tpl.id).length;
    if (tpl.type === "page") return (D.pages || []).filter((p) => (p.template || "default") === h || p.template === tpl.id || p.slug === h).length;
    return 0;
  };

  /* ───────── Editor Runtime State ───────── */
  const ED = {
    themeId: null,
    working: null,
    tplKey: "index",
    mode: "sections",
    viewport: "desktop",
    expanded: false,
    inspect: true,
    selGroup: "template",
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
      const rk = resolveTemplateKey(ED.working, S.param("template"), "index");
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
      const ann = (ED.working.groups.header || []).find((s) => s.type === "announcement-bar");
      const hero = (ED.working.templates.index?.sections || []).find((s) => s.type === "hero-banner");
      const cms = JSON.parse(localStorage.getItem("uphariq_gh_cms_v1") || "{}");
      if (ann) cms.announcement = ann.settings.text;
      if (hero) { cms.heroTitle = hero.settings.heading; cms.heroSubtitle = hero.settings.subheading; }
      localStorage.setItem("uphariq_gh_cms_v1", JSON.stringify(cms));
    }
    themes[idx].config = S.clone(ED.working);
    themes[idx].updatedAt = new Date().toISOString();
    saveThemes(themes);
    applyLiveThemeVars();
    S.clearDirty();
    S.log(publishLive ? "Theme published live" : "Theme draft saved", `${themes[idx].name} (${ED.tplKey})`);
    S.toast(publishLive ? "Published! Live store now matches this exact theme." : "Theme draft saved");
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
    const types = Object.entries(SECTION_LIBRARY).filter(([k]) =>
      group === "header"
        ? ["announcement-bar", "header"].includes(k)
        : group === "footer"
        ? ["footer", "newsletter"].includes(k)
        : !["announcement-bar", "header", "footer"].includes(k)
    );
    S.modal({
      title: `Add section to ${group}`,
      body: `<div class="st-list">${types
        .map(([k, def]) => `<div class="st-list-row"><div><strong>${esc(def.label)}</strong><div class="st-muted">${esc(k)}</div></div>${S.btn("Add", S.on(() => { pushHistory(); const sec = mkSec(k); groupArr(group).push(sec); ED.selGroup = group; ED.selSecId = sec.id; ED.selBlkId = null; S.closeModal(); S.rerender(); }), "primary")}</div>`)
        .join("")}</div>`,
      actions: [{ label: "Close" }],
    });
  };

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

  /* ───────── 1. VISUAL THEME EDITOR (Exact Live Store Parity) ───────── */
  const renderThemeEditor = () => {
    const theme = ensureWorking();
    S.editor({
      save: () => commitTheme(theme.role === "live"),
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
                <span>↳ ${esc((b.settings?.title || bDef.label).slice(0, 24))}</span>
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

    // Preview resource context
    let previewResources = [];
    let liveHref = "#/";
    const ctx = {};
    if (tpl.type === "product") {
      previewResources = (D.products || []).map((p) => [p.slug, p.title]);
      ctx.product = (D.products || []).find((p) => p.slug === ED.previewSlug) || (D.products || [])[0];
      if (ctx.product) liveHref = `#/product/${ctx.product.slug}`;
    } else if (tpl.type === "collection") {
      previewResources = (D.collections || []).map((c) => [c.slug, c.title]);
      ctx.collection = (D.collections || []).find((c) => c.slug === ED.previewSlug) || (D.collections || [])[0];
      if (ctx.collection) liveHref = `#/collection/${ctx.collection.slug}`;
    } else if (tpl.type === "article") {
      previewResources = (D.blogs || []).map((b) => [b.slug, b.title]);
      ctx.article = (D.blogs || []).find((b) => b.slug === ED.previewSlug) || (D.blogs || [])[0];
      if (ctx.article) liveHref = `#/blog/${ctx.article.slug}`;
    } else if (tpl.type === "page") {
      previewResources = (D.pages || []).map((p) => [p.slug, p.title]);
      ctx.page = (D.pages || []).find((p) => p.slug === ED.previewSlug) || (D.pages || [])[0];
      if (ctx.page) liveHref = `#/page/${ctx.page.slug}`;
    }

    ctx.hooks = {
      selSecId: ED.selSecId,
      selBlkId: ED.selBlkId,
      onSelect: (ev, g, sid, bid) => {
        if (!ED.inspect) return;
        ev.preventDefault();
        ev.stopPropagation();
        ED.mode = "sections";
        ED.selGroup = g;
        ED.selSecId = sid;
        ED.selBlkId = bid || null;
        S.rerender();
      },
    };

    // Right inspector
    let rightHtml = "";
    if (ED.mode === "settings") {
      rightHtml =
        `<h3 style="font-size:14px;margin-bottom:10px">Global storefront design tokens</h3>` +
        renderSchemaFields(
          [
            { key: "bg", label: "Page background (--bg)", type: "color" },
            { key: "linen", label: "Warm linen surface (--linen)", type: "color" },
            { key: "ink", label: "Primary ink & dark sections (--ink)", type: "color" },
            { key: "accent", label: "Bronze / brand accent (--accent)", type: "color" },
            { key: "gold", label: "Gold highlights (--gold)", type: "color" },
            { key: "border", label: "Card border (--border)", type: "color" },
            { key: "headingFont", label: "Editorial heading font", type: "select", options: [["Cormorant Garamond", "Cormorant Garamond (Serif)"], ["DM Sans", "DM Sans"], ["Georgia", "Georgia"]] },
            { key: "bodyFont", label: "Body font", type: "select", options: [["Jost", "Jost"], ["DM Sans", "DM Sans"], ["Inter", "Inter"]] },
            { key: "buttonRadius", label: "Button corner radius (px, 999 = pill)", type: "number" },
            { key: "customCss", label: "Authorized Custom CSS", type: "textarea" },
          ],
          ED.working.settings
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
      rightHtml =
        `<h3 style="font-size:14px;margin-bottom:6px">App embeds</h3><p class="st-muted" style="margin-bottom:10px">Disabled modules load zero third-party scripts on the storefront. Manage credentials in <button class="st-btn-plain" onclick="Studio.go('app-embeds')">Apps → App embeds</button>.</p>` +
        list
          .map(([k, lbl]) => {
            const on = Boolean(embeds[k]?.enabled);
            return `<div class="st-list-row"><span>${esc(lbl)}</span><label class="st-switch"><input type="checkbox" ${on ? "checked" : ""} onchange="${S.on((e) => { if (S.appEmbeds && S.appEmbeds.setEnabled) S.appEmbeds.setEnabled(k, e.target.checked); else { const all = S.get("appEmbeds", {}); all[k] = { ...(all[k] || {}), enabled: e.target.checked }; S.set("appEmbeds", all); } S.rerender(); })}"><span></span></label></div>`;
          })
          .join("");
    } else {
      const sec = groupArr(ED.selGroup).find((s) => s.id === ED.selSecId);
      if (!sec) rightHtml = `<p class="st-muted">Click any section in the left tree or directly on the live storefront canvas to edit it.</p>`;
      else if (ED.selBlkId) {
        const blk = (sec.blocks || []).find((b) => b.id === ED.selBlkId);
        const bDef = blk ? BLOCK_LIBRARY[blk.type] : null;
        rightHtml = blk
          ? `<div style="margin-bottom:10px"><button class="st-btn-plain" onclick="${S.on(() => { ED.selBlkId = null; S.rerender(); })}">← Back to ${esc(SECTION_LIBRARY[sec.type]?.label || "section")}</button><h3 style="font-size:14px;margin-top:4px">${esc(bDef?.label || blk.type)}</h3></div>${renderSchemaFields(bDef?.schema || [], blk.settings)}`
          : `<p class="st-muted">Block not found.</p>`;
      } else {
        const def = SECTION_LIBRARY[sec.type] || { label: sec.type, schema: [] };
        rightHtml = `<h3 style="font-size:14px;margin-bottom:10px">${esc(def.label)}</h3>${renderSchemaFields(def.schema, sec.settings)}`;
      }
    }

    const previewHtml = [
      ...(ED.working.groups.header || []).map((s) => renderStoreSection(s, "header", ctx)),
      ...(tpl.sections || []).map((s) => renderStoreSection(s, "template", ctx)),
      ...(ED.working.groups.footer || []).map((s) => renderStoreSection(s, "footer", ctx)),
    ].join("");

    const scopedThemeStyle = `<style>${themeCssString(ED.working.settings, "#st-editor-stage")}</style>`;
    const blockLinksAttr = `onclick="if(event.target.closest('a,button,form'))event.preventDefault();"`;

    return `
      ${scopedThemeStyle}
      <div class="st-theme-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="st-back" title="Back to themes" onclick="Studio.go('themes')">←</button>
          <h1 class="sh-page-title" style="font-size:15px!important;margin:0">${esc(theme.name)}</h1>
          ${S.pill(theme.role === "live" ? "Live" : "Draft", theme.role === "live" ? "ok" : "neutral")}
          <select class="st-mini-select" aria-label="Template selector" onchange="${S.on((e) => { ED.tplKey = e.target.value; ED.selGroup = "template"; ED.selSecId = ED.working.templates[ED.tplKey]?.sections?.[0]?.id || null; ED.selBlkId = null; ED.previewSlug = ""; S.rerender(); })}">
            ${Object.values(ED.working.templates).map((t) => `<option value="${esc(t.id)}" ${t.id === ED.tplKey ? "selected" : ""}>${esc(t.type.toUpperCase())}: ${esc(t.name)}</option>`).join("")}
          </select>
          ${S.btn("+ New template", S.on(openCreateTemplateModal))}
          ${previewResources.length ? `<select class="st-mini-select" aria-label="Preview resource" onchange="${S.on((e) => { ED.previewSlug = e.target.value; S.rerender(); })}">${previewResources.map(([v, l]) => `<option value="${esc(v)}" ${v === (ED.previewSlug || previewResources[0]?.[0]) ? "selected" : ""}>Preview: ${esc(l.slice(0, 32))}</option>`).join("")}</select>` : ""}
          <span class="st-muted">${assigned} assigned</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <a class="sh-btn" href="${esc(liveHref)}" title="View this exact page on the live storefront">View live ↗</a>
          <button class="sh-btn ${ED.inspect ? "sh-btn-dark" : ""}" onclick="${S.on(() => { ED.inspect = !ED.inspect; S.rerender(); })}">⌖ Inspector ${ED.inspect ? "On" : "Off"}</button>
          <button class="sh-btn" onclick="${S.on(() => { ED.viewport = ED.viewport === "desktop" ? "mobile" : "desktop"; S.rerender(); })}">${ED.viewport === "desktop" ? "🖥 Desktop" : "📱 Mobile"}</button>
          <button class="sh-btn" onclick="${S.on(() => { ED.expanded = !ED.expanded; S.rerender(); })}">${ED.expanded ? "⤡ Split view" : "⤢ Full preview"}</button>
          <button class="sh-btn" ${ED.history.length ? "" : "disabled"} onclick="${S.on(undoTheme)}" title="Undo">↩</button>
          <button class="sh-btn" ${ED.future.length ? "" : "disabled"} onclick="${S.on(redoTheme)}" title="Redo">↪</button>
          ${S.btn("Save draft", S.on(() => commitTheme(false)))}
          ${S.btn("Publish live", S.on(() => commitTheme(true)), "primary")}
        </div>
      </div>
      ${assigned > 1 ? `<div class="st-notice st-notice-warn">Shared template: publishing <strong>${esc(tpl.name)}</strong> updates all <strong>${assigned}</strong> assigned ${esc(tpl.type)}s on the live store.</div>` : ""}
      <div class="st-tabs" style="margin-bottom:10px">
        <button class="st-tab ${ED.mode === "sections" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "sections"; S.rerender(); })}">Sections &amp; blocks</button>
        <button class="st-tab ${ED.mode === "settings" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "settings"; S.rerender(); })}">Theme settings (Colors &amp; Fonts)</button>
        <button class="st-tab ${ED.mode === "embeds" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "embeds"; S.rerender(); })}">App embeds</button>
      </div>
      <div class="st-split ${ED.expanded ? "st-split-expanded" : ""}">
        <div class="st-pane-l">
          ${treeGroupHtml("header", "Header group (shared)")}
          ${treeGroupHtml("template", `Template: ${tpl.name}`)}
          ${treeGroupHtml("footer", "Footer group (shared)")}
        </div>
        <div class="st-pane-c-store ${ED.inspect ? "st-inspect" : ""}">
          <div id="st-editor-stage" class="st-store-viewport-${ED.viewport}" ${blockLinksAttr}>
            ${previewHtml}
          </div>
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
      actions: `${S.btn("Releases & rollouts", S.on(() => S.go("releases")))}${S.btn("Reset to factory storefront", S.on(() => S.confirm("Reset the live theme back to the original factory Uphariq Jodhpur storefront configuration?", () => { localStorage.removeItem("uphariq_studio_v1:" + THEMES_KEY); ED.working = null; getThemes(); applyLiveThemeVars(); S.toast("Reset to factory Uphariq storefront theme"); S.rerender(); }, "Reset")))}${S.btn("Open visual editor", S.on(() => S.go("theme-editor")), "primary")}`,
      body: `<div class="st-cards">${themes
        .map(
          (t) => `<div class="sh-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong style="font-size:15px">${esc(t.name)}</strong>
                ${S.pill(t.role === "live" ? "Live on store" : "Draft", t.role === "live" ? "ok" : "neutral")}
              </div>
              <div class="st-muted" style="margin-top:4px">Updated ${S.date(t.updatedAt)} · ${Object.keys(t.config.templates || {}).length} templates · Renders live storefront 1:1</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${S.btn("Customize", S.on(() => { ED.working = null; S.go("theme-editor", { theme: t.id }); }), "primary")}
              ${t.role !== "live" ? S.btn("Publish", S.on(() => S.confirm(`Publish “${esc(t.name)}” as the live storefront theme?`, () => { themes.forEach((x) => { x.role = x.id === t.id ? "live" : "draft"; }); saveThemes(themes); applyLiveThemeVars(); S.toast("Theme published live!"); S.rerender(); }, "Publish"))) : `<a class="sh-btn" href="#/">Open live store ↗</a>`}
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
          { key: "assigned", label: "Assigned resources", render: (r) => `${assignmentCount(r)} assigned`, sort: (r) => assignmentCount(r), text: (r) => `${assignmentCount(r)} assigned` },
          { key: "basedOn", label: "Based on", render: (r) => esc(r.basedOn || "—"), text: (r) => r.basedOn || "—" },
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
    checks.push({ ok: Boolean(hasBuy), label: "Standard Product template contains visible Add to Bag button" });
    const missingAlt = (S.data().products || []).filter((p) => !(p.media?.[0]?.alt || "").trim()).length;
    checks.push({ ok: missingAlt === 0, label: missingAlt === 0 ? "All featured product images have alt text" : `${missingAlt} product(s) have blank alt text (non-blocking)` });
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
              S.set("releases", [
                { id: S.uid("rel"), name, themeId: S.val("st_rel_theme"), discountCode: S.val("st_rel_disc"), scheduledAt: when || "", notes: S.val("st_rel_notes"), status: when ? "scheduled" : "draft", createdAt: new Date().toISOString() },
                ...releases,
              ]);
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
      applyLiveThemeVars();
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
                    applyLiveThemeVars();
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
    mode: "live-promotion",
    discountCode: S.data().discounts?.[0]?.code || "WELCOME10",
    headline: "Festive Wall Art Offer — Use code WELCOME10",
    startsAt: new Date(Date.now() - 3600000).toISOString().slice(0, 16),
    endsAt: new Date(Date.now() + 48 * 3600000).toISOString().slice(0, 16),
    timezone: "Asia/Kolkata",
    bgColor: "#23211f",
    textColor: "#f3efe9",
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
          ${cfg.mode === "rolling-30-min" ? `<div class="st-notice st-notice-warn">⚠ <strong>Compliance notice:</strong> An auto-resetting 30-minute timer is preserved here as an explicit opt-in mode. Under India’s CCPA Dark Pattern guidelines, live storefronts should prefer <strong>Live promotion mode</strong> tied to a real discount expiry date.</div>` : ""}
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
              options: discounts.length ? discounts.map((d) => [d.code || d.id, `${d.code || d.title} (${d.value || ""})`]) : [["WELCOME10", "WELCOME10"]],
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
            <p class="st-muted" style="margin-top:10px">Changes apply directly to the live announcement bar and product offer strips.</p>
          `)}
        </div>
      </div>`,
    });
  };

  /* ───────── 6. CHECKOUT CONFIGURATION BUILDER (Spec §89) ───────── */
  const defaultCheckout = () => ({
    contactMethod: "phone_or_email",
    accountMode: "guest_allowed",
    companyField: "optional",
    addressLine2: "optional",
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
    accentColor: "#23211f",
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
      cfg.accentColor = S.val("st_ck_acc") || "#23211f";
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
            <div style="border:1px solid #DEE4EA;border-radius:8px;padding:14px;background:#faf8f5;font-size:12.5px">
              <strong>Uphariq Secure Checkout</strong>
              <div class="st-muted" style="margin:4px 0 10px">${cfg.accountMode === "guest_allowed" ? "Guest checkout active" : "Account login required"}</div>
              <div style="background:#fff;border:1px solid #e5ddd3;padding:7px 9px;border-radius:6px;margin-bottom:6px">${cfg.contactMethod === "phone_or_email" ? "Email or 10-digit Indian mobile" : "Email address"}</div>
              <div style="background:#fff;border:1px solid #e5ddd3;padding:7px 9px;border-radius:6px;margin-bottom:6px">Full name &amp; delivery PIN code ${cfg.pincodeCheck ? "(Serviceability verified)" : ""}</div>
              ${cfg.collectGstin ? `<div style="background:#fff;border:1px solid #e5ddd3;padding:7px 9px;border-radius:6px;margin-bottom:6px">GSTIN (optional for business buyers)</div>` : ""}
              <div style="margin:8px 0;font-size:11.5px;color:#626E79">
                ${cfg.optInEmail ? "☐ Email me order updates & new collections<br>" : ""}
                ${cfg.optInWhatsapp ? "☐ Send order tracking & offers on WhatsApp<br>" : ""}
              </div>
              <div style="background:${esc(cfg.accentColor)};color:#fff;text-align:center;padding:9px;border-radius:999px;font-weight:700">Pay via Razorpay UPI / Cards ${cfg.prepaidDiscountPct ? `(Save ${cfg.prepaidDiscountPct}%)` : ""}</div>
              ${cfg.enableCod ? `<div style="border:1px solid #e5ddd3;background:#fff;text-align:center;padding:7px;border-radius:999px;margin-top:6px">Cash on Delivery (+₹${cfg.codFee}, up to ₹${cfg.codMaxOrder})</div>` : ""}
            </div>
          `)}
        </div>
      </div>`,
    });
  };

  /* ───────── 7. SHIPPING DOCUMENT TEMPLATE BUILDER (Spec §91) ───────── */
  const defaultDocCfg = () => ({
    docType: "invoice",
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
    const stName = ord.address?.state || ord.shippingState || "Rajasthan";
    const intra = String(stName).toLowerCase().includes("rajasthan");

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
              <div>${esc(ord.address?.line1 || "")} ${esc(ord.address?.city || "Jodhpur")}, ${esc(stName)} — <strong>${esc(ord.address?.postalCode || "342005")}</strong></div>
            </div>
            <div style="border:1px dashed #18212A;padding:8px;text-align:center;font-family:monospace;letter-spacing:2px;margin:10px 0">||| ${esc(ord.orderNumber || "UPH-1001")} |||</div>
            <div style="font-size:11.5px"><strong>Return / Origin:</strong> ${esc(cfg.returnAddress)}</div>
          </div>`
        : `<div class="st-theme-doc">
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
            <div style="margin:12px 0"><strong>Ship to:</strong> ${esc(ord.customerName || ord.customer?.name || "Customer")} · ${esc(ord.address?.city || "")} (${esc(stName)}) ${esc(ord.address?.postalCode || "")}</div>
            <table>
              <thead><tr><th>Item</th>${cfg.showHsn && cfg.docType === "invoice" ? `<th>HSN</th>` : ""}<th>Qty</th>${cfg.docType === "invoice" ? `<th>Unit (₹)</th><th>Total (₹)</th>` : ""}</tr></thead>
              <tbody>${items.map((i) => `<tr><td><strong>${esc(i.title)}</strong>${i.variant ? `<div class="st-muted">${esc(i.variant)}</div>` : ""}${cfg.showPersonalisation && i.pers ? `<div style="font-size:11px;color:#176C78">Personalisation: ${esc(typeof i.pers === "string" ? i.pers : JSON.stringify(i.pers))}</div>` : ""}</td>${cfg.showHsn && cfg.docType === "invoice" ? `<td>${esc(cfg.defaultHsn)}</td>` : ""}<td>${i.qty}</td>${cfg.docType === "invoice" ? `<td>${S.inr(i.price)}</td><td>${S.inr(i.qty * i.price)}</td>` : ""}</tr>`).join("")}</tbody>
            </table>
            ${cfg.docType === "invoice" ? `<div style="text-align:right;line-height:1.7"><div>Taxable value: <strong>${S.inr(taxable)}</strong></div>${cfg.showTaxSplit ? (intra ? `<div>CGST (6%): ${S.inr(tax / 2)} · SGST (6%): ${S.inr(tax / 2)}</div>` : `<div>IGST (12%): ${S.inr(tax)}</div>`) : `<div>Included GST (12%): ${S.inr(tax)}</div>`}<div style="font-size:15px"><strong>Invoice Total: ${S.inr(gross)}</strong></div></div>` : ""}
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
    const update = (k, v) => { cfg[k] = v; S.set("shippingDocs", cfg); S.rerender(); };

    return S.page({
      title: "Shipping documents & GST invoice templates",
      actions: S.btn("Print / Save PDF", S.on(printDoc), "primary"),
      body: `<div class="st-layout">
        <div>${docHtml}</div>
        <div>
          ${S.card("Document settings", `
            <label class="st-field"><span class="sh-label">Document type</span><select class="sh-select" onchange="${S.on((e) => update("docType", e.target.value))}"><option value="invoice" ${cfg.docType === "invoice" ? "selected" : ""}>GST Tax Invoice (A4)</option><option value="slip" ${cfg.docType === "slip" ? "selected" : ""}>Packing Slip (no prices)</option><option value="label" ${cfg.docType === "label" ? "selected" : ""}>4×6 Shipping Label</option></select></label>
            <label class="st-field"><span class="sh-label">Preview with order</span><select class="sh-select" onchange="${S.on((e) => S.setParam("orderNo", e.target.value))}">${allOrders.map((o) => `<option value="${esc(o.orderNumber)}" ${o.orderNumber === ord.orderNumber ? "selected" : ""}>${esc(o.orderNumber)} — ${esc(o.customerName || o.customer?.name || "Customer")}</option>`).join("")}</select></label>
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
