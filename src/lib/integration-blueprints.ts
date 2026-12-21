export interface IntegrationFieldSpec {
  name: string;
  label: string;
  placeholder: string;
  isSecret: boolean;
  required?: boolean;
  helpText?: string;
  pattern?: string;
  patternHint?: string;
}

export interface IntegrationBlueprint {
  key: string;
  shortTag: string;
  indiaEssential?: boolean;
  setupTimeMin: number;
  dashboardUrl: string;
  dashboardLabel: string;
  webhookOrFeedPath?: string;
  webhookOrFeedLabel?: string;
  steps: string[];
  fields: IntegrationFieldSpec[];
}

export const INTEGRATION_BLUEPRINTS: Record<string, IntegrationBlueprint> = {
  razorpay: {
    key: "razorpay",
    shortTag: "UPI · Cards · NetBanking",
    indiaEssential: true,
    setupTimeMin: 2,
    dashboardUrl: "https://dashboard.razorpay.com/app/website-app-settings/api-keys",
    dashboardLabel: "Open Razorpay API Keys ↗",
    webhookOrFeedPath: "/api/webhooks/payments?provider=razorpay",
    webhookOrFeedLabel: "Razorpay Webhook URL",
    steps: [
      "Open Razorpay Dashboard → Account & Settings → API Keys and click Generate Key.",
      "Paste your Key ID (starts with rzp_test_ or rzp_live_) and Key Secret below.",
      "Copy the Webhook URL below into Razorpay → Webhooks (enable payment.captured & refund.processed).",
    ],
    fields: [
      { name: "keyId", label: "Key ID", placeholder: "rzp_live_xxxxxxxxxxxx", isSecret: false, required: true, pattern: "^rzp_(test|live)_[A-Za-z0-9]+$", patternHint: "Must start with rzp_test_ or rzp_live_" },
      { name: "keySecret", label: "Key Secret", placeholder: "Enter Razorpay Key Secret", isSecret: true, required: true },
      { name: "webhookSecret", label: "Webhook Signing Secret", placeholder: "Optional webhook secret for signature verification", isSecret: true },
    ],
  },
  cashfree: {
    key: "cashfree",
    shortTag: "UPI · Wallets · Instant Settlements",
    setupTimeMin: 2,
    dashboardUrl: "https://merchant.cashfree.com/merchants/pg/developers/api-keys",
    dashboardLabel: "Open Cashfree Developers ↗",
    webhookOrFeedPath: "/api/webhooks/payments?provider=cashfree",
    webhookOrFeedLabel: "Cashfree Webhook URL",
    steps: [
      "Open Cashfree Merchant Dashboard → Developers → API Keys.",
      "Copy App ID and Secret Key (switch Sandbox/Production to match mode).",
      "Paste the Webhook URL into Cashfree Webhooks for instant order confirmation.",
    ],
    fields: [
      { name: "appId", label: "App ID (Client ID)", placeholder: "CFxxxxxxxxxxxx", isSecret: false, required: true },
      { name: "secretKey", label: "Secret Key", placeholder: "cfsk_ma_...", isSecret: true, required: true },
    ],
  },
  stripe: {
    key: "stripe",
    shortTag: "International Cards (USA/UK/UAE)",
    setupTimeMin: 2,
    dashboardUrl: "https://dashboard.stripe.com/apikeys",
    dashboardLabel: "Open Stripe API Keys ↗",
    webhookOrFeedPath: "/api/webhooks/payments?provider=stripe",
    webhookOrFeedLabel: "Stripe Webhook Endpoint",
    steps: [
      "Open Stripe Dashboard → Developers → API Keys.",
      "Copy Publishable Key (pk_...) and Secret Key (sk_...).",
      "Add the Webhook Endpoint below for checkout.session.completed.",
    ],
    fields: [
      { name: "publishableKey", label: "Publishable Key", placeholder: "pk_live_...", isSecret: false, required: true, pattern: "^pk_(test|live)_", patternHint: "Must start with pk_test_ or pk_live_" },
      { name: "secretKey", label: "Secret Key", placeholder: "sk_live_...", isSecret: true, required: true, pattern: "^sk_(test|live)_", patternHint: "Must start with sk_test_ or sk_live_" },
      { name: "webhookSecret", label: "Webhook Signing Secret", placeholder: "whsec_...", isSecret: true },
    ],
  },
  shiprocket: {
    key: "shiprocket",
    shortTag: "Pan-India Courier + AWB + COD",
    indiaEssential: true,
    setupTimeMin: 3,
    dashboardUrl: "https://app.shiprocket.in/company-settings/api-user",
    dashboardLabel: "Create Shiprocket API User ↗",
    steps: [
      "In Shiprocket → Settings → API → Configure → Create an API User with a separate email.",
      "Enter your API User Email, Password, and your Jodhpur Pickup Location nickname.",
      "Click Save & Test to enable automatic AWB, shipping labels, and live tracking.",
    ],
    fields: [
      { name: "apiEmail", label: "API User Email", placeholder: "api@uphariq.com", isSecret: false, required: true, pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", patternHint: "Enter a valid email address" },
      { name: "pickupLocation", label: "Pickup Location Name", placeholder: "Jodhpur Warehouse", isSecret: false },
      { name: "apiPassword", label: "API User Password", placeholder: "Shiprocket API password", isSecret: true, required: true },
    ],
  },
  delhivery: {
    key: "delhivery",
    shortTag: "Surface & Express Logistics",
    setupTimeMin: 2,
    dashboardUrl: "https://one.delhivery.com/settings/api-setup",
    dashboardLabel: "Open Delhivery One API ↗",
    steps: [
      "Log in to Delhivery One → Settings → API Setup.",
      "Copy your live API Token and registered Warehouse Name.",
      "Click Save & Test to activate Delhivery PIN serviceability and waybill creation.",
    ],
    fields: [
      { name: "warehouseName", label: "Registered Warehouse Name", placeholder: "Uphariq Jodhpur", isSecret: false, required: true },
      { name: "apiToken", label: "Delhivery API Token", placeholder: "Paste API token", isSecret: true, required: true },
    ],
  },
  google_merchant_center: {
    key: "google_merchant_center",
    shortTag: "Free Google Shopping + PMax Feed",
    indiaEssential: true,
    setupTimeMin: 2,
    dashboardUrl: "https://merchants.google.com/mc/products/sources",
    dashboardLabel: "Open Google Merchant Center ↗",
    webhookOrFeedPath: "/api/feeds/google-merchant",
    webhookOrFeedLabel: "Live Google Shopping XML Feed URL",
    steps: [
      "Copy the Live XML Feed URL below — Uphariq keeps stock, INR prices, and variants synced automatically.",
      "In Google Merchant Center → Products → Data Sources → Add Product Source → Add from a file (Scheduled fetch).",
      "Paste the XML Feed URL and enter your Merchant ID below to track feed health.",
    ],
    fields: [
      { name: "merchantId", label: "Google Merchant ID", placeholder: "e.g. 5342198765", isSecret: false, required: true, pattern: "^\\d{6,14}$", patternHint: "6 to 14 digit numeric Merchant ID" },
      { name: "verificationTag", label: "HTML Verification Meta Token (optional)", placeholder: "google-site-verification token", isSecret: false },
    ],
  },
  meta_ads: {
    key: "meta_ads",
    shortTag: "Meta Pixel + Server CAPI + Catalog",
    indiaEssential: true,
    setupTimeMin: 3,
    dashboardUrl: "https://business.facebook.com/events_manager2",
    dashboardLabel: "Open Meta Events Manager ↗",
    webhookOrFeedPath: "/api/feeds/meta-catalog",
    webhookOrFeedLabel: "Live Facebook/Instagram Catalog CSV URL",
    steps: [
      "Open Meta Events Manager → Data Sources → Settings and copy your Pixel / Dataset ID.",
      "Scroll to Conversions API → Generate Access Token and paste it below for server-side event deduplication.",
      "Copy the Catalog CSV URL below into Meta Commerce Manager for Instagram Shopping & Dynamic Ads.",
    ],
    fields: [
      { name: "pixelId", label: "Meta Pixel / Dataset ID", placeholder: "15-16 digit Pixel ID", isSecret: false, required: true, pattern: "^\\d{10,20}$", patternHint: "Numeric Pixel ID (10–20 digits)" },
      { name: "testEventCode", label: "Test Event Code (optional)", placeholder: "TEST12345", isSecret: false },
      { name: "capiAccessToken", label: "Conversions API (CAPI) Token", placeholder: "EAAB...", isSecret: true, required: true },
    ],
  },
  ga4: {
    key: "ga4",
    shortTag: "Google Analytics 4 E-Commerce",
    indiaEssential: true,
    setupTimeMin: 1,
    dashboardUrl: "https://analytics.google.com/analytics/web/#/a/admin/streams",
    dashboardLabel: "Open GA4 Data Streams ↗",
    steps: [
      "In Google Analytics 4 → Admin → Data Streams → Web Stream.",
      "Copy your Measurement ID (format: G-XXXXXXXXXX) and paste it below.",
      "All e-commerce events (view_item, add_to_cart, begin_checkout, purchase) fire automatically.",
    ],
    fields: [
      { name: "measurementId", label: "GA4 Measurement ID", placeholder: "G-XXXXXXXXXX", isSecret: false, required: true, pattern: "^G-[A-Z0-9]{6,14}$", patternHint: "Must look like G-XXXXXXXXXX" },
      { name: "apiSecret", label: "Measurement Protocol Secret (optional)", placeholder: "For server-side purchase events", isSecret: true },
    ],
  },
  gtm: {
    key: "gtm",
    shortTag: "Google Tag Manager Container",
    setupTimeMin: 1,
    dashboardUrl: "https://tagmanager.google.com/",
    dashboardLabel: "Open Google Tag Manager ↗",
    steps: [
      "Open Google Tag Manager and copy your Web Container ID (GTM-XXXXXXX).",
      "Paste it below — Uphariq automatically pushes GA4 e-commerce dataLayer events respecting cookie consent.",
    ],
    fields: [
      { name: "containerId", label: "GTM Container ID", placeholder: "GTM-XXXXXXX", isSecret: false, required: true, pattern: "^GTM-[A-Z0-9]{4,10}$", patternHint: "Must start with GTM-" },
    ],
  },
  google_ads: {
    key: "google_ads",
    shortTag: "Conversion Tracking + PMax",
    setupTimeMin: 2,
    dashboardUrl: "https://ads.google.com/aw/conversions",
    dashboardLabel: "Open Google Ads Conversions ↗",
    steps: [
      "In Google Ads → Goals → Conversions → Purchase action → Tag setup.",
      "Copy your Conversion ID (AW-XXXXXXXXX) and Purchase Conversion Label.",
    ],
    fields: [
      { name: "conversionId", label: "Conversion ID", placeholder: "AW-123456789", isSecret: false, required: true, pattern: "^AW-\\d{6,14}$", patternHint: "Must start with AW- followed by digits" },
      { name: "purchaseLabel", label: "Purchase Conversion Label", placeholder: "AbCdEfGhIjK", isSecret: false },
    ],
  },
  gsc: {
    key: "gsc",
    shortTag: "Search Console + Sitemaps",
    setupTimeMin: 1,
    dashboardUrl: "https://search.google.com/search-console",
    dashboardLabel: "Open Search Console ↗",
    webhookOrFeedPath: "/sitemap.xml",
    webhookOrFeedLabel: "Main XML Sitemap URL",
    steps: [
      "Open Google Search Console → Add Property → URL Prefix.",
      "Choose HTML Tag verification and paste the content value below.",
      "Submit /sitemap.xml inside Search Console → Sitemaps.",
    ],
    fields: [
      { name: "verificationCode", label: "HTML Meta Verification Code", placeholder: "Paste verification token", isSecret: false, required: true },
    ],
  },
  whatsapp: {
    key: "whatsapp",
    shortTag: "Order Alerts · COD Confirm · Recovery",
    indiaEssential: true,
    setupTimeMin: 3,
    dashboardUrl: "https://developers.facebook.com/apps/",
    dashboardLabel: "Open Meta WhatsApp Cloud API ↗",
    steps: [
      "Open Meta for Developers → Your App → WhatsApp → API Setup.",
      "Copy Phone Number ID, WhatsApp Business Account ID, and System User Permanent Token.",
      "Used for opt-in order confirmation, Shiprocket tracking updates, and abandoned cart recovery.",
    ],
    fields: [
      { name: "phoneNumberId", label: "Phone Number ID", placeholder: "e.g. 109283746512345", isSecret: false, required: true },
      { name: "businessAccountId", label: "WhatsApp Business Account ID", placeholder: "WABA ID", isSecret: false },
      { name: "accessToken", label: "Permanent Access Token", placeholder: "EAAG...", isSecret: true, required: true },
    ],
  },
  email_smtp: {
    key: "email_smtp",
    shortTag: "Order Invoices & Marketing Emails",
    setupTimeMin: 2,
    dashboardUrl: "https://resend.com/api-keys",
    dashboardLabel: "Get Resend / SMTP Key ↗",
    steps: [
      "Create a verified domain sender (e.g., orders@uphariq.com) in Resend, Postmark, or Zoho Mail.",
      "Enter your From Email and SMTP/API Key below.",
    ],
    fields: [
      { name: "fromEmail", label: "Sender Email", placeholder: "orders@uphariq.com", isSecret: false, required: true },
      { name: "smtpHost", label: "Provider / SMTP Host", placeholder: "resend or smtp.zoho.in", isSecret: false },
      { name: "apiKey", label: "API Key / SMTP Password", placeholder: "re_...", isSecret: true, required: true },
    ],
  },
  sms: {
    key: "sms",
    shortTag: "DLT-Approved Indian SMS (MSG91)",
    setupTimeMin: 2,
    dashboardUrl: "https://control.msg91.com/app/m/l/authkey",
    dashboardLabel: "Open MSG91 Authkey ↗",
    steps: [
      "Log in to MSG91 (or Fast2SMS) with your TRAI DLT-registered Entity ID and Sender ID.",
      "Paste Sender ID and Auth Key below for order OTP and delivery SMS alerts.",
    ],
    fields: [
      { name: "senderId", label: "DLT Sender ID (6 chars)", placeholder: "UPHRIQ", isSecret: false, required: true },
      { name: "authKey", label: "SMS Provider Auth Key", placeholder: "Paste auth key", isSecret: true, required: true },
    ],
  },
  clarity: {
    key: "clarity",
    shortTag: "Free Heatmaps & Session Replays",
    setupTimeMin: 1,
    dashboardUrl: "https://clarity.microsoft.com/projects",
    dashboardLabel: "Open Microsoft Clarity ↗",
    steps: [
      "Create a free project in Microsoft Clarity and copy your Project ID.",
      "Paste it below to watch checkout heatmaps and fix drop-offs.",
    ],
    fields: [
      { name: "projectId", label: "Clarity Project ID", placeholder: "e.g. k8x9p2m1q4", isSecret: false, required: true },
    ],
  },
  bing_webmaster: {
    key: "bing_webmaster",
    shortTag: "Bing + Copilot Search Indexing",
    setupTimeMin: 1,
    dashboardUrl: "https://www.bing.com/webmasters",
    dashboardLabel: "Open Bing Webmaster ↗",
    webhookOrFeedPath: "/sitemap.xml",
    webhookOrFeedLabel: "Sitemap URL for Bing",
    steps: [
      "Import your site directly from Google Search Console in Bing Webmaster Tools.",
      "Copy your Bing XML verification meta tag value below.",
    ],
    fields: [
      { name: "msvalidate", label: "Bing Verification Code (msvalidate.01)", placeholder: "Paste verification code", isSecret: false, required: true },
    ],
  },
  indexnow: {
    key: "indexnow",
    shortTag: "Instant Product/Blog Crawl Ping",
    setupTimeMin: 1,
    dashboardUrl: "https://www.indexnow.org/documentation",
    dashboardLabel: "IndexNow Docs ↗",
    steps: [
      "Enter any 32-character hex key (or click Generate Key) so Uphariq pings Bing/Yandex whenever you publish a product or blog.",
    ],
    fields: [
      { name: "indexNowKey", label: "IndexNow Key", placeholder: "32-char alphanumeric key", isSecret: false, required: true },
    ],
  },
  openai: {
    key: "openai",
    shortTag: "AI Gift Concierge & Copy Helper",
    setupTimeMin: 1,
    dashboardUrl: "https://platform.openai.com/api-keys",
    dashboardLabel: "Open OpenAI API Keys ↗",
    steps: [
      "Generate an API key in OpenAI (or leave disconnected to use Uphariq's built-in zero-cost RAG catalog assistant).",
      "Paste the key below to unlock natural-language AI gift recommendations grounded strictly in live catalog stock.",
    ],
    fields: [
      { name: "model", label: "Preferred Model", placeholder: "gpt-4o-mini", isSecret: false },
      { name: "apiKey", label: "OpenAI Secret Key", placeholder: "sk-...", isSecret: true, required: true, pattern: "^sk-", patternHint: "Must start with sk-" },
    ],
  },
};

export function validateBlueprintFields(
  key: string,
  publicConfig: Record<string, string>,
  secrets: Record<string, string>,
  existingSecretKeys: string[]
): { ok: boolean; error?: string } {
  const bp = INTEGRATION_BLUEPRINTS[key];
  if (!bp) return { ok: true };

  for (const field of bp.fields) {
    const val = field.isSecret ? secrets[field.name] : publicConfig[field.name];
    const hasExistingSecret = field.isSecret && existingSecretKeys.includes(field.name);

    if (field.required && !val && !hasExistingSecret) {
      return { ok: false, error: `Missing required field: ${field.label}` };
    }
    if (val && field.pattern) {
      const rx = new RegExp(field.pattern);
      if (!rx.test(val)) {
        return {
          ok: false,
          error: `Invalid format for ${field.label}. ${field.patternHint || ""}`.trim(),
        };
      }
    }
  }
  return { ok: true };
}
