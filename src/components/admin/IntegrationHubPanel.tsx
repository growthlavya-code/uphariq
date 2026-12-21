"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Search,
  Sparkles,
  Plug,
  ShieldCheck,
  AlertCircle,
  X,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { INTEGRATION_BLUEPRINTS, IntegrationBlueprint } from "@/lib/integration-blueprints";

export interface AdminIntegrationRow {
  id: string;
  key: string;
  name: string;
  category: string;
  description: string;
  isConnected: boolean;
  mode: string;
  publicConfig: Record<string, string> | null;
  configuredSecretKeys?: string[];
  lastTestStatus: string | null;
  lastError: string | null;
  lastSyncAt?: string | null;
}

const CATEGORIES = [
  { id: "ALL", label: "All Apps (18)" },
  { id: "ESSENTIALS", label: "India D2C Essentials (6)" },
  { id: "PAYMENTS", label: "Payments" },
  { id: "SHIPPING", label: "Shipping & COD" },
  { id: "MARKETING", label: "Ads & Catalogs" },
  { id: "ANALYTICS", label: "Analytics" },
  { id: "SEO", label: "SEO & Indexing" },
  { id: "MESSAGING", label: "WhatsApp / Email / SMS" },
  { id: "AI", label: "AI Assistant" },
];

