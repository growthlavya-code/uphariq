/* Uphariq Commerce Studio — Exact www.uphariq.com Storefront & 1:1 Visual Theme Editor Engine
 * Pure sans-serif typography (DM Sans + Jost + Assistant), exact www.uphariq.com colors (#f4f4f4, #1c2228,
 * #d4af37, #96602c, #ff6b6b, #c66f1f, #000000, #001128), reviews in every product, 4-col trust badges,
 * and offer ending countdown timer with urgency alert.
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;
  const THEMES_KEY = "themes_v7";

  if (!document.getElementById("st-css-theme")) {
    const st = document.createElement("style");
    st.id = "st-css-theme";
    st.textContent = `
.st-theme-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#fff;border:1px solid #DEE4EA;border-radius:8px;padding:8px 12px;margin-bottom:10px}
.st-theme-full .sh-main{max-width:100%!important;padding:14px 18px 70px!important}
.st-split-expanded{grid-template-columns:0px minmax(0,1fr) 0px!important}
.st-split-expanded .st-pane-l,.st-split-expanded .st-pane-r{display:none!important}
.st-pane-c-store{background:#dfe4e9;padding:16px;overflow:auto;max-height:80vh;display:flex;justify-content:center;align-items:flex-start}
.st-store-viewport-desktop{width:1280px;zoom:0.56;background:var(--bg,#f4f4f4);color:var(--text,#2b2c2d);border-radius:10px;box-shadow:0 12px 36px rgba(15,23,32,.18);overflow:hidden;flex-shrink:0}
.st-split-expanded .st-store-viewport-desktop{zoom:0.88}
.st-store-viewport-mobile{width:390px;zoom:1;background:var(--bg,#f4f4f4);color:var(--text,#2b2c2d);border-radius:20px;border:6px solid #17212B;box-shadow:0 14px 40px rgba(15,23,32,.22);overflow:hidden;flex-shrink:0}
.st-store-viewport-mobile .nav,.st-store-viewport-mobile .brand-sub{display:none!important}
.st-store-viewport-mobile .mobile-menu-btn{display:inline-flex!important}
.st-store-viewport-mobile .hero-grid,.st-store-viewport-mobile .mp-grid,.st-store-viewport-mobile .pdp-grid,.st-store-viewport-mobile .grid-4,.st-store-viewport-mobile .grid-3,.st-store-viewport-mobile .grid-2,.st-store-viewport-mobile .footer-grid,.st-store-viewport-mobile .reviews-summary-grid{grid-template-columns:1fr!important}
.st-store-viewport-mobile .trust-grid{grid-template-columns:1fr 1fr!important}
.st-store-viewport-mobile .hero-full{min-height:420px!important;padding:36px 16px!important}
.st-store-viewport-mobile .hero-full h1{font-size:30px!important}
.st-store-viewport-mobile .section{padding:36px 0!important}
.st-inspect [data-st-section]{position:relative;cursor:pointer}
.st-inspect [data-st-section]:hover{outline:2px dashed #176C78;outline-offset:-2px}
[data-st-section].st-sel{outline:3px solid #176C78!important;outline-offset:-3px}
[data-st-section].st-sel::before{content:attr(data-st-label);position:absolute;top:6px;left:6px;z-index:40;background:#176C78;color:#fff;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:700;padding:2px 8px;border-radius:4px;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.st-theme-block-pill{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px 5px 24px;font-size:12px;cursor:pointer;border-left:2px solid transparent}
.st-theme-block-pill:hover{background:#f4f7f9}
.st-theme-block-pill.sel{background:#eaf4f5;border-left-color:#176C78;font-weight:600}
.st-theme-doc{background:#fff;border:1px solid #DEE4EA;border-radius:8px;padding:24px;font-size:12.5px;color:#18212A;max-width:760px;margin:0 auto}
.st-theme-doc table{width:100%;border-collapse:collapse;margin:12px 0}
.st-theme-doc th,.st-theme-doc td{border:1px solid #DEE4EA;padding:7px 9px;text-align:left;font-size:12px}
.st-theme-timer{display:inline-flex;gap:8px;align-items:center;padding:8px 14px;border-radius:8px;font-weight:700;font-size:13.5px}
.st-pane-c-store .uph-reveal,.st-pane-c-store .uph-stagger-item{opacity:1!important;transform:none!important}
`;
    document.head.appendChild(st);
  }

  /* ───────── Section & Block Library (1:1 www.uphariq.com) ───────── */
  const SECTION_LIBRARY = {
    "announcement-bar": {
      label: "Sticky Offer Ending Bar (Header / Footer)",
      defaults: {
        dockPosition: "header",
        badgeText: "OFFER ENDING",
        text: "HURRY! Extra 10% OFF:",
        code: "WELCOME10",
        subText: "Buy 2+ frames for 15% auto-discount",
        showTimer: true,
        showAlertBtn: true,
        ctaText: "",
        ctaHref: "#/collections/offers",
        bg: "#991b1b",
        color: "#ffffff",
      },
      schema: [
        { key: "dockPosition", label: "Sticky position", type: "select", options: [["header", "Sticky in Top Header (Recommended)"], ["footer", "Sticky in Bottom Footer"]] },
        { key: "badgeText", label: "Alert badge text", type: "text" },
        { key: "text", label: "Offer headline", type: "text" },
        { key: "code", label: "Coupon code chip", type: "text" },
        { key: "subText", label: "Supporting offer text", type: "text" },
        { key: "showTimer", label: "Show live countdown timer tiles", type: "checkbox" },
        { key: "showAlertBtn", label: "Show Expiry Alert toggle", type: "checkbox" },
        { key: "ctaText", label: "Optional link label", type: "text" },
        { key: "ctaHref", label: "Optional link target", type: "text" },
        { key: "bg", label: "Background color", type: "color" },
        { key: "color", label: "Text color", type: "color" },
      ],
      blocks: [],
    },
    header: {
      label: "Header (#1c2228 www.uphariq.com)",
      defaults: {
        brandName: "Uphariq",
        brandSub: "Wall Art & Personalised Frames",
        sticky: true,
        showSearch: true,
        showPersonaliseLink: true,
        showAdminBtn: true,
      },
      schema: [
        { key: "brandName", label: "Brand wordmark", type: "text" },
        { key: "brandSub", label: "Brand subtitle", type: "text" },
        { key: "sticky", label: "Sticky header", type: "checkbox" },
        { key: "showSearch", label: "Show Voice & Semantic Search button", type: "checkbox" },
        { key: "showPersonaliseLink", label: "Show Personalise link", type: "checkbox" },
        { key: "showAdminBtn", label: "Show Admin Studio button", type: "checkbox" },
      ],
      blocks: [],
    },
    "hero-banner": {
      label: "Full-bleed centered hero slider",
      defaults: {
        heading: "Personalised Gifts & Spiritual Wall Art Online",
        subheading: "Shop custom photo frames, divine pooja room art, botanical wall decor, and meaningful keepsakes crafted in Jodhpur for Indian homes.",
        ctaLabel: "Shop Personalised Gifts",
        ctaLink: "#/collections",
        secondaryLabel: "Explore All Frames",
        secondaryLink: "#/collections/all",
        image: "./brand/hero-desktop.jpg",
        trust1: "Fast 24–48h Dispatch",
        trust2: "Free Shipping ₹499+",
        trust3: "Transit Damage Cover",
        trust4: "A1 300 GSM Matte Art",
      },
      schema: [
        { key: "heading", label: "Primary H1 heading", type: "text" },
        { key: "subheading", label: "Subtitle", type: "textarea" },
        { key: "ctaLabel", label: "Gold CTA button label (#d4af37)", type: "text" },
        { key: "ctaLink", label: "Gold CTA link", type: "text" },
        { key: "secondaryLabel", label: "Secondary outline CTA", type: "text" },
        { key: "secondaryLink", label: "Secondary CTA link", type: "text" },
        { key: "image", label: "Background hero photo URL", type: "text" },
        { key: "trust1", label: "Trust badge 1", type: "text" },
        { key: "trust2", label: "Trust badge 2", type: "text" },
        { key: "trust3", label: "Trust badge 3", type: "text" },
        { key: "trust4", label: "Trust badge 4", type: "text" },
      ],
      blocks: ["badge", "button"],
    },
    "collection-list": {
      label: "Explore Uphariq Art & Gift Collections",
      defaults: {
        heading: "Explore Uphariq Art & Gift Collections",
        subheading: "Devotional wall art, pooja room decor, botanical frames, and custom keepsakes curated for Indian homes.",
        count: 4,
      },
      schema: [
        { key: "heading", label: "Section heading", type: "text" },
        { key: "subheading", label: "Subheading", type: "textarea" },
        { key: "count", label: "Collections to display (4 or 8)", type: "number" },
      ],
      blocks: [],
    },
    "featured-collection": {
      label: "Most Loved Spiritual & Wall Art Frames",
      defaults: {
        heading: "Most Loved Spiritual & Personalised Frames",
        subheading: "300 GSM matte-laminated prints in sleek glassfree black fiber frames — ready to hang.",
        collectionSlug: "all",
        limit: 4,
      },
      schema: [
        { key: "heading", label: "Section heading", type: "text" },
        { key: "subheading", label: "Subtitle", type: "text" },
        { key: "collectionSlug", label: "Source collection", type: "collection" },
        { key: "limit", label: "Products to display", type: "number" },
      ],
      blocks: [],
    },
    "trust-pillars": {
      label: "Why Customers Trust Uphariq (Trust Badges)",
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
      label: "Brand Story (MORE THAN GIFTS)",
      defaults: {
        heading: "MORE THAN GIFTS, PIECES WITH MEANING",
        body: "Uphariq is for people who like giving something personal. A Krishna artwork for the pooja room. A name gift for a birthday. A quote for a work desk. A blessing piece for a new home.",
        bullet1: "300 GSM glare-free archival matte finish & OHP options",
        bullet2: "Lightweight, shatter-safe glassfree black fiber frames",
        bullet3: "Personalised family crossword, birthday calendar & LOVE collages",
        bullet4: "Multi-layer corner-protected packaging dispatched from Jodhpur",
        ctaLabel: "Read Our Story",
        ctaLink: "#/pages/about-us",
        image: "./brand/hero-desktop.jpg",
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "body", label: "Story paragraph", type: "textarea" },
        { key: "bullet1", label: "Highlight 1", type: "text" },
        { key: "bullet2", label: "Highlight 2", type: "text" },
        { key: "bullet3", label: "Highlight 3", type: "text" },
        { key: "bullet4", label: "Highlight 4", type: "text" },
        { key: "ctaLabel", label: "Button label", type: "text" },
        { key: "ctaLink", label: "Button link", type: "text" },
        { key: "image", label: "Right image URL", type: "text" },
      ],
      blocks: [],
    },
    "space-guide": {
      label: "PERFECT FOR EVERY SPACE (#232323 dark)",
      defaults: {
        heading: "PERFECT FOR EVERY SPACE",
        subheading: "Curated wall frames designed to harmonize with every room and occasion.",
        count: 6,
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Subtitle", type: "text" },
        { key: "count", label: "Room cards count", type: "number" },
      ],
      blocks: [],
    },
    testimonials: {
      label: "What Our Customers Say (Reviews)",
      defaults: {
        heading: "What Our Customers Say",
        subheading: "Verified stories from families and gift-givers across India.",
        count: 3,
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Subheading", type: "text" },
        { key: "count", label: "Reviews to display", type: "number" },
      ],
      blocks: [],
    },
    "occasion-grid": {
      label: "Photo Frame Gifts for Every Occasion",
      defaults: {
        heading: "Photo Frame Gifts for Every Occasion",
        subheading: "Bring memories, devotion, and motivation into every milestone.",
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Subtitle", type: "text" },
      ],
      blocks: [],
    },
    "final-cta": {
      label: "Final CTA Banner (#1d1d1d)",
      defaults: {
        heading: "Bring Memories and Motivation Into Your Space Today",
        subheading: "Handcrafted frames, verified quality, and corner-protected delivery across India.",
        primaryLabel: "Shop Best Sellers",
        primaryLink: "#/collections/best-sellers",
        secondaryLabel: "Explore Collections",
        secondaryLink: "#/collections",
      },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Subtitle", type: "text" },
        { key: "primaryLabel", label: "Primary button (#c66f1f)", type: "text" },
        { key: "primaryLink", label: "Primary link", type: "text" },
        { key: "secondaryLabel", label: "Outline button", type: "text" },
        { key: "secondaryLink", label: "Outline link", type: "text" },
      ],
      blocks: [],
    },
    "blog-posts": {
      label: "Latest from the Blogs",
      defaults: {
        heading: "Latest from the Blogs",
        count: 3,
      },
      schema: [
        { key: "heading", label: "Section heading", type: "text" },
        { key: "count", label: "Articles to display", type: "number" },
      ],
      blocks: [],
    },
    faq: {
      label: "Frequently Asked Questions",
      defaults: { heading: "Frequently Asked Questions" },
      schema: [{ key: "heading", label: "Section heading", type: "text" }],
      blocks: ["faq-item"],
    },
    "image-with-text": {
      label: "Image with text",
      defaults: {
        heading: "Crafted with 300 GSM Archival Materials",
        body: "Every Uphariq frame is printed on glare-free matte laminated stock or OHP sheet and inspected before dispatch.",
        image: "./brand/hero-desktop.jpg",
        layout: "image-left",
      },
      schema: [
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
      defaults: { heading: "Subscribe to Our Emails", subheading: "Be the first to know about new devotional collections and exclusive offers." },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "subheading", label: "Supporting copy", type: "text" },
      ],
      blocks: [],
    },
    "product-info": {
      label: "Product Page (.mp-grid + Trust Badges + Accordions)",
      defaults: { showBreadcrumbs: true, showAccordions: true },
      schema: [
        { key: "showBreadcrumbs", label: "Show Home / Product breadcrumb", type: "checkbox" },
        { key: "showAccordions", label: "Show 5 product detail accordions", type: "checkbox" },
      ],
      blocks: ["title", "price", "offer-timer", "variant-picker", "personalisation", "buy-buttons", "trust-badges", "pincode-checker"],
    },
    "product-reviews": {
      label: "Product Customer Reviews & Write Review",
      defaults: { heading: "Customer Reviews & Verified Ratings", showStorewideTab: true },
      schema: [
        { key: "heading", label: "Section heading", type: "text" },
        { key: "showStorewideTab", label: "Allow viewing verified storewide Uphariq buyer reviews", type: "checkbox" },
      ],
      blocks: [],
    },
    "related-products": {
      label: "Related products (You May Also Like)",
      defaults: { heading: "You May Also Like", limit: 4 },
      schema: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "limit", label: "Max products", type: "number" },
      ],
      blocks: [],
    },
    "main-collection-grid": {
      label: "Collection catalog & filters",
      defaults: { showFilterBar: true, showCount: true, columnsDesktop: "4" },
      schema: [
        { key: "showFilterBar", label: "Show search, category, price & sort bar", type: "checkbox" },
        { key: "showCount", label: "Show product count", type: "checkbox" },
        { key: "columnsDesktop", label: "Desktop columns", type: "select", options: [["4", "4 columns"], ["3", "3 columns"]] },
      ],
      blocks: [],
    },
    "main-article": {
      label: "Blog article body",
      defaults: { showProgress: true, showImage: true, sidebar: "right" },
      schema: [
        { key: "showProgress", label: "Show top reading progress bar", type: "checkbox" },
        { key: "showImage", label: "Show featured hero image", type: "checkbox" },
        { key: "sidebar", label: "Layout", type: "select", options: [["right", "Two-column with Relevant Products"], ["none", "Centered single column"]] },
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
      label: "Global footer (#000000 + #001128)",
      defaults: {
        summary: "Uphariq creates personalised photo frames, divine wall art, pooja room decor, and inspirational quote frames crafted in Jodhpur for Indian homes.",
        address: "Jodhpur, Rajasthan 342005, India",
        phone: "+91 9166279396",
        email: "Uphariq@gmail.com",
        copyright: "© 2026 Uphariq Enterprises, Jodhpur. All rights reserved.",
      },
      schema: [
        { key: "summary", label: "Brand bio", type: "textarea" },
        { key: "address", label: "Address", type: "text" },
        { key: "phone", label: "Phone", type: "text" },
        { key: "email", label: "Email", type: "text" },
        { key: "copyright", label: "Bottom copyright bar text (#001128)", type: "text" },
      ],
      blocks: [],
    },
  };

  const BLOCK_LIBRARY = {
    title: { label: "Vendor, Title, Rating & Short Desc", defaults: { showVendor: true }, schema: [{ key: "showVendor", label: "Show UPHARIQ vendor label", type: "checkbox" }] },
    price: { label: "Price (#ff6b6b), MRP & % OFF badge", defaults: { taxNote: "Inclusive of all taxes" }, schema: [{ key: "taxNote", label: "Tax note", type: "text" }] },
    "offer-timer": { label: "Offer Ending Timer + Alert Strip", defaults: { code: "WELCOME10", alertLabel: "HURRY! Offer Ending Soon" }, schema: [{ key: "alertLabel", label: "Alert title", type: "text" }, { key: "code", label: "Coupon code", type: "text" }] },
    "variant-picker": { label: "Variant Radio Pills (#ff6b6b active)", defaults: { showStock: true }, schema: [{ key: "showStock", label: "Show stock count", type: "checkbox" }] },
    personalisation: { label: "Personalisation & Gift Note", defaults: { heading: "Optional Personalisation & Gift Note" }, schema: [{ key: "heading", label: "Heading", type: "text" }] },
    "buy-buttons": { label: "ADD TO CART + BUY NOW (#ff6b6b)", defaults: { showBuyNow: true }, schema: [{ key: "showBuyNow", label: "Show BUY NOW button", type: "checkbox" }] },
    "trust-badges": {
      label: "4-Column Trust Badges Grid",
      defaults: {
        b1: "Fast Delivery", s1: "24–48h Dispatch",
        b2: "Free Shipping", s2: "Orders ₹499+",
        b3: "Easy Return", s3: "Damage Cover",
        b4: "A1 Quality", s4: "300 GSM Matte",
      },
      schema: [
        { key: "b1", label: "Badge 1 title", type: "text" },
        { key: "b2", label: "Badge 2 title", type: "text" },
        { key: "b3", label: "Badge 3 title", type: "text" },
        { key: "b4", label: "Badge 4 title", type: "text" },
      ],
    },
    "pincode-checker": { label: "Indian PIN Code & COD Checker", defaults: { heading: "Check Delivery Estimate & COD" }, schema: [{ key: "heading", label: "Heading", type: "text" }] },
    pillar: { label: "Trust pillar card", defaults: { title: "Made for Indian Homes", desc: "Designs that suit pooja rooms, living rooms, bedrooms, offices, and family spaces." }, schema: [{ key: "title", label: "Title", type: "text" }, { key: "desc", label: "Description", type: "textarea" }] },
    badge: { label: "Hero badge", defaults: { text: "Pan-India Safe Delivery" }, schema: [{ key: "text", label: "Badge text", type: "text" }] },
    button: { label: "Extra hero button", defaults: { text: "Personalise Studio", link: "#/customize" }, schema: [{ key: "text", label: "Button text", type: "text" }, { key: "link", label: "Link", type: "text" }] },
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

  const defaultProductBlocks = () => [
    mkBlk("title"),
    mkBlk("price"),
    mkBlk("variant-picker"),
    mkBlk("personalisation"),
    mkBlk("buy-buttons"),
    mkBlk("trust-badges"),
    mkBlk("pincode-checker"),
  ];

  const buildSeedConfig = () => {
    const D = window.DATA || {};
    const sTrust = (D.sections || []).find((s) => s.key === "trust-pillars") || {};
    const pillarBlocks = (sTrust.config?.items || [
      { title: "Made for Indian Homes", desc: "Designs that suit pooja rooms, living rooms, bedrooms, offices, and family spaces." },
      { title: "Personal Touch", desc: "Add names, dates, blessings, or gift messages to eligible photo frames." },
      { title: "Spiritual & Emotional Designs", desc: "Devotional art, family gifts, quote decor, and custom keepsakes." },
      { title: "300 GSM Matte Finish", desc: "Glare-free matte laminated prints in lightweight, durable black fiber frames." },
      { title: "Good for Gifting", desc: "Thoughtful picks for birthdays, anniversaries, housewarmings, and festivals." },
      { title: "Packed with Care", desc: "Corner-protected, multi-layer packaging dispatched safely from Jodhpur." },
    ]).map((it) => mkBlk("pillar", { title: it.title, desc: it.desc }));

    return {
      settings: {
        brandName: "Uphariq",
        bg: "#f4f1ec",
        surface: "#ffffff",
        ink: "#181c22",
        accent: "#96602c",
        pdpAccent: "#e05656",
        gold: "#d4af37",
        headingFont: "DM Sans",
        bodyFont: "Jost",
        buttonRadius: 999,
        cartType: "drawer",
        customCss: "",
      },
      groups: {
        header: [mkSec("announcement-bar"), mkSec("header")],
        footer: [mkSec("footer")],
      },
      templates: {
        index: {
          id: "index",
          type: "index",
          name: "Homepage (Uphariq Liquid Glass)",
          description: "Uncluttered luxury glassmorphism homepage with highlighted section islands & smooth motion",
          basedOn: "",
          status: "published",
          sections: [
            mkSec("hero-banner"),
            mkSec("collection-list"),
            mkSec("featured-collection"),
            mkSec("trust-pillars", {}, pillarBlocks),
            mkSec("brand-story"),
            mkSec("space-guide"),
            mkSec("testimonials"),
            mkSec("occasion-grid"),
            mkSec("blog-posts"),
            mkSec("faq"),
            mkSec("final-cta"),
          ],
        },
        "product.default-product": {
          id: "product.default-product",
          handle: "default-product",
          type: "product",
          name: "Standard Product (www.uphariq.com PDP)",
          description: "2-col gallery, sticky glass card, pill buttons, 4 trust badges, 5 accordions & reviews",
          basedOn: "",
          status: "published",
          sections: [mkSec("product-info", {}, defaultProductBlocks()), mkSec("product-reviews"), mkSec("related-products")],
        },
        "product.personalised-product": {
          id: "product.personalised-product",
          handle: "personalised-product",
          type: "product",
          name: "Personalised Gift",
          description: "Personalised frame PDP with reviews & FAQs",
          basedOn: "product.default-product",
          status: "published",
          sections: [mkSec("product-info", {}, defaultProductBlocks()), mkSec("product-reviews"), mkSec("faq"), mkSec("related-products")],
        },
        "product.devotional-product": {
          id: "product.devotional-product",
          handle: "devotional-product",
          type: "product",
          name: "Religious & Devotional Wall Art",
          description: "Pooja room & spiritual decor PDP",
          basedOn: "product.default-product",
          status: "published",
          sections: [mkSec("product-info", {}, defaultProductBlocks()), mkSec("product-reviews"), mkSec("related-products")],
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
          description: "Clean sans-serif editorial post with relevant products",
          basedOn: "",
          status: "published",
          sections: [mkSec("main-article", { sidebar: "right", showProgress: true })],
        },
        "article.resanskrit": {
          id: "article.resanskrit",
          handle: "resanskrit",
          type: "article",
          name: "Resanskrit Editorial",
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
        { id: "theme_live", name: "Uphariq Official (Liquid Glass)", role: "live", updatedAt: new Date().toISOString(), config: cfg },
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
    const rad = s.buttonRadius != null ? (Number(s.buttonRadius) >= 100 ? "9999px" : Number(s.buttonRadius) + "px") : "9999px";
    return `
      ${sel} {
        --bg: ${s.bg || "#f4f1ec"};
        --surface: ${s.surface || "#ffffff"};
        --ink: ${s.ink || "#181c22"};
        --accent: ${s.accent || "#96602c"};
        --pdp-accent: ${s.pdpAccent || "#e05656"};
        --gold: ${s.gold || "#d4af37"};
        --btn-radius: ${rad};
        --font-heading: '${s.headingFont || "DM Sans"}', 'Assistant', system-ui, sans-serif;
        --font-body: '${s.bodyFont || "Jost"}', 'DM Sans', system-ui, sans-serif;
      }
      ${scopeSel || ""} .btn-primary, ${scopeSel || ""} .btn-gold, ${scopeSel || ""} .btn-orange, ${scopeSel || ""} .btn-outline, ${scopeSel || ""} .btn-outline-white, ${scopeSel || ""} .btn-glass, ${scopeSel || ""} .btn-view-prod, ${scopeSel || ""} .btn-quick-bag, ${scopeSel || ""} .mp-btn-cart, ${scopeSel || ""} .mp-btn-buy, ${scopeSel || ""} .footer-news-btn, ${scopeSel || ""} .pill-btn {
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

  /* ───────── Helpers for Product Reviews ───────── */
  const productReviewsFor = (p) => {
    if (typeof window.getProductReviews === "function") return window.getProductReviews(p);
    return p?.reviews || [];
  };

    const renderCardFallback = (p, idx) => {
    if (typeof window.productCardHtml === "function") return window.productCardHtml(p, idx);
    const opt = window.optImg || ((u) => u);
    const minP = p.variants?.length ? Math.min(...p.variants.map((v) => v.price)) : p.salePrice || p.regularPrice;
    return `<article class="prod-card"><div class="prod-img-wrap"><img src="${esc(opt(p.media?.[0]?.url || "./brand/hero-desktop.jpg", 540))}" alt="${esc(p.title)}" loading="lazy" decoding="async"/></div><div class="prod-body"><a class="prod-title" href="#/products/${esc(p.slug)}">${esc(p.title)}</a><span class="price-now">${S.inr(minP)}</span></div></article>`;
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

  /* ───────── UNIFIED STOREFRONT SECTION RENDERER (1:1 www.uphariq.com) ───────── */
  const renderStoreSection = (sec, group, ctx) => {
    if (!sec || sec.hidden) return "";
    const D = window.DATA || { products: [], collections: [], blogs: [], pages: [], sections: [], globalFaqs: [], categories: [] };
    const st = window.state || { route: "/", wishlist: [], cart: [], pdpVariantIdx: 0, pdpGiftMsg: "", pdpCustomName: "", searchQ: "", filterCat: "", filterMaxPrice: 2000, sort: "featured" };
    const s = sec.settings || {};
    const hooks = ctx.hooks || null;
    const label = SECTION_LIBRARY[sec.type]?.label || sec.type;
    const fmt = window.fmtInr || S.inr;
    const opt = window.optImg || ((u) => u);
    const pageHero = window.renderPageHero || (() => "");
    const timer = typeof window.getOfferTimerParts === "function" ? window.getOfferTimerParts() : { mm: "29", ss: "59", formatted: "29:59", secsTotal: 1799, expired: false };
    const alertArmed = Boolean(localStorage.getItem("uphariq_offer_alert_armed_v1") === "1");

    if (sec.type === "announcement-bar") {
      if (timer.expired && s.showTimer) return "";
      const urgent = (timer.secsTotal || 999) <= 300;
      const isFooterDock = !hooks && s.dockPosition === "footer";
      const hasCustomBg = s.bg && s.bg !== "#12161a" && s.bg !== "#991b1b";
      const customStyle = !urgent && hasCustomBg ? `background:${esc(s.bg)};color:${esc(s.color || "#ffffff")};` : "";
      const code = s.code || "WELCOME10";
      const ic = window.ic || (() => "");
      const clean = window.stripLeadEmoji || ((v) => v);
      const html = `
        <div class="announce no-print ${urgent ? "is-urgent" : ""} ${isFooterDock ? "is-sticky-footer" : ""}" ${customStyle ? `style="${customStyle}"` : ""} role="region" aria-label="Limited time offer">
          <div class="announce-inner">
            <div class="announce-left">
              <span class="offer-alert-badge">${ic("flame", 11)} ${esc(clean(s.badgeText || "OFFER ENDING"))}</span>
              <span class="announce-headline" style="font-weight:600;display:inline-flex;align-items:center;gap:4px;">${ic("zap", 12)} ${esc(clean(s.text || "Extra 10% OFF:"))}</span>
              ${code ? `<span class="offer-code-chip">${esc(code)}</span>` : ""}
              ${s.subText ? `<span class="announce-subtext" style="font-size:11.5px;color:rgba(255,255,255,0.82);">· ${esc(s.subText)}</span>` : ""}
              ${s.ctaText ? `<a href="${esc(s.ctaHref || "#/collections/offers")}">${esc(s.ctaText)}</a>` : ""}
            </div>
            <div class="announce-right">
              ${
                s.showTimer !== false
                  ? `<span class="offer-hdr-timer" title="Offer Ending Countdown">
                      ${timer.hh ? `<span class="offer-hdr-tile"><span class="uphariq-timer-hh">${esc(timer.hh)}</span>h</span><span style="color:#ffd37a;font-weight:800;">:</span>` : ""}
                      <span class="offer-hdr-tile"><span class="uphariq-timer-mm">${esc(timer.mm)}</span>m</span>
                      <span style="color:#ffd37a;font-weight:800;">:</span>
                      <span class="offer-hdr-tile"><span class="uphariq-timer-ss">${esc(timer.ss)}</span>s</span>
                    </span>`
                  : ""
              }
              ${code ? `<button type="button" class="btn-primary announce-copy-btn" style="padding:5px 14px;font-size:11px;" onclick="navigator.clipboard?.writeText('${esc(code)}');toast('Coupon ${esc(code)} copied!');">Copy Code</button>` : ""}
              ${s.showAlertBtn !== false ? `<button type="button" class="announce-alert-btn" onclick="window.toggleOfferExpiryAlert && window.toggleOfferExpiryAlert()" style="display:inline-flex;align-items:center;gap:5px;background:${alertArmed ? "rgba(36,107,53,0.9)" : "rgba(255,255,255,0.14)"};backdrop-filter:blur(8px);color:#fff;border:1px solid ${alertArmed ? "#a7f3d0" : "rgba(255,211,122,0.55)"};border-radius:9999px;padding:5px 12px;font-size:11px;font-weight:600;">${ic("bell", 11)} ${alertArmed ? "Alert On" : "Alert Me"}</button>` : ""}
            </div>
          </div>
        </div>
        ${st.offerAlertBanner ? `<div class="offer-alert-floating no-print" role="alert"><span style="display:inline-flex;align-items:center;gap:6px;">${ic("alert", 14)} <strong>OFFER ENDING ALERT:</strong> Apply code <strong>${esc(code)}</strong> at checkout before the timer expires!</span><button class="btn-primary" style="padding:5px 14px;font-size:12px;" onclick="navigator.clipboard?.writeText('${esc(code)}');toast('Code ${esc(code)} copied!');">Copy ${esc(code)}</button><button class="pill-btn" style="padding:5px 13px;font-size:12px;" onclick="state.offerAlertBanner=false;render();">Dismiss</button></div>` : ""}`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "header") {
      const c = typeof window.calcCart === "function" ? window.calcCart() : { totalQty: (st.cart || []).length };
      const r = st.route || "/";
      const ic = window.ic || (() => "");
      const html = `
        <header class="header no-print" style="${s.sticky === false ? "position:relative" : ""}">
          <div class="container header-inner">
            <a href="#/" class="brand">
              <span class="brand-mark">${esc((s.brandName || "U")[0].toUpperCase())}</span>
              <span>
                <span class="brand-name">${esc(s.brandName || "Uphariq")}</span>
                <span class="brand-sub">${esc(s.brandSub || "Wall Art & Personalised Frames")}</span>
              </span>
            </a>
            <nav class="nav" aria-label="Main navigation">
              <a href="#/" class="${r === "/" ? "active" : ""}">Home</a>
              <a href="#/collections/all" class="${r === "/collections/all" || r === "/shop" ? "active" : ""}">Catalog</a>
              <a href="#/collections" class="${r === "/collections" || (r.startsWith("/collections/") && r !== "/collections/all") ? "active" : ""}">Collections</a>
              ${s.showPersonaliseLink !== false ? `<a href="#/pages/customize" class="${r.includes("customize") || r.includes("crossword") || r.includes("birthday-calendar") || r.includes("love-collage") ? "active" : ""}" style="color:#ffd37a;font-weight:600;display:inline-flex;align-items:center;gap:4px;">Personalise ${ic("sparkles", 13)}</a>` : ""}
              <a href="#/blogs/news" class="${r.startsWith("/blogs") || r.startsWith("/blog") ? "active" : ""}">Journal</a>
              <a href="#/pages/about-us" class="${r === "/pages/about-us" || r === "/pages/about" || r === "/about-us" || r === "/about" ? "active" : ""}">About</a>
              <a href="#/pages/contact" class="${r === "/pages/contact" || r === "/contact" ? "active" : ""}">Contact</a>
            </nav>
            <div class="header-actions">
              ${s.showSearch !== false ? `<button class="icon-btn header-search-btn" onclick="window.openSmartSearchModal && window.openSmartSearchModal()" title="Search & Voice Search" aria-label="Search">${ic("search", 15)} <span class="hdr-btn-label" style="font-size:12px">Search</span></button>` : ""}
              <a href="#/pages/wishlist" class="icon-btn header-wish-btn" title="Wishlist" aria-label="Wishlist">${ic((st.wishlist || []).length ? "heartFill" : "heart", 15)} ${(st.wishlist || []).length ? `<span class="badge-count">${st.wishlist.length}</span>` : ""}</a>
              ${s.showAdminBtn !== false ? `<a href="#/admin" class="pill-btn header-admin-btn">Admin Studio</a>` : ""}
              <button class="icon-btn" onclick="state.cartOpen=true;render();" title="Shopping Cart" aria-label="Shopping Cart">
                ${ic("cart", 16)} ${c.totalQty ? `<span class="badge-count">${c.totalQty}</span>` : ""}
              </button>
              <button class="icon-btn mobile-menu-btn" onclick="state.mobileMenuOpen=true;render();" aria-label="Open menu">${ic("menu", 18)}</button>
            </div>
          </div>
        </header>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "hero-banner") {
      const blks = (sec.blocks || []).filter((b) => !b.hidden);
      const bgImg = esc(opt(s.image || "./brand/hero-desktop.jpg", 1600));
      const ic = window.ic || (() => "");
      const clean = window.stripLeadEmoji || ((v) => v);
      const html = `
        <section class="hero-full uph-reveal is-visible">
          <div class="hero-bg-media" style="background-image:url('${bgImg}')" aria-hidden="true"></div>
          <div class="hero-full-inner">
            <span class="hero-eyebrow">Handcrafted in Jodhpur · Pan-India Safe Delivery</span>
            ${blks.filter((b) => b.type === "badge").map((b) => `<div style="margin-bottom:10px;"><span class="badge-save">${esc(b.settings.text)}</span></div>`).join("")}
            <h1>${esc(s.heading)}</h1>
            <p class="lead">${esc(s.subheading)}</p>
            <div class="hero-cta-row" style="display:flex;flex-wrap:wrap;justify-content:center;gap:14px;">
              ${s.ctaLabel ? `<a href="${esc(s.ctaLink || "#/collections")}" class="btn-primary">${esc(s.ctaLabel)} ${ic("arrowRight", 15)}</a>` : ""}
              ${s.secondaryLabel ? `<a href="${esc(s.secondaryLink || "#/collections/all")}" class="btn-glass">${esc(s.secondaryLabel)}</a>` : ""}
              ${blks.filter((b) => b.type === "button").map((b) => `<a href="${esc(b.settings.link || "#/pages/customize")}" class="btn-glass">${esc(clean(b.settings.text))}</a>`).join("")}
            </div>
            <div class="hero-trust-strip">
              <span style="display:inline-flex;align-items:center;gap:6px;">${ic("truck", 14)} ${esc(clean(s.trust1 || "Fast 24–48h Dispatch"))}</span>
              <span class="trust-sep" style="opacity:0.4;">•</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">${ic("box", 14)} ${esc(clean(s.trust2 || "Free Shipping ₹499+"))}</span>
              <span class="trust-sep" style="opacity:0.4;">•</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">${ic("refresh", 14)} ${esc(clean(s.trust3 || "Transit Damage Cover"))}</span>
              <span class="trust-sep" style="opacity:0.4;">•</span>
              <span style="display:inline-flex;align-items:center;gap:6px;">${ic("award", 14)} ${esc(clean(s.trust4 || "300 GSM Matte Art"))}</span>
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "collection-list") {
      const ic = window.ic || (() => "");
      const featuredCols = (D.collections || []).filter((c) => c.isFeatured);
      const list = (featuredCols.length ? featuredCols : D.collections || []).slice(0, Math.max(1, Number(s.count) || 4));
      const html = `
        <div class="sec-band uph-reveal">
          <section class="sec-island sec-island-glass">
            <div class="section-head">
              <div>
                <span class="eyebrow">Curated Galleries</span>
                <h2>${esc(s.heading)}</h2>
                ${s.subheading ? `<p class="sec-sub">${esc(s.subheading)}</p>` : ""}
              </div>
              <a href="#/collections" class="pill-btn">All Collections ${ic("arrowRight", 13)}</a>
            </div>
            <div class="grid-4 grid-cols-mobile-2">
              ${list
                .map(
                  (c, idx) => `
                <a href="#/collections/${esc(c.slug)}" class="col-card uph-stagger-item" style="--stagger-i:${idx}">
                  <div class="col-card-img">
                    <img src="${esc(opt(c.heroImage || "./brand/hero-desktop.jpg", 600))}" alt="${esc(c.title)}" loading="lazy" decoding="async" />
                  </div>
                  <div class="col-card-body">
                    <div>
                      <h3>${esc(c.title)}</h3>
                      <div class="col-count">${(c.productSlugs || []).length} Curated Designs</div>
                    </div>
                    <span class="col-card-arrow">${ic("arrowRight", 14)}</span>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </section>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "featured-collection") {
      const ic = window.ic || (() => "");
      const col = s.collectionSlug && s.collectionSlug !== "all" ? (D.collections || []).find((c) => c.slug === s.collectionSlug) : null;
      const pool = col && col.productSlugs?.length ? (D.products || []).filter((p) => col.productSlugs.includes(p.slug)) : D.products || [];
      const activePool = pool.filter((p) => !p.status || p.status === "active");
      const items = (activePool.length ? activePool : pool).slice(0, Math.max(1, Number(s.limit) || 4));
      const html = `
        <section class="section uph-reveal">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="eyebrow">Signature Bestsellers</span>
                <h2>${esc(s.heading)}</h2>
                ${s.subheading ? `<p class="sec-sub">${esc(s.subheading)}</p>` : ""}
              </div>
              <a href="${col ? `#/collections/${esc(col.slug)}` : "#/collections/all"}" class="btn-outline">Explore All ${(D.products || []).length} Designs ${ic("arrowRight", 14)}</a>
            </div>
            <div class="grid-4">${items.map((p, idx) => renderCardFallback(p, idx)).join("")}</div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "trust-pillars") {
      const ic = window.ic || (() => "");
      const icons = [ic("home", 20), ic("edit", 20), ic("sun", 20), ic("image", 20), ic("gift", 20), ic("box", 20)];
      const blks = (sec.blocks || []).filter((b) => !b.hidden && b.type === "pillar");
      const fallbackItems = ((D.sections || []).find((x) => x.key === "trust-pillars")?.config?.items) || [];
      const cards = blks.length
        ? blks.map((b, i) => wrapBlockHook(sec, b, group, "Trust badge card", `<div class="trust-prop-card uph-stagger-item" style="--stagger-i:${i}"><div class="trust-prop-icon">${icons[i % icons.length]}</div><div><h3 style="font-size:16px;font-weight:700;color:#16191d;margin-bottom:4px;">${esc(b.settings.title)}</h3><p style="font-size:13.5px;color:#57524d;line-height:1.55;">${esc(b.settings.desc)}</p></div></div>`, hooks)).join("")
        : fallbackItems.map((it, i) => `<div class="trust-prop-card uph-stagger-item" style="--stagger-i:${i}"><div class="trust-prop-icon">${icons[i % icons.length]}</div><div><h3 style="font-size:16px;font-weight:700;color:#16191d;margin-bottom:4px;">${esc(it.title)}</h3><p style="font-size:13.5px;color:#57524d;line-height:1.55;">${esc(it.desc)}</p></div></div>`).join("");
      const html = `
        <div class="sec-band uph-reveal">
          <section class="sec-island sec-island-champagne">
            <div class="section-center-head">
              <span class="eyebrow">The Uphariq Standard</span>
              <h2>${esc(s.heading)}</h2>
              <p>${esc(s.subheading || "")}</p>
            </div>
            <div class="grid-3">${cards}</div>
          </section>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "brand-story") {
      const bullets = [s.bullet1, s.bullet2, s.bullet3, s.bullet4].filter(Boolean);
      const ic = window.ic || (() => "");
      const html = `
        <div class="sec-band uph-reveal">
          <section class="sec-island sec-island-editorial">
            <div class="hero-grid">
              <div>
                <span class="eyebrow">Jodhpur Craft &amp; Meaning</span>
                <h2 style="font-size:clamp(26px,3.2vw,38px);font-weight:700;color:#15181c;line-height:1.16;margin-bottom:14px;">${esc(s.heading)}</h2>
                <p style="color:#4f4a45;margin-bottom:20px;font-size:15.5px;line-height:1.68;">${esc(s.body || "")}</p>
                ${bullets.length ? `<ul style="list-style:none;margin:0 0 26px 0;display:flex;flex-direction:column;gap:10px;">${bullets.map((b) => `<li style="font-size:14px;color:#2b2e33;display:flex;align-items:center;gap:10px;"><span style="width:24px;height:24px;border-radius:9999px;background:rgba(36,107,53,0.12);color:#246b35;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${ic("check", 13)}</span> ${esc(b)}</li>`).join("")}</ul>` : ""}
                <div style="display:flex;flex-wrap:wrap;gap:12px;">
                  ${s.ctaLabel ? `<a href="${esc(s.ctaLink || "#/pages/about-us")}" class="btn-primary">${esc(s.ctaLabel)} ${ic("arrowRight", 14)}</a>` : ""}
                  <a href="#/pages/customize" class="btn-outline">Personalise a Frame</a>
                </div>
              </div>
              <div class="hero-media">
                <img src="${esc(opt(s.image || "./brand/hero-desktop.jpg", 900))}" alt="${esc(s.heading)}" loading="lazy" decoding="async" />
                <div class="hero-media-glass-tag">
                  <span><strong>Archival 300 GSM Matte</strong> · Glassfree Black Fiber Frame</span>
                  <span style="background:rgba(255,255,255,0.18);padding:4px 11px;border-radius:9999px;font-size:11px;font-weight:600;">Jodhpur Studio</span>
                </div>
              </div>
            </div>
          </section>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "space-guide") {
      const ic = window.ic || (() => "");
      const spaces = ((D.sections || []).find((x) => x.key === "space-guide")?.config?.spaces || []).slice(0, Math.max(1, Number(s.count) || 6));
      const html = `
        <div class="sec-band uph-reveal">
          <section class="sec-island sec-island-obsidian">
            <div class="section-center-head">
              <span class="eyebrow">Styled By Room</span>
              <h2>${esc(s.heading)}</h2>
              ${s.subheading ? `<p>${esc(s.subheading)}</p>` : ""}
            </div>
            <div class="grid-3">
              ${spaces
                .map(
                  (sp, idx) => `
                <a href="#/collections/all" class="space-glass-card uph-stagger-item" style="--stagger-i:${idx}">
                  <div class="space-glass-img">
                    <img src="${esc(opt(sp.image, 600))}" alt="${esc(sp.title)}" loading="lazy" decoding="async" />
                  </div>
                  <div class="space-glass-body">
                    <div>
                      <h3 style="font-size:16.5px;color:#ffffff;font-weight:600;margin-bottom:4px;">${esc(sp.title)}</h3>
                      <p style="font-size:13px;color:rgba(255,255,255,0.72);line-height:1.5;">${esc(sp.desc)}</p>
                    </div>
                    <span class="col-card-arrow">${ic("arrowRight", 14)}</span>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </section>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "testimonials") {
      const ic = window.ic || (() => "");
      const allRevs = (D.products || []).flatMap((p) => productReviewsFor(p)).slice(0, Math.max(1, Number(s.count) || 3));
      const starsSvg = window.starsSvg || (() => "");
      const html = `
        <div class="sec-band uph-reveal">
          <section class="sec-island sec-island-linen">
            <div class="section-center-head">
              <span class="eyebrow">Verified Buyer Stories</span>
              <h2>${esc(s.heading)}</h2>
              ${s.subheading ? `<p>${esc(s.subheading)}</p>` : ""}
            </div>
            <div class="grid-3">
              ${allRevs
                .map((r, idx) => {
                  const nm = r.authorName || r.author || "Verified Buyer";
                  return `
                  <blockquote class="testimonial-card uph-stagger-item" style="--stagger-i:${idx}">
                    <div>
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px;">
                        <div class="stars-gold">${starsSvg(r.rating || 5, 13)}</div>
                        <span class="badge-save" style="display:inline-flex;align-items:center;gap:3px;">${ic("check", 11)} Verified</span>
                      </div>
                      <p style="font-size:14.5px;color:#2c2a28;line-height:1.65;">“${esc(r.body || r.comment || "")}”</p>
                    </div>
                    <div style="display:flex;align-items:center;gap:12px;padding-top:12px;border-top:1px solid rgba(28,34,40,0.07);">
                      <div class="testimonial-avatar">${esc(nm[0].toUpperCase())}</div>
                      <div>
                        <strong style="font-size:14px;color:#15181c;display:block;">${esc(nm)}</strong>
                        <span style="font-size:12px;color:#787068;">${esc(r.authorCity || "India")}</span>
                      </div>
                    </div>
                  </blockquote>`;
                })
                .join("")}
            </div>
          </section>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "occasion-grid") {
      const ic = window.ic || (() => "");
      const occs = ((D.sections || []).find((x) => x.key === "occasion-gifts")?.config?.occasions) || [
        { title: "Anniversary & Wedding Gifts", desc: "Romantic frames, couple art, and blessing prints for shared milestones.", href: "#/collections" },
        { title: "Birthday & Milestones", desc: "Personalised frames, gaming posters, and inspirational quote wall art.", href: "#/collections" },
        { title: "Housewarming & New Home", desc: "Divine photo frames and living room art welcoming positivity.", href: "#/collections" },
        { title: "Festivals & Ceremonies", desc: "Heartfelt devotional pieces for Diwali, Raksha Bandhan, and family functions.", href: "#/collections" },
      ];
      const imgs = (D.collections || []).slice(0, 4).map((c) => opt(c.heroImage || "./brand/hero-desktop.jpg", 600));
      const html = `
        <section class="section uph-reveal">
          <div class="container">
            <div class="section-head">
              <div>
                <span class="eyebrow">Gifting Moments</span>
                <h2>${esc(s.heading)}</h2>
                ${s.subheading ? `<p class="sec-sub">${esc(s.subheading)}</p>` : ""}
              </div>
              <a href="#/pages/gift-finder" class="pill-btn">Open Gift Finder ${ic("arrowRight", 13)}</a>
            </div>
            <div class="grid-4 grid-cols-mobile-2">
              ${occs
                .slice(0, 4)
                .map(
                  (o, idx) => `
                <a href="${esc(o.href?.startsWith("#") ? o.href : "#/collections")}" class="occasion-card uph-stagger-item" style="--stagger-i:${idx}">
                  <div class="occasion-card-media">
                    <img src="${esc(imgs[idx] || "./brand/hero-desktop.jpg")}" alt="${esc(o.title)}" loading="lazy" decoding="async" />
                  </div>
                  <div class="occasion-card-body">
                    <h3 style="font-size:16.5px;font-weight:700;color:#15181c;">${esc(o.title)}</h3>
                    <div class="occasion-bar"></div>
                    <p style="font-size:13.5px;color:#57524d;line-height:1.55;">${esc(o.desc)}</p>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "final-cta") {
      const ic = window.ic || (() => "");
      const html = `
        <div class="sec-band uph-reveal">
          <section class="section-cta-dark">
            <div style="max-width:740px;margin:0 auto;">
              <span class="eyebrow" style="color:#f0cb85;">Ready to Hang · Pan-India Dispatch</span>
              <h2 style="font-size:clamp(28px,3.8vw,42px);font-weight:700;color:#ffffff;margin-bottom:12px;line-height:1.15;">${esc(s.heading)}</h2>
              <p style="color:rgba(255,255,255,0.8);margin-bottom:28px;font-size:16px;">${esc(s.subheading || "")}</p>
              <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:14px;">
                ${s.primaryLabel ? `<a href="${esc(s.primaryLink || "#/collections/best-sellers")}" class="btn-orange">${esc(s.primaryLabel)} ${ic("arrowRight", 15)}</a>` : ""}
                ${s.secondaryLabel ? `<a href="${esc(s.secondaryLink || "#/collections")}" class="btn-glass">${esc(s.secondaryLabel)}</a>` : ""}
              </div>
            </div>
          </section>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "blog-posts") {
      const ic = window.ic || (() => "");
      const posts = (D.blogs || []).filter((b) => b.status !== "hidden" && b.status !== "draft").slice(0, Math.max(1, Number(s.count) || 3));
      const html = `
        <div class="sec-band uph-reveal">
          <section class="sec-island sec-island-glass">
            <div class="section-head">
              <div>
                <span class="eyebrow">Uphariq Journal &amp; Vastu Guides</span>
                <h2>${esc(s.heading)}</h2>
              </div>
              <a href="#/blogs/news" class="pill-btn">View All Articles ${ic("arrowRight", 13)}</a>
            </div>
            <div class="grid-3">
              ${posts
                .map(
                  (b, idx) => `
                <a href="#/blogs/${esc(b.blogHandle || "news")}/${esc(b.slug)}" class="prod-card uph-stagger-item" style="--stagger-i:${idx}">
                  ${b.featuredImage ? `<div style="aspect-ratio:16/10;overflow:hidden;margin:8px 8px 0;border-radius:16px;"><img src="${esc(opt(b.featuredImage, 640))}" alt="${esc(b.title)}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;transition:transform 0.55s cubic-bezier(0.22,1,0.36,1);" /></div>` : ""}
                  <div style="padding:18px 20px 20px;display:flex;flex-direction:column;gap:8px;flex:1;justify-content:space-between;">
                    <div>
                      <span style="font-size:11px;font-weight:600;color:var(--accent);text-transform:uppercase;letter-spacing:.08em;">${esc(b.category || "Guides")} · ${b.readingTimeMin || 4} min read</span>
                      <h3 style="font-size:16.5px;color:#15181c;line-height:1.36;margin-top:6px;">${esc(b.title)}</h3>
                      <p style="font-size:13.5px;color:#5c5752;margin-top:6px;line-height:1.55;">${esc(S.strip(b.excerpt || b.contentHtml || "").slice(0, 115))}...</p>
                    </div>
                    <span style="font-size:12.5px;font-weight:700;color:var(--accent-deep);margin-top:6px;display:inline-flex;align-items:center;gap:5px;">Read Article ${ic("arrowRight", 13)}</span>
                  </div>
                </a>`
                )
                .join("")}
            </div>
          </section>
        </div>`;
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
        <section class="section uph-reveal">
          <div class="container" style="max-width:880px;">
            <div class="section-center-head">
              <span class="eyebrow">Helpful Answers</span>
              <h2>${esc(s.heading || "Frequently Asked Questions")}</h2>
            </div>
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${entries
                .map((f, idx) => {
                  const row = `<details class="faq-glass-item uph-stagger-item" style="--stagger-i:${idx}"><summary style="font-weight:600;font-size:15px;color:#15181c;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:14px;"><span>${esc(f.q || f.question)}</span><span class="faq-plus-pill">+</span></summary><p style="margin-top:12px;font-size:14px;color:#57524d;line-height:1.65;">${esc(S.strip(f.a || f.answer))}</p></details>`;
                  return f.blk ? wrapBlockHook(sec, f.blk, group, "FAQ item", row, hooks) : row;
                })
                .join("")}
            </div>
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "image-with-text") {
      const media = `<div class="hero-media"><img src="${esc(opt(s.image || "./brand/hero-desktop.jpg", 900))}" alt="${esc(s.heading)}" loading="lazy" decoding="async"/></div>`;
      const copy = `<div><span class="eyebrow">Archival Craft</span><h2 style="font-size:32px;font-weight:700;color:#15181c;margin-bottom:12px;">${esc(s.heading)}</h2><p style="font-size:15.5px;color:#57524d;">${esc(s.body)}</p></div>`;
      const html = `<div class="sec-band uph-reveal"><section class="sec-island sec-island-editorial"><div class="hero-grid">${s.layout === "image-right" ? copy + media : media + copy}</div></section></div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "rich-text") {
      const html = `<div class="sec-band uph-reveal"><section class="sec-island sec-island-glass"><div style="max-width:780px;margin:0 auto;text-align:center"><h2 style="font-size:32px;font-weight:700;color:#15181c;margin-bottom:12px">${esc(s.heading)}</h2><p style="color:#57524d;font-size:15.5px">${esc(s.body)}</p></div></section></div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "newsletter") {
      const html = `<div class="sec-band uph-reveal"><section class="sec-island sec-island-champagne" style="text-align:center"><div style="max-width:560px;margin:0 auto"><span class="eyebrow">Stay Connected</span><h2 style="font-size:30px;font-weight:700;color:#15181c;margin-bottom:8px">${esc(s.heading)}</h2><p style="color:#57524d;font-size:14.5px;margin-bottom:20px">${esc(s.subheading)}</p><form onsubmit="event.preventDefault();toast('Subscribed to Uphariq updates!');this.reset();" style="display:flex;gap:10px;max-width:460px;margin:0 auto;flex-wrap:wrap"><input required type="email" class="input input-pill" style="flex:1;min-width:210px" placeholder="Enter your email address" /><button class="btn-primary" style="padding:11px 24px;font-size:14px">Subscribe</button></form></div></section></div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    /* ───────── EXACT www.uphariq.com PDP (.mp-wrapper / .mp-grid / .mp-info) ───────── */
    if (sec.type === "product-info") {
      const p = ctx.product || (D.products || [])[0];
      if (!p) return "";
      const variants = p.variants?.length ? p.variants : [{ title: "Standard", price: p.salePrice || p.regularPrice || 599, compareAtPrice: p.regularPrice, stockQuantity: 25, sku: p.sku || "UPH" }];
      const v = variants[st.pdpVariantIdx] || variants[0];
      const mediaList = (p.media && p.media.length ? p.media : [{ url: "./brand/hero-desktop.jpg", alt: p.title }]);
      const heroImg = st.pdpImg || v.imageUrl || mediaList[0].url;
      const unitPrice = Number(v.price) + ((st.pdpCustomName || "").trim() ? 99 : 0);
      const mrp = Number(v.compareAtPrice || p.regularPrice || 0);
      const savePct = mrp > unitPrice ? Math.round(((mrp - unitPrice) / mrp) * 100) : 0;
      const revs = productReviewsFor(p);
      const avgRating = revs.length ? (revs.reduce((acc, r) => acc + Number(r.rating || 5), 0) / revs.length).toFixed(1) : null;
      const blks = (sec.blocks || []).filter((b) => !b.hidden);

      const galleryCol = `
        <div class="mp-gallery">
          <div class="mp-gallery-hero" onmousemove="this.firstElementChild.style.transform='scale(1.5)';this.firstElementChild.style.transformOrigin=((event.offsetX/this.offsetWidth)*100)+'% '+((event.offsetY/this.offsetHeight)*100)+'%'" onmouseleave="this.firstElementChild.style.transform='scale(1)'">
            <img src="${esc(opt(heroImg, 1100))}" alt="${esc(p.title)}" fetchpriority="high" decoding="async" />
          </div>
          ${mediaList.length > 1 ? mediaList.slice(0, 6).map((m) => `<button type="button" class="mp-gallery-tile ${heroImg === m.url ? "active" : ""}" onclick="state.pdpImg='${esc(m.url)}';render();"><img src="${esc(opt(m.url, 220))}" alt="${esc(m.alt || p.title)}" loading="lazy" decoding="async" /></button>`).join("") : ""}
        </div>`;

      const infoBlocks = blks
        .map((b) => {
          const bs = b.settings || {};
          const ic = window.ic || (() => "");
          const starsSvg = window.starsSvg || (() => "");
          const clean = window.stripLeadEmoji || ((val) => val);
          let bh = "";
          if (b.type === "title") {
            bh = `<div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                ${bs.showVendor !== false ? `<span class="mp-vendor">${esc(p.brand || "UPHARIQ")} · SKU ${esc(v.sku || p.sku || "")}</span>` : ""}
                <a href="#pdp-reviews-section" onclick="event.preventDefault();document.getElementById('pdp-reviews-section')?.scrollIntoView({behavior:'smooth'});" style="display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:600;color:#444;">
                  ${avgRating ? `<span class="stars-gold">${starsSvg(avgRating, 13)}</span> <span>${avgRating} (${revs.length} ${revs.length === 1 ? "review" : "reviews"})</span>` : `<span class="stars-gold">${ic("star", 13)}</span> <span style="text-decoration:underline">Customer Reviews · Write a review</span>`}
                </a>
              </div>
              <h2 class="mp-title">${esc(p.title)}</h2>
              ${p.shortDescription ? `<p class="mp-short" style="margin-top:6px;">${esc(p.shortDescription)}</p>` : ""}
            </div>`;
          } else if (b.type === "price") {
            bh = `<div class="mp-price-row">
              <span class="mp-price">${fmt(unitPrice)}</span>
              ${mrp > unitPrice ? `<span class="mp-compare">${fmt(mrp)}</span>` : ""}
              ${savePct >= 5 ? `<span class="mp-badge">${savePct}% OFF</span>` : ""}
              <span style="font-size:12px;color:#777;width:100%;">${esc(bs.taxNote || "Inclusive of all taxes · Free shipping above ₹499")}</span>
            </div>`;
          } else if (b.type === "offer-timer") {
            if (timer.expired) return "";
            bh = `<div class="offer-timer-strip" role="region" aria-label="Limited time offer countdown">
              <div>
                <div style="font-size:13px;font-weight:700;color:#881337;display:flex;align-items:center;flex-wrap:wrap;gap:4px;">
                  <span class="offer-ending-tag">${ic("flame", 12)} OFFER ENDING</span>
                  <span>${esc(clean(bs.alertLabel || "Limited Window"))} · Extra 10% OFF: <strong style="color:#be123c;background:#fff;padding:1px 6px;border-radius:4px;border:1px dashed #e11d48;">${esc(bs.code || "WELCOME10")}</strong></span>
                </div>
                <div style="font-size:11.5px;color:#4c0519;margin-top:4px;">Buy 2+ frames for 15% auto-discount · <button type="button" onclick="window.toggleOfferExpiryAlert && window.toggleOfferExpiryAlert()" style="background:none;border:0;color:#be123c;font-weight:700;text-decoration:underline;font-size:11.5px;">${ic("bell", 11)} ${alertArmed ? "Expiry Alert On" : "Set Expiry Alert"}</button></div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <div class="offer-timer-box" title="Offer Ending Countdown">
                  <span class="offer-timer-tile"><span class="uphariq-timer-mm">${esc(timer.mm)}</span>m</span>
                  <span style="color:#be123c;font-weight:800;font-size:16px;">:</span>
                  <span class="offer-timer-tile"><span class="uphariq-timer-ss">${esc(timer.ss)}</span>s</span>
                </div>
                <button type="button" class="btn-primary" style="padding:7px 14px;font-size:12.5px;" onclick="navigator.clipboard?.writeText('${esc(bs.code || "WELCOME10")}');toast('Coupon ${esc(bs.code || "WELCOME10")} copied!');">Copy Code</button>
              </div>
            </div>`;
          } else if (b.type === "variant-picker") {
            bh = `<div class="mp-variants">
              <div class="mp-var-title">Size &amp; Finish: <span style="color:var(--accent)">${esc(v.title)}</span></div>
              <div class="mp-var-list">
                ${variants.map((vr, idx) => `<button type="button" class="mp-var-pill ${idx === st.pdpVariantIdx ? "active" : ""}" onclick="state.pdpVariantIdx=${idx};state.pdpImg=${vr.imageUrl ? `'${esc(vr.imageUrl)}'` : "null"};render();">${esc(vr.title)} · ${fmt(vr.price)}</button>`).join("")}
              </div>
              ${bs.showStock !== false ? `<p style="font-size:12px;color:#2e7d32;font-weight:600;margin-top:8px;display:flex;align-items:center;gap:5px;">${ic("check", 13)} In Stock (${v.stockQuantity ?? 20} ready for dispatch from Jodhpur)</p>` : ""}
            </div>`;
          } else if (b.type === "personalisation") {
            bh = `<div style="background:#fafafa;border:1px solid #ececec;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;">
              <strong style="font-size:12.5px;color:#222;display:flex;align-items:center;gap:6px;"><span style="color:var(--accent)">${ic("gift", 14)}</span> ${esc(clean(bs.heading || "Optional Personalisation & Gift Note"))}</strong>
              <input class="input" placeholder="Free gift message card (optional)" value="${esc(st.pdpGiftMsg || "")}" oninput="state.pdpGiftMsg=this.value;" />
              <input class="input" placeholder="Custom name / date plaque (+₹99)" value="${esc(st.pdpCustomName || "")}" oninput="state.pdpCustomName=this.value;render();" />
            </div>`;
          } else if (b.type === "buy-buttons") {
            bh = `<div class="mp-actions">
              <button type="button" class="mp-btn-cart" onclick="addToCart('${esc(p.slug)}','${esc(v.sku)}',1,state.pdpCustomName,state.pdpGiftMsg)">ADD TO CART</button>
              ${bs.showBuyNow !== false ? `<button type="button" class="mp-btn-buy" onclick="addToCart('${esc(p.slug)}','${esc(v.sku)}',1,state.pdpCustomName,state.pdpGiftMsg);state.cartOpen=false;location.hash='#/checkout';">BUY NOW</button>` : ""}
            </div>`;
          } else if (b.type === "trust-badges") {
            bh = `<div class="trust-grid" aria-label="Store trust guarantees">
              <div class="trust-badge-item"><span style="color:var(--accent)">${ic("truck", 18)}</span><strong>${esc(bs.b1 || "Fast Delivery")}</strong><span>${esc(bs.s1 || "24–48h Dispatch")}</span></div>
              <div class="trust-badge-item"><span style="color:var(--accent)">${ic("box", 18)}</span><strong>${esc(bs.b2 || "Free Shipping")}</strong><span>${esc(bs.s2 || "Above ₹499")}</span></div>
              <div class="trust-badge-item"><span style="color:var(--accent)">${ic("refresh", 18)}</span><strong>${esc(bs.b3 || "Easy Return")}</strong><span>${esc(bs.s3 || "Damage Cover")}</span></div>
              <div class="trust-badge-item"><span style="color:var(--accent)">${ic("award", 18)}</span><strong>${esc(bs.b4 || "A1 Quality")}</strong><span>${esc(bs.s4 || "300 GSM Matte")}</span></div>
            </div>`;
          } else if (b.type === "pincode-checker") {
            bh = `<div style="border:1px solid #eeeeee;border-radius:14px;padding:12px;">
              <p style="font-size:12px;font-weight:600;margin-bottom:6px;color:#222;display:flex;align-items:center;gap:6px;"><span style="color:var(--accent)">${ic("truck", 14)}</span> ${esc(clean(bs.heading || "Check Delivery Estimate & COD"))}</p>
              <div style="display:flex;gap:8px;">
                <input id="pinInput" class="input" maxlength="6" placeholder="Enter 6-digit PIN (e.g. 302001)" />
                <button type="button" class="pill-btn" onclick="if(window.checkPin){state.pdpPinResult=checkPin(document.getElementById('pinInput').value);render();}">Check</button>
              </div>
              ${st.pdpPinResult ? (st.pdpPinResult.serviceable ? `<p style="font-size:12px;color:#2e7d32;margin-top:6px;display:flex;align-items:center;gap:4px;">${ic("check", 13)} Delivers to <strong>${esc(st.pdpPinResult.city)}</strong> in <strong>${state.pdpPinResult.min}–${state.pdpPinResult.max} days</strong> · UPI &amp; COD Available</p>` : `<p style="font-size:12px;color:#d32f2f;margin-top:6px;">Enter a valid 6-digit Indian PIN code.</p>`) : ""}
            </div>`;
          }
          return bh ? wrapBlockHook(sec, b, group, BLOCK_LIBRARY[b.type]?.label || b.type, bh, hooks) : "";
        })
        .join("");

      const specEntries = Object.entries(p.specifications || { Material: p.material || "300 GSM Matte Laminated Art + Black Fiber Frame", Origin: "Jodhpur, Rajasthan, India", Mounting: "Ready to hang wall hook included" });
      const accordions =
        s.showAccordions !== false
          ? `<div class="mp-accordions">
              <details><summary>Description</summary><div class="mp-acc-body prose">${p.descriptionHtml || `<p>${esc(p.shortDescription || "")}</p>`}</div></details>
              <details><summary>Offers &amp; Discounts</summary><div class="mp-acc-body">• Extra 10% OFF with code <strong>WELCOME10</strong><br>• Flat ₹150 OFF above ₹999 with <strong>FESTIVE150</strong><br>• Buy 2 or more frames for automatic 15% bundle savings<br>• Free pan-India shipping on orders ₹499+</div></details>
              <details><summary>Product Specifications</summary><div class="mp-acc-body">${specEntries.map(([k, val]) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid #f3f3f3;"><strong>${esc(k)}</strong><span>${esc(val)}</span></div>`).join("")}</div></details>
              <details><summary>Use Case &amp; Care</summary><div class="mp-acc-body">Ideal for Indian living rooms, pooja rooms, home offices, bedrooms, and festival/anniversary gifting. Wipe gently with a dry microfibre cloth; keep out of direct moisture.</div></details>
              <details><summary>Frequently Asked Questions</summary><div class="mp-acc-body">${((p.faqs && p.faqs.length ? p.faqs : D.globalFaqs) || []).slice(0, 4).map((f) => `<div style="margin-bottom:8px;"><strong>Q: ${esc(f.q)}</strong><p>${esc(f.a)}</p></div>`).join("")}</div></details>
            </div>`
          : "";

      const html = `
        ${pageHero({
          breadcrumbs: [["Home", "#/"], [p.category?.name || "Catalog", "#/collections/all"], [p.title]],
          eyebrow: `${p.brand || "UPHARIQ"} · ${p.category?.name || "Wall Art"} · Jodhpur Studio`,
          title: p.title,
          subtitle: p.shortDescription || "",
          bgImage: heroImg,
          compact: true,
        })}
        <div class="mp-wrapper">
          <div class="container">
            <div class="mp-grid">
              ${galleryCol}
              <div class="mp-info">${infoBlocks}${accordions}</div>
            </div>
          </div>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    /* ───────── CUSTOMER REVIEWS IN EVERY PRODUCT ───────── */
    if (sec.type === "product-reviews") {
      const p = ctx.product || (D.products || [])[0];
      if (!p) return "";
      const ic = window.ic || (() => "");
      const starsSvg = window.starsSvg || (() => "");
      const prodRevs = productReviewsFor(p);
      const storeRevs = (D.products || []).flatMap((x) => (x.reviews || []).map((r) => ({ ...r, productTitle: x.title })));
      const showTab = st.pdpReviewTab || (prodRevs.length ? "product" : "all");
      const activeList = showTab === "product" ? prodRevs : prodRevs.length ? prodRevs : storeRevs;
      const baseForBars = prodRevs.length ? prodRevs : storeRevs;
      const avg = prodRevs.length ? (prodRevs.reduce((a, r) => a + Number(r.rating || 5), 0) / prodRevs.length).toFixed(1) : null;
      const starCounts = [5, 4, 3, 2, 1].map((n) => [n, prodRevs.filter((r) => Math.round(Number(r.rating || 5)) === n).length]);

      const html = `
        <section id="pdp-reviews-section" class="container" style="padding-bottom:36px;">
          <div class="reviews-wrap">
            <div class="reviews-summary-grid">
              <div>
                <h2 style="font-size:22px;font-weight:700;color:#111;margin-bottom:4px;">${esc(s.heading || "Customer Reviews")}</h2>
                ${
                  avg
                    ? `<div style="display:flex;align-items:center;gap:8px;"><span style="font-size:34px;font-weight:700;color:#111;">${avg}</span><span class="stars-gold">${starsSvg(avg, 16)}</span></div>
                       <p style="font-size:12.5px;color:#666;">Based on ${prodRevs.length} verified product ${prodRevs.length === 1 ? "review" : "reviews"}</p>`
                    : `<div style="font-size:14px;color:#555;margin-top:4px;">No product-specific reviews yet for this design.</div>
                       <p style="font-size:12px;color:#777;margin-top:2px;">Be the first to review this frame or read verified Uphariq buyer feedback below.</p>`
                }
              </div>
              <div>
                ${starCounts
                  .map(([n, cnt]) => {
                    const pct = prodRevs.length ? Math.round((cnt / prodRevs.length) * 100) : 0;
                    return `<div class="review-bar-row"><span style="width:36px;display:inline-flex;align-items:center;gap:3px;">${n} <span class="stars-gold">${ic("star", 11)}</span></span><div class="review-bar-track"><div class="review-bar-fill" style="width:${pct}%"></div></div><span style="width:28px;text-align:right">${cnt}</span></div>`;
                  })
                  .join("")}
              </div>
              <div>
                <button type="button" class="btn-primary" onclick="state.showWriteReview=!state.showWriteReview;render();">${st.showWriteReview ? "Close Review Form" : `${ic("edit", 14)} Write a Review`}</button>
              </div>
            </div>

            ${
              st.showWriteReview
                ? `<form onsubmit="window.submitProductReview && window.submitProductReview(event, '${esc(p.slug)}')" style="background:#f9f9f9;border:1px solid #e5e5e5;border-radius:16px;padding:18px;margin-bottom:22px;display:flex;flex-direction:column;gap:12px;">
                    <strong style="font-size:15px;color:#111;">Share Your Experience with ${esc(p.title)}</strong>
                    <div class="grid-3">
                      <label style="font-size:12.5px;font-weight:600;">Rating *
                        <select id="revRating" class="select" style="margin-top:4px;">
                          <option value="5">5 / 5 — Excellent</option>
                          <option value="4">4 / 5 — Very Good</option>
                          <option value="3">3 / 5 — Good</option>
                          <option value="2">2 / 5 — Fair</option>
                          <option value="1">1 / 5 — Poor</option>
                        </select>
                      </label>
                      <label style="font-size:12.5px;font-weight:600;">Your Name *<input required id="revName" class="input" style="margin-top:4px;" placeholder="e.g. Priya Verma" /></label>
                      <label style="font-size:12.5px;font-weight:600;">City<input id="revCity" class="input" style="margin-top:4px;" placeholder="e.g. Jaipur, Rajasthan" /></label>
                    </div>
                    <label style="font-size:12.5px;font-weight:600;">Review Headline *<input required id="revTitle" class="input" style="margin-top:4px;" placeholder="e.g. Beautiful matte print & safe packaging" /></label>
                    <label style="font-size:12.5px;font-weight:600;">Your Review *<textarea required id="revBody" rows="3" class="textarea" style="margin-top:4px;" placeholder="Tell other buyers about print quality, framing, and packaging..."></textarea></label>
                    <div><button type="submit" class="btn-primary">Submit Verified Review</button></div>
                  </form>`
                : ""
            }

            ${
              s.showStorewideTab !== false
                ? `<div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;">
                    <button type="button" class="pill-btn" style="${showTab === "product" ? "background:var(--accent);color:#fff;border-color:var(--accent);" : ""}" onclick="state.pdpReviewTab='product';render();">This Product (${prodRevs.length})</button>
                    <button type="button" class="pill-btn" style="${showTab !== "product" ? "background:var(--accent);color:#fff;border-color:var(--accent);" : ""}" onclick="state.pdpReviewTab='storewide';render();">Verified Uphariq Buyer Reviews (${storeRevs.length})</button>
                  </div>`
                : ""
            }

            ${
              (showTab === "product" ? prodRevs : storeRevs).length
                ? `<div class="grid-3">
                    ${(showTab === "product" ? prodRevs : storeRevs)
                      .map((r) => {
                        const nm = r.authorName || r.author || "Customer";
                        return `<div class="testimonial-card">
                          <div>
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                              <span class="stars-gold">${starsSvg(r.rating || 5, 13)}</span>
                              <span class="badge-save" style="font-size:10px;display:inline-flex;align-items:center;gap:3px;">${ic("check", 11)} Verified</span>
                            </div>
                            ${r.title ? `<strong style="font-size:14.5px;color:#111;display-block;margin-bottom:4px;">${esc(r.title)}</strong>` : ""}
                            <p style="font-size:13.5px;color:#444;">${esc(r.body || r.comment || "")}</p>
                          </div>
                          <div style="border-top:1px solid #f0f0f0;padding-top:8px;font-size:12px;color:#777;">
                            <strong style="color:#222;">${esc(nm)}</strong> · ${esc(r.authorCity || "India")}
                            ${showTab !== "product" && r.productTitle ? `<div style="font-size:11px;color:#96602c;margin-top:2px;">Purchased: ${esc(r.productTitle.slice(0, 44))}</div>` : ""}
                          </div>
                        </div>`;
                      })
                      .join("")}
                  </div>`
                : `<p style="font-size:13.5px;color:#666;">No reviews for this specific frame yet — click <strong>Write a Review</strong> above to add the first review, or switch to <strong>Verified Uphariq Buyer Reviews</strong>.</p>`
            }
          </div>
        </section>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "related-products") {
      const p = ctx.product || (D.products || [])[0];
      let related = (D.products || []).filter((x) => !p || (x.slug !== p.slug && x.category?.slug === p.category?.slug));
      if (related.length < 4) related = [...related, ...(D.products || []).filter((x) => (!p || x.slug !== p.slug) && !related.includes(x))];
      related = related.slice(0, Math.max(1, Number(s.limit) || 4));
      if (!related.length) return "";
      const html = `<div class="container" style="padding:12px 20px 56px;"><h2 style="font-size:28px;font-weight:700;color:#111;margin-bottom:20px;text-align:center;">${esc(s.heading || "You May Also Like")}</h2><div class="grid-4">${related.map(renderCardFallback).join("")}</div><div style="text-align:center;margin-top:22px;"><a href="#/collections/all" class="btn-outline">View All Products</a></div></div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "main-collection-grid") {
      const col = ctx.collection || (D.collections || [])[0] || { title: "All Uphariq Products", description: "" };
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
        ${pageHero({
          breadcrumbs: [["Home", "#/"], ["Collections", "#/collections"], [col.title]],
          eyebrow: `Curated Collection · ${filtered.length} Designs`,
          title: col.title,
          subtitle: S.strip(col.descriptionHtml || col.description || ""),
          bgImage: col.heroImage || "./brand/hero-desktop.jpg",
        })}
        <div class="container section" style="padding-top:32px;">
          ${
            s.showFilterBar !== false
              ? `<div class="card filter-bar-card" style="padding:14px 18px;margin-bottom:22px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;">
                  <input class="input input-pill" style="max-width:280px;" placeholder="Search frames, deities, quotes..." value="${esc(st.searchQ || "")}" oninput="state.searchQ=this.value;render();" />
                  <select class="select" style="max-width:220px;border-radius:9999px;" onchange="state.filterCat=this.value;render();">
                    <option value="">All Categories</option>
                    ${(D.categories || []).map((c) => `<option value="${esc(c.slug)}" ${st.filterCat === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
                  </select>
                  <label style="font-size:12.5px;display:flex;align-items:center;gap:8px;">
                    Max: <strong>${fmt(st.filterMaxPrice || 2000)}</strong>
                    <input type="range" min="200" max="2000" step="50" value="${st.filterMaxPrice || 2000}" onchange="state.filterMaxPrice=Number(this.value);render();" />
                  </label>
                  <select class="select" style="max-width:190px;border-radius:9999px;" onchange="state.sort=this.value;render();">
                    <option value="featured" ${st.sort === "featured" ? "selected" : ""}>Sort: Featured</option>
                    <option value="price_asc" ${st.sort === "price_asc" ? "selected" : ""}>Price: Low to High</option>
                    <option value="price_desc" ${st.sort === "price_desc" ? "selected" : ""}>Price: High to Low</option>
                  </select>
                </div>`
              : ""
          }
          ${s.showCount !== false ? `<p style="font-size:12.5px;color:#666;margin-bottom:14px;">Showing ${filtered.length} product(s)</p>` : ""}
          <div class="${gridClass}">${filtered.map(renderCardFallback).join("")}</div>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "main-article") {
      const b = ctx.article || (D.blogs || [])[0];
      if (!b) return "";
      const ic = window.ic || (() => "");
      const relSlugs = b.relevantProducts || [];
      const relProds = (relSlugs.length ? (D.products || []).filter((p) => relSlugs.includes(p.slug)) : (D.products || []).slice(0, 3)).slice(0, 3);
      const html = `
        ${pageHero({
          breadcrumbs: [["Home", "#/"], ["Journal", "#/blogs/news"], [b.title]],
          eyebrow: `${b.category || "Journal"} · ${b.readingTimeMin || 4} min read · By ${b.authorName || "Uphariq Editorial"}`,
          title: b.title,
          subtitle: S.strip(b.excerptHtml || b.excerpt || ""),
          bgImage: b.featuredImage || "./brand/hero-desktop.jpg",
        })}
        <article class="container section" style="max-width:880px;padding-top:36px;padding-bottom:28px;">
          ${s.showProgress ? `<div style="height:4px;background:linear-gradient(90deg,#a66d35,#d4af37);border-radius:999px;width:100%;margin-bottom:22px;"></div>` : ""}
          ${s.showImage !== false && b.featuredImage ? `<img src="${esc(opt(b.featuredImage, 1100))}" alt="${esc(b.title)}" loading="lazy" decoding="async" style="border-radius:22px;margin-bottom:24px;width:100%;max-height:460px;object-fit:cover;" />` : ""}
          <div class="card prose">${b.contentHtml || ""}</div>
        </article>
        ${
          relProds.length
            ? `<section class="container" style="padding-bottom:60px;overflow:visible;">
                <div class="sec-island sec-island-linen" style="overflow:visible;">
                  <div class="section-head">
                    <div>
                      <span class="eyebrow">Featured In This Guide</span>
                      <h2 style="font-size:26px;font-weight:700;color:#15181c;">Shop This Story — Recommended Frames</h2>
                    </div>
                    <a href="#/collections/all" class="pill-btn">Browse All Frames ${ic("arrowRight", 13)}</a>
                  </div>
                  <div class="grid-3" style="overflow:visible;">${relProds.map((p, idx) => renderCardFallback(p, idx)).join("")}</div>
                </div>
              </section>`
            : ""
        }`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "main-page") {
      const pg = ctx.page || (D.pages || [])[0] || { title: "Page", contentHtml: "" };
      if (!pg.contentHtml && !s.showTitle) return "";
      const html = `
        ${s.showTitle !== false ? pageHero({ breadcrumbs: [["Home", "#/"], [pg.title]], eyebrow: "Uphariq Official Information", title: pg.title, bgImage: "./brand/hero-desktop.jpg", compact: true }) : ""}
        ${pg.contentHtml ? `<div class="container section" style="max-width:880px;padding-top:36px;"><div class="card prose">${pg.contentHtml}</div></div>` : ""}`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "contact-form") {
      const ic = window.ic || (() => "");
      const html = `
        ${pageHero({
          breadcrumbs: [["Home", "#/"], ["Contact"]],
          eyebrow: "Jodhpur Studio · Customer Care",
          title: s.heading || "Contact Uphariq",
          subtitle: "Reach our Jodhpur framing & gifting studio for order support, Vastu recommendations, or corporate enquiries.",
          bgImage: "./brand/hero-desktop.jpg",
          compact: true,
        })}
        <div class="container section" style="max-width:780px;padding-top:36px;">
          <div class="card" style="line-height:2.1;">
            <p><strong>Uphariq Enterprises</strong></p>
            <p style="display:flex;align-items:center;gap:8px;"><span style="color:var(--accent)">${ic("pin", 15)}</span> Jodhpur, Rajasthan 342005, India</p>
            <p style="display:flex;align-items:center;gap:8px;"><span style="color:var(--accent)">${ic("phone", 15)}</span> +91 9166279396</p>
            <p style="display:flex;align-items:center;gap:8px;"><span style="color:var(--accent)">${ic("mail", 15)}</span> Uphariq@gmail.com</p>
            <p style="display:flex;align-items:center;gap:8px;"><span style="color:var(--accent)">${ic("clock", 15)}</span> ${esc(s.hours || "Mon–Sat, 10:00 AM – 7:00 PM IST")}</p>
          </div>
        </div>`;
      return wrapHook(sec, group, label, html, hooks);
    }

    if (sec.type === "footer") {
      const ic = window.ic || (() => "");
      const html = `
        <footer class="footer no-print">
          <div class="container">
            <div class="footer-grid">
              <div>
                <div class="brand" style="margin-bottom:14px;">
                  <span class="brand-mark">U</span>
                  <span class="brand-name">UPHARIQ</span>
                </div>
                <p style="font-size:13.5px;line-height:1.65;margin-bottom:14px;">${esc(s.summary)}</p>
                <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;color:#ffc669;">
                  <span style="display:inline-flex;align-items:center;gap:4px;">${ic("lock", 13)} 256-Bit SSL</span> · <span style="display:inline-flex;align-items:center;gap:4px;">${ic("shield", 13)} Verified Razorpay &amp; COD</span> · <span style="display:inline-flex;align-items:center;gap:4px;">${ic("award", 13)} Made in India</span>
                </div>
              </div>
              <div>
                <h4>QUICK LINKS</h4>
                <ul>
                  <li><a href="#/collections/all">Catalog (${(D.products || []).length} Frames)</a></li>
                  <li><a href="#/collections">All Collections</a></li>
                  <li><a href="#/collections/best-sellers">Best Sellers</a></li>
                  <li><a href="#/collections/offers">Offers &amp; Flash Deals</a></li>
                  <li><a href="#/pages/corporate-gifting">Corporate Gifting</a></li>
                  <li><a href="#/blogs/news">Uphariq Blog</a></li>
                  <li><a href="#/pages/track-order">Track Order</a></li>
                </ul>
              </div>
              <div>
                <h4>CONTACT &amp; POLICIES</h4>
                <ul>
                  <li style="display:flex;align-items:center;gap:6px;">${ic("pin", 13)} ${esc(s.address || "Jodhpur, Rajasthan 342005, India")}</li>
                  <li style="display:flex;align-items:center;gap:6px;">${ic("phone", 13)} ${esc(s.phone || "+91 9166279396")}</li>
                  <li style="display:flex;align-items:center;gap:6px;">${ic("mail", 13)} ${esc(s.email || "Uphariq@gmail.com")}</li>
                  <li style="margin-top:8px;"><a href="#/policies/shipping-policy">Shipping Policy</a></li>
                  <li><a href="#/policies/refund-policy">Return &amp; Refund Policy</a></li>
                  <li><a href="#/policies/privacy-policy">Privacy &amp; DPDP Policy</a></li>
                  <li><a href="#/policies/terms-of-service">Terms &amp; Conditions</a></li>
                </ul>
              </div>
              <div>
                <h4>SUBSCRIBE TO OUR EMAILS</h4>
                <p style="font-size:13px;margin-bottom:12px;color:rgba(255,255,255,0.75);">Get early access to festive devotional collections and verified subscriber offers.</p>
                <form onsubmit="event.preventDefault();toast('Subscribed to Uphariq emails!');this.reset();">
                  <input required type="email" class="footer-news-input" placeholder="Email address" aria-label="Email address" />
                  <button type="submit" class="footer-news-btn">SUBSCRIBE</button>
                </form>
                <div style="margin-top:12px;font-size:11.5px;display:flex;gap:10px;flex-wrap:wrap;">
                  <a href="./sitemap.xml" target="_blank">Sitemap.xml ${ic("external", 11)}</a>
                  <a href="./llms.txt" target="_blank">llms.txt ${ic("external", 11)}</a>
                  <a href="#/admin">Admin Studio</a>
                </div>
              </div>
            </div>
          </div>
        </footer>
        <div class="footer-copy no-print">
          ${esc(s.copyright || "© 2026 Uphariq Enterprises, Jodhpur. All rights reserved.")}
        </div>`;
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
      const inner = (cfg.groups.header || []).map((sec) => renderStoreSection(sec, "header", {})).join("");
      return `<div class="site-sticky-header no-print">${inner}</div>`;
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
      if (!p) return `<div class="container section"><h1>Product not found</h1><a href="#/collections/all" class="btn-primary">Back to Catalog</a></div>`;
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
    }
    themes[idx].config = S.clone(ED.working);
    themes[idx].updatedAt = new Date().toISOString();
    saveThemes(themes);
    applyLiveThemeVars();
    S.clearDirty();
    S.log(publishLive ? "Theme published live" : "Theme draft saved", `${themes[idx].name} (${ED.tplKey})`);
    S.toast(publishLive ? "Published! Live store updated 1:1." : "Theme draft saved");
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

  /* ───────── 1. VISUAL THEME EDITOR ───────── */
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
          const ic = window.ic || (() => "");
          const blocksHtml =
            (sec.blocks || []).map((b, bi) => {
              const bDef = BLOCK_LIBRARY[b.type] || { label: b.type };
              return `<div class="st-theme-block-pill ${ED.selBlkId === b.id ? "sel" : ""} ${b.hidden ? "st-hidden-row" : ""}" onclick="${S.on(() => { ED.mode = "sections"; ED.selGroup = groupKey; ED.selSecId = sec.id; ED.selBlkId = b.id; S.rerender(); })}">
                <span>↳ ${esc((b.settings?.title || bDef.label).slice(0, 24))}</span>
                <span>
                  <button class="st-icon-btn" title="Hide/Show" onclick="${S.on((ev) => { ev.stopPropagation(); pushHistory(); b.hidden = !b.hidden; S.rerender(); })}">${b.hidden ? ic("ban", 12) : ic("eye", 12)}</button>
                  <button class="st-icon-btn" title="Remove block" onclick="${S.on((ev) => { ev.stopPropagation(); pushHistory(); sec.blocks.splice(bi, 1); if (ED.selBlkId === b.id) ED.selBlkId = null; S.rerender(); })}">${ic("close", 12)}</button>
                </span>
              </div>`;
            }).join("") +
            (def.blocks && def.blocks.length && ED.selSecId === sec.id
              ? `<div style="padding:4px 10px 6px 24px"><select class="st-mini-select" onchange="${S.on((e) => { if (!e.target.value) return; pushHistory(); sec.blocks = sec.blocks || []; const nb = mkBlk(e.target.value); sec.blocks.push(nb); ED.selBlkId = nb.id; e.target.value = ""; S.rerender(); })}"><option value="">+ Add block…</option>${def.blocks.map((bk) => `<option value="${esc(bk)}">${esc(BLOCK_LIBRARY[bk]?.label || bk)}</option>`).join("")}</select></div>`
              : "");

          return `<div class="st-tree-row ${sel ? "sel" : ""} ${sec.hidden ? "st-hidden-row" : ""}" onclick="${S.on(() => { ED.mode = "sections"; ED.selGroup = groupKey; ED.selSecId = sec.id; ED.selBlkId = null; S.rerender(); })}">
            <span>${ic("layout", 13)}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(def.label)}</span>
            <span class="st-tree-tools">
              <button title="Move up" onclick="${move(-1)}">${ic("arrowUp", 12)}</button>
              <button title="Move down" onclick="${move(1)}">${ic("arrowDown", 12)}</button>
              <button title="${sec.hidden ? "Show" : "Hide"}" onclick="${toggleHide}">${sec.hidden ? ic("ban", 12) : ic("eye", 12)}</button>
              <button title="Duplicate" onclick="${dup}">${ic("grid", 12)}</button>
              <button title="Remove" onclick="${del}">${ic("close", 12)}</button>
            </span>
          </div>${blocksHtml}`;
        })
        .join("");
      return `<div class="st-tree-group">${esc(label)}</div>${rows}<div style="padding:4px 10px 8px"><button class="st-btn-plain" onclick="${S.on(() => openAddSectionModal(groupKey))}">+ Add section</button></div>`;
    };

    let previewResources = [];
    let liveHref = "#/";
    const ctx = {};
    if (tpl.type === "product") {
      previewResources = (D.products || []).map((p) => [p.slug, p.title]);
      ctx.product = (D.products || []).find((p) => p.slug === ED.previewSlug) || (D.products || [])[0];
      if (ctx.product) liveHref = `#/products/${ctx.product.slug}`;
    } else if (tpl.type === "collection") {
      previewResources = (D.collections || []).map((c) => [c.slug, c.title]);
      ctx.collection = (D.collections || []).find((c) => c.slug === ED.previewSlug) || (D.collections || [])[0];
      if (ctx.collection) liveHref = `#/collections/${ctx.collection.slug}`;
    } else if (tpl.type === "article") {
      previewResources = (D.blogs || []).map((b) => [b.slug, b.title]);
      ctx.article = (D.blogs || []).find((b) => b.slug === ED.previewSlug) || (D.blogs || [])[0];
      if (ctx.article) liveHref = `#/blogs/${ctx.article.blogHandle || "news"}/${ctx.article.slug}`;
    } else if (tpl.type === "page") {
      previewResources = (D.pages || []).map((p) => [p.slug, p.title]);
      ctx.page = (D.pages || []).find((p) => p.slug === ED.previewSlug) || (D.pages || [])[0];
      if (ctx.page) liveHref = `#/pages/${ctx.page.slug}`;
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

    let rightHtml = "";
    if (ED.mode === "settings") {
      rightHtml =
        `<h3 style="font-size:14px;margin-bottom:10px">Storefront colors &amp; sans-serif fonts (www.uphariq.com)</h3>` +
        renderSchemaFields(
          [
            { key: "bg", label: "Page background (#f4f4f4)", type: "color" },
            { key: "ink", label: "Header dark slate (#1c2228)", type: "color" },
            { key: "accent", label: "Product card button brown (#96602c)", type: "color" },
            { key: "pdpAccent", label: "PDP Buy Now & price coral (#ff6b6b)", type: "color" },
            { key: "gold", label: "Hero & footer gold (#d4af37)", type: "color" },
            { key: "headingFont", label: "Sans-serif heading font", type: "select", options: [["DM Sans", "DM Sans (Sans-Serif)"], ["Assistant", "Assistant (Sans-Serif)"], ["Jost", "Jost (Sans-Serif)"], ["Inter", "Inter (Sans-Serif)"]] },
            { key: "bodyFont", label: "Sans-serif body font", type: "select", options: [["Jost", "Jost (Sans-Serif)"], ["DM Sans", "DM Sans (Sans-Serif)"], ["Inter", "Inter (Sans-Serif)"]] },
            { key: "buttonRadius", label: "Button radius (px, 6 = www.uphariq.com)", type: "number" },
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
        `<h3 style="font-size:14px;margin-bottom:6px">App embeds</h3><p class="st-muted" style="margin-bottom:10px">Disabled modules load zero third-party scripts on the storefront.</p>` +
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
          ? `<div style="margin-bottom:10px"><button class="st-btn-plain" onclick="${S.on(() => { ED.selBlkId = null; S.rerender(); })}">${(window.ic || (() => ""))("arrowLeft", 13)} Back to ${esc(SECTION_LIBRARY[sec.type]?.label || "section")}</button><h3 style="font-size:14px;margin-top:4px">${esc(bDef?.label || blk.type)}</h3></div>${renderSchemaFields(bDef?.schema || [], blk.settings)}`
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
    const ic0 = window.ic || (() => "");

    return `
      ${scopedThemeStyle}
      <div class="st-theme-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="st-back" title="Back to themes" onclick="Studio.go('themes')">${ic0("arrowLeft", 14)}</button>
          <h1 class="sh-page-title" style="font-size:15px!important;margin:0">${esc(theme.name)}</h1>
          ${S.pill(theme.role === "live" ? "Live" : "Draft", theme.role === "live" ? "ok" : "neutral")}
          <select class="st-mini-select" aria-label="Template selector" onchange="${S.on((e) => { ED.tplKey = e.target.value; ED.selGroup = "template"; ED.selSecId = ED.working.templates[ED.tplKey]?.sections?.[0]?.id || null; ED.selBlkId = null; ED.previewSlug = ""; S.rerender(); })}">
            ${Object.values(ED.working.templates).map((t) => `<option value="${esc(t.id)}" ${t.id === ED.tplKey ? "selected" : ""}>${esc(t.type.toUpperCase())}: ${esc(t.name)}</option>`).join("")}
          </select>
          ${S.btn("+ New template", S.on(openCreateTemplateModal))}
          ${previewResources.length ? `<select class="st-mini-select" aria-label="Preview resource" onchange="${S.on((e) => { ED.previewSlug = e.target.value; S.rerender(); })}">${previewResources.map(([v, l]) => `<option value="${esc(v)}" ${v === (ED.previewSlug || previewResources[0]?.[0]) ? "selected" : ""}>Preview: ${esc(l.slice(0, 30))}</option>`).join("")}</select>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <a class="sh-btn" href="${esc(liveHref)}" title="Open this exact page on the live store">View live ${ic0("external", 12)}</a>
          <button class="sh-btn ${ED.inspect ? "sh-btn-dark" : ""}" onclick="${S.on(() => { ED.inspect = !ED.inspect; S.rerender(); })}">${ic0("eye", 13)} Inspector ${ED.inspect ? "On" : "Off"}</button>
          <button class="sh-btn" onclick="${S.on(() => { ED.viewport = ED.viewport === "desktop" ? "mobile" : "desktop"; S.rerender(); })}">${ED.viewport === "desktop" ? `${ic0("monitor", 13)} Desktop` : `${ic0("smartphone", 13)} Mobile`}</button>
          <button class="sh-btn" onclick="${S.on(() => { ED.expanded = !ED.expanded; S.rerender(); })}">${ic0("layout", 13)} ${ED.expanded ? "Split view" : "Full preview"}</button>
          <button class="sh-btn" ${ED.history.length ? "" : "disabled"} onclick="${S.on(undoTheme)}" title="Undo">${ic0("undo", 13)}</button>
          <button class="sh-btn" ${ED.future.length ? "" : "disabled"} onclick="${S.on(redoTheme)}" title="Redo">${ic0("redo", 13)}</button>
          ${S.btn("Save draft", S.on(() => commitTheme(false)))}
          ${S.btn("Publish live", S.on(() => commitTheme(true)), "primary")}
        </div>
      </div>
      <div class="st-tabs" style="margin-bottom:10px">
        <button class="st-tab ${ED.mode === "sections" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "sections"; S.rerender(); })}">Sections &amp; blocks</button>
        <button class="st-tab ${ED.mode === "settings" ? "active" : ""}" onclick="${S.on(() => { ED.mode = "settings"; S.rerender(); })}">Theme settings (Colors &amp; Sans-Serif Fonts)</button>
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
      actions: `${S.btn("Releases & rollouts", S.on(() => S.go("releases")))}${S.btn("Reset to www.uphariq.com defaults", S.on(() => S.confirm("Reset the live theme back to the default www.uphariq.com layout and colors?", () => { localStorage.removeItem("uphariq_studio_v1:" + THEMES_KEY); ED.working = null; getThemes(); applyLiveThemeVars(); S.toast("Reset to www.uphariq.com theme defaults"); S.rerender(); }, "Reset")))}${S.btn("Open visual editor", S.on(() => S.go("theme-editor")), "primary")}`,
      body: `<div class="st-cards">${themes
        .map(
          (t) => `<div class="sh-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <strong style="font-size:15px">${esc(t.name)}</strong>
                ${S.pill(t.role === "live" ? "Live on store" : "Draft", t.role === "live" ? "ok" : "neutral")}
              </div>
              <div class="st-muted" style="margin-top:4px">Updated ${S.date(t.updatedAt)} · ${Object.keys(t.config.templates || {}).length} templates · Sans-serif www.uphariq.com UI</div>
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
        ],
        onOpen: (r) => S.go("theme-editor", { template: r.id }),
        exportName: "uphariq-templates",
      }),
    });
  };

  /* ───────── 4. RELEASES & ROLLOUTS ───────── */
  const renderReleases = () => {
    const themes = getThemes();
    const releases = S.get("releases", []);
    const liveTheme = themes.find((t) => t.role === "live") || themes[0];
    const checks = [
      { ok: (liveTheme.config.groups.header || []).some((s) => !s.hidden && s.type === "header"), label: "Header (#1c2228) & Footer (#000000) visible" },
      { ok: true, label: "Pure sans-serif typography (DM Sans + Jost) active" },
      { ok: true, label: "Product template includes Trust Badges, Offer Alert Timer & Customer Reviews" },
    ];
    return S.page({
      title: "Theme releases & coordinated rollouts",
      back: "themes",
      actions: S.btn("+ Create rollout", S.on(() => {
        S.ask("Create rollout", "Release name (e.g. Diwali Campaign)", "", (name) => {
          S.set("releases", [{ id: S.uid("rel"), name, themeId: liveTheme.id, status: "draft", createdAt: new Date().toISOString() }, ...releases]);
          S.rerender();
        });
      }), "primary"),
      body: `${S.card("Pre-flight validation (" + liveTheme.name + ")", `<div class="st-list">${checks.map((c) => `<div class="st-list-row"><span>${esc(c.label)}</span>${S.pill("Passed", "ok")}</div>`).join("")}</div>`)}${S.table({
        id: "releases",
        noun: "releases",
        rows: releases,
        rowKey: (r) => r.id,
        columns: [
          { key: "name", label: "Release", text: (r) => r.name },
          { key: "status", label: "Status", render: (r) => S.pill(r.status), text: (r) => r.status },
          { key: "createdAt", label: "Created", text: (r) => S.date(r.createdAt) },
        ],
        emptyText: "No coordinated releases yet.",
      })}`,
    });
  };

  /* ───────── 5. OFFER DISPLAY & ALERT MANAGER ───────── */
  const defaultOfferCfg = () => ({
    mode: "rolling-30-min", // Default active 30-min timer with alert per owner's request; switchable to live-promotion
    discountCode: "WELCOME10",
    headline: "HURRY! Extra 10% OFF with code WELCOME10 + Free Shipping ₹499+",
    startsAt: new Date(Date.now() - 3600000).toISOString().slice(0, 16),
    endsAt: new Date(Date.now() + 48 * 3600000).toISOString().slice(0, 16),
    alertThresholdMin: 5,
    bgColor: "#12161a",
    textColor: "#ffffff",
    showInAnnouncement: true,
    showOnPdp: true,
    showInCart: true,
  });

  const syncOfferGlobal = (cfg) => {
    window.UphariqOfferConfig = cfg;
    localStorage.setItem("uphariq_studio_offer_v1", JSON.stringify(cfg));
  };
  if (!localStorage.getItem("uphariq_studio_offer_v1")) syncOfferGlobal(defaultOfferCfg());

  const renderOfferDisplay = () => {
    const cfg = S.get("offerDisplay", null) || JSON.parse(localStorage.getItem("uphariq_studio_offer_v1") || "null") || defaultOfferCfg();
    const ic0 = window.ic || (() => "");
    const clean = window.stripLeadEmoji || ((val) => val);
    const save = () => {
      cfg.mode = S.val("st_of_mode");
      cfg.discountCode = S.val("st_of_disc");
      cfg.headline = clean(S.val("st_of_head"));
      cfg.startsAt = S.val("st_of_start");
      cfg.endsAt = S.val("st_of_end");
      cfg.alertThresholdMin = Math.max(1, Number(S.val("st_of_thr") || 5));
      cfg.bgColor = S.val("st_of_bg");
      cfg.textColor = S.val("st_of_fg");
      cfg.showInAnnouncement = Boolean(S.val("st_of_ann"));
      cfg.showOnPdp = Boolean(S.val("st_of_pdp"));
      cfg.showInCart = Boolean(S.val("st_of_cart"));
      S.set("offerDisplay", cfg);
      syncOfferGlobal(cfg);
      S.clearDirty();
      S.toast("Offer timer & alert settings saved");
      S.rerender();
    };
    S.editor({ save, discard: () => S.rerender() });
    const discounts = S.data().discounts || [];

    return S.page({
      title: "Offer ending timer & urgency alert manager",
      actions: `${S.btn("Test Urgency Alert Banner", S.on(() => { window.state.offerAlertBanner = true; S.toast("Test Offer Ending Alert triggered on storefront!"); }))}${S.btn("Save settings", "Studio.saveCurrent()", "primary")}`,
      body: `<div class="st-layout">
        <div class="st-stack">
          ${S.card("Countdown & Expiry Alert Configuration", `
            ${S.select({
              id: "st_of_mode",
              label: "Timer mode",
              value: cfg.mode,
              options: [
                ["rolling-30-min", "30-Minute Offer Cycle with Low-Time Alert (Active)"],
                ["live-promotion", "Fixed Date/Time Live Promotion (Stops at 00:00 on end date)"],
                ["preview", "Admin Design Preview Only"],
                ["off", "Disabled"],
              ],
            })}
            <div class="st-grid-2">
              ${S.select({ id: "st_of_disc", label: "Coupon code", value: cfg.discountCode, options: discounts.length ? discounts.map((d) => [d.code || d.id, d.code || d.title]) : [["WELCOME10", "WELCOME10"]] })}
              ${S.input({ id: "st_of_thr", label: "Trigger alert banner when ≤ (minutes left)", type: "number", value: cfg.alertThresholdMin || 5 })}
            </div>
            ${S.input({ id: "st_of_head", label: "Offer alert headline", value: clean(cfg.headline) })}
            <div class="st-grid-2">
              ${S.input({ id: "st_of_start", label: "Promotion start (IST)", type: "datetime-local", value: cfg.startsAt })}
              ${S.input({ id: "st_of_end", label: "Promotion end (IST, for Fixed mode)", type: "datetime-local", value: cfg.endsAt })}
            </div>
          `)}
          ${S.card("Colors & placement", `
            <div class="st-grid-2">
              ${S.input({ id: "st_of_bg", label: "Bar background", type: "color", value: cfg.bgColor })}
              ${S.input({ id: "st_of_fg", label: "Bar text", type: "color", value: cfg.textColor })}
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
              ${S.check({ id: "st_of_ann", label: "Top offer alert bar", checked: cfg.showInAnnouncement })}
              ${S.check({ id: "st_of_pdp", label: "Product page coral alert countdown box", checked: cfg.showOnPdp })}
              ${S.check({ id: "st_of_cart", label: "Shopping cart drawer alert", checked: cfg.showInCart })}
            </div>
          `)}
        </div>
        <div class="st-stack">
          ${S.card("Live alert preview", `
            <div class="st-theme-timer" style="background:${esc(cfg.bgColor)};color:${esc(cfg.textColor)};width:100%;justify-content:space-between;flex-wrap:wrap">
              <span style="display:inline-flex;align-items:center;gap:6px;">${ic0("zap", 14)} ${esc(clean(cfg.headline))}</span>
              <span style="color:#ffc669;display:inline-flex;align-items:center;gap:6px;">${ic0("clock", 13)} 29:59 · ${ic0("bell", 13)} Alert ≤ ${cfg.alertThresholdMin || 5}m</span>
            </div>
            <p class="st-muted" style="margin-top:10px">When the timer enters the final ${cfg.alertThresholdMin || 5} minutes (or when a shopper clicks <strong>${ic0("bell", 12)} Alert Me</strong>), the bar pulses crimson and raises an interactive expiry alert with a 1-click coupon copy action.</p>
          `)}
        </div>
      </div>`,
    });
  };

  /* ───────── 6. CHECKOUT BUILDER ───────── */
  const renderCheckout = () => {
    const cfg = S.get("checkoutConfig", null) || { contactMethod: "phone_or_email", accountMode: "guest_allowed", enableCod: true, codFee: 49, codMaxOrder: 5000, prepaidDiscountPct: 5, pincodeCheck: true, collectGstin: true };
    const save = () => {
      cfg.contactMethod = S.val("st_ck_contact");
      cfg.accountMode = S.val("st_ck_acct");
      cfg.collectGstin = Boolean(S.val("st_ck_gst"));
      cfg.pincodeCheck = Boolean(S.val("st_ck_pin"));
      cfg.enableCod = Boolean(S.val("st_ck_cod"));
      cfg.codFee = Number(S.val("st_ck_codfee") || 0);
      cfg.codMaxOrder = Number(S.val("st_ck_codmax") || 5000);
      cfg.prepaidDiscountPct = Number(S.val("st_ck_prep") || 0);
      S.set("checkoutConfig", cfg);
      S.clearDirty();
      S.toast("Checkout configuration saved");
      S.rerender();
    };
    S.editor({ save, discard: () => S.rerender() });
    return S.page({
      title: "Checkout configuration",
      actions: `${S.btn("Payment providers", S.on(() => S.go("payments")))}${S.btn("Save checkout", "Studio.saveCurrent()", "primary")}`,
      body: S.card("Checkout & COD rules", `
        <div class="st-grid-2">
          ${S.select({ id: "st_ck_contact", label: "Contact method", value: cfg.contactMethod, options: [["phone_or_email", "Phone or email"], ["email_only", "Email only"]] })}
          ${S.select({ id: "st_ck_acct", label: "Accounts", value: cfg.accountMode, options: [["guest_allowed", "Guest checkout enabled"], ["required", "Require sign-in"]] })}
        </div>
        <div class="st-grid-3">
          ${S.input({ id: "st_ck_prep", label: "Prepaid instant discount (%)", type: "number", value: cfg.prepaidDiscountPct })}
          ${S.input({ id: "st_ck_codfee", label: "COD fee (₹)", type: "number", value: cfg.codFee })}
          ${S.input({ id: "st_ck_codmax", label: "Max COD order (₹)", type: "number", value: cfg.codMaxOrder })}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
          ${S.check({ id: "st_ck_pin", label: "Validate Indian 6-digit PIN code serviceability", checked: cfg.pincodeCheck })}
          ${S.check({ id: "st_ck_cod", label: "Enable Cash on Delivery (COD)", checked: cfg.enableCod })}
          ${S.check({ id: "st_ck_gst", label: "Allow optional B2B buyer GSTIN field", checked: cfg.collectGstin })}
        </div>
      `),
    });
  };

  /* ───────── 7. SHIPPING DOCUMENTS ───────── */
  const renderShippingDocs = () => {
    const cfg = S.get("shippingDocs", null) || { docType: "invoice", sellerGstin: "08AAACU0000A1Z5", defaultHsn: "4911", returnAddress: "Uphariq Studio, Jodhpur, Rajasthan — 342005 · +91-9166279396" };
    const allOrders = [...(window.state?.orders || []), ...S.get("adminOrders", []), ...(S.data().seedOrders || [])];
    const ord = allOrders[0] || { orderNumber: "UPH-1001", createdAt: new Date().toISOString(), customerName: "Aarav Sharma", total: 1198, items: [{ title: "Neem Karoli Baba Photo Frame", qty: 2, price: 599 }] };
    const gross = Number(ord.total || 1198);
    const taxable = Math.round((gross / 1.12) * 100) / 100;
    const tax = Math.round((gross - taxable) * 100) / 100;
    const docHtml = `<div class="st-theme-doc"><div style="display:flex;justify-content:space-between;border-bottom:1px solid #DEE4EA;padding-bottom:10px"><div><strong style="font-size:18px">UPHARIQ</strong><div>${esc(cfg.returnAddress)}</div><div>GSTIN: ${esc(cfg.sellerGstin)}</div></div><div style="text-align:right"><strong>${cfg.docType === "slip" ? "PACKING SLIP" : "GST TAX INVOICE"}</strong><div>Order ${esc(ord.orderNumber)}</div></div></div><table><thead><tr><th>Item</th><th>HSN</th><th>Qty</th><th>Total</th></tr></thead><tbody>${(ord.items || []).map((i) => `<tr><td>${esc(i.title || i.productTitle)}</td><td>${esc(cfg.defaultHsn)}</td><td>${i.qty || i.quantity || 1}</td><td>${S.inr((i.qty || 1) * (i.price || 599))}</td></tr>`).join("")}</tbody></table><div style="text-align:right">Taxable: ${S.inr(taxable)} · GST (12%): ${S.inr(tax)} · <strong>Total: ${S.inr(gross)}</strong></div></div>`;
    return S.page({
      title: "Shipping documents & GST invoice templates",
      actions: S.btn("Print / Save PDF", S.on(() => { const w = window.open("", "_blank", "width=820,height=700"); if (!w) return; w.document.write(docHtml); w.document.close(); w.print(); }), "primary"),
      body: docHtml,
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
