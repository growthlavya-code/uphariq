/* Uphariq Studio — Apps & integrations, App embeds, Customer events, Sales channels (Google / Meta / AI),
 * Payments, Markets and General settings.
 * Static GitHub Pages edition: public IDs are saved in this browser (localStorage). Secrets are NEVER stored
 * in the browser — they belong in the production server .env (or the encrypted Admin › Integrations vault).
 * Source of truth for setup data: src/lib/integration-blueprints.ts in the production Next.js build.
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;
  const SITE = S.SITE || "https://uphariq.com";

  /* ───────── CSS ───────── */
  if (!document.getElementById("st-css-apps")) {
    const s = document.createElement("style");
    s.id = "st-css-apps";
    s.textContent = `
.st-apps-flow{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin:6px 0 4px}
.st-apps-flow-step{flex:1 1 150px;background:#F3F5F7;border:1px solid #DEE4EA;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.45;position:relative}
.st-apps-flow-step b{display:block;color:#176C78;font-size:12px;margin-bottom:3px}
.st-apps-flow-arrow{align-self:center;color:#626E79;font-size:16px}
.st-apps-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.st-apps-card{background:#fff;border:1px solid #DEE4EA;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;cursor:pointer;transition:box-shadow .15s}
.st-apps-card:hover{box-shadow:0 2px 10px rgba(24,33,42,.08)}
.st-apps-card h3{margin:0;font-size:14px;color:#18212A}
.st-apps-card p{margin:0;font-size:12.5px;color:#626E79;line-height:1.45}
.st-apps-card-foot{display:flex;justify-content:space-between;align-items:center;margin-top:auto;gap:8px}
.st-apps-logo{width:34px;height:34px;border-radius:8px;background:#E6F1F2;color:#176C78;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex:none}
.st-apps-head{display:flex;gap:10px;align-items:center}
.st-apps-cats{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 12px}
.st-apps-cat{border:1px solid #DEE4EA;background:#fff;border-radius:999px;padding:5px 12px;font-size:12.5px;cursor:pointer;color:#18212A}
.st-apps-cat.active{background:#176C78;border-color:#176C78;color:#fff}
.st-apps-err{color:#B83838;font-size:12px;min-height:0;display:block;margin-top:3px}
.st-apps-secret{background:#F7F2EA;border:1px dashed #D9C3A0;border-radius:10px;padding:10px 12px;margin:8px 0}
.st-apps-secret .sh-input{background:#EEF0F2;cursor:not-allowed}
.st-apps-hing{background:#EEF6F7;border-left:3px solid #176C78;padding:8px 12px;border-radius:6px;font-size:13px;margin:0 0 10px}
.st-apps-events{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.st-apps-faq details{border-bottom:1px solid #DEE4EA;padding:8px 0}
.st-apps-faq summary{cursor:pointer;font-weight:600;font-size:13px}
.st-apps-faq p{font-size:13px;color:#384450;margin:6px 0 0;line-height:1.5}
.st-apps-log{max-height:260px;overflow:auto}
.st-apps-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #EEF1F4}
.st-apps-row:last-child{border-bottom:0}
.st-apps-check{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #EEF1F4;font-size:13px}
.st-apps-check:last-child{border-bottom:0}
.st-apps-check .st-apps-ic{width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;flex:none;color:#fff}
.st-apps-ok{background:#19794E}.st-apps-no{background:#B83838}.st-apps-warn{background:#A26416}
.st-apps-code{white-space:pre-wrap;word-break:break-all;max-height:280px;overflow:auto;font-size:11.5px}
.st-apps-bar{height:8px;background:#EEF1F4;border-radius:99px;overflow:hidden;margin:6px 0}
.st-apps-bar span{display:block;height:100%;background:#176C78}
.st-apps-inline{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap}
.st-apps-inline > *{flex:1 1 160px}
.st-apps-mini{font-size:12px;color:#626E79}
`;
    document.head.appendChild(s);
  }

  /* ───────── small helpers ───────── */
  const ext = (url, label, kind) =>
    `<a class="sh-btn ${kind === "primary" ? "sh-btn-dark" : ""}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const getPath = (o, p) => p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const setPath = (o, p, v) => {
    const ks = p.split(".");
    let a = o;
    ks.slice(0, -1).forEach((k) => { if (a[k] == null || typeof a[k] !== "object") a[k] = {}; a = a[k]; });
    a[ks[ks.length - 1]] = v;
  };
  const idOf = (dk, path) => `stb-${dk}-${String(path).replace(/[^a-zA-Z0-9]/g, "-")}`;
  S.ui.drafts = S.ui.drafts || {};
  /** Draft bound to a storage key; refreshed from storage whenever nothing is unsaved. */
  const draftFor = (dk, def) => {
    if (!S.dirty || !S.ui.drafts[dk]) S.ui.drafts[dk] = deepMerge(S.clone(def), S.get(dk, {}) || {});
    return S.ui.drafts[dk];
  };
  function deepMerge(base, over) {
    if (Array.isArray(over)) return over;
    if (!over || typeof over !== "object") return over === undefined ? base : over;
    const out = base && typeof base === "object" && !Array.isArray(base) ? base : {};
    Object.keys(over).forEach((k) => { out[k] = deepMerge(out[k], over[k]); });
    return out;
  }
  const bindEditor = (dk, label, after) =>
    S.editor({
      save: () => {
        const d = S.ui.drafts[dk];
        if (after && after(d) === false) return false;
        S.set(dk, d);
        S.ui.drafts[dk] = null;
        S.log(label + " saved", "");
        S.toast(label + " saved");
        setTimeout(() => S.rerender(), 0);
      },
      discard: () => { S.ui.drafts[dk] = null; S.rerender(); },
    });
  const bInput = (dk, d, path, o = {}) =>
    `<label class="st-field"><span class="sh-label">${esc(o.label || "")}${o.required ? " *" : ""}</span><input class="sh-input" id="${idOf(dk, path)}" type="${o.type || "text"}" value="${esc(getPath(d, path) ?? "")}" placeholder="${esc(o.placeholder || "")}" ${o.min != null ? `min="${o.min}"` : ""} ${o.step ? `step="${o.step}"` : ""} ${o.disabled ? "disabled" : ""} oninput="${S.on((e) => { setPath(d, path, o.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value); S.markDirty(); })}"/>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  const bTextarea = (dk, d, path, o = {}) =>
    `<label class="st-field"><span class="sh-label">${esc(o.label || "")}</span><textarea class="sh-input" rows="${o.rows || 3}" id="${idOf(dk, path)}" placeholder="${esc(o.placeholder || "")}" oninput="${S.on((e) => { setPath(d, path, e.target.value); S.markDirty(); })}">${esc(getPath(d, path) ?? "")}</textarea>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  const bSelect = (dk, d, path, o = {}) =>
    `<label class="st-field"><span class="sh-label">${esc(o.label || "")}</span><select class="sh-select" id="${idOf(dk, path)}" onchange="${S.on((e) => { setPath(d, path, e.target.value); S.markDirty(); if (o.rerender) S.rerender(); })}">${(o.options || []).map((op) => { const v = Array.isArray(op) ? op[0] : op; const l = Array.isArray(op) ? op[1] : op; return `<option value="${esc(v)}" ${String(v) === String(getPath(d, path) ?? "") ? "selected" : ""}>${esc(l)}</option>`; }).join("")}</select>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  const bCheck = (dk, d, path, o = {}) =>
    `<label class="st-check"><input type="checkbox" id="${idOf(dk, path)}" ${getPath(d, path) ? "checked" : ""} onchange="${S.on((e) => { setPath(d, path, e.target.checked); S.markDirty(); if (o.rerender !== false) S.rerender(); })}"/> <span>${esc(o.label || "")}</span></label>${o.help ? `<small class="st-help" style="display:block;margin:-2px 0 6px 24px">${o.help}</small>` : ""}`;
  const check = (ok, label, help, warn) => {
    const ic0 = window.ic || (() => "");
    return `<div class="st-apps-check"><span class="st-apps-ic ${ok ? "st-apps-ok" : warn ? "st-apps-warn" : "st-apps-no"}">${ok ? ic0("check", 12) : warn ? "!" : ic0("close", 12)}</span><div><div style="font-weight:600">${label}</div>${help ? `<div class="st-apps-mini">${help}</div>` : ""}</div></div>`;
  };
  const kv = (rows) => `<dl class="st-kv">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl>`;

  /* ───────── APP CATALOG (ported from integration-blueprints.ts + .env.example) ───────── */
  const CATS = [
    ["PAYMENTS", "Payments"], ["SHIPPING", "Shipping"], ["MARKETING", "Marketing & Ads"], ["ANALYTICS", "Analytics"],
    ["SEO", "SEO"], ["MESSAGING", "Messaging"], ["AI", "AI"],
  ];
  const catLabel = (c) => (CATS.find((x) => x[0] === c) || [c, c])[1];
  const PAY_EVENTS_NOTE = "Signature check: the server verifies every webhook with HMAC-SHA256 using the webhook secret. Duplicate events are ignored (idempotent).";

  const APPS = {
    razorpay: {
      name: "Razorpay", cat: "PAYMENTS", logo: "Rz", shortTag: "UPI · Cards · NetBanking", setupTimeMin: 2, indiaEssential: true,
      hinglish: "Razorpay se customer UPI/Card se pay karega — Key ID yahan, Key Secret server .env mein, aur webhook URL Razorpay dashboard mein daalo.",
      what: "Accepts online payments at checkout (UPI, cards, net banking, wallets) using Razorpay Checkout. After payment Razorpay calls our webhook so the order is marked Paid only when the amount matches.",
      shared: "Order number, amount (INR), customer name / email / phone for the payment form. No card or UPI data ever touches Uphariq servers.",
      before: ["A Razorpay account with KYC completed (business PAN, bank account; GSTIN if registered).", "Start in Test mode — test keys start with rzp_test_. Switch to Live keys only after activation.", "Cost: no setup fee; Razorpay charges a per-transaction fee — check razorpay.com/pricing for current rates."],
      dashboardUrl: "https://dashboard.razorpay.com/app/website-app-settings/api-keys", dashboardLabel: "Open Razorpay API Keys ↗",
      steps: [
        "Open Razorpay Dashboard → Account & Settings → API Keys and click Generate Key (choose Test mode first).",
        "Copy the Key ID (starts with rzp_test_ or rzp_live_) and paste it in “Key ID” below. Click Save.",
        "Copy the Key Secret — do NOT paste it here. Put it in the production server .env as RAZORPAY_KEY_SECRET (or the encrypted vault in the production admin).",
        "In Razorpay → Account & Settings → Webhooks → Add New Webhook: paste the Webhook URL below, type a strong secret, tick the events listed below, and Save.",
        "Put that same webhook secret in .env as RAZORPAY_WEBHOOK_SECRET.",
        "Click “Test connection”, then place a ₹1 test order with a Razorpay test card/UPI and confirm the order turns Paid.",
      ],
      fields: [
        { name: "keyId", label: "Key ID", placeholder: "rzp_test_xxxxxxxxxxxx", isSecret: false, required: true, pattern: "^rzp_(test|live)_[A-Za-z0-9]+$", patternHint: "Must start with rzp_test_ or rzp_live_", env: "RAZORPAY_KEY_ID" },
        { name: "keySecret", label: "Key Secret", isSecret: true, required: true, env: "RAZORPAY_KEY_SECRET" },
        { name: "webhookSecret", label: "Webhook Signing Secret", isSecret: true, env: "RAZORPAY_WEBHOOK_SECRET" },
      ],
      modeField: "keyId", modeTest: /^rzp_test_/, modeLive: /^rzp_live_/,
      endpoints: [{ label: "Razorpay Webhook URL", path: "/api/webhooks/payments?provider=razorpay", events: ["payment.captured", "payment.failed", "order.paid", "refund.processed"], where: "Razorpay → Account & Settings → Webhooks → Add New Webhook", note: PAY_EVENTS_NOTE }],
      placement: "Razorpay Checkout script loads only on the checkout page (App embeds → Razorpay checkout). No cookie consent needed — it is strictly necessary for payment.",
    },
    cashfree: {
      name: "Cashfree Payments", cat: "PAYMENTS", logo: "Cf", shortTag: "UPI · Wallets · Instant Settlements", setupTimeMin: 2,
      hinglish: "Cashfree Razorpay ka alternative hai — App ID yahan, Secret Key server .env mein, webhook URL Cashfree mein.",
      what: "Alternative Indian payment gateway (UPI, cards, wallets, pay later). Useful as a backup gateway if Razorpay is down.",
      shared: "Order ID, amount, customer contact for the payment session.",
      before: ["Cashfree merchant account with KYC.", "Sandbox and Production have different keys — keep Mode in sync.", "Cost: per-transaction fee — see cashfree.com/payment-gateway-charges."],
      dashboardUrl: "https://merchant.cashfree.com/merchants/pg/developers/api-keys", dashboardLabel: "Open Cashfree Developers ↗",
      steps: [
        "Open Cashfree Merchant Dashboard → Developers → API Keys (switch Sandbox / Production to match Mode below).",
        "Copy the App ID (Client ID) and paste it below. Save.",
        "Copy the Secret Key into the server .env as CASHFREE_SECRET_KEY — never here.",
        "Cashfree → Developers → Webhooks → Add Webhook URL: paste the URL below and select the payment events listed.",
        "Click Test connection and place a sandbox test order.",
      ],
      fields: [
        { name: "appId", label: "App ID (Client ID)", placeholder: "CFxxxxxxxxxxxx / TEST1234…", isSecret: false, required: true, env: "CASHFREE_APP_ID" },
        { name: "secretKey", label: "Secret Key", isSecret: true, required: true, env: "CASHFREE_SECRET_KEY" },
      ],
      endpoints: [{ label: "Cashfree Webhook URL", path: "/api/webhooks/payments?provider=cashfree", events: ["PAYMENT_SUCCESS_WEBHOOK", "PAYMENT_FAILED_WEBHOOK", "REFUND_STATUS_WEBHOOK"], where: "Cashfree → Developers → Webhooks", note: PAY_EVENTS_NOTE + " Cashfree signs with your secret key; the server reads WEBHOOK_SIGNING_SECRET." }],
      placement: "Loads only on checkout when Cashfree is selected in Payments.",
    },
    stripe: {
      name: "Stripe", cat: "PAYMENTS", logo: "St", shortTag: "International Cards (USA/UK/UAE)", setupTimeMin: 2,
      hinglish: "Videsh ke customers (USA/UK/UAE) card se pay kar sakein — Publishable key yahan, Secret key server .env mein.",
      what: "Accepts international card payments for the International market (Markets page).",
      shared: "Order ID, amount, currency and customer email for the Stripe Checkout session.",
      before: ["Stripe account (Stripe India accounts are invite-only for some business types — check eligibility).", "Use pk_test_/sk_test_ keys until live.", "Cost: per-transaction fee — see stripe.com/pricing."],
      dashboardUrl: "https://dashboard.stripe.com/apikeys", dashboardLabel: "Open Stripe API Keys ↗",
      steps: [
        "Open Stripe Dashboard → Developers → API keys.",
        "Copy the Publishable key (pk_test_… / pk_live_…) and paste it below. Save.",
        "Copy the Secret key (sk_…) into the server .env as STRIPE_SECRET_KEY.",
        "Developers → Webhooks → Add endpoint: paste the URL below and select the events listed. Copy the signing secret (whsec_…) into .env as STRIPE_WEBHOOK_SECRET.",
        "Test connection, then pay with Stripe test card 4242 4242 4242 4242.",
      ],
      fields: [
        { name: "publishableKey", label: "Publishable Key", placeholder: "pk_test_...", isSecret: false, required: true, pattern: "^pk_(test|live)_", patternHint: "Must start with pk_test_ or pk_live_", env: "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY" },
        { name: "secretKey", label: "Secret Key", isSecret: true, required: true, env: "STRIPE_SECRET_KEY" },
        { name: "webhookSecret", label: "Webhook Signing Secret", isSecret: true, env: "STRIPE_WEBHOOK_SECRET" },
      ],
      modeField: "publishableKey", modeTest: /^pk_test_/, modeLive: /^pk_live_/,
      endpoints: [{ label: "Stripe Webhook Endpoint", path: "/api/webhooks/payments?provider=stripe", events: ["checkout.session.completed", "payment_intent.succeeded", "payment_intent.payment_failed", "charge.refunded"], where: "Stripe → Developers → Webhooks → Add endpoint", note: PAY_EVENTS_NOTE }],
      placement: "Loads only on checkout for international orders.",
    },
    paypal: {
      name: "PayPal", cat: "PAYMENTS", logo: "Pp", shortTag: "International wallet — inactive", setupTimeMin: 5, inactive: true,
      hinglish: "PayPal abhi checkout mein chalu nahi hai — sirf Client ID save kar sakte ho, baad mein activate hoga.",
      what: "PayPal is listed for international buyers but is NOT wired into checkout yet. You can store the public Client ID for later.",
      shared: "Nothing is shared until it is activated.",
      before: ["PayPal Business account.", "Activation needs a server integration (Orders API) in the production build — not available yet."],
      dashboardUrl: "https://developer.paypal.com/dashboard/applications", dashboardLabel: "Open PayPal Developer Apps ↗",
      steps: ["Open PayPal Developer → Apps & Credentials → Create App.", "Copy the Client ID below (public).", "Keep the Secret for later in .env as PAYPAL_CLIENT_SECRET.", "Ask your developer to enable the PayPal checkout integration before turning it on in Payments."],
      fields: [
        { name: "clientId", label: "Client ID", placeholder: "AXxxxxxxxx…", isSecret: false, required: true, env: "NEXT_PUBLIC_PAYPAL_CLIENT_ID" },
        { name: "clientSecret", label: "Client Secret", isSecret: true, required: true, env: "PAYPAL_CLIENT_SECRET", envNew: true },
      ],
      endpoints: [],
      placement: "Inactive — nothing is loaded on the storefront.",
    },
    cod: {
      name: "Cash on Delivery", cat: "PAYMENTS", logo: "₹", shortTag: "Built-in · no account needed", builtin: true, goTab: "payments",
      hinglish: "COD built-in hai — koi account nahi chahiye; Payments page par fee, min/max order aur PIN rules set karo.",
      what: "Lets customers pay cash to the courier. Built into Uphariq — configure fee, order limits and blocked PIN codes in Settings › Payments.",
      shared: "Nothing external. COD remittance comes from your courier (Shiprocket / Delhivery).",
      before: ["Enable COD in your courier account too (Shiprocket / Delhivery remit COD amounts to your bank)."],
      steps: ["Open Settings › Payments → Cash on Delivery.", "Turn it on, set the COD fee, minimum and maximum order value.", "Optionally block PIN codes with high RTO.", "Use WhatsApp COD confirmation (WhatsApp app) to reduce fake orders."],
      fields: [], endpoints: [], placement: "Shown as a payment option on checkout when enabled.",
    },
    shiprocket: {
      name: "Shiprocket", cat: "SHIPPING", logo: "Sr", shortTag: "Pan-India Courier + AWB + COD", setupTimeMin: 3, indiaEssential: true,
      hinglish: "Shiprocket se order ka AWB, label aur tracking automatic — API user email yahan, password server .env mein.",
      what: "Creates shipments, AWB numbers and labels, chooses courier, and fetches live tracking for orders.",
      shared: "Order number, customer name, phone, shipping address, item names, weight and COD amount.",
      before: ["Shiprocket account with KYC and a pickup address (e.g. Jodhpur warehouse).", "Create a separate API user (different email from your login).", "Cost: pay-per-shipment wallet — see shiprocket.in/pricing."],
      dashboardUrl: "https://app.shiprocket.in/company-settings/api-user", dashboardLabel: "Create Shiprocket API User ↗",
      steps: [
        "In Shiprocket → Settings → API → Configure → Create an API User with a separate email.",
        "Paste the API User Email and your Pickup Location nickname (exactly as in Shiprocket → Settings → Pickup Addresses).",
        "Put the API user password in the server .env as SHIPROCKET_PASSWORD (email also as SHIPROCKET_EMAIL).",
        "Optional: Shiprocket → Settings → API → Webhooks → paste the tracking webhook URL below (route planned).",
        "Test connection, then create a test shipment from an order.",
      ],
      fields: [
        { name: "apiEmail", label: "API User Email", placeholder: "api@uphariq.com", isSecret: false, required: true, pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", patternHint: "Enter a valid email address", env: "SHIPROCKET_EMAIL" },
        { name: "pickupLocation", label: "Pickup Location Name", placeholder: "Jodhpur Warehouse", isSecret: false },
        { name: "apiPassword", label: "API User Password", isSecret: true, required: true, env: "SHIPROCKET_PASSWORD" },
      ],
      endpoints: [{ label: "Shipment tracking webhook (planned route)", path: "/api/webhooks/shipping?provider=shiprocket", planned: true, events: ["Shipment status: AWB assigned", "Picked up", "In transit", "Out for delivery", "Delivered", "RTO initiated / delivered"], where: "Shiprocket → Settings → API → Webhooks", note: "This route is not built yet in the Next.js app — until then tracking is fetched from the Shiprocket API on the tracking page (/api/tracking)." }],
      placement: "Server-side only — nothing is loaded on the storefront.",
    },
    delhivery: {
      name: "Delhivery", cat: "SHIPPING", logo: "Dl", shortTag: "Surface & Express Logistics", setupTimeMin: 2,
      hinglish: "Delhivery direct account ho to warehouse name yahan aur API token server .env mein daalo.",
      what: "PIN code serviceability checks and waybill creation directly with Delhivery (alternative to Shiprocket).",
      shared: "Destination PIN codes, shipment address and package details.",
      before: ["Delhivery One business account with a registered warehouse.", "Cost: per-shipment rate card from Delhivery."],
      dashboardUrl: "https://one.delhivery.com/settings/api-setup", dashboardLabel: "Open Delhivery One API ↗",
      steps: ["Log in to Delhivery One → Settings → API Setup.", "Paste your registered Warehouse Name below (must match exactly).", "Copy the live API Token into the server .env as DELHIVERY_API_TOKEN.", "Test connection, then check a PIN code on a product page."],
      fields: [
        { name: "warehouseName", label: "Registered Warehouse Name", placeholder: "Uphariq Jodhpur", isSecret: false, required: true },
        { name: "apiToken", label: "Delhivery API Token", isSecret: true, required: true, env: "DELHIVERY_API_TOKEN" },
      ],
      endpoints: [], placement: "Server-side only (PIN check API on product pages).",
    },
    google_merchant_center: {
      name: "Google Merchant Center", cat: "MARKETING", logo: "GM", shortTag: "Free Google Shopping + PMax Feed", setupTimeMin: 2, indiaEssential: true, goTab: "channel-google",
      hinglish: "Google Shopping mein products free dikhane ke liye — Feed URL Merchant Center mein daalo aur Merchant ID yahan.",
      what: "Lists products on Google Shopping, free listings, Images, YouTube and Performance Max ads using our live product feed.",
      shared: "Public product data only: title, description, price, availability, images, brand, SKU.",
      before: ["Google account + Merchant Center account; verify and claim uphariq.com (Search Console verification works).", "Shipping and return policies set in Merchant Center.", "Cost: free listings are free; ads are paid via Google Ads."],
      dashboardUrl: "https://merchants.google.com/mc/products/sources", dashboardLabel: "Open Google Merchant Center ↗",
      steps: [
        "Copy the Live XML Feed URL below — it updates stock, INR prices and variants automatically.",
        "In Merchant Center → Products → Data sources → Add product source → Add from a file → enter a link (Scheduled fetch, daily).",
        "Paste the feed URL there and save. Google fetches it within a few hours.",
        "Copy your Merchant ID (top-right in Merchant Center) and paste it below.",
        "Review Sales channels › Google & YouTube for feed readiness issues before Google does.",
      ],
      fields: [
        { name: "merchantId", label: "Google Merchant ID", placeholder: "e.g. 5342198765", isSecret: false, required: true, pattern: "^\\d{6,14}$", patternHint: "6 to 14 digit numeric Merchant ID" },
        { name: "verificationTag", label: "HTML Verification Meta Token (optional)", placeholder: "google-site-verification token", isSecret: false, env: "GOOGLE_SITE_VERIFICATION" },
      ],
      endpoints: [{ label: "Live Google Shopping XML Feed URL", path: "/api/feeds/google-merchant", events: ["Scheduled fetch: daily"], where: "Merchant Center → Products → Data sources → Add from a file → Link", feed: true }],
      placement: "No storefront script. Feed is read by Google.",
    },
    google_ads: {
      name: "Google Ads & Enhanced Conversions", cat: "MARKETING", logo: "GA", shortTag: "Conversion Tracking + PMax", setupTimeMin: 2,
      hinglish: "Google Ads ka purchase conversion track karne ke liye Conversion ID (AW-…) aur Label yahan daalo.",
      what: "Sends purchase conversions to Google Ads so Performance Max / Shopping campaigns can optimise for sales.",
      shared: "Order value, currency, order ID; with Enhanced Conversions a hashed email/phone (only after marketing consent).",
      before: ["Google Ads account linked to Merchant Center.", "Cost: you pay for ad clicks; tracking is free."],
      dashboardUrl: "https://ads.google.com/aw/conversions", dashboardLabel: "Open Google Ads Conversions ↗",
      steps: ["In Google Ads → Goals → Conversions → New conversion action → Website → Purchase.", "Choose “Use Google tag” → copy the Conversion ID (AW-XXXXXXXXX) and the Purchase conversion label.", "Paste both below and Save.", "Link Google Ads to Merchant Center (Merchant Center → Settings → Linked accounts)."],
      fields: [
        { name: "conversionId", label: "Conversion ID", placeholder: "AW-123456789", isSecret: false, required: true, pattern: "^AW-\\d{6,14}$", patternHint: "Must start with AW- followed by digits" },
        { name: "purchaseLabel", label: "Purchase Conversion Label", placeholder: "AbCdEfGhIjK", isSecret: false },
      ],
      endpoints: [], placement: "Google tag loads on all pages only after marketing consent; purchase event fires on order confirmation.", consent: "marketing",
    },
    meta_ads: {
      name: "Meta Pixel & Conversions API", cat: "MARKETING", logo: "M", shortTag: "Meta Pixel + Server CAPI + Catalog", setupTimeMin: 3, indiaEssential: true, goTab: "channel-meta",
      hinglish: "Facebook/Instagram ads ke liye Pixel ID yahan, CAPI token server .env mein, aur catalog feed URL Commerce Manager mein.",
      what: "Tracks storefront events for Facebook/Instagram ads (browser Pixel + server Conversions API, deduplicated) and syncs the product catalog for Instagram Shopping and dynamic ads.",
      shared: "Event names, product IDs, value; hashed email/phone for CAPI only after marketing consent. Catalog: public product data.",
      before: ["Meta Business account with a Dataset (Pixel) and Commerce Manager catalog.", "Verify domain uphariq.com in Business Settings → Brand safety → Domains.", "Cost: tracking and catalog are free; ads are paid."],
      dashboardUrl: "https://business.facebook.com/events_manager2", dashboardLabel: "Open Meta Events Manager ↗",
      steps: [
        "Open Meta Events Manager → Data sources → your dataset → Settings and copy the Pixel / Dataset ID. Paste below.",
        "On the same page → Conversions API → Generate access token. Put it in the server .env as META_CAPI_ACCESS_TOKEN.",
        "Optional: copy a Test Event Code (Test events tab) below while testing.",
        "Copy the Catalog feed URL below into Commerce Manager → Catalog → Data sources → Data feed → Scheduled feed.",
        "Enable the Meta Pixel in App embeds (loads only after marketing consent).",
      ],
      fields: [
        { name: "pixelId", label: "Meta Pixel / Dataset ID", placeholder: "15-16 digit Pixel ID", isSecret: false, required: true, pattern: "^\\d{10,20}$", patternHint: "Numeric Pixel ID (10–20 digits)", env: "NEXT_PUBLIC_META_PIXEL_ID" },
        { name: "testEventCode", label: "Test Event Code (optional)", placeholder: "TEST12345", isSecret: false },
        { name: "capiAccessToken", label: "Conversions API (CAPI) Token", isSecret: true, required: true, env: "META_CAPI_ACCESS_TOKEN" },
      ],
      endpoints: [{ label: "Live Facebook / Instagram Catalog feed URL", path: "/api/feeds/meta-catalog", events: ["Scheduled feed: daily or hourly"], where: "Commerce Manager → Catalog → Data sources → Data feed", feed: true }],
      placement: "Pixel loads on all storefront pages only after marketing consent. CAPI runs on the server.", consent: "marketing",
    },
    ga4: {
      name: "Google Analytics 4", cat: "ANALYTICS", logo: "G4", shortTag: "Google Analytics 4 E-Commerce", setupTimeMin: 1, indiaEssential: true,
      hinglish: "Website traffic aur sales report ke liye GA4 Measurement ID (G-…) yahan daalo, phir App embeds mein ON karo.",
      what: "Measures visits and e-commerce events (view_item, add_to_cart, begin_checkout, purchase).",
      shared: "Page URLs, device/browser info, product IDs and order values. Loaded only after analytics consent.",
      before: ["Google Analytics account with a GA4 property and a Web data stream for https://uphariq.com.", "Cost: free."],
      dashboardUrl: "https://analytics.google.com/analytics/web/#/a/admin/streams", dashboardLabel: "Open GA4 Data Streams ↗",
      steps: ["In Google Analytics → Admin → Data streams → Web → your stream.", "Copy the Measurement ID (G-XXXXXXXXXX) and paste it below. Save.", "Optional: Measurement Protocol API secret (same page) → server .env as GA4_API_SECRET for server-side purchase events.", "Go to Apps › App embeds and turn on Google Analytics 4.", "Open the site, accept cookies, and check GA4 → Reports → Realtime."],
      fields: [
        { name: "measurementId", label: "GA4 Measurement ID", placeholder: "G-XXXXXXXXXX", isSecret: false, required: true, pattern: "^G-[A-Z0-9]{6,14}$", patternHint: "Must look like G-XXXXXXXXXX", env: "NEXT_PUBLIC_GA4_MEASUREMENT_ID" },
        { name: "apiSecret", label: "Measurement Protocol Secret (optional)", isSecret: true, env: "GA4_API_SECRET", envNew: true },
      ],
      endpoints: [], placement: "gtag.js in <head> of every page, only after analytics consent.", consent: "analytics",
    },
    gtm: {
      name: "Google Tag Manager", cat: "ANALYTICS", logo: "TM", shortTag: "Google Tag Manager Container", setupTimeMin: 1,
      hinglish: "Agar marketing team GTM use karti hai to GTM-XXXX ID yahan daalo — dataLayer events automatic jaayenge.",
      what: "Loads your GTM container; Uphariq pushes GA4-style e-commerce dataLayer events that tags can use.",
      shared: "Whatever tags you configure in GTM — review them carefully. Loaded only after consent.",
      before: ["Google Tag Manager account with a Web container.", "Avoid loading GA4 twice (in GTM and App embeds).", "Cost: free."],
      dashboardUrl: "https://tagmanager.google.com/", dashboardLabel: "Open Google Tag Manager ↗",
      steps: ["Open Google Tag Manager and copy your Web Container ID (GTM-XXXXXXX).", "Paste it below and Save.", "Turn on Google Tag Manager in App embeds.", "Use GTM Preview mode to confirm events."],
      fields: [{ name: "containerId", label: "GTM Container ID", placeholder: "GTM-XXXXXXX", isSecret: false, required: true, pattern: "^GTM-[A-Z0-9]{4,10}$", patternHint: "Must start with GTM-", env: "NEXT_PUBLIC_GTM_ID" }],
      endpoints: [], placement: "Script in <head> + <noscript> iframe after <body>, only after analytics consent.", consent: "analytics",
    },
    clarity: {
      name: "Microsoft Clarity", cat: "ANALYTICS", logo: "Cl", shortTag: "Free Heatmaps & Session Replays", setupTimeMin: 1,
      hinglish: "Customer website par kahan click karta hai — heatmap ke liye Clarity Project ID yahan daalo.",
      what: "Heatmaps and session recordings to find checkout drop-offs.",
      shared: "Anonymised clicks, scrolls and page views (inputs are masked). Loaded only after analytics consent.",
      before: ["Free Microsoft Clarity account.", "Cost: free."],
      dashboardUrl: "https://clarity.microsoft.com/projects", dashboardLabel: "Open Microsoft Clarity ↗",
      steps: ["Create a project in Microsoft Clarity for uphariq.com.", "Settings → Overview → copy the Project ID (about 10 letters/numbers).", "Paste below, Save, then enable Clarity in App embeds."],
      fields: [{ name: "projectId", label: "Clarity Project ID", placeholder: "e.g. k8x9p2m1q4", isSecret: false, required: true, pattern: "^[a-z0-9]{8,12}$", patternHint: "8–12 lowercase letters/numbers", env: "NEXT_PUBLIC_CLARITY_PROJECT_ID" }],
      endpoints: [], placement: "Script in <head>, only after analytics consent.", consent: "analytics",
    },
    gsc: {
      name: "Google Search Console", cat: "SEO", logo: "SC", shortTag: "Search Console + Sitemaps", setupTimeMin: 1,
      hinglish: "Google ko site verify karke sitemap submit karo — verification code yahan, sitemap URL Search Console mein.",
      what: "Verifies uphariq.com with Google and shows search performance, indexing and errors.",
      shared: "Nothing from customers. Google reads public pages and sitemap.",
      before: ["Google account.", "Cost: free."],
      dashboardUrl: "https://search.google.com/search-console", dashboardLabel: "Open Search Console ↗",
      steps: ["Search Console → Add property → URL prefix → https://uphariq.com.", "Choose HTML tag verification; copy only the content=\"…\" value and paste below. Save (after deploy the tag is added to <head>).", "Click Verify in Search Console.", "Search Console → Sitemaps → submit the sitemap URL below."],
      fields: [{ name: "verificationCode", label: "HTML Meta Verification Code", placeholder: "Paste verification token", isSecret: false, required: true, env: "GOOGLE_SITE_VERIFICATION" }],
      endpoints: [{ label: "Main XML Sitemap URL", path: "/sitemap.xml", events: ["Submit once in Sitemaps"], where: "Search Console → Sitemaps", feed: true }],
      placement: "<meta name=\"google-site-verification\"> in <head> of the home page.",
    },
    bing_webmaster: {
      name: "Bing Webmaster Tools", cat: "SEO", logo: "Bi", shortTag: "Bing + Copilot Search Indexing", setupTimeMin: 1,
      hinglish: "Bing aur Copilot search ke liye site verify karo — msvalidate code yahan.",
      what: "Verifies the site with Bing (also powers Copilot / DuckDuckGo results) and accepts the sitemap.",
      shared: "Nothing from customers.",
      before: ["Microsoft account.", "Cost: free."],
      dashboardUrl: "https://www.bing.com/webmasters", dashboardLabel: "Open Bing Webmaster ↗",
      steps: ["Add your site (or Import from Google Search Console).", "Choose HTML meta tag verification; paste the msvalidate.01 content value below. Save.", "Submit the sitemap URL below in Sitemaps."],
      fields: [{ name: "msvalidate", label: "Bing Verification Code (msvalidate.01)", placeholder: "Paste verification code", isSecret: false, required: true, env: "BING_SITE_VERIFICATION" }],
      endpoints: [{ label: "Sitemap URL for Bing", path: "/sitemap.xml", events: ["Submit once"], where: "Bing Webmaster → Sitemaps", feed: true }],
      placement: "<meta name=\"msvalidate.01\"> in <head>.",
    },
    indexnow: {
      name: "IndexNow", cat: "SEO", logo: "IN", shortTag: "Instant Product/Blog Crawl Ping", setupTimeMin: 1,
      hinglish: "Naya product/blog publish hote hi Bing/Yandex ko turant batane ke liye ek key — Generate dabao aur Save.",
      what: "Pings Bing, Yandex and other IndexNow engines whenever a product or blog is published or updated.",
      shared: "Only the changed public URLs.",
      before: ["No account needed.", "The key file must be reachable at https://uphariq.com/<key>.txt after deploy.", "Cost: free."],
      dashboardUrl: "https://www.indexnow.org/documentation", dashboardLabel: "IndexNow Docs ↗",
      steps: ["Click “Generate key” (or enter your own 8–128 char key: letters, numbers, dashes).", "Save. In production also set INDEXNOW_KEY in .env so the server hosts the key file.", "After deploy open the key file URL below to confirm it shows the key."],
      fields: [{ name: "indexNowKey", label: "IndexNow Key", placeholder: "32-char alphanumeric key", isSecret: false, required: true, pattern: "^[A-Za-z0-9-]{8,128}$", patternHint: "8–128 characters: letters, numbers or -", env: "INDEXNOW_KEY", generate: true }],
      endpoints: [{ label: "Key file URL (must show the key after deploy)", path: "/{key}.txt", events: ["Verified by search engines on first ping"], where: "Hosted by Uphariq", feed: true }],
      placement: "Server-side ping only.",
    },
    whatsapp: {
      name: "WhatsApp Business Platform", cat: "MESSAGING", logo: "WA", shortTag: "Order Alerts · COD Confirm · Recovery", setupTimeMin: 3, indiaEssential: true,
      hinglish: "Order confirm, COD confirm aur shipping update WhatsApp par bhejne ke liye — Phone Number ID yahan, token server .env mein.",
      what: "Sends opt-in WhatsApp template messages: order confirmation, COD confirmation, shipping updates and abandoned-cart reminders.",
      shared: "Customer phone number, first name, order number and tracking link — only for customers who opted in.",
      before: ["Meta Business account, a Meta developer app with WhatsApp product, and a phone number not used on the WhatsApp app.", "Message templates must be approved by Meta.", "Cost: Meta charges per conversation/template — see developers.facebook.com/docs/whatsapp/pricing."],
      dashboardUrl: "https://developers.facebook.com/apps/", dashboardLabel: "Open Meta WhatsApp Cloud API ↗",
      steps: [
        "Open Meta for Developers → your app → WhatsApp → API Setup.",
        "Copy Phone Number ID and WhatsApp Business Account ID and paste below.",
        "Create a System User permanent token (Business Settings → System users) and put it in the server .env as WHATSAPP_ACCESS_TOKEN.",
        "Optional: WhatsApp → Configuration → Webhook → paste the URL below (planned route) to receive delivery/read status.",
        "Create and get approval for templates (order_confirmed, cod_confirm, shipped).",
      ],
      fields: [
        { name: "phoneNumberId", label: "Phone Number ID", placeholder: "e.g. 109283746512345", isSecret: false, required: true, pattern: "^\\d{10,20}$", patternHint: "Numeric ID from API Setup (not your phone number)" },
        { name: "businessAccountId", label: "WhatsApp Business Account ID", placeholder: "WABA ID", isSecret: false, pattern: "^\\d{10,20}$", patternHint: "Numeric WABA ID" },
        { name: "accessToken", label: "Permanent Access Token", isSecret: true, required: true, env: "WHATSAPP_ACCESS_TOKEN", envNew: true },
      ],
      endpoints: [{ label: "WhatsApp status webhook (planned route)", path: "/api/webhooks/whatsapp", planned: true, events: ["messages (status: sent, delivered, read, failed)"], where: "Meta app → WhatsApp → Configuration → Webhook", note: "Route not built yet in the Next.js app. Sending messages works without it." }],
      placement: "Server-side only. For a chat button on the store use the WhatsApp chat widget in App embeds.",
    },
    whatsapp_chat: {
      name: "WhatsApp chat button", cat: "MESSAGING", logo: "WA", icon: "message", shortTag: "Built-in floating chat widget", builtin: true, goTab: "app-embeds",
      hinglish: "Website par WhatsApp chat button — bas number aur message App embeds mein daalo, koi API nahi chahiye.",
      what: "A floating button that opens a WhatsApp chat (wa.me link) with your business number and a prefilled message. No API or approval needed.",
      shared: "Nothing until the customer taps it; then WhatsApp opens on their device.",
      before: ["A WhatsApp / WhatsApp Business number (e.g. +91-9166279396)."],
      steps: ["Open Apps › App embeds → WhatsApp chat button.", "Enter number with country code, prefilled message and position.", "Turn it on and check the storefront."],
      fields: [], endpoints: [], placement: "Floating button on all storefront pages (configurable position).",
    },
    email_smtp: {
      name: "Transactional Email (SMTP / Resend)", cat: "MESSAGING", logo: "@", shortTag: "Order Invoices & Marketing Emails", setupTimeMin: 2,
      hinglish: "Order email aur invoice bhejne ke liye sender email yahan, API key/SMTP password server .env mein.",
      what: "Sends order confirmation, invoice, shipping and password-reset emails from your domain.",
      shared: "Customer email, name and order details in the email body.",
      before: ["Resend / Postmark / Zoho Mail account with uphariq.com domain verified (SPF + DKIM DNS records).", "Cost: free tiers available; check provider pricing."],
      dashboardUrl: "https://resend.com/api-keys", dashboardLabel: "Get Resend / SMTP Key ↗",
      steps: ["Verify uphariq.com in your provider (add the DNS records it shows).", "Enter the sender email (e.g. orders@uphariq.com) and provider/SMTP host below.", "Create an API key / SMTP password and put it in the server .env as EMAIL_API_KEY.", "Test connection, then send a test order email from Notifications."],
      fields: [
        { name: "fromEmail", label: "Sender Email", placeholder: "orders@uphariq.com", isSecret: false, required: true, pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", patternHint: "Enter a valid email address" },
        { name: "smtpHost", label: "Provider / SMTP Host", placeholder: "resend or smtp.zoho.in", isSecret: false },
        { name: "apiKey", label: "API Key / SMTP Password", isSecret: true, required: true, env: "EMAIL_API_KEY", envNew: true },
      ],
      endpoints: [], placement: "Server-side only.",
    },
    sms: {
      name: "DLT-Compliant Indian SMS Provider", cat: "MESSAGING", logo: "SMS", shortTag: "DLT-Approved Indian SMS (MSG91)", setupTimeMin: 2,
      hinglish: "OTP aur delivery SMS ke liye DLT Sender ID yahan, Auth Key server .env mein.",
      what: "Sends OTP and order/delivery SMS through a TRAI DLT-registered sender.",
      shared: "Customer phone number and the message text.",
      before: ["TRAI DLT registration (Entity ID, 6-letter Sender ID, approved templates).", "MSG91 or Fast2SMS account.", "Cost: per SMS — see provider pricing."],
      dashboardUrl: "https://control.msg91.com/app/m/l/authkey", dashboardLabel: "Open MSG91 Authkey ↗",
      steps: ["Log in to MSG91 with your DLT Entity ID and Sender ID configured.", "Paste the 6-letter Sender ID below.", "Copy the Auth Key into the server .env as SMS_AUTH_KEY.", "Test connection, then send a test OTP."],
      fields: [
        { name: "senderId", label: "DLT Sender ID (6 chars)", placeholder: "UPHRIQ", isSecret: false, required: true, pattern: "^[A-Z]{6}$", patternHint: "Exactly 6 capital letters" },
        { name: "authKey", label: "SMS Provider Auth Key", isSecret: true, required: true, env: "SMS_AUTH_KEY", envNew: true },
      ],
      endpoints: [], placement: "Server-side only.",
    },
    reviews: {
      name: "Product reviews", cat: "MARKETING", logo: "RV", icon: "star", shortTag: "Built-in reviews · photo reviews · moderation", builtin: true, goTab: "reviews",
      hinglish: "Reviews built-in hain — koi bahar ka app nahi; sirf asli customer reviews dikhte hain, moderation Products › Reviews mein.",
      what: "Built-in review system (like popular review apps): collect, moderate and show star ratings and photo reviews. Only real reviews are shown and used in structured data.",
      shared: "Nothing external.",
      before: ["Nothing — it is built-in."],
      steps: ["Moderate reviews in Products › Reviews.", "Turn on the Reviews widget in App embeds to show stars on product pages and cards.", "Ask for reviews via the order-delivered email/WhatsApp template."],
      fields: [], endpoints: [], placement: "Product page below description; star summary on product cards.",
    },
    openai: {
      name: "OpenAI (AI Shopping Assistant)", cat: "AI", logo: "AI", shortTag: "AI Gift Concierge & Copy Helper", setupTimeMin: 1,
      hinglish: "AI gift assistant ko aur smart banane ke liye OpenAI key server .env mein — bina key ke bhi built-in assistant chalta hai.",
      what: "Optional: natural-language gift recommendations and copy help, grounded only in live catalog data. Without a key the built-in catalog assistant is used.",
      shared: "Customer's question text and matching catalog snippets (no personal data needed).",
      before: ["OpenAI platform account with billing.", "Cost: pay per token usage — set a monthly limit in OpenAI billing."],
      dashboardUrl: "https://platform.openai.com/api-keys", dashboardLabel: "Open OpenAI API Keys ↗",
      steps: ["Create a project API key in OpenAI.", "Put it in the server .env as OPENAI_API_KEY (never here).", "Optionally choose the model below (also OPENAI_MODEL in .env).", "Test connection, then ask the AI assistant a gift question."],
      fields: [
        { name: "model", label: "Preferred Model", placeholder: "gpt-4o-mini", isSecret: false, env: "OPENAI_MODEL" },
        { name: "apiKey", label: "OpenAI Secret Key", isSecret: true, required: true, env: "OPENAI_API_KEY" },
      ],
      endpoints: [], placement: "Server-side only — the assistant widget calls /api/ai-assistant.",
    },
  };
  const ORDER = ["razorpay", "cashfree", "stripe", "paypal", "cod", "shiprocket", "delhivery", "google_merchant_center", "google_ads", "meta_ads", "reviews", "ga4", "gtm", "clarity", "gsc", "bing_webmaster", "indexnow", "whatsapp", "whatsapp_chat", "email_smtp", "sms", "openai"];
  const appList = () => {
    const D = S.data();
    const keys = ORDER.slice();
    (D.integrations || []).forEach((i) => { if (!APPS[i.key]) { APPS[i.key] = { name: i.name, cat: i.category, logo: i.name.slice(0, 2), shortTag: "", what: i.description || "", steps: [], fields: [], endpoints: [], before: [] }; keys.push(i.key); } });
    return keys.map((k) => {
      const meta = (D.integrations || []).find((i) => i.key === k);
      return { key: k, ...APPS[k], description: (meta && meta.description) || APPS[k].what };
    });
  };

  /* ───────── app state ───────── */
  const appsState = () => S.get("apps", {});
  const appState = (k) => ({ values: {}, mode: "test", status: "Not connected", enabled: false, ...(appsState()[k] || {}) });
  const saveApp = (k, st) => { const all = appsState(); all[k] = st; S.set("apps", all); };
  const logApp = (k, action, result, detail) => {
    const L = S.get("appLogs", []);
    L.unshift({ at: new Date().toISOString(), app: k, action, result, detail: detail || "" });
    S.set("appLogs", L.slice(0, 300));
  };
  const publicFields = (a) => (a.fields || []).filter((f) => !f.isSecret);
  const secretFields = (a) => (a.fields || []).filter((f) => f.isSecret);
  const hasRequiredPublic = (k) => {
    const a = APPS[k]; if (!a) return false;
    const st = appState(k);
    const req = publicFields(a).filter((f) => f.required);
    return req.length > 0 && req.every((f) => String(st.values[f.name] || "").trim() && (!f.pattern || new RegExp(f.pattern).test(st.values[f.name])));
  };
  const statusOf = (a) => (a.builtin ? "Built-in" : a.inactive && appState(a.key).status === "Not connected" ? "Inactive" : appState(a.key).status);
  const statusPill = (s) => S.pill(s, s === "Built-in" ? "ok" : s === "Inactive" ? "muted" : s === "Verified" ? "ok" : s === "Error" ? "err" : s === "Credentials saved" ? "info" : "muted");
  const validateField = (f, v, mode) => {
    v = String(v || "").trim();
    if (f.required && !v) return `${f.label} is required.`;
    if (v && f.pattern && !new RegExp(f.pattern).test(v)) return `Invalid format. ${f.patternHint || ""}`.trim();
    return "";
  };
  const modeMismatch = (a, values, mode) => {
    if (!a.modeField) return "";
    const v = String(values[a.modeField] || "");
    if (!v) return "";
    if (mode === "live" && a.modeTest.test(v)) return "This is a TEST key but Mode is Live — use live keys or switch Mode to Test.";
    if (mode === "test" && a.modeLive.test(v)) return "This is a LIVE key but Mode is Test — use test keys or switch Mode to Live.";
    return "";
  };

  /* ───────── FAQ per category ───────── */
  const FAQ = {
    PAYMENTS: [
      ["Payment succeeds but order stays Pending", "The webhook is not reaching the server or its signature fails. Check the Webhook URL is exactly the one shown here, the events are ticked, and RAZORPAY_WEBHOOK_SECRET / WEBHOOK_SIGNING_SECRET in .env equals the secret typed in the provider dashboard."],
      ["“Authentication failed” / wrong mode keys", "Test keys (rzp_test_, pk_test_) only work in Test mode and Live keys only in Live. Key ID and Key Secret must come from the same mode and the same key pair — regenerating a key invalidates the old secret."],
      ["Webhook signature mismatch", "The secret in the provider's webhook settings must match .env exactly (no spaces/quotes). Restart the server after changing .env."],
      ["Amount mismatch", "The server refuses to mark Paid if the paid amount differs from the order total. Check discounts/shipping weren't changed after the payment started."],
    ],
    SHIPPING: [
      ["Authentication error from Shiprocket", "Use the API user (Settings → API), not your main login. The API user password goes in SHIPROCKET_PASSWORD."],
      ["Pickup location not found", "The Pickup Location Name must match the nickname in Shiprocket exactly (case-sensitive)."],
      ["PIN code shows not serviceable", "Check the courier serves that PIN and that COD is enabled for it in the courier panel."],
    ],
    MARKETING: [
      ["Merchant Center can't fetch the feed", "The feed URL works only on the deployed production site (https://uphariq.com). On the GitHub Pages demo it is not live."],
      ["Products disapproved", "Typical causes: missing image, price mismatch between feed and page, missing shipping/returns policy, or unverified domain. See Sales channels › Google for local readiness checks."],
      ["Domain verification", "Verify uphariq.com once in Search Console (Google) and Business Settings → Domains (Meta). Use the meta-tag method; the tag is added to <head> after deploy."],
      ["Events counted twice (Pixel + CAPI)", "Uphariq sends the same event_id in both so Meta deduplicates. Don't also install the Pixel via GTM."],
    ],
    ANALYTICS: [
      ["No data in GA4 Realtime", "The tag loads only after the visitor accepts analytics cookies. Accept the banner, disable ad-blockers and check the Measurement ID matches the web stream."],
      ["Duplicate page views", "Load GA4 either directly (App embeds) or through GTM — not both."],
      ["Clarity shows no recordings", "Recordings appear after ~2 hours and only for visitors who consented."],
    ],
    SEO: [
      ["Verification failed", "The meta tag goes live only after deploy. Paste only the content value (not the full <meta> tag), deploy, then click Verify."],
      ["Sitemap couldn't be read", "Use https://uphariq.com/sitemap.xml on production. The demo sitemap lives on the GitHub Pages domain."],
      ["IndexNow key error", "The key file https://uphariq.com/<key>.txt must return exactly the key."],
    ],
    MESSAGING: [
      ["WhatsApp message not delivered", "Business-initiated messages must use an approved template, and the customer must have opted in."],
      ["Token expired", "Temporary tokens from API Setup expire in 24h. Use a System User permanent token."],
      ["Emails go to spam", "Add SPF, DKIM (and DMARC) records shown by your email provider for uphariq.com."],
      ["SMS rejected", "Message text must match a DLT-approved template exactly, sent from your registered Sender ID."],
    ],
    AI: [
      ["Assistant gives generic answers", "Without OPENAI_API_KEY the built-in catalog assistant is used. Add the key on the server and restart."],
      ["Unexpected costs", "Set a monthly usage limit in OpenAI billing settings."],
    ],
  };

  /* ═════════ TAB: apps (list + detail) ═════════ */
  const howItWorks = () =>
    S.card(
      "How apps work in Uphariq",
      `<div class="st-apps-hing">Simple: provider par account banao → wahan se ID/keys copy karo → public ID yahan paste karo, secret key server .env mein → hamara webhook/feed URL provider ke dashboard mein paste karo → Test → Enable.</div>
      <div class="st-apps-flow">
        <div class="st-apps-flow-step"><b>1 · Create account</b>Sign up at the provider (Razorpay, Shiprocket, Google…) and finish KYC/verification.</div><span class="st-apps-flow-arrow">→</span>
        <div class="st-apps-flow-step"><b>2 · Copy keys / IDs</b>Open the official dashboard link on the app page and copy the values it names.</div><span class="st-apps-flow-arrow">→</span>
        <div class="st-apps-flow-step"><b>3 · Paste</b>Public IDs here. Secrets in the production server <code>.env</code> — never in the browser.</div><span class="st-apps-flow-arrow">→</span>
        <div class="st-apps-flow-step"><b>4 · Give our URL</b>Paste our webhook / feed URL into the provider dashboard so it can talk back.</div><span class="st-apps-flow-arrow">→</span>
        <div class="st-apps-flow-step"><b>5 · Test connection</b>Static demo checks formats; production server verifies with the secret.</div><span class="st-apps-flow-arrow">→</span>
        <div class="st-apps-flow-step"><b>6 · Enable</b>Allowed only after the server marks the app <b>Verified</b>.</div>
      </div>
      <p class="st-muted" style="margin:8px 0 0">Status meanings: <b>Not connected</b> (nothing saved) · <b>Credentials saved</b> (public IDs saved and formats valid) · <b>Verified</b> (server test passed) · <b>Error</b> (last test failed). This static demo never shows “Verified”.</p>`
    );

  function renderAppsList() {
    const ui = (S.ui.appsList = S.ui.appsList || { cat: "", q: "", view: "cards" });
    const all = appList();
    const q = ui.q.toLowerCase().trim();
    const rows = all.filter((a) => (!ui.cat || a.cat === ui.cat) && (!q || (a.name + " " + a.shortTag + " " + a.description + " " + catLabel(a.cat)).toLowerCase().includes(q)));
    const counts = { saved: 0, verified: 0, error: 0 };
    all.forEach((a) => { const s = statusOf(a); if (s === "Credentials saved") counts.saved++; if (s === "Verified") counts.verified++; if (s === "Error") counts.error++; });
    const cats = `<div class="st-apps-cats">${[["", "All"], ...CATS].map(([v, l]) => `<button class="st-apps-cat ${ui.cat === v ? "active" : ""}" onclick="${S.on(() => { ui.cat = v; S.rerender(); })}">${esc(l)} <span class="st-apps-mini">${v ? all.filter((a) => a.cat === v).length : all.length}</span></button>`).join("")}</div>`;
    const ic0 = window.ic || (() => "");
    const toolbar = `<div class="st-apps-inline" style="margin-bottom:10px"><input class="sh-input" id="st-apps-q" type="search" placeholder="Search apps (e.g. razorpay, pixel, sitemap)…" value="${esc(ui.q)}" oninput="${S.on((e) => { ui.q = e.target.value; S.rerender(); })}"/><div style="flex:0 0 auto;display:flex;gap:6px"><button class="sh-btn ${ui.view === "cards" ? "sh-btn-dark" : ""}" onclick="${S.on(() => { ui.view = "cards"; S.rerender(); })}">${ic0("grid", 13)} Cards</button><button class="sh-btn ${ui.view === "table" ? "sh-btn-dark" : ""}" onclick="${S.on(() => { ui.view = "table"; S.rerender(); })}">${ic0("menu", 13)} Table</button></div></div>`;
    const toggle = (a) => {
      const st = appState(a.key);
      if (a.builtin) return `<button class="sh-btn" onclick="event.stopPropagation();${S.on(() => S.go(a.goTab))}">Configure</button>`;
      const can = st.status === "Verified";
      return `<label class="st-switch" title="${can ? "Enable / disable" : "Enable is available after the server marks this app Verified"}" onclick="event.stopPropagation()"><input type="checkbox" ${st.enabled && can ? "checked" : ""} ${can ? "" : "disabled"} onchange="${S.on((e) => { const s2 = appState(a.key); s2.enabled = e.target.checked; saveApp(a.key, s2); logApp(a.key, e.target.checked ? "enable" : "disable", "ok"); S.rerender(); })}"/><span></span></label>`;
    };
    const cards = rows.length
      ? `<div class="st-apps-grid">${rows.map((a) => `<div class="st-apps-card" data-app="${esc(a.key)}" onclick="${S.on(() => S.go("apps", { app: a.key }))}">
          <div class="st-apps-head"><span class="st-apps-logo">${a.icon ? ic0(a.icon, 16) : esc(a.logo || a.name.slice(0, 2))}</span><div style="min-width:0"><h3>${esc(a.name)}</h3><div class="st-apps-mini">${esc(catLabel(a.cat))}${a.indiaEssential ? " · India essential" : ""}${a.setupTimeMin ? ` · ~${a.setupTimeMin} min` : ""}</div></div></div>
          <p>${esc(a.shortTag || "")}</p>
          <div class="st-apps-card-foot">${statusPill(statusOf(a))}${toggle(a)}</div></div>`).join("")}</div>`
      : `<div class="sh-card sh-empty"><strong>No apps match</strong><span class="st-muted">Clear the search or category filter.</span></div>`;
    const table = S.table({
      id: "apps-list", noun: "apps", rows, rowKey: (r) => r.key,
      columns: [
        { key: "name", label: "App", render: (r) => `<strong>${esc(r.name)}</strong><div class="st-apps-mini">${esc(r.shortTag || "")}</div>`, text: (r) => r.name },
        { key: "cat", label: "Category", text: (r) => catLabel(r.cat), render: (r) => esc(catLabel(r.cat)) },
        { key: "status", label: "Status", text: (r) => statusOf(r), render: (r) => statusPill(statusOf(r)) },
        { key: "lastChecked", label: "Last checked", text: (r) => appState(r.key).lastChecked || "", render: (r) => esc(S.date(appState(r.key).lastChecked)) },
        { key: "dash", label: "Dashboard", text: (r) => r.dashboardUrl || "", render: (r) => (r.dashboardUrl ? `<a href="${esc(r.dashboardUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${esc(r.dashboardLabel || "Open ↗")}</a>` : "—") },
      ],
      filters: [{ key: "status", label: "Status", options: [["Not connected", "Not connected"], ["Credentials saved", "Credentials saved"], ["Verified", "Verified"], ["Error", "Error"], ["Built-in", "Built-in"], ["Inactive", "Inactive"]], test: (r, v) => statusOf(r) === v }],
      search: (r) => r.name + " " + r.shortTag,
      onOpen: (r) => S.go("apps", { app: r.key }),
      exportName: "uphariq-apps",
    });
    return S.page({
      title: "Apps & integrations",
      subtitle: `${all.length} apps · ${counts.saved} with credentials saved · ${counts.verified} verified · ${counts.error} with errors`,
      actions: `${S.btn("App embeds", S.on(() => S.go("app-embeds")))} ${S.btn("Connection log", S.on(showAllLogs))}`,
      body: `${howItWorks()}${cats}${toolbar}${ui.view === "table" ? table : cards}`,
    });
  }
  function showAllLogs() {
    const L = S.get("appLogs", []);
    S.modal({ title: "Connection log (all apps)", wide: true, body: L.length ? `<table class="sh-table"><thead><tr><th>When</th><th>App</th><th>Action</th><th>Result</th><th>Detail</th></tr></thead><tbody>${L.slice(0, 100).map((l) => `<tr><td>${esc(S.date(l.at))}</td><td>${esc((APPS[l.app] || {}).name || l.app)}</td><td>${esc(l.action)}</td><td>${S.pill(l.result, l.result === "ok" ? "ok" : l.result === "error" ? "err" : "info")}</td><td>${esc(l.detail)}</td></tr>`).join("")}</tbody></table>` : `<div class="sh-empty"><strong>No activity yet</strong><span class="st-muted">Saving, testing or disconnecting an app is logged here.</span></div>`, actions: [{ label: "Close" }] });
  }

  function endpointBlock(a, st) {
    if (!a.endpoints || !a.endpoints.length) return "";
    const key = (st.values || {}).indexNowKey || "{key}";
    return S.card(
      a.endpoints.some((e) => e.feed) && !a.endpoints.some((e) => !e.feed) ? "Feed / URL to give the provider" : "Webhook / feed URLs to paste in the provider dashboard",
      a.endpoints.map((e) => {
        const url = SITE + e.path.replace("{key}", key);
        return `<div style="margin-bottom:14px">${S.copyBox(url, e.label + (e.planned ? " — planned" : ""))}
          <div class="st-apps-mini" style="margin-top:4px">Paste it in: <b>${esc(e.where || "")}</b></div>
          ${e.events && e.events.length ? `<div class="st-apps-mini" style="margin-top:6px">${e.feed ? "Schedule:" : "Subscribe to these events:"}</div><div class="st-apps-events">${e.events.map((ev) => `<span class="st-chip"><code>${esc(ev)}</code></span>`).join("")}</div>` : ""}
          ${e.note ? `<small class="st-help">${esc(e.note)}</small>` : ""}</div>`;
      }).join("") + `<div class="st-notice st-notice-warn">On the GitHub Pages demo these endpoints are <b>not live</b> — they start working after the production Next.js build is deployed on https://uphariq.com.</div>`
    );
  }

  function renderAppDetail(k) {
    const a0 = APPS[k];
    if (!a0) return S.page({ title: "App not found", back: "apps", body: `<div class="sh-card sh-empty"><strong>Unknown app “${esc(k)}”</strong></div>` });
    const a = { key: k, ...a0 };
    const st = appState(k);
    S.ui.appDraft = S.ui.appDraft || {};
    if (!S.dirty || !S.ui.appDraft[k]) S.ui.appDraft[k] = { values: { ...st.values }, mode: st.mode || "test" };
    const dr = S.ui.appDraft[k];
    const errId = (n) => `st-apps-err-${k}-${n}`;
    const keys = appList().map((x) => x.key);

    const validateAll = () => {
      let ok = true;
      publicFields(a).forEach((f) => {
        const m = validateField(f, dr.values[f.name]);
        const el = document.getElementById(errId(f.name));
        if (el) el.textContent = m;
        if (m) ok = false;
      });
      const mm = modeMismatch(a, dr.values, dr.mode);
      const mel = document.getElementById(errId("__mode"));
      if (mel) mel.textContent = mm;
      if (mm) ok = false;
      return ok;
    };
    const persist = (status, msg) => {
      const s2 = appState(k);
      s2.values = {};
      publicFields(a).forEach((f) => { const v = String(dr.values[f.name] || "").trim(); if (v) s2.values[f.name] = v; });
      s2.mode = dr.mode;
      if (status) s2.status = status;
      else s2.status = hasAnyValue(s2.values) ? (s2.status === "Verified" ? "Credentials saved" : "Credentials saved") : "Not connected";
      if (s2.status !== "Verified") s2.enabled = false;
      if (msg !== undefined) s2.lastMessage = msg;
      saveApp(k, s2);
      return s2;
    };
    const hasAnyValue = (v) => Object.values(v || {}).some((x) => String(x || "").trim());
    S.editor({
      save: () => {
        if (!validateAll()) { S.toast("Fix the highlighted fields before saving"); return false; }
        const s2 = persist(null, "Saved — run Test connection.");
        logApp(k, "save", "ok", `Mode ${dr.mode}; ${Object.keys(s2.values).join(", ") || "no values"}`);
        S.ui.appDraft[k] = null;
        S.toast(`${a.name}: settings saved`);
        setTimeout(() => S.rerender(), 0);
      },
      discard: () => { S.ui.appDraft[k] = null; S.rerender(); },
    });
    const runTest = () => {
      const s0 = appState(k);
      const now = new Date().toISOString();
      if (!validateAll()) {
        const s2 = { ...s0, status: "Error", lastChecked: now, lastMessage: "Format check failed — see highlighted fields.", enabled: false };
        saveApp(k, s2);
        logApp(k, "test", "error", "Client-side format check failed");
        S.toast("Test failed — fix the highlighted fields");
        return;
      }
      if (!publicFields(a).some((f) => String(dr.values[f.name] || "").trim())) {
        saveApp(k, { ...s0, status: "Error", lastChecked: now, lastMessage: "Nothing to test — fill the fields first.", enabled: false });
        logApp(k, "test", "error", "No values");
        S.rerender();
        return;
      }
      const s2 = persist("Credentials saved", "Format looks valid — final verification runs on the server after deploy.");
      s2.lastChecked = now;
      saveApp(k, s2);
      logApp(k, "test", "format ok", "Format looks valid — server verification pending (static demo)");
      S.ui.appDraft[k] = null;
      S.clearDirty();
      S.toast("Format looks valid — final verification runs on the server after deploy");
      S.rerender();
    };
    const disconnect = () =>
      S.confirm(`Disconnect <b>${esc(a.name)}</b>? This clears the public values saved in this browser and disables the app. Server secrets in .env are not touched — remove them on the server if needed.`, () => {
        saveApp(k, { values: {}, mode: "test", status: "Not connected", enabled: false, lastChecked: appState(k).lastChecked, lastMessage: "Disconnected" });
        const emb = S.get("appEmbeds", {});
        Object.keys(EMBEDS).forEach((ek) => { if (EMBEDS[ek].app === k && emb[ek]) emb[ek].enabled = false; });
        S.set("appEmbeds", emb);
        logApp(k, "disconnect", "ok", "Public values cleared");
        S.ui.appDraft[k] = null;
        S.clearDirty();
        S.toast(`${a.name} disconnected`);
        S.rerender();
      }, "Disconnect");

    const fieldHtml = (f) => {
      const id = `st-apps-f-${k}-${f.name}`;
      const gen = f.generate ? `<button type="button" class="sh-btn" style="margin-top:6px" onclick="${S.on(() => { const hex = Array.from(crypto.getRandomValues(new Uint8Array(16))).map((b) => b.toString(16).padStart(2, "0")).join(""); dr.values[f.name] = hex; const el = document.getElementById(id); if (el) el.value = hex; S.markDirty(); validateAll(); })}">Generate key</button>` : "";
      return `<label class="st-field"><span class="sh-label">${esc(f.label)}${f.required ? " *" : ""}</span>
        <input class="sh-input" id="${id}" value="${esc(dr.values[f.name] || "")}" placeholder="${esc(f.placeholder || "")}" autocomplete="off" spellcheck="false"
          oninput="${S.on((e) => { dr.values[f.name] = e.target.value; S.markDirty(); const el = document.getElementById(errId(f.name)); if (el) el.textContent = e.target.value ? validateField(f, e.target.value) : ""; const mel = document.getElementById(errId("__mode")); if (mel) mel.textContent = modeMismatch(a, dr.values, dr.mode); })}"/>
        <span class="st-apps-err" id="${errId(f.name)}" role="alert"></span>
        ${f.patternHint ? `<small class="st-help">${esc(f.patternHint)}${f.env ? ` · production env: <code>${esc(f.env)}</code>` : ""}</small>` : f.env ? `<small class="st-help">Production env: <code>${esc(f.env)}</code></small>` : ""}${gen}</label>`;
    };
    const ic0 = window.ic || (() => "");
    const secretHtml = (f) =>
      `<div class="st-apps-secret"><label class="st-field"><span class="sh-label">${ic0("lock", 13)} ${esc(f.label)}${f.required ? " *" : ""}</span>
        <input class="sh-input" disabled value="" placeholder="Server secret — not entered in the browser"/>
        <small class="st-help"><b>Server secret — set in production .env as ${esc(f.env || "")} (never stored in the browser)</b>${f.envNew ? " · add this variable to .env.example" : ""}. The production admin can also store it AES-encrypted (CREDENTIALS_ENCRYPTION_KEY).</small></label>
        ${S.copyBox(`${f.env}=`, "Env line template")}</div>`;

    const builtinBody = () =>
      S.card("What it does", `<p style="font-size:13.5px;line-height:1.55;margin:0 0 8px">${esc(a.what)}</p>${kv([["Data shared", esc(a.shared || "—")], ["Where it shows", esc(a.placement || "—")]])}`) +
      S.card("How to set it up", `<ol class="st-steps">${a.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><div style="margin-top:10px">${S.btn("Open settings →", S.on(() => S.go(a.goTab)), "primary")}</div>`);

    const mm = modeMismatch(a, dr.values, dr.mode);
    const logs = S.get("appLogs", []).filter((l) => l.app === k).slice(0, 30);
    const faq = FAQ[a.cat] || [];
    const pubs = publicFields(a);
    const secs = secretFields(a);

    const main = a.builtin
      ? builtinBody()
      : `
      ${a.inactive ? `<div class="st-notice st-notice-warn">PayPal is <b>inactive</b>: it is not wired into checkout yet. You can save the public Client ID for later; customers will not see PayPal.</div>` : ""}
      ${S.card("What it does", `<p style="font-size:13.5px;line-height:1.55;margin:0 0 8px">${esc(a.what)}</p>${kv([["Data shared", esc(a.shared || "—")], ["Category", esc(catLabel(a.cat))], ["Setup time", a.setupTimeMin ? `about ${a.setupTimeMin} min` : "—"]])}`)}
      ${S.card("Before you start", `<ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.6">${(a.before || []).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`)}
      ${S.card("Step-by-step guide", `<ol class="st-steps">${a.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">${a.dashboardUrl ? ext(a.dashboardUrl, a.dashboardLabel || "Open dashboard ↗", "primary") : ""}</div><small class="st-help">Links open the provider's official dashboard in a new tab. Log in there with your own account.</small>`, a.dashboardUrl ? ext(a.dashboardUrl, "Open ↗") : "")}
      ${S.card("Credentials", `
        <div class="st-grid-2">${S.select({ id: `st-apps-mode-${k}`, label: "Mode", value: dr.mode, options: [["test", "Test / Sandbox"], ["live", "Live / Production"]], dirty: false }).replace("<select", `<select onchange="${S.on((e) => { dr.mode = e.target.value; S.markDirty(); const mel = document.getElementById(errId("__mode")); if (mel) mel.textContent = modeMismatch(a, dr.values, dr.mode); })}"`)}<div></div></div>
        <span class="st-apps-err" id="${errId("__mode")}" role="alert">${esc(mm)}</span>
        ${pubs.length ? `<div class="sh-label" style="margin:10px 0 4px">Public IDs — saved here</div>${pubs.map(fieldHtml).join("")}` : ""}
        ${secs.length ? `<div class="sh-label" style="margin:14px 0 4px">Secrets — server only</div>${secs.map(secretHtml).join("")}` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${S.btn("Save", S.on(() => S.saveCurrent() || (!S.dirty && S.toast("Nothing to save"))), "primary")}${S.btn("Test connection", S.on(runTest))}${S.btn("Disconnect", S.on(disconnect), "danger")}</div>
        ${st.lastMessage ? `<div class="st-notice ${st.status === "Error" ? "st-notice-err" : "st-notice-info"}" style="margin-top:10px" id="st-apps-result">${esc(st.lastMessage)}</div>` : ""}
      `)}
      ${endpointBlock(a, st)}
      ${S.card("How “Test connection” works", `<ul style="margin:0;padding-left:18px;font-size:13px;line-height:1.6"><li><b>This static demo</b> checks only formats and required public fields in the browser. A pass sets status <b>Credentials saved</b> — never “Verified”.</li><li><b>Production Next.js admin</b> (Admin › Integrations) re-runs the check on the server with the secrets from .env / the encrypted vault and records the result (lastTestAt, lastTestStatus). Only a passing server check marks the app <b>Verified</b>; a live API ping to the provider (e.g. fetching the Razorpay account with the key pair) is the final confirmation step.</li><li>After deploy, do one real end-to-end test (test payment, test shipment, Realtime view…) before switching Mode to Live.</li></ul>`)}
      ${S.card("Placement & consent", `<p style="font-size:13.5px;margin:0">${esc(a.placement || "—")}</p>${a.consent ? `<div class="st-notice st-notice-info" style="margin-top:8px">Consent category: <b>${esc(a.consent)}</b>. The script loads only after the visitor accepts ${esc(a.consent)} cookies in the Uphariq cookie banner.</div>` : ""}`)}
    `;
    const side = `
      ${S.card("Status", `<div style="margin-bottom:8px">${statusPill(statusOf(a))}</div>${kv([["Mode", esc(st.mode === "live" ? "Live" : "Test")], ["Last checked", esc(S.date(st.lastChecked))], ["Enabled", st.enabled && st.status === "Verified" ? "Yes" : "No"]])}${a.builtin ? "" : `<label class="st-check" title="Requires Verified"><input type="checkbox" disabled ${st.enabled ? "checked" : ""}/> <span>Enabled</span></label><small class="st-help">Enable unlocks after the production server marks this app Verified.</small>`}`)}
      ${S.card("Hinglish mein", `<div class="st-apps-hing" style="margin:0">${esc(a.hinglish || "")}</div>`)}
      ${S.card("Connection log", logs.length ? `<div class="st-apps-log">${logs.map((l) => `<div class="st-list-row" style="display:block;padding:6px 0;border-bottom:1px solid #EEF1F4"><div style="display:flex;justify-content:space-between;gap:6px"><b style="font-size:12.5px">${esc(l.action)}</b>${S.pill(l.result, l.result === "ok" ? "ok" : l.result === "error" ? "err" : "info")}</div><div class="st-apps-mini">${esc(S.date(l.at))} · ${esc(l.detail)}</div></div>`).join("")}</div>` : `<p class="st-muted" style="margin:0">No activity yet.</p>`)}
      ${faq.length ? S.card("Troubleshooting", `<div class="st-apps-faq">${faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join("")}</div>`) : ""}
    `;
    return S.page({
      title: a.name,
      back: "apps",
      backLabel: "All apps",
      badges: statusPill(statusOf(a)),
      subtitle: esc(`${catLabel(a.cat)} · ${a.shortTag || ""}`),
      actions: S.prevNext("apps", keys, k, "app"),
      body: `<div class="st-apps-hing">${esc(a.hinglish || "")}</div><div class="st-layout"><div class="st-stack">${main}</div><div class="st-stack">${side}</div></div>`,
    });
  }

  S.register("apps", { title: "Apps & integrations", render: () => (S.param("app") ? renderAppDetail(S.param("app")) : renderAppsList()) });

  /* ═════════ TAB: app-embeds ═════════ */
  const appVal = (k, f) => (appState(k).values || {})[f] || "";
  const EMBEDS = {
    razorpay: {
      name: "Razorpay checkout", app: "razorpay", where: "Checkout page · end of <body>", consent: "Strictly necessary (no consent needed)",
      ready: () => hasRequiredPublic("razorpay"), need: "Save a valid Razorpay Key ID in Apps › Razorpay",
      snippet: () => `<script src="https://checkout.razorpay.com/v1/checkout.js"></script>\n<script>\n  // created by the checkout page after the server creates a Razorpay order\n  const rzp = new Razorpay({ key: "${appVal("razorpay", "keyId")}", order_id: "<server order id>", currency: "INR", name: "Uphariq" });\n</script>`,
    },
    reviews: {
      name: "Reviews widget", app: "reviews", where: "Product page (below description) + star summary on product cards", consent: "Not required (first-party)",
      ready: () => true, need: "",
      settings: [["showOnCards", "Show stars on product cards", "check"], ["photoReviews", "Allow photo reviews", "check"]],
      snippet: (c) => `<!-- Rendered server-side by Uphariq; only approved real reviews -->\n<section data-uphariq-reviews="product" data-photos="${c.photoReviews ? "on" : "off"}"></section>\n${c.showOnCards ? '<span data-uphariq-stars="card"></span>' : "<!-- stars on cards disabled -->"}\n<!-- Review/AggregateRating JSON-LD is emitted only when real reviews exist -->`,
    },
    whatsapp: {
      name: "WhatsApp chat button", app: "whatsapp_chat", where: "All storefront pages · floating button before </body>", consent: "Not required (opens WhatsApp only on tap)",
      ready: (c) => /^\+?\d{10,15}$/.test(String((c && c.number) || "").replace(/[\s-]/g, "")), need: "Enter a WhatsApp number with country code below",
      settings: [["number", "WhatsApp number (with country code)", "text", "+919166279396"], ["message", "Prefilled message", "text", "Hi Uphariq, I need help with a personalised frame"], ["position", "Position", "select", [["right", "Bottom right"], ["left", "Bottom left"]]]],
      snippet: (c) => { const n = String(c.number || "").replace(/[^\d]/g, ""); return `<a href="https://wa.me/${n}?text=${encodeURIComponent(c.message || "")}" target="_blank" rel="noopener"\n   class="uphariq-wa-btn" style="position:fixed;bottom:20px;${c.position === "left" ? "left" : "right"}:20px;z-index:50"\n   aria-label="Chat on WhatsApp"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg></a>`; },
    },
    ga4: {
      name: "Google Analytics 4", app: "ga4", where: "<head> of every page", consent: "Analytics — loads only after consent",
      ready: () => hasRequiredPublic("ga4"), need: "Save the GA4 Measurement ID (G-…) in Apps › Google Analytics 4",
      snippet: () => { const id = appVal("ga4", "measurementId"); return `<!-- injected only after analytics consent -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag('js', new Date());\n  gtag('config', '${id}');\n</script>`; },
    },
    meta_pixel: {
      name: "Meta Pixel", app: "meta_ads", where: "<head> of every page", consent: "Marketing — loads only after consent",
      ready: () => hasRequiredPublic("meta_ads"), need: "Save the Meta Pixel / Dataset ID in Apps › Meta Pixel & Conversions API",
      snippet: () => { const id = appVal("meta_ads", "pixelId"); return `<!-- injected only after marketing consent -->\n<script>\n  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?\n  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;\n  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;\n  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,\n  document,'script','https://connect.facebook.net/en_US/fbevents.js');\n  fbq('init', '${id}');\n  fbq('track', 'PageView'); // same event_id is sent by server CAPI for dedup\n</script>`; },
    },
    clarity: {
      name: "Microsoft Clarity", app: "clarity", where: "<head> of every page", consent: "Analytics — loads only after consent",
      ready: () => hasRequiredPublic("clarity"), need: "Save the Clarity Project ID in Apps › Microsoft Clarity",
      snippet: () => `<!-- injected only after analytics consent -->\n<script>\n  (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};\n  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;\n  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);\n  })(window, document, "clarity", "script", "${appVal("clarity", "projectId")}");\n</script>`,
    },
    gtm: {
      name: "Google Tag Manager", app: "gtm", where: "<head> script + <noscript> right after <body>", consent: "Analytics — loads only after consent (configure Consent Mode in GTM)",
      ready: () => hasRequiredPublic("gtm"), need: "Save the GTM Container ID in Apps › Google Tag Manager",
      snippet: () => { const id = appVal("gtm", "containerId"); return `<!-- <head>, after analytics consent -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\nnew Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\nj=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n})(window,document,'script','dataLayer','${id}');</script>\n<!-- right after <body> -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`; },
    },
  };
  const EMBED_DEFAULTS = { reviews: { showOnCards: true, photoReviews: true }, whatsapp: { number: "+919166279396", message: "Hi Uphariq, I need help with my order", position: "right" } };
  const embedCfg = (key) => ({ enabled: false, ...(EMBED_DEFAULTS[key] || {}), ...((S.get("appEmbeds", {}) || {})[key] || {}) });
  const saveEmbed = (key, cfg) => { const all = S.get("appEmbeds", {}); all[key] = cfg; S.set("appEmbeds", all); };
  function setEmbedEnabled(key, on) {
    const e = EMBEDS[key];
    const c = embedCfg(key);
    if (on && !e.ready(c)) {
      S.toast(`Can't enable ${e.name}: ${e.need}`);
      S.rerender();
      return false;
    }
    c.enabled = !!on;
    saveEmbed(key, c);
    S.log(`App embed ${on ? "enabled" : "disabled"}`, e.name);
    S.toast(`${e.name} ${on ? "enabled" : "disabled"}`);
    S.rerender();
    return true;
  }
  S.appEmbeds = { setEnabled: setEmbedEnabled, config: embedCfg, keys: () => Object.keys(EMBEDS) };

  function renderEmbeds() {
    const ui = (S.ui.embedsOpen = S.ui.embedsOpen || {});
    const rows = Object.entries(EMBEDS).map(([key, e]) => {
      const c = embedCfg(key);
      const ready = e.ready(c);
      const settings = (e.settings || []).map(([f, label, type, extra]) => {
        const id = `st-emb-${key}-${f}`;
        const upd = (v) => { const c2 = embedCfg(key); c2[f] = v; if (key === "whatsapp" && f === "number" && c2.enabled && !e.ready(c2)) c2.enabled = false; saveEmbed(key, c2); };
        if (type === "check") return `<label class="st-check"><input type="checkbox" id="${id}" ${c[f] ? "checked" : ""} onchange="${S.on((ev) => { upd(ev.target.checked); S.rerender(); })}"/> <span>${esc(label)}</span></label>`;
        if (type === "select") return `<label class="st-field"><span class="sh-label">${esc(label)}</span><select class="sh-select" id="${id}" onchange="${S.on((ev) => { upd(ev.target.value); S.rerender(); })}">${extra.map(([v, l]) => `<option value="${v}" ${c[f] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
        return `<label class="st-field"><span class="sh-label">${esc(label)}</span><input class="sh-input" id="${id}" value="${esc(c[f] || "")}" placeholder="${esc(extra || "")}" oninput="${S.on((ev) => { upd(ev.target.value); S.rerender(); })}"/></label>`;
      }).join("");
      return `<div class="sh-card st-card" data-embed="${key}">
        <div class="st-apps-row" style="border:0;padding-top:0">
          <div><div style="font-weight:600;font-size:14px">${esc(e.name)} ${c.enabled ? S.pill("Enabled", "ok") : S.pill("Off", "muted")}</div>
          <div class="st-apps-mini">Injected: ${esc(e.where)} · ${esc(e.consent)}</div>
          ${ready ? "" : `<div class="st-apps-err">Locked: ${esc(e.need)}</div>`}</div>
          <div style="display:flex;gap:8px;align-items:center">
            ${e.app && APPS[e.app] && !APPS[e.app].builtin ? `<button class="sh-btn" onclick="${S.on(() => S.go("apps", { app: e.app }))}">App settings</button>` : ""}
            <label class="st-switch" title="${ready ? "Toggle" : esc(e.need)}"><input type="checkbox" id="st-emb-toggle-${key}" ${c.enabled ? "checked" : ""} ${ready || c.enabled ? "" : "disabled"} onchange="${S.on((ev) => setEmbedEnabled(key, ev.target.checked))}"/><span></span></label>
          </div>
        </div>
        ${settings ? `<div class="st-grid-3">${settings}</div>` : ""}
        <details ${ui[key] ? "open" : ""} ontoggle="${S.on((ev) => { ui[key] = ev.target.open; })}"><summary class="st-apps-mini" style="cursor:pointer">Preview generated snippet (read-only)</summary>
        <pre class="st-code st-apps-code">${esc(ready ? e.snippet(c) : "<!-- nothing is injected until the required ID is saved -->")}</pre></details>
      </div>`;
    }).join("");
    return S.page({
      title: "App embeds",
      back: "apps",
      subtitle: "Turn storefront scripts and widgets on or off. Each one unlocks only when its app has the required public ID saved.",
      body: `<div class="st-notice st-notice-info">Consent gating: analytics embeds (GA4, Clarity, GTM) and marketing embeds (Meta Pixel) are injected only after the visitor accepts that cookie category. Snippets below show exactly what will be added and where. The theme editor reads the same settings.</div>${rows}`,
    });
  }
  S.register("app-embeds", { title: "App embeds", render: renderEmbeds });

  /* ═════════ TAB: customer-events ═════════ */
  const EVENTS = ["page_viewed", "product_viewed", "collection_viewed", "search_submitted", "product_added_to_cart", "checkout_started", "payment_info_submitted", "checkout_completed"];
  const PIXEL_TYPES = { ga4: { name: "Google Analytics 4", app: "ga4", consent: "analytics" }, meta: { name: "Meta Pixel", app: "meta_ads", consent: "marketing" }, google_ads: { name: "Google Ads", app: "google_ads", consent: "marketing" }, clarity: { name: "Microsoft Clarity", app: "clarity", consent: "analytics" } };
  const pixels = () => {
    let list = S.get("pixels", null);
    if (!Array.isArray(list)) {
      list = Object.entries(PIXEL_TYPES).map(([t, p]) => ({ id: "px_" + t, type: t, name: p.name, consent: p.consent, events: t === "clarity" ? ["page_viewed"] : EVENTS.slice(), builtin: true }));
      S.set("pixels", list);
    }
    return list;
  };
  const pixelStatus = (p) => (p.type === "custom" ? (String(p.code || "").trim() ? "Configured" : "Disconnected") : hasRequiredPublic(PIXEL_TYPES[p.type].app) ? "Configured" : "Disconnected");
  function editPixel(p, isNew) {
    const ev = new Set(p.events || []);
    S.modal({
      title: isNew ? "Add custom pixel" : `Edit ${p.name}`,
      wide: true,
      body: `${p.type === "custom" ? `<label class="st-field"><span class="sh-label">Pixel name *</span><input class="sh-input" id="st-px-name" value="${esc(p.name || "")}" placeholder="e.g. Pinterest tag"/></label>` : `<p class="st-muted">Linked app: <b>${esc(APPS[PIXEL_TYPES[p.type].app].name)}</b> — its ID is managed on the app page.</p>`}
        <label class="st-field"><span class="sh-label">Consent category</span><select class="sh-select" id="st-px-consent"><option value="analytics" ${p.consent === "analytics" ? "selected" : ""}>Analytics</option><option value="marketing" ${p.consent === "marketing" ? "selected" : ""}>Marketing</option></select></label>
        <div class="sh-label" style="margin:8px 0 4px">Subscribed events</div>
        <div class="st-grid-2">${EVENTS.map((e) => `<label class="st-check"><input type="checkbox" class="st-px-ev" value="${e}" ${ev.has(e) ? "checked" : ""}/> <span><code>${e}</code></span></label>`).join("")}</div>
        ${p.type === "custom" ? `<label class="st-field" style="margin-top:10px"><span class="sh-label">Pixel code</span><textarea class="sh-input" id="st-px-code" rows="8" placeholder="analytics.subscribe('checkout_completed', (event) => { /* send to your endpoint */ });" style="font-family:monospace;font-size:12px">${esc(p.code || "")}</textarea><small class="st-help">${(window.ic || (() => ""))("alert", 12)} In production custom pixels run in a <b>sandboxed iframe</b> (no access to the page DOM, cookies or checkout fields) and only receive the subscribed events after consent. In this static demo the code is stored, never executed.</small></label>` : ""}`,
      actions: [
        ...(!isNew && p.type === "custom" ? [{ label: "Delete", kind: "danger", run: () => { S.set("pixels", pixels().filter((x) => x.id !== p.id)); S.log("Pixel deleted", p.name); S.rerender(); } }] : []),
        { label: "Cancel" },
        { label: "Save", kind: "primary", run: () => {
          const name = p.type === "custom" ? document.getElementById("st-px-name").value.trim() : p.name;
          if (!name) { S.toast("Name is required"); return false; }
          const np = { ...p, name, consent: document.getElementById("st-px-consent").value, events: [...document.querySelectorAll(".st-px-ev:checked")].map((x) => x.value) };
          if (p.type === "custom") np.code = document.getElementById("st-px-code").value;
          const list = pixels();
          S.set("pixels", isNew ? [...list, np] : list.map((x) => (x.id === p.id ? np : x)));
          S.log(isNew ? "Custom pixel added" : "Pixel updated", name);
          S.toast("Pixel saved");
          S.rerender();
        } },
      ],
    });
  }
  function renderCustomerEvents() {
    const list = pixels();
    const log = S.get("pixelTestLog", []);
    const ui = (S.ui.cev = S.ui.cev || { ev: "product_viewed", consentA: true, consentM: true });
    const fire = () => {
      const d = S.data();
      const p = (d.products || [])[0] || {};
      const payload = { name: ui.ev, timestamp: new Date().toISOString(), test: true, data: ui.ev === "search_submitted" ? { query: "hanuman frame" } : ui.ev === "page_viewed" ? { url: SITE + "/" } : { productId: p.slug, title: p.title, price: p.salePrice || p.regularPrice, currency: "INR" } };
      const delivered = [], skipped = [];
      list.forEach((px) => {
        if (!(px.events || []).includes(ui.ev)) return;
        const st = pixelStatus(px);
        const okConsent = px.consent === "analytics" ? ui.consentA : ui.consentM;
        if (st !== "Configured") skipped.push(`${px.name} (not configured)`);
        else if (!okConsent) skipped.push(`${px.name} (no ${px.consent} consent)`);
        else delivered.push(px.name);
      });
      const L = S.get("pixelTestLog", []);
      L.unshift({ at: payload.timestamp, event: ui.ev, payload, delivered, skipped });
      S.set("pixelTestLog", L.slice(0, 100));
      S.rerender();
    };
    const table = S.table({
      id: "pixels", noun: "pixels", rows: list, rowKey: (r) => r.id,
      columns: [
        { key: "name", label: "Pixel", render: (r) => `<strong>${esc(r.name)}</strong><div class="st-apps-mini">${r.type === "custom" ? "Custom pixel (sandboxed)" : "App pixel"}</div>`, text: (r) => r.name },
        { key: "status", label: "Status", text: (r) => pixelStatus(r), render: (r) => S.pill(pixelStatus(r), pixelStatus(r) === "Configured" ? "ok" : "muted") },
        { key: "consent", label: "Consent", render: (r) => esc(r.consent) },
        { key: "events", label: "Events", text: (r) => (r.events || []).join(" "), render: (r) => `${(r.events || []).length}/${EVENTS.length} <span class="st-apps-mini">${esc((r.events || []).slice(0, 3).join(", "))}${(r.events || []).length > 3 ? "…" : ""}</span>` },
      ],
      filters: [{ key: "status", label: "Status", options: [["Configured", "Configured"], ["Disconnected", "Disconnected"]], test: (r, v) => pixelStatus(r) === v }, { key: "consent", label: "Consent", options: [["analytics", "Analytics"], ["marketing", "Marketing"]], test: (r, v) => r.consent === v }],
      search: (r) => r.name,
      onOpen: (r) => editPixel(r, false),
      rowActions: (r) => [{ label: "Edit events", run: () => editPixel(r, false) }, ...(r.type !== "custom" ? [{ label: "Open app", run: () => S.go("apps", { app: PIXEL_TYPES[r.type].app }) }] : [])],
      bulkActions: [{ label: "Subscribe to all events", run: (rows) => { const ids = new Set(rows.map((r) => r.id)); S.set("pixels", pixels().map((x) => (ids.has(x.id) ? { ...x, events: EVENTS.slice() } : x))); S.tableState("pixels").selected = {}; S.rerender(); } }],
      exportName: "uphariq-pixels",
    });
    const consoleHtml = S.card("Test events console", `
      <p class="st-muted" style="margin-top:0">Fires a <b>simulated TEST event</b> to the local log below to show which pixels would receive it. Nothing is sent to Google or Meta.</p>
      <div class="st-apps-inline">
        <label class="st-field"><span class="sh-label">Event</span><select class="sh-select" id="st-cev-ev" onchange="${S.on((e) => { ui.ev = e.target.value; })}">${EVENTS.map((e) => `<option ${ui.ev === e ? "selected" : ""}>${e}</option>`).join("")}</select></label>
        <label class="st-check" style="flex:0 0 auto"><input type="checkbox" id="st-cev-ca" ${ui.consentA ? "checked" : ""} onchange="${S.on((e) => { ui.consentA = e.target.checked; })}"/> <span>Analytics consent</span></label>
        <label class="st-check" style="flex:0 0 auto"><input type="checkbox" id="st-cev-cm" ${ui.consentM ? "checked" : ""} onchange="${S.on((e) => { ui.consentM = e.target.checked; })}"/> <span>Marketing consent</span></label>
        <div style="flex:0 0 auto;display:flex;gap:6px">${S.btn("Fire test event", S.on(fire), "primary")}${S.btn("Clear log", S.on(() => { S.set("pixelTestLog", []); S.rerender(); }))}</div>
      </div>
      <div class="st-apps-log" id="st-cev-log" style="margin-top:10px">${log.length ? log.map((l) => `<div class="st-list-row" style="display:block;padding:7px 0;border-bottom:1px solid #EEF1F4"><div>${S.pill("TEST", "warn")} <code>${esc(l.event)}</code> <span class="st-apps-mini">${esc(S.date(l.at))}</span></div><div class="st-apps-mini">Delivered to: ${l.delivered.length ? esc(l.delivered.join(", ")) : "none"}${l.skipped.length ? ` · Skipped: ${esc(l.skipped.join(", "))}` : ""}</div></div>`).join("") : `<div class="sh-empty"><strong>No test events yet</strong><span class="st-muted">Pick an event and click “Fire test event”.</span></div>`}</div>`);
    return S.page({
      title: "Customer events",
      back: "apps",
      subtitle: "Pixels manager — which tracking pixels receive which storefront events, under which consent category.",
      actions: S.btn("＋ Add custom pixel", S.on(() => editPixel({ id: S.uid("px"), type: "custom", name: "", consent: "marketing", events: ["checkout_completed"], code: "" }, true)), "primary"),
      body: `<div class="st-notice st-notice-info">Standard events: ${EVENTS.map((e) => `<code>${e}</code>`).join(" · ")}. App pixels become <b>Configured</b> when their app has a valid public ID saved (Apps). Custom pixels run sandboxed in production.</div>${table}${consoleHtml}`,
    });
  }
  S.register("customer-events", { title: "Customer events", render: renderCustomerEvents });

  /* ═════════ Product feed readiness helpers ═════════ */
  const DEFAULT_GCAT = "Home & Garden > Decor > Picture Frames";
  const productImage = (p) => (p.media && p.media[0] && p.media[0].url) || (p.variants || []).map((v) => v.imageUrl).find(Boolean) || "";
  const productPrice = (p) => Number(p.salePrice || p.regularPrice || (p.variants && p.variants[0] && p.variants[0].price) || 0);
  const productStock = (p) => (p.variants || []).reduce((a, v) => a + (Number(v.stockQuantity) || 0), 0);
  const isActive = (p) => !p.status || String(p.status).toLowerCase() === "active";
  function feedIssues(p, kind) {
    const gmap = S.get("googleCategoryMap", {});
    const issues = [], warns = [];
    if (!p.title) issues.push("Missing title");
    else if (p.title.length > 150) warns.push("Title over 150 characters (truncated)");
    if (!productImage(p)) issues.push("Missing image");
    if (!(productPrice(p) > 0)) issues.push("Missing price");
    if (!(p.variants || []).length) warns.push("No variants — availability can't be computed");
    else if (productStock(p) <= 0) warns.push("Out of stock (sent as out_of_stock)");
    if (!p.brand) issues.push("Missing brand");
    if (!S.strip(p.shortDescription || p.descriptionHtml)) issues.push("Missing description");
    if (kind === "google") {
      if (!p.gtin) warns.push("No GTIN — sent as identifier_exists=no (fine for custom/handmade items)");
      const cat = p.googleProductCategory || gmap[(p.category || {}).slug];
      if (!cat) warns.push(`Google product category not mapped — feed falls back to “${DEFAULT_GCAT}”`);
    }
    return { issues, warns };
  }
  function readinessTable(id, kind, extraCols) {
    const D = S.data();
    const rows = (D.products || []).filter(isActive).map((p) => ({ ...feedIssues(p, kind), p, slug: p.slug }));
    return {
      rows,
      html: S.table({
        id, noun: "products", rows, rowKey: (r) => r.slug,
        columns: [
          { key: "title", label: "Product", text: (r) => r.p.title, render: (r) => `<div style="display:flex;gap:8px;align-items:center">${productImage(r.p) ? `<img class="sh-thumb" src="${esc(productImage(r.p))}" alt="" loading="lazy" style="width:34px;height:34px;object-fit:cover;border-radius:6px"/>` : ""}<span>${esc(r.p.title)}</span></div>` },
          { key: "state", label: "Readiness", text: (r) => (r.issues.length ? "Issues" : r.warns.length ? "Warnings" : "Ready"), render: (r) => S.pill(r.issues.length ? "Issues" : r.warns.length ? "Warnings" : "Ready", r.issues.length ? "err" : r.warns.length ? "warn" : "ok") },
          { key: "issues", label: "Issues & warnings", text: (r) => r.issues.concat(r.warns).join("; "), render: (r) => (r.issues.concat(r.warns).length ? `<ul style="margin:0;padding-left:16px;font-size:12px">${r.issues.map((i) => `<li style="color:#B83838">${esc(i)}</li>`).join("")}${r.warns.map((i) => `<li style="color:#A26416">${esc(i)}</li>`).join("")}</ul>` : `<span class="st-apps-mini">No issues found locally</span>`) },
          { key: "price", label: "Price", sort: (r) => productPrice(r.p), text: (r) => productPrice(r.p), render: (r) => esc(S.inr(productPrice(r.p))) },
          { key: "stock", label: "Stock", sort: (r) => productStock(r.p), text: (r) => productStock(r.p), render: (r) => esc(productStock(r.p)) },
          ...(extraCols || []),
        ],
        filters: [{ key: "state", label: "Readiness", options: [["Ready", "Ready"], ["Warnings", "Warnings"], ["Issues", "Issues"]], test: (r, v) => (r.issues.length ? "Issues" : r.warns.length ? "Warnings" : "Ready") === v }],
        search: (r) => r.p.title + " " + r.p.sku,
        onOpen: (r) => S.go("products", { edit: r.slug }),
        emptyText: "No active products",
        exportName: id,
      }),
    };
  }
  const copyFeedBox = (flagKey, url, label) =>
    `<div class="st-copy"><span class="sh-label">${esc(label)}</span><div class="st-copy-row"><code>${esc(url)}</code><button type="button" class="sh-btn" id="st-copy-${flagKey}" onclick="${S.on(() => { S.copy(url); const f = S.get("feedCopied", {}); f[flagKey] = new Date().toISOString(); S.set("feedCopied", f); S.rerender(); })}">Copy</button></div></div>`;
  const xmlEsc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ═════════ TAB: channel-google ═════════ */
  function renderChannelGoogle() {
    const D = S.data();
    const gmap = S.get("googleCategoryMap", {});
    const copied = S.get("feedCopied", {});
    const { rows, html } = readinessTable("feed-google", "google");
    const ready = rows.filter((r) => !r.issues.length).length;
    const pct = rows.length ? Math.round((ready / rows.length) * 100) : 0;
    const feedUrl = SITE + "/api/feeds/google-merchant";
    const checklist = [
      check(hasRequiredPublic("google_merchant_center"), "Merchant Center ID saved", hasRequiredPublic("google_merchant_center") ? `ID ${esc(appVal("google_merchant_center", "merchantId"))}` : `<a href="javascript:void 0" onclick="${S.on(() => S.go("apps", { app: "google_merchant_center" }))}">Add it in Apps › Google Merchant Center</a>`),
      check(hasRequiredPublic("gsc"), "Search Console verification code saved", "Verification completes in Search Console after deploy."),
      check(hasRequiredPublic("ga4"), "Google Analytics 4 Measurement ID saved"),
      check(hasRequiredPublic("google_ads"), "Google Ads conversion ID saved (optional)", "Link Ads ↔ Merchant Center in Merchant Center → Settings → Linked accounts.", true),
      check(!!copied.google, "Product feed URL copied", copied.google ? `Copied ${esc(S.date(copied.google))} — paste it in Merchant Center → Data sources.` : "Copy the feed URL below and add it as a scheduled-fetch data source."),
      check(ready === rows.length && rows.length > 0, `Feed readiness: ${ready}/${rows.length} products without blocking issues`, "Computed locally from your catalog.", ready > 0),
    ].join("");
    const vs = (D.products || []).filter(isActive).flatMap((p) => (p.variants && p.variants.length ? p.variants : [{ sku: p.sku, title: "", price: productPrice(p) }]).map((v) => ({ p, v }))).slice(0, 5);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n<channel>\n  <title>Uphariq</title>\n  <link>${SITE}</link>\n${vs.map(({ p, v }) => { const list = Number(v.compareAtPrice || p.regularPrice || v.price || 0); const sale = Number(v.price || p.salePrice || 0); return `  <item>\n    <g:id>${xmlEsc(v.sku)}</g:id>\n    <g:item_group_id>${xmlEsc(p.id || p.slug)}</g:item_group_id>\n    <g:title>${xmlEsc(`${p.title}${v.title ? ` (${v.title})` : ""}`.slice(0, 150))}</g:title>\n    <g:link>${SITE}/products/${xmlEsc(p.slug)}?variant=${xmlEsc(v.sku)}</g:link>\n    <g:image_link>${xmlEsc(v.imageUrl || productImage(p))}</g:image_link>\n    <g:availability>${(Number(v.stockQuantity) || 0) > 0 ? "in_stock" : "out_of_stock"}</g:availability>\n    <g:price>${list.toFixed(2)} INR</g:price>\n${sale && sale < list ? `    <g:sale_price>${sale.toFixed(2)} INR</g:sale_price>\n` : ""}    <g:condition>new</g:condition>\n    <g:brand>${xmlEsc(p.brand)}</g:brand>\n    <g:mpn>${xmlEsc(v.sku)}</g:mpn>\n    <g:identifier_exists>no</g:identifier_exists>\n    <g:google_product_category>${xmlEsc(p.googleProductCategory || gmap[(p.category || {}).slug] || DEFAULT_GCAT)}</g:google_product_category>\n    <g:product_type>${xmlEsc((p.category || {}).name || "")}</g:product_type>\n  </item>`; }).join("\n")}\n</channel>\n</rss>`;
    const catMap = (D.categories || []).map((c) => `<label class="st-field"><span class="sh-label">${esc(c.name)}</span><input class="sh-input" id="st-gcat-${esc(c.slug)}" value="${esc(gmap[c.slug] || "")}" placeholder="${esc(DEFAULT_GCAT)} (default)" onchange="${S.on((e) => { const m = S.get("googleCategoryMap", {}); if (e.target.value.trim()) m[c.slug] = e.target.value.trim(); else delete m[c.slug]; S.set("googleCategoryMap", m); S.toast("Category mapping saved"); S.rerender(); })}"/></label>`).join("");
    return S.page({
      title: "Google & YouTube",
      subtitle: "Free listings, Shopping ads, YouTube and Performance Max — powered by the Google Merchant Center feed.",
      actions: `${ext("https://merchants.google.com/", "Merchant Center ↗")} ${S.btn("App settings", S.on(() => S.go("apps", { app: "google_merchant_center" })))}`,
      body: `<div class="st-apps-hing">Google par products dikhane ke liye: Merchant Center account → feed URL wahan paste → Merchant ID yahan save. Neeche ki list batati hai kaunse products mein kya kami hai.</div>
      <div class="st-grid-2">
        ${S.card("Setup checklist", checklist)}
        <div>${S.card("Product feed", `${copyFeedBox("google", feedUrl, "Google Merchant Center feed URL (scheduled fetch)")}<div class="st-notice st-notice-warn" style="margin-top:8px">Live only on the deployed production site. On the GitHub Pages demo this URL does not respond yet.</div>
          <div style="margin-top:10px"><div class="sh-label">Local feed readiness</div><div class="st-apps-bar"><span style="width:${pct}%"></span></div><div class="st-apps-mini">${ready} of ${rows.length} active products have no blocking issues (${pct}%).</div></div>`)}
        ${S.card("Approval status", `<div class="sh-empty"><strong>Connect Merchant Center to fetch approval status</strong><span class="st-muted">Approved / disapproved counts come from Google's Merchant API after the production server is connected. Uphariq never shows estimated numbers here.</span></div>`)}</div>
      </div>
      ${S.card("Per-product feed issues (computed locally)", `<p class="st-muted" style="margin-top:0">Checks: title, image, price, availability, brand, description, GTIN (or identifier_exists=no) and Google product category.</p>${html}`)}
      ${S.card("Google product category mapping", `<p class="st-muted" style="margin-top:0">Map each Uphariq category to a Google taxonomy path. Unmapped categories use the default “${esc(DEFAULT_GCAT)}”. Example for posters: “Home &amp; Garden &gt; Decor &gt; Artwork &gt; Posters, Prints, &amp; Visual Artwork”.</p><div class="st-grid-2">${catMap}</div>`)}
      ${S.card("Feed preview (first 5 items)", `<pre class="st-code st-apps-code">${esc(xml)}</pre>`)}`,
    });
  }
  S.register("channel-google", { title: "Google & YouTube", render: renderChannelGoogle });

  /* ═════════ TAB: channel-meta ═════════ */
  function renderChannelMeta() {
    const copied = S.get("feedCopied", {});
    const mc = S.get("metaChannel", {});
    const { rows, html } = readinessTable("feed-meta", "meta");
    const ready = rows.filter((r) => !r.issues.length).length;
    const pct = rows.length ? Math.round((ready / rows.length) * 100) : 0;
    const feedUrl = SITE + "/api/feeds/meta-catalog";
    const D = S.data();
    const vs = (D.products || []).filter(isActive).slice(0, 5);
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = ["id,title,description,availability,condition,price,link,image_link,brand", ...vs.map((p) => [p.sku, p.title, S.strip(p.shortDescription).slice(0, 120), productStock(p) > 0 ? "in stock" : "out of stock", "new", `${productPrice(p).toFixed(2)} INR`, `${SITE}/products/${p.slug}`, productImage(p), p.brand].map(q).join(","))].join("\n");
    const checklist = [
      check(hasRequiredPublic("meta_ads"), "Meta Pixel / Dataset ID saved", hasRequiredPublic("meta_ads") ? `Pixel ${esc(appVal("meta_ads", "pixelId"))}` : `<a href="javascript:void 0" onclick="${S.on(() => S.go("apps", { app: "meta_ads" }))}">Add it in Apps › Meta</a>`),
      check(false, "Conversions API token on the server", "Set META_CAPI_ACCESS_TOKEN in the production .env — it can't be checked from the browser.", true),
      check(!!embedCfg("meta_pixel").enabled, "Meta Pixel embed enabled", "Apps › App embeds (loads after marketing consent)."),
      check(!!copied.meta, "Catalog feed URL copied", copied.meta ? `Copied ${esc(S.date(copied.meta))}` : "Copy the feed URL and add it as a scheduled data feed in Commerce Manager."),
      check(!!String(mc.domainVerification || "").trim(), "Domain verification code saved", "Business Settings → Brand safety → Domains → meta-tag method."),
      check(ready === rows.length && rows.length > 0, `Catalog readiness: ${ready}/${rows.length} products without blocking issues`, "Computed locally.", ready > 0),
    ].join("");
    return S.page({
      title: "Facebook & Instagram",
      subtitle: "Meta catalog for Instagram Shopping and Advantage+ catalog ads, plus Pixel + Conversions API tracking.",
      actions: `${ext("https://business.facebook.com/commerce/", "Commerce Manager ↗")} ${ext("https://business.facebook.com/events_manager2", "Events Manager ↗")}`,
      body: `<div class="st-apps-hing">Instagram/Facebook shop ke liye: Pixel ID Apps mein, CAPI token server .env mein, catalog feed URL Commerce Manager mein.</div>
      <div class="st-grid-2">
        ${S.card("Setup checklist", checklist)}
        <div>${S.card("Catalog feed", `${copyFeedBox("meta", feedUrl, "Meta catalog feed URL (scheduled)")}<div class="st-notice st-notice-warn" style="margin-top:8px">Live only on production (https://uphariq.com).</div><div style="margin-top:10px"><div class="st-apps-bar"><span style="width:${pct}%"></span></div><div class="st-apps-mini">${ready} of ${rows.length} active products ready (${pct}%).</div></div>`)}
        ${S.card("Domain verification", `<label class="st-field"><span class="sh-label">facebook-domain-verification content value</span><input class="sh-input" id="st-meta-dv" value="${esc(mc.domainVerification || "")}" placeholder="e.g. abc123xyz…" onchange="${S.on((e) => { S.set("metaChannel", { ...S.get("metaChannel", {}), domainVerification: e.target.value.trim() }); S.toast("Saved"); S.rerender(); })}"/><small class="st-help">Added to &lt;head&gt; after deploy; then click Verify in Business Settings.</small></label>`)}</div>
      </div>
      ${S.card("Pixel + Conversions API — how it works", `<ol class="st-steps"><li>Browser Pixel sends events (PageView, ViewContent, AddToCart, InitiateCheckout, Purchase) after marketing consent.</li><li>The server sends the same events through the Conversions API with the same <code>event_id</code> so Meta deduplicates them.</li><li>Use the Test Event Code (Apps › Meta) and Events Manager → Test events to confirm both arrive.</li><li>Catalog status (approved/rejected items) is shown in Commerce Manager — connect it on production to see it here.</li></ol>`)}
      ${S.card("Approval status", `<div class="sh-empty"><strong>Connect Commerce Manager to fetch catalog item status</strong><span class="st-muted">No estimated numbers are shown.</span></div>`)}
      ${S.card("Per-product catalog issues (computed locally)", html)}
      ${S.card("Feed preview (first 5 items, CSV)", `<pre class="st-code st-apps-code">${esc(csv)}</pre>`)}`,
    });
  }
  S.register("channel-meta", { title: "Facebook & Instagram", render: renderChannelMeta });

  /* ═════════ TAB: channel-ai ═════════ */
  function aiProbe() {
    const ui = (S.ui.aiProbe = S.ui.aiProbe || { done: false, loading: false });
    if (ui.done || ui.loading) return ui;
    ui.loading = true;
    const get = (u) => fetch(u, { cache: "no-store" }).then((r) => (r.ok ? r.text() : "")).catch(() => "");
    Promise.all([get("./llms.txt"), get("./robots.txt"), get("./sitemap.xml")]).then(([llms, robots, sitemap]) => {
      Object.assign(ui, { llms, robots, sitemap, done: true, loading: false });
      if (window.state && S.resolve(window.state.adminTab) === "channel-ai") S.rerender();
    });
    return ui;
  }
  function robotsBlocks(robots, bot) {
    const lines = String(robots || "").split(/\r?\n/).map((l) => l.trim());
    let applies = false, blocked = false;
    lines.forEach((l) => {
      const m = l.match(/^user-agent:\s*(.+)$/i);
      if (m) { applies = m[1] === "*" || m[1].toLowerCase() === bot.toLowerCase(); return; }
      if (applies && /^disallow:\s*\/\s*$/i.test(l)) blocked = true;
    });
    return blocked;
  }
  function renderChannelAI() {
    const D = S.data();
    const pr = aiProbe();
    const prods = (D.products || []).filter(isActive);
    const { rows } = { rows: prods.map((p) => feedIssues(p, "google")) };
    const feedReady = rows.filter((r) => !r.issues.length).length;
    const slugs = (D.pages || []).map((p) => p.slug);
    const policies = [["return-and-refund-policy", "Return & refund"], ["shipping-policy", "Shipping"], ["privacy-policy", "Privacy"], ["terms-and-conditions", "Terms"]];
    const missingPol = policies.filter(([s]) => !slugs.includes(s));
    const withFaq = prods.filter((p) => (p.faqs || []).length).length;
    const withSpecs = prods.filter((p) => p.specifications && Object.keys(p.specifications).length).length;
    const longDesc = prods.filter((p) => S.strip(p.descriptionHtml).length >= 300).length;
    const reviews = prods.reduce((a, p) => a + (p.reviews || []).length, 0);
    const bots = ["OAI-SearchBot", "GPTBot", "PerplexityBot", "Googlebot", "Bingbot"];
    const blocked = pr.done ? bots.filter((b) => robotsBlocks(pr.robots, b)) : [];
    const items = [
      check(pr.done ? !!pr.llms : false, "llms.txt published", pr.loading ? "Checking…" : pr.llms ? `Found (${pr.llms.length} chars) — lists products and policies for AI crawlers.` : "Not found on this deployment.", !pr.done),
      check(pr.done ? !!pr.robots && !blocked.length : false, "robots.txt allows AI & search crawlers", pr.loading ? "Checking…" : !pr.robots ? "robots.txt not found." : blocked.length ? `Blocked: ${esc(blocked.join(", "))}` : `Allowed: ${bots.join(", ")}`, !pr.done),
      check(pr.done ? !!pr.sitemap : false, "XML sitemap available", pr.loading ? "Checking…" : pr.sitemap ? "Found sitemap.xml" : "Not found.", !pr.done),
      check(true, "Product structured data (JSON-LD)", "Production product pages emit Product + Offer JSON-LD (src/app/products/[slug]). Review in SEO › Structured data.", false),
      check(feedReady === prods.length && prods.length > 0, `Product feed complete: ${feedReady}/${prods.length} products`, "Same feed data powers Google AI Mode / Shopping and Bing / Copilot (via Merchant Center import).", feedReady > 0),
      check(!missingPol.length, "Merchant policies published", missingPol.length ? `Missing: ${esc(missingPol.map((x) => x[1]).join(", "))}` : "Return, shipping, privacy and terms pages exist."),
      check(withFaq === prods.length, `Product FAQs: ${withFaq}/${prods.length} products`, "FAQs help AI assistants answer buyer questions.", withFaq > 0),
      check(withSpecs === prods.length, `Specifications: ${withSpecs}/${prods.length} products`, "Size, material and finish as structured attributes.", withSpecs > 0),
      check(longDesc === prods.length, `Detailed descriptions (300+ chars): ${longDesc}/${prods.length}`, "", longDesc > 0),
      check(reviews > 0, `Real customer reviews: ${reviews}`, "Only genuine reviews are used. Ask delivered customers for reviews.", true),
      check(hasRequiredPublic("google_merchant_center"), "Google Merchant Center connected (ID saved)", "Required for Google AI Mode shopping results."),
      check(hasRequiredPublic("bing_webmaster"), "Bing Webmaster verified (code saved)", "Needed for Microsoft Merchant Center / Copilot."),
    ].join("");
    const ch = (title, body, links) => S.card(title, `<p style="font-size:13px;line-height:1.55;margin:0 0 8px">${body}</p><div style="display:flex;gap:6px;flex-wrap:wrap">${links.map(([u, l]) => ext(u, l)).join("")}</div>`);
    return S.page({
      title: "AI shopping channels",
      subtitle: "ChatGPT shopping, Perplexity, Google AI Mode and Microsoft Copilot — what makes products eligible and how ready Uphariq is.",
      body: `<div class="st-apps-hing">AI assistants products tab dikhate hain jab website par saaf data ho: structured data, feed, llms.txt, policies aur asli reviews. Neeche checklist aapke data se calculate hoti hai — koi fake traffic number nahi.</div>
      <div class="st-notice st-notice-info">Eligibility is decided by each platform. Uphariq can only prepare your data — no simulated eligibility or traffic numbers are shown. Programs and regions change often; always check the official pages.</div>
      <div class="st-layout"><div>${S.card("Readiness checklist (computed from your store)", items)}</div>
      <div>
        ${ch("ChatGPT shopping", "Products appear from crawled pages (allow OAI-SearchBot) and from merchant product feeds. Merchants apply via OpenAI's merchants page; feed spec is in the Agentic Commerce docs.", [["https://chatgpt.com/merchants", "Merchant application ↗"], ["https://developers.openai.com/commerce", "Agentic Commerce docs ↗"]])}
        ${ch("Google AI Mode & AI Overviews", "Shopping results use Google's Shopping Graph — your Merchant Center feed plus Product structured data on pages.", [["https://merchants.google.com/", "Merchant Center ↗"], ["https://developers.google.com/search/docs/appearance/structured-data/product", "Product structured data ↗"]])}
        ${ch("Perplexity", "Perplexity reads public pages (allow PerplexityBot). Its merchant/checkout programs change — check the help center for current options.", [["https://docs.perplexity.ai/guides/bots", "Perplexity crawlers ↗"], ["https://www.perplexity.ai/help-center", "Help center ↗"]])}
        ${ch("Microsoft Copilot & Bing", "Copilot shopping uses Microsoft Merchant Center (you can import from Google Merchant Center) and Bing Webmaster-verified sites.", [["https://help.ads.microsoft.com/apex/index/3/en/51083", "Microsoft Merchant Center ↗"], ["https://www.bing.com/webmasters", "Bing Webmaster ↗"]])}
      </div></div>`,
    });
  }
  S.register("channel-ai", { title: "AI shopping channels", render: renderChannelAI });

  /* ═════════ TAB: payments ═════════ */
  const PAY_DEFAULT = {
    testMode: true, captureMode: "automatic",
    providers: { razorpay: { enabled: false }, cashfree: { enabled: false }, stripe: { enabled: false } },
    cod: { enabled: true, fee: 49, minOrder: 199, maxOrder: 5000, blockedPins: "", allowedPrefixes: "", label: "Cash on Delivery" },
    manual: [{ id: "man_upi", name: "UPI transfer (manual)", instructions: "Pay to UPI ID uphariq@upi and share the screenshot on WhatsApp +91-9166279396. Order is confirmed after we verify the payment.", enabled: false }, { id: "man_bank", name: "Bank transfer (NEFT/IMPS)", instructions: "Bank details are shared on the order confirmation page. Use your order number as reference.", enabled: false }],
    order: ["razorpay", "cashfree", "stripe", "cod", "man_upi", "man_bank", "paypal"],
  };
  function renderPayments() {
    const dk = "paymentSettings";
    const d = draftFor(dk, PAY_DEFAULT);
    bindEditor(dk, "Payment settings", (x) => {
      if (x.cod.enabled && Number(x.cod.maxOrder) && Number(x.cod.minOrder) > Number(x.cod.maxOrder)) { S.toast("COD minimum order can't be higher than maximum"); return false; }
      const bad = String(x.cod.blockedPins || "").split(/[\s,]+/).filter(Boolean).filter((p) => !/^\d{6}$/.test(p));
      if (bad.length) { S.toast("Invalid PIN codes: " + bad.slice(0, 3).join(", ")); return false; }
    });
    const ids = new Set(["razorpay", "cashfree", "stripe", "paypal", "cod", ...d.manual.map((m) => m.id)]);
    d.order = (d.order || []).filter((x) => ids.has(x)).concat([...ids].filter((x) => !(d.order || []).includes(x)));
    const nameOf = (id) => (APPS[id] ? APPS[id].name : (d.manual.find((m) => m.id === id) || {}).name || id);
    const move = (i, dir) => { const j = i + dir; if (j < 0 || j >= d.order.length) return; [d.order[i], d.order[j]] = [d.order[j], d.order[i]]; S.markDirty(); S.rerender(); };
    const provRow = (k) => {
      const a = APPS[k];
      const s = statusOf({ key: k, ...a });
      const canEnable = k !== "paypal" && hasRequiredPublic(k);
      return `<div class="st-apps-row"><div style="display:flex;gap:10px;align-items:center"><span class="st-apps-logo">${esc(a.logo)}</span><div><div style="font-weight:600">${esc(a.name)} ${statusPill(s)}</div><div class="st-apps-mini">${esc(a.shortTag)}${k === "paypal" ? " · not available at checkout yet" : canEnable ? "" : " · save credentials in Apps to offer it"}</div></div></div>
        <div style="display:flex;gap:8px;align-items:center">${S.btn("Manage", S.on(() => S.go("apps", { app: k })))}${k === "paypal" ? S.pill("Inactive", "muted") : `<label class="st-switch" title="${canEnable ? "Show at checkout" : "Save the provider's public key first"}"><input type="checkbox" id="${idOf(dk, "providers." + k)}" ${d.providers[k] && d.providers[k].enabled ? "checked" : ""} ${canEnable || (d.providers[k] && d.providers[k].enabled) ? "" : "disabled"} onchange="${S.on((e) => { setPath(d, `providers.${k}.enabled`, e.target.checked); S.markDirty(); })}"/><span></span></label>`}</div></div>`;
    };
    const manual = d.manual.map((m, i) => `<div class="sh-card" style="padding:12px;margin-bottom:8px;box-shadow:none">
      <div class="st-apps-row" style="border:0;padding:0 0 6px">${bCheck(dk, d, `manual.${i}.enabled`, { label: "Enabled", rerender: false })}<button class="st-btn-plain st-danger-text" onclick="${S.on(() => { d.manual.splice(i, 1); S.markDirty(); S.rerender(); })}">Remove</button></div>
      ${bInput(dk, d, `manual.${i}.name`, { label: "Method name" })}${bTextarea(dk, d, `manual.${i}.instructions`, { label: "Instructions shown to the customer", rows: 2 })}</div>`).join("");
    return S.page({
      title: "Payments",
      subtitle: "Payment providers, Cash on Delivery, manual methods and checkout display order.",
      body: `<div class="st-apps-hing">Online payment ke liye Razorpay (ya Cashfree) Apps mein connect karo, phir yahan checkout par ON karo. COD aur manual UPI yahan se set hote hain.</div>
      <div class="st-layout"><div>
        ${S.card("Payment providers", ["razorpay", "cashfree", "stripe", "paypal"].map(provRow).join(""))}
        ${S.card("Cash on Delivery", `${bCheck(dk, d, "cod.enabled", { label: "Offer Cash on Delivery" })}
          ${d.cod.enabled ? `<div class="st-grid-3">${bInput(dk, d, "cod.fee", { label: "COD fee (₹)", type: "number", min: 0 })}${bInput(dk, d, "cod.minOrder", { label: "Minimum order (₹)", type: "number", min: 0 })}${bInput(dk, d, "cod.maxOrder", { label: "Maximum order (₹)", type: "number", min: 0, help: "0 = no limit" })}</div>
          ${bInput(dk, d, "cod.label", { label: "Label at checkout" })}
          ${bTextarea(dk, d, "cod.blockedPins", { label: "Blocked PIN codes (no COD)", placeholder: "e.g. 110001, 400001", help: "6-digit PIN codes separated by commas or spaces — use for high-RTO areas." })}
          ${bInput(dk, d, "cod.allowedPrefixes", { label: "Allow COD only for PIN prefixes (optional)", placeholder: "e.g. 34, 30, 11", help: "Leave empty to allow everywhere except blocked PINs." })}` : `<p class="st-muted">COD is off — customers must prepay.</p>`}`)}
        ${S.card("Manual payment methods", `${manual || `<p class="st-muted">No manual methods.</p>`}${S.btn("＋ Add manual method", S.on(() => { d.manual.push({ id: S.uid("man"), name: "New manual method", instructions: "", enabled: false }); S.markDirty(); S.rerender(); }))}<small class="st-help">Orders paid manually stay “Payment pending” until you mark them paid.</small>`)}
      </div><div>
        ${S.card("Mode & capture", `${bCheck(dk, d, "testMode", { label: "Test mode (use test keys, no real money)", rerender: false })}${bSelect(dk, d, "captureMode", { label: "Payment capture", options: [["automatic", "Automatic — capture when the customer pays"], ["manual", "Manual — authorise now, capture when you confirm the order"]], help: "Manual capture: uncaptured Razorpay payments auto-refund after the provider's window (usually a few days)." })}${d.testMode ? `<div class="st-notice st-notice-warn">Test mode is ON — switch off only after a successful live test payment.</div>` : ""}`)}
        ${S.card("Checkout display order", `<div class="st-list">${d.order.map((id, i) => `<div class="st-list-row"><span>${i + 1}. ${esc(nameOf(id))}</span><span><button class="sh-btn" aria-label="Move up" onclick="${S.on(() => move(i, -1))}">↑</button> <button class="sh-btn" aria-label="Move down" onclick="${S.on(() => move(i, 1))}">↓</button></span></div>`).join("")}</div><small class="st-help">Only enabled methods are shown to customers, in this order.</small>`)}
      </div></div>`,
    });
  }
  S.register("payments", { title: "Payments", render: renderPayments });

  /* ═════════ TAB: markets ═════════ */
  const MK_DEFAULT = {
    india: { currency: "INR", gstInclusive: true, gstRate: "", showGstOnInvoice: true },
    international: { enabled: false, name: "International", countries: "US, GB, AE, CA, AU", currency: "USD", adjustment: 0, rounding: "0.99", zones: "Zone A (US/CA): ₹1,500 flat\nZone B (UK/EU): ₹1,800 flat\nZone C (UAE/GCC): ₹1,200 flat", duties: "ddu" },
    domains: [{ host: "uphariq.com", primary: true, note: "Primary domain" }, { host: "www.uphariq.com", primary: false, note: "Redirects to primary" }, { host: "growthlavya-code.github.io/uphariq", primary: false, note: "Static demo (GitHub Pages)" }],
    languages: { en: true, hi: false },
  };
  function renderMarkets() {
    const dk = "markets";
    const d = draftFor(dk, MK_DEFAULT);
    bindEditor(dk, "Markets", (x) => { if (x.international.enabled && !String(x.international.countries || "").trim()) { S.toast("Add at least one country for the International market"); return false; } });
    const i = d.international;
    const domains = d.domains.map((dm, idx) => `<div class="st-apps-row"><div><b>${esc(dm.host)}</b> ${dm.primary ? S.pill("Primary", "ok") : ""}<div class="st-apps-mini">${esc(dm.note || "")}</div></div><div style="display:flex;gap:6px">${dm.primary ? "" : `<button class="sh-btn" onclick="${S.on(() => { d.domains.forEach((x, j) => (x.primary = j === idx)); S.markDirty(); S.rerender(); })}">Make primary</button><button class="st-btn-plain st-danger-text" onclick="${S.on(() => { d.domains.splice(idx, 1); S.markDirty(); S.rerender(); })}">Remove</button>`}</div></div>`).join("");
    return S.page({
      title: "Markets",
      subtitle: "Where you sell, in which currency and language.",
      body: `<div class="st-layout"><div>
        ${S.card("India (primary market)", `${kv([["Currency", "INR (₹)"], ["Country", "India"], ["Status", S.pill("Active", "ok")]])}${bCheck(dk, d, "india.gstInclusive", { label: "Prices include GST", help: "Product prices shown to customers already include GST.", rerender: false })}${bInput(dk, d, "india.gstRate", { label: "Default GST rate (%)", type: "number", min: 0, placeholder: "e.g. 12 or 18", help: "Confirm the HSN-based rate for printed frames/posters with your CA." })}${bCheck(dk, d, "india.showGstOnInvoice", { label: "Show GST breakup on invoices", rerender: false })}`)}
        ${S.card("International market (optional)", `${bCheck(dk, d, "international.enabled", { label: "Sell internationally" })}
          ${i.enabled ? `<div class="st-grid-2">${bInput(dk, d, "international.name", { label: "Market name" })}${bSelect(dk, d, "international.currency", { label: "Currency", options: [["USD", "USD — US Dollar"], ["GBP", "GBP — British Pound"], ["AED", "AED — UAE Dirham"], ["EUR", "EUR — Euro"], ["CAD", "CAD"], ["AUD", "AUD"], ["INR", "INR (charge in rupees)"]] })}</div>
          ${bInput(dk, d, "international.countries", { label: "Countries (ISO codes)", placeholder: "US, GB, AE" })}
          <div class="st-grid-2">${bInput(dk, d, "international.adjustment", { label: "Price adjustment (%)", type: "number", help: "e.g. 15 = prices 15% higher than India before conversion." })}${bSelect(dk, d, "international.rounding", { label: "Price rounding", options: [["none", "No rounding"], ["0.99", "End in .99"], ["1", "Whole number"]] })}</div>
          ${bTextarea(dk, d, "international.zones", { label: "Shipping zones & rates", rows: 4 })}
          ${bSelect(dk, d, "international.duties", { label: "Duties & import taxes", options: [["ddu", "Customer pays on delivery (DDU) — shown as a note at checkout"], ["ddp", "Included in price (DDP)"]] })}
          <div class="st-notice st-notice-info">International cards need Stripe (Apps › Stripe). Exchange rates are applied by the payment provider; always confirm export documentation with your courier.</div>` : `<p class="st-muted">Off — the store sells only within India.</p>`}`)}
      </div><div>
        ${S.card("Domains", `${domains}<div style="margin-top:8px">${S.btn("＋ Add domain", S.on(() => S.ask("Add domain", "Domain (e.g. shop.uphariq.com)", "", (v) => { d.domains.push({ host: v.replace(/^https?:\/\//, "").replace(/\/$/, ""), primary: false, note: "Point DNS to your host, then verify" }); S.markDirty(); S.rerender(); })))}</div>`)}
        ${S.card("Languages", `${bCheck(dk, d, "languages.en", { label: "English (default)", rerender: false })}${bCheck(dk, d, "languages.hi", { label: "Hindi (हिन्दी) — optional", help: "Turning on Hindi needs translated product titles/descriptions; untranslated content falls back to English.", rerender: false })}`)}
      </div></div>`,
    });
  }
  S.register("markets", { title: "Markets", render: renderMarkets });

  /* ═════════ TAB: settings ═════════ */
  const PERMS = [["orders", "Orders"], ["products", "Products"], ["customers", "Customers"], ["marketing", "Marketing & discounts"], ["content", "Content"], ["themes", "Online store / themes"], ["apps", "Apps & integrations"], ["settings", "Settings"], ["reports", "Analytics & reports"]];
  const ST_DEFAULT = {
    store: { name: "Uphariq", legalName: "Uphariq Enterprises", email: "Uphariq@gmail.com", phone: "+91-9166279396", address1: "", city: "Jodhpur", state: "Rajasthan", pin: "342005", country: "IN", gstin: "" },
    timezone: "Asia/Kolkata", currency: "INR", weightUnit: "g", orderPrefix: "UPH-", orderSuffix: "",
    policies: { refund: "/return-and-refund-policy", privacy: "/privacy-policy", terms: "/terms-and-conditions", shipping: "/shipping-policy", cancellation: "/cancellation-policy", cookies: "/cookie-policy" },
    staff: [{ id: "owner", name: "Store owner", email: "Uphariq@gmail.com", role: "Owner", perms: PERMS.map((p) => p[0]) }],
    notifications: [
      { id: "order_confirmed", name: "Order confirmation", channel: "Email + WhatsApp", enabled: true, subject: "Your Uphariq order {{order_number}} is confirmed", body: "Hi {{first_name}}, thank you for your order {{order_number}} of {{total}}. We'll start preparing it within 24–48 hours." },
      { id: "cod_confirm", name: "COD confirmation", channel: "WhatsApp", enabled: true, subject: "Please confirm your COD order", body: "Hi {{first_name}}, reply YES to confirm your Cash on Delivery order {{order_number}} of {{total}}." },
      { id: "shipped", name: "Order shipped", channel: "Email + WhatsApp + SMS", enabled: true, subject: "Your order {{order_number}} has shipped", body: "Good news {{first_name}}! Track your parcel: {{tracking_url}}" },
      { id: "delivered", name: "Order delivered + review request", channel: "Email", enabled: true, subject: "Delivered — how did we do?", body: "Hi {{first_name}}, your order was delivered. We'd love a genuine review: {{review_url}}" },
      { id: "abandoned", name: "Abandoned checkout reminder", channel: "Email + WhatsApp", enabled: false, subject: "You left something special behind", body: "Hi {{first_name}}, your cart is waiting: {{checkout_url}}" },
      { id: "refund", name: "Refund processed", channel: "Email", enabled: true, subject: "Refund for {{order_number}} processed", body: "Hi {{first_name}}, your refund of {{refund_amount}} has been processed to the original payment method." },
    ],
  };
  function editStaff(d, idx) {
    const s = idx == null ? { id: S.uid("staff"), name: "", email: "", role: "Staff", perms: ["orders", "products"] } : S.clone(d.staff[idx]);
    const isOwner = s.role === "Owner";
    S.modal({
      title: idx == null ? "Add staff account" : `Edit ${s.name || "staff"}`,
      body: `<label class="st-field"><span class="sh-label">Name *</span><input class="sh-input" id="st-staff-name" value="${esc(s.name)}"/></label>
        <label class="st-field"><span class="sh-label">Email *</span><input class="sh-input" id="st-staff-email" type="email" value="${esc(s.email)}"/></label>
        <label class="st-field"><span class="sh-label">Role</span><select class="sh-select" id="st-staff-role" ${isOwner ? "disabled" : ""}>${["Owner", "Admin", "Staff", "Fulfilment", "Content editor"].map((r) => `<option ${s.role === r ? "selected" : ""} ${r === "Owner" && !isOwner ? "disabled" : ""}>${r}</option>`).join("")}</select></label>
        <div class="sh-label" style="margin:8px 0 4px">Permissions</div><div class="st-grid-2">${PERMS.map(([k, l]) => `<label class="st-check"><input type="checkbox" class="st-staff-perm" value="${k}" ${s.perms.includes(k) || isOwner ? "checked" : ""} ${isOwner ? "disabled" : ""}/> <span>${esc(l)}</span></label>`).join("")}</div>
        <small class="st-help">In production, staff sign in with their own account (2FA supported). This demo only stores the list.</small>`,
      actions: [{ label: "Cancel" }, { label: "Done", kind: "primary", run: () => {
        const name = document.getElementById("st-staff-name").value.trim(), email = document.getElementById("st-staff-email").value.trim();
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { S.toast("Enter a name and a valid email"); return false; }
        const ns = { ...s, name, email, role: isOwner ? "Owner" : document.getElementById("st-staff-role").value, perms: isOwner ? PERMS.map((p) => p[0]) : [...document.querySelectorAll(".st-staff-perm:checked")].map((x) => x.value) };
        if (idx == null) d.staff.push(ns); else d.staff[idx] = ns;
        S.markDirty();
        S.rerender();
      } }],
    });
  }
  function editTemplate(d, idx) {
    const t = d.notifications[idx];
    S.modal({
      title: `Template: ${t.name}`, wide: true,
      body: `<label class="st-field"><span class="sh-label">Channel</span><select class="sh-select" id="st-tpl-ch">${["Email", "WhatsApp", "SMS", "Email + WhatsApp", "Email + WhatsApp + SMS"].map((c) => `<option ${t.channel === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>
        <label class="st-field"><span class="sh-label">Subject / title</span><input class="sh-input" id="st-tpl-subj" value="${esc(t.subject)}"/></label>
        <label class="st-field"><span class="sh-label">Message</span><textarea class="sh-input" id="st-tpl-body" rows="5">${esc(t.body)}</textarea><small class="st-help">Variables: {{first_name}} {{order_number}} {{total}} {{tracking_url}} {{review_url}} {{checkout_url}} {{refund_amount}}. WhatsApp/SMS text must match the template approved by Meta / DLT.</small></label>`,
      actions: [{ label: "Cancel" }, { label: "Done", kind: "primary", run: () => {
        d.notifications[idx] = { ...t, channel: document.getElementById("st-tpl-ch").value, subject: document.getElementById("st-tpl-subj").value, body: document.getElementById("st-tpl-body").value };
        S.markDirty();
        S.rerender();
      } }],
    });
  }
  function renderSettings() {
    const dk = "storeSettings";
    const d = draftFor(dk, ST_DEFAULT);
    bindEditor(dk, "Store settings", (x) => {
      if (!String(x.store.name || "").trim()) { S.toast("Store name is required"); return false; }
      if (x.store.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.store.email)) { S.toast("Enter a valid store email"); return false; }
      if (x.store.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(String(x.store.gstin).toUpperCase())) { S.toast("GSTIN format looks invalid (15 characters, e.g. 08ABCDE1234F1Z5)"); return false; }
      if (x.store.pin && !/^\d{6}$/.test(x.store.pin)) { S.toast("PIN code must be 6 digits"); return false; }
      if (x.store.gstin) x.store.gstin = String(x.store.gstin).toUpperCase();
    });
    const sec = S.param("sec") || "general";
    const tabs = [["general", "Store details"], ["policies", "Policies"], ["staff", "Staff & permissions"], ["notifications", "Notifications"]];
    const tabBar = `<div class="st-tabs">${tabs.map(([k, l]) => `<button class="st-tab ${sec === k ? "active" : ""}" onclick="${S.on(() => S.setParam("sec", k))}">${esc(l)}</button>`).join("")}</div>`;
    let body = "";
    if (sec === "general") {
      body = `<div class="st-layout"><div>
        ${S.card("Store details", `<div class="st-grid-2">${bInput(dk, d, "store.name", { label: "Store name", required: true })}${bInput(dk, d, "store.legalName", { label: "Legal business name" })}${bInput(dk, d, "store.email", { label: "Store contact email", type: "email" })}${bInput(dk, d, "store.phone", { label: "Phone" })}</div>
          ${bInput(dk, d, "store.address1", { label: "Address line", placeholder: "Street / area" })}
          <div class="st-grid-3">${bInput(dk, d, "store.city", { label: "City" })}${bInput(dk, d, "store.state", { label: "State" })}${bInput(dk, d, "store.pin", { label: "PIN code" })}</div>
          <div class="st-grid-2">${bSelect(dk, d, "store.country", { label: "Country", options: [["IN", "India"]] })}${bInput(dk, d, "store.gstin", { label: "GSTIN", placeholder: "08ABCDE1234F1Z5", help: "Printed on invoices. Leave empty if not GST-registered." })}</div>`)}
      </div><div>
        ${S.card("Standards & formats", `${bSelect(dk, d, "timezone", { label: "Time zone", options: [["Asia/Kolkata", "(GMT+05:30) Asia/Kolkata"]] })}${bSelect(dk, d, "currency", { label: "Store currency", options: [["INR", "Indian Rupee (INR ₹)"]], help: "Change customer-facing currencies in Markets." })}${bSelect(dk, d, "weightUnit", { label: "Weight unit", options: [["g", "Grams (g)"], ["kg", "Kilograms (kg)"]] })}`)}
        ${S.card("Order ID format", `<div class="st-grid-2">${bInput(dk, d, "orderPrefix", { label: "Prefix" })}${bInput(dk, d, "orderSuffix", { label: "Suffix" })}</div><div class="st-apps-mini">Preview: <b>${esc((d.orderPrefix || "") + "1001" + (d.orderSuffix || ""))}</b></div>`)}
      </div></div>`;
    } else if (sec === "policies") {
      const pages = (S.data().pages || []);
      body = S.card("Policy links", `<p class="st-muted" style="margin-top:0">Shown in the footer and checkout, and used by Merchant Center / AI channels. Edit the page text in Content › Pages.</p>
        ${[["refund", "Return & refund policy"], ["shipping", "Shipping policy"], ["privacy", "Privacy policy"], ["terms", "Terms & conditions"], ["cancellation", "Cancellation policy"], ["cookies", "Cookie policy"]].map(([k, l]) => { const path = d.policies[k] || ""; const exists = pages.some((p) => "/" + p.slug === path); return `<div class="st-apps-inline">${bInput(dk, d, "policies." + k, { label: l })}<div style="flex:0 0 auto;padding-bottom:14px">${exists ? S.pill("Page exists", "ok") : S.pill("No matching page", "warn")} <span class="st-apps-mini">${esc(SITE + path)}</span></div></div>`; }).join("")}`);
    } else if (sec === "staff") {
      body = S.card("Staff accounts & roles", `<table class="sh-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Permissions</th><th></th></tr></thead><tbody>${d.staff.map((s, i) => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.email)}</td><td>${S.pill(s.role, s.role === "Owner" ? "ok" : "info")}</td><td class="st-apps-mini">${s.role === "Owner" ? "All permissions" : esc(s.perms.map((p) => (PERMS.find((x) => x[0] === p) || [p, p])[1]).join(", ") || "None")}</td><td style="text-align:right;white-space:nowrap"><button class="sh-btn" onclick="${S.on(() => editStaff(d, i))}">Edit</button>${s.role === "Owner" ? "" : ` <button class="st-btn-plain st-danger-text" onclick="${S.on(() => S.confirm(`Remove ${esc(s.name)}?`, () => { d.staff.splice(i, 1); S.markDirty(); S.rerender(); }, "Remove"))}">Remove</button>`}</td></tr>`).join("")}</tbody></table><div style="margin-top:10px">${S.btn("＋ Add staff", S.on(() => editStaff(d, null)), "primary")}</div><small class="st-help">Click Save in the bar after changes.</small>`);
    } else {
      body = S.card("Customer notification templates", `<table class="sh-table"><thead><tr><th>On</th><th>Notification</th><th>Channel</th><th>Subject</th><th></th></tr></thead><tbody>${d.notifications.map((t, i) => `<tr><td><label class="st-switch"><input type="checkbox" id="${idOf(dk, "notif-" + i)}" ${t.enabled ? "checked" : ""} onchange="${S.on((e) => { d.notifications[i].enabled = e.target.checked; S.markDirty(); })}"/><span></span></label></td><td><b>${esc(t.name)}</b></td><td class="st-apps-mini">${esc(t.channel)}</td><td class="st-apps-mini">${esc(t.subject)}</td><td style="text-align:right"><button class="sh-btn" onclick="${S.on(() => editTemplate(d, i))}">Edit</button></td></tr>`).join("")}</tbody></table><small class="st-help">Email needs Apps › Transactional Email; WhatsApp needs Apps › WhatsApp Business Platform; SMS needs Apps › SMS (DLT).</small>`);
    }
    return S.page({ title: "Settings", subtitle: "Store details, policies, staff and notifications.", actions: `${S.btn("Payments", S.on(() => S.go("payments")))} ${S.btn("Markets", S.on(() => S.go("markets")))}`, body: tabBar + body });
  }
  S.register("settings", { title: "Settings", render: renderSettings });
})();
