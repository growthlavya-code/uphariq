"use client";

import React, { useEffect, useState } from "react";
import { Save, Plus, Copy, Trash2, Globe, FileEdit, Image as ImageIcon, Menu as MenuIcon } from "lucide-react";
import { RichVisualEditor } from "./RichVisualEditor";

export function CmsPagesMediaSettings({
  mode,
  cardClass,
  mutedClass,
  notify,
}: {
  mode: "pages" | "media" | "settings";
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  // Pages & Menus
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pages, setPages] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingPage, setEditingPage] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [menus, setMenus] = useState<any[]>([]);

  // Media
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [mediaData, setMediaData] = useState<{ assets: any[]; productMedia: any[] }>({ assets: [], productMedia: [] });
  const [newAsset, setNewAsset] = useState({ url: "", fileName: "", altText: "", folder: "banners" });

  // Settings
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [brand, setBrand] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [crawler, setCrawler] = useState<any>(null);

  const load = async () => {
    if (mode === "pages") {
      const [pRes, hRes] = await Promise.all([fetch("/api/admin/pages"), fetch("/api/admin/homepage")]);
      if (pRes.ok) setPages((await pRes.json()).pages || []);
      if (hRes.ok) setMenus((await hRes.json()).menus || []);
    } else if (mode === "media") {
      const res = await fetch("/api/admin/media");
      if (res.ok) setMediaData(await res.json());
    } else if (mode === "settings") {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        const d = await res.json();
        setBrand(d.settings?.brand_profile || {});
        setCrawler(d.settings?.crawler_policy || {});
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  if (mode === "pages") {
    return (
      <div className="space-y-6 text-xs">
        <div className="flex justify-between items-center">
          <p className={mutedClass}>Edit legal policies, About Us, custom pages, and storefront navigation menus.</p>
          <button
            type="button"
            onClick={() => setEditingPage({ title: "", slug: "", pageType: "LANDING", contentHtml: "<p></p>", seoTitle: "", seoDescription: "" })}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> New Page
          </button>
        </div>

        {editingPage && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/pages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editingPage),
              });
              if (res.ok) {
                notify("Website page saved & published!");
                setEditingPage(null);
                load();
              }
            }}
            className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}
          >
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-sm flex items-center gap-1.5"><FileEdit className="w-4 h-4 text-[#8c6239]" /> {editingPage.id ? `Edit /${editingPage.slug}` : "Create Page"}</h3>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditingPage(null)} className="px-3 py-1.5 rounded-lg border border-inherit">Cancel</button>
                <button type="submit" className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold"><Save className="w-3.5 h-3.5" /> Save Page</button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <input required value={editingPage.title} onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })} placeholder="Page Title" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
              <input required value={editingPage.slug} onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })} placeholder="URL Slug" className="px-3 py-2 border border-inherit rounded-lg bg-transparent font-mono" />
              <input value={editingPage.seoTitle || ""} onChange={(e) => setEditingPage({ ...editingPage, seoTitle: e.target.value })} placeholder="SEO Meta Title" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
            </div>
            <RichVisualEditor
              value={editingPage.contentHtml || ""}
              onChange={(html) => setEditingPage({ ...editingPage, contentHtml: html })}
              placeholder="Page content (can stay empty when the page template provides sections)"
              minHeight={200}
              allowHtmlSource
            />
          </form>
        )}

        <div className={`rounded-2xl border divide-y divide-inherit ${cardClass}`}>
          {pages.map((p) => (
            <div key={p.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">{p.title}</p>
                <p className={`font-mono ${mutedClass}`}>/{p.slug} · {p.pageType}</p>
              </div>
              <button type="button" onClick={() => setEditingPage({ ...p })} className="px-3 py-1.5 rounded-lg border border-inherit font-medium">
                Edit Content &amp; SEO
              </button>
            </div>
          ))}
        </div>

        {/* Navigation Menus Editor */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
          <h3 className="font-semibold text-sm flex items-center gap-1.5"><MenuIcon className="w-4 h-4 text-[#8c6239]" /> Storefront Navigation Menus</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {menus.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-inherit space-y-2">
                <p className="font-semibold">{m.title}</p>
                <p className={`text-[10px] font-mono ${mutedClass}`}>{m.location}</p>
                <div className="space-y-1">
                  {(m.items || []).map((item: { label: string; href: string }, i: number) => (
                    <div key={i} className="flex justify-between text-[11px] py-0.5 border-b border-inherit">
                      <span>{item.label}</span>
                      <span className="font-mono opacity-70">{item.href}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === "media") {
    return (
      <div className="space-y-5 text-xs">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch("/api/admin/media", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(newAsset),
            });
            if (res.ok) {
              setNewAsset({ url: "", fileName: "", altText: "", folder: "banners" });
              notify("Media asset added to library!");
              load();
            }
          }}
          className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-5 gap-2 ${cardClass}`}
        >
          <input required value={newAsset.url} onChange={(e) => setNewAsset({ ...newAsset, url: e.target.value })} placeholder="Image URL (Cloudinary / S3 / CDN) *" className="md:col-span-2 px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <input value={newAsset.altText} onChange={(e) => setNewAsset({ ...newAsset, altText: e.target.value })} placeholder="SEO ALT description" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <input value={newAsset.folder} onChange={(e) => setNewAsset({ ...newAsset, folder: e.target.value })} placeholder="Folder (banners/products)" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 bg-[#23211f] text-white rounded-lg py-2 font-semibold"><ImageIcon className="w-3.5 h-3.5" /> Add Asset</button>
        </form>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {[...mediaData.assets.map((a) => ({ id: a.id, url: a.url, label: a.fileName, removable: true })), ...mediaData.productMedia.slice(0, 24).map((pm) => ({ id: pm.id, url: pm.url, label: pm.product?.title || "Product", removable: false }))].map((m) => (
            <div key={m.id} className={`rounded-xl border overflow-hidden ${cardClass}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.label} loading="lazy" className="w-full aspect-square object-cover" />
              <div className="p-2 space-y-1">
                <p className="truncate font-medium text-[11px]">{m.label}</p>
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.url);
                      notify("Image URL copied!");
                    }}
                    className="inline-flex items-center gap-1 text-[10px] underline text-[#8c6239]"
                  >
                    <Copy className="w-3 h-3" /> Copy URL
                  </button>
                  {m.removable && (
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/media?id=${m.id}`, { method: "DELETE" });
                        notify("Asset removed");
                        load();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Store Settings & Crawler Rules
  return (
    <div className="space-y-6 text-xs">
      {brand && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await fetch("/api/admin/settings", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ key: "brand_profile", value: brand }),
            });
            notify("Store profile, GST & shipping settings saved!");
          }}
          className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}
        >
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm">Store Profile, Indian GST &amp; Shipping Rules</h3>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#23211f] text-white font-semibold"><Save className="w-3.5 h-3.5" /> Save Settings</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label>Store Name<input value={brand.storeName || ""} onChange={(e) => setBrand({ ...brand, storeName: e.target.value })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>Legal Entity<input value={brand.legalEntity || ""} onChange={(e) => setBrand({ ...brand, legalEntity: e.target.value })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>Business GSTIN<input value={brand.gstin || ""} onChange={(e) => setBrand({ ...brand, gstin: e.target.value.toUpperCase() })} placeholder="08XXXXX..." className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent font-mono" /></label>
            <label>Support Email<input value={brand.email || ""} onChange={(e) => setBrand({ ...brand, email: e.target.value })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>Support Phone<input value={brand.phone || ""} onChange={(e) => setBrand({ ...brand, phone: e.target.value })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>Dispatch Address<input value={brand.address || ""} onChange={(e) => setBrand({ ...brand, address: e.target.value })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>Free Shipping Threshold (₹)<input type="number" value={brand.freeShippingThreshold ?? 499} onChange={(e) => setBrand({ ...brand, freeShippingThreshold: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>Standard Shipping Fee (₹)<input type="number" value={brand.standardShippingFee ?? 69} onChange={(e) => setBrand({ ...brand, standardShippingFee: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
            <label>COD Handling Fee (₹)<input type="number" value={brand.codFee ?? 49} onChange={(e) => setBrand({ ...brand, codFee: Number(e.target.value) })} className="w-full mt-1 px-3 py-2 border border-inherit rounded-lg bg-transparent" /></label>
          </div>
        </form>
      )}

      {crawler && (
        <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
          <div className="flex justify-between items-center">
            <h3 className="font-semibold text-sm flex items-center gap-1.5"><Globe className="w-4 h-4 text-[#8c6239]" /> AI Search &amp; Crawler Access Policy (robots.txt)</h3>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/admin/settings", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ key: "crawler_policy", value: crawler }),
                });
                notify("robots.txt crawler policy updated live!");
              }}
              className="px-4 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold"
            >
              Update robots.txt
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              ["allowGooglebot", "Allow Googlebot (Google Search)"],
              ["allowBingbot", "Allow Bingbot (Bing / Copilot)"],
              ["allowOaiSearchBot", "Allow OAI-SearchBot (ChatGPT Search)"],
              ["allowPerplexityBot", "Allow PerplexityBot (Perplexity AI)"],
              ["allowGptBotTraining", "Allow GPTBot (Model Training)"],
              ["allowCcBotTraining", "Allow CCBot (Common Crawl Training)"],
            ].map(([k, label]) => (
              <label key={k} className="flex items-center gap-2 p-2.5 rounded-xl border border-inherit cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(crawler[k])}
                  onChange={(e) => setCrawler({ ...crawler, [k]: e.target.checked })}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