export function IntegrationHubPanel({
  integrations,
  cardClass,
  mutedClass,
  notify,
  onReload,
}: {
  integrations: AdminIntegrationRow[];
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
  onReload: () => void;
}) {
  const [catFilter, setCatFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [publicValues, setPublicValues] = useState<Record<string, string>>({});
  const [secretValues, setSecretValues] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"TEST" | "PRODUCTION">("TEST");
  const [testing, setTesting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const essentialKeys = useMemo(
    () => Object.values(INTEGRATION_BLUEPRINTS).filter((b) => b.indiaEssential).map((b) => b.key),
    []
  );
  const connectedCount = integrations.filter((i) => i.isConnected).length;
  const essentialConnectedCount = integrations.filter((i) => essentialKeys.includes(i.key) && i.isConnected).length;

  const filtered = useMemo(() => {
    return integrations.filter((item) => {
      if (catFilter === "ESSENTIALS" && !essentialKeys.includes(item.key)) return false;
      if (catFilter !== "ALL" && catFilter !== "ESSENTIALS" && item.category !== catFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [integrations, catFilter, query, essentialKeys]);

  const activeItem = integrations.find((i) => i.key === activeKey) || null;
  const activeBlueprint: IntegrationBlueprint | null = activeKey ? INTEGRATION_BLUEPRINTS[activeKey] || null : null;

  const openWizard = (item: AdminIntegrationRow) => {
    setActiveKey(item.key);
    setPublicValues({ ...(item.publicConfig || {}) });
    setSecretValues({});
    setMode(item.mode === "PRODUCTION" ? "PRODUCTION" : "TEST");
  };

  const copyText = (text: string, tag: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(tag);
    notify("Copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const submitWizard = async (action: "save" | "test" | "disconnect") => {
    if (!activeItem) return;
    setTesting(true);
    const res = await fetch("/api/admin/integrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key: activeItem.key,
        action,
        mode,
        publicConfig: publicValues,
        secrets: secretValues,
      }),
    });
    const data = await res.json();
    setTesting(false);
    if (!res.ok) {
      notify(data.error || "Failed to update integration");
      return;
    }
    if (action === "disconnect") {
      notify(`${activeItem.name} disconnected & secrets cleared.`);
      setActiveKey(null);
    } else if (data.integration?.isConnected) {
      notify(`✓ ${activeItem.name} verified & connected (${data.integration.mode})!`);
    } else if (data.integration?.lastError) {
      notify(`Validation error: ${data.integration.lastError}`);
    } else {
      notify(`${activeItem.name} settings saved securely (AES-256).`);
    }
    onReload();
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "https://www.uphariq.com";

  return (
    <div className="space-y-5">
      {/* Indian D2C Quick-Start Setup Banner */}
      <div className="rounded-3xl bg-[#23211f] text-[#faf8f5] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#d4b08c] font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Guided 1-Click Integration Hub
            </span>
            <h2 className="font-heading text-xl font-semibold">
              Connect Your Store Stack in Minutes — Zero Developer Needed
            </h2>
            <p className="text-xs text-[#cfc5ba]">
              Every app includes direct API-key links, auto-formatted validation, 1-click Webhook/Feed copy, and AES-256 encrypted server storage.
            </p>
          </div>
          <div className="bg-[#332e2a] border border-[#4a433d] rounded-2xl px-4 py-3 text-right shrink-0">
            <p className="text-[11px] text-[#d4b08c] uppercase tracking-wider font-semibold">India Launch Stack</p>
            <p className="text-xl font-bold">
              {essentialConnectedCount}/6 <span className="text-xs font-normal text-[#cfc5ba]">Essentials</span>
            </p>
            <p className="text-[10px] text-[#b7aca2]">{connectedCount} of {integrations.length} total apps active</p>
          </div>
        </div>

        {/* 6 Essential One-Click Launch Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
          {essentialKeys.map((k) => {
            const item = integrations.find((i) => i.key === k);
            if (!item) return null;
            return (
              <button
                key={k}
                type="button"
                onClick={() => openWizard(item)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  item.isConnected
                    ? "bg-[#2c5e3b]/25 border-[#4c9a64] text-white"
                    : "bg-[#2e2a26] border-[#453e38] hover:border-[#d4b08c] text-[#f3efe9]"
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#d4b08c] font-semibold">
                    {INTEGRATION_BLUEPRINTS[k]?.setupTimeMin || 2} min
                  </span>
                  {item.isConnected ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#6ee7b7]" />
                  ) : (
                    <Plug className="w-3.5 h-3.5 text-[#b7aca2]" />
                  )}
                </div>
                <p className="text-xs font-semibold truncate">{item.name}</p>
                <p className="text-[10px] text-[#cfc5ba] mt-0.5">{item.isConnected ? "Connected ✓" : "Setup Now →"}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* How Apps & Integrations Work (4-Step Guide) */}
      <div className="rounded-xl border border-[#DEE4EA] bg-white p-4 text-xs text-[#18212A]">
        <p className="font-semibold text-sm mb-2 text-[#176C78]">
          How Apps, Webhooks &amp; Product Feeds Connect in Uphariq
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="p-2.5 rounded-lg bg-[#F3F5F7]">
            <strong>1. Open Provider Portal</strong>
            <p className="text-[#626E79] mt-0.5">Click any app card below and use the direct official dashboard link (Razorpay, Shiprocket, Meta, Google Merchant, GA4).</p>
          </div>
          <div className="p-2.5 rounded-lg bg-[#F3F5F7]">
            <strong>2. Copy IDs &amp; Secrets</strong>
            <p className="text-[#626E79] mt-0.5">Generate your Public ID (e.g. <code className="font-mono">rzp_live_...</code>, <code className="font-mono">G-...</code>) and API Secret.</p>
          </div>
          <div className="p-2.5 rounded-lg bg-[#F3F5F7]">
            <strong>3. Save &amp; Server Vault</strong>
            <p className="text-[#626E79] mt-0.5">Save credentials in the setup modal (encrypted server-side in PostgreSQL / <code className="font-mono">.env</code>; never exposed to browsers).</p>
          </div>
          <div className="p-2.5 rounded-lg bg-[#F3F5F7]">
            <strong>4. Paste Webhook / Feed URL</strong>
            <p className="text-[#626E79] mt-0.5">Copy Uphariq’s auto-generated Webhook or XML Catalog Feed URL from the modal into the provider dashboard &amp; click Verify.</p>
          </div>
        </div>
      </div>

      {/* Category Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                catFilter === c.id ? "bg-[#23211f] text-white" : "border border-inherit hover:bg-[#f3efe9]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps (Razorpay, Meta...)"
            className="w-full pl-8 pr-3 py-1.5 rounded-full border border-inherit text-xs bg-transparent"
          />
        </div>
      </div>

      {/* App Marketplace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const bp = INTEGRATION_BLUEPRINTS[item.key];
          return (
            <div key={item.key} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardClass}`}>
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c6239]">
                      {item.category} {bp?.setupTimeMin ? `· ~${bp.setupTimeMin} min` : ""}
                    </span>
                    <h3 className="font-heading text-sm font-semibold mt-0.5">{item.name}</h3>
                    {bp?.shortTag && <p className="text-[11px] font-medium text-[#8c6239]">{bp.shortTag}</p>}
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                      item.isConnected ? "bg-[#2c5e3b] text-white" : "bg-[#f3efe9] text-[#5b534b]"
                    }`}
                  >
                    {item.isConnected ? `Connected (${item.mode})` : "Ready to Setup"}
                  </span>
                </div>
                <p className={`text-xs leading-relaxed ${mutedClass}`}>{item.description}</p>
                {item.lastError && (
                  <p className="text-[11px] text-red-600 flex items-start gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {item.lastError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-inherit">
                <span className="text-[10px] opacity-70 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#2c5e3b]" /> AES-256 Encrypted
                </span>
                <button
                  type="button"
                  onClick={() => openWizard(item)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                    item.isConnected ? "border border-inherit hover:bg-[#f3efe9]" : "bg-[#23211f] text-white"
                  }`}
                >
                  {item.isConnected ? "Manage Settings" : "Guided Setup →"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Guided Setup Wizard Drawer / Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveKey(null);
          }}
        >
          <div className="w-full max-w-xl bg-white text-[#23211f] h-full overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#e5ddd3]">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#8c6239]">
                  Guided Setup Wizard · {activeItem.category}
                </span>
                <h3 className="font-heading text-lg font-semibold mt-0.5">{activeItem.name}</h3>
                <p className="text-xs text-[#5b534b] mt-0.5">{activeItem.description}</p>
              </div>
              <button type="button" onClick={() => setActiveKey(null)} className="p-2 rounded-full hover:bg-[#f3efe9]">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step-by-Step Instructions + Direct Dashboard Deep-Link */}
            {activeBlueprint && (
              <div className="rounded-2xl bg-[#f7f2eb] border border-[#e3d6c6] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <p className="text-xs font-semibold text-[#23211f]">
                    Quick Setup Steps (~{activeBlueprint.setupTimeMin} min)
                  </p>
                  <a
                    href={activeBlueprint.dashboardUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#23211f] text-white hover:bg-[#3b3530]"
                  >
                    {activeBlueprint.dashboardLabel} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-[#443e38]">
                  {activeBlueprint.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* 1-Click Copy Webhook or Live XML/CSV Feed URL */}
            {activeBlueprint?.webhookOrFeedPath && (
              <div className="rounded-2xl border border-[#e5ddd3] p-4 space-y-2 bg-[#faf8f5]">
                <p className="text-xs font-semibold text-[#23211f]">{activeBlueprint.webhookOrFeedLabel}</p>
                <div className="flex items-center gap-2">
                  <input
                    readOnly
                    value={`${origin}${activeBlueprint.webhookOrFeedPath}`}
                    className="flex-1 text-xs font-mono px-3 py-2 rounded-lg bg-white border border-[#e5ddd3]"
                  />
                  <button
                    type="button"
                    onClick={() => copyText(`${origin}${activeBlueprint.webhookOrFeedPath}`, activeItem.key)}
                    className="px-3 py-2 rounded-lg bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    {copiedKey === activeItem.key ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === activeItem.key ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
            )}

            {/* Mode Switch */}
            <div className="flex items-center justify-between rounded-xl border border-[#e5ddd3] px-4 py-3">
              <div>
                <p className="text-xs font-semibold">Environment Mode</p>
                <p className="text-[11px] text-[#797068]">Test safely in Sandbox before enabling Production</p>
              </div>
              <div className="inline-flex rounded-lg border border-[#d6cbc0] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMode("TEST")}
                  className={`px-3 py-1 rounded-md font-semibold ${mode === "TEST" ? "bg-[#23211f] text-white" : ""}`}
                >
                  Test / Sandbox
                </button>
                <button
                  type="button"
                  onClick={() => setMode("PRODUCTION")}
                  className={`px-3 py-1 rounded-md font-semibold ${mode === "PRODUCTION" ? "bg-[#2c5e3b] text-white" : ""}`}
                >
                  Live Production
                </button>
              </div>
            </div>

            {/* Provider-Specific Labeled Fields */}
            <div className="space-y-3">
              {(activeBlueprint?.fields || [
                { name: "id", label: "Public Account / App ID", placeholder: "Enter ID", isSecret: false, required: true },
                { name: "apiSecret", label: "API Secret / Token", placeholder: "Enter secret", isSecret: true },
              ]).map((field) => {
                const alreadySaved = field.isSecret && activeItem.configuredSecretKeys?.includes(field.name);
                return (
                  <div key={field.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#23211f]">
                        {field.label} {field.required && <span className="text-red-600">*</span>}
                      </label>
                      {alreadySaved && (
                        <span className="text-[10px] font-semibold text-[#2c5e3b] inline-flex items-center gap-1">
                          <KeyRound className="w-3 h-3" /> Saved encrypted (leave blank to keep)
                        </span>
                      )}
                      {activeItem.key === "indexnow" && field.name === "indexNowKey" && (
                        <button
                          type="button"
                          onClick={() => {
                            const rand = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
                            setPublicValues({ ...publicValues, indexNowKey: rand });
                          }}
                          className="text-[11px] underline text-[#8c6239]"
                        >
                          Generate 32-char Key
                        </button>
                      )}
                    </div>
                    <input
                      type={field.isSecret ? "password" : "text"}
                      value={field.isSecret ? secretValues[field.name] || "" : publicValues[field.name] || ""}
                      onChange={(e) => {
                        if (field.isSecret) setSecretValues({ ...secretValues, [field.name]: e.target.value });
                        else setPublicValues({ ...publicValues, [field.name]: e.target.value });
                      }}
                      placeholder={alreadySaved ? "•••••••••••••••• (AES-256 stored)" : field.placeholder}
                      className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#d6cbc0] focus:border-[#23211f] outline-none"
                    />
                    {field.patternHint && <p className="text-[10px] text-[#797068]">{field.patternHint}</p>}
                  </div>
                );
              })}
            </div>

            {activeItem.lastError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{activeItem.lastError}</span>
              </div>
            )}

            {/* Wizard Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#e5ddd3]">
              {activeItem.isConnected ? (
                <button
                  type="button"
                  disabled={testing}
                  onClick={() => submitWizard("disconnect")}
                  className="px-3.5 py-2 rounded-xl border border-red-300 text-red-600 text-xs font-semibold hover:bg-red-50"
                >
                  Disconnect App
                </button>
              ) : (
                <span className="text-[11px] text-[#797068]">Credentials are encrypted with AES-256-GCM on server</span>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={testing}
                  onClick={() => submitWizard("save")}
                  className="px-4 py-2 rounded-xl border border-[#23211f] text-xs font-semibold"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={testing}
                  onClick={() => submitWizard("test")}
                  className="px-5 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {testing ? "Validating..." : "Save & Connect"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
