"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderKanban,
  Warehouse,
  ShoppingCart,
  Users,
  Tag,
  LayoutTemplate,
  FileText,
  FileEdit,
  Image as ImageIcon,
  SearchCheck,
  Plug,
  Zap,
  ShieldCheck,
  Settings,
  Search,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
  Download,
  Plus,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { formatInr } from "@/lib/commerce";
import { TiptapBlogEditor, BlogPostRecord } from "./TiptapBlogEditor";
import { ProductEditorPanel } from "./ProductEditorPanel";
import { CollectionsCmsPanel } from "./CollectionsCmsPanel";
import { CustomerCrmPanel } from "./CustomerCrmPanel";
import { CmsPagesMediaSettings } from "./CmsPagesMediaSettings";

type TabId =
  | "overview"
  | "orders"
  | "products"
  | "collections"
  | "inventory"
  | "crm"
  | "discounts"
  | "homepage"
  | "blogs"
  | "pages"
  | "media"
  | "seo"
  | "integrations"
  | "automation"
  | "security"
  | "settings";

interface AdminUser {
  id: string;
  email: string;
  name: string;
  roleName: string | null;
  mfaEnabled: boolean;
}

export function AdminDashboardClient({ user }: { user: AdminUser }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Module datasets
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [overview, setOverview] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [metaCategories, setMetaCategories] = useState<{ id: string; name: string }[]>([]);
  const [metaCollections, setMetaCollections] = useState<{ id: string; title: string; slug: string }[]>([]);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [showManualOrder, setShowManualOrder] = useState(false);
  const [manualOrder, setManualOrder] = useState({ email: "", phone: "", fullName: "", city: "Jodhpur", state: "Rajasthan", postalCode: "342005", variantId: "", quantity: "1", paymentMethod: "COD" });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [inventory, setInventory] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orders, setOrders] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [customers, setCustomers] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [discountsData, setDiscountsData] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [homepageData, setHomepageData] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [blogs, setBlogs] = useState<any[]>([]);
  const [editingBlog, setEditingBlog] = useState<BlogPostRecord | null>(null);
  const [showBlogEditor, setShowBlogEditor] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [seoAudit, setSeoAudit] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pageSeoEntries, setPageSeoEntries] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editingSeo, setEditingSeo] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [integrations, setIntegrations] = useState<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [staffData, setStaffData] = useState<any>(null);

  // Forms
  const [newProduct, setNewProduct] = useState({ title: "", regularPrice: "599", descriptionHtml: "<p>Crafted with 300 GSM matte laminate and glassfree black fiber frame.</p>", stockQuantity: "30", imageUrl: "" });
  const [newDiscount, setNewDiscount] = useState({ code: "", title: "", type: "PERCENTAGE", value: "10", minOrderAmount: "499" });
  const [newRedirect, setNewRedirect] = useState({ sourcePath: "", targetPath: "", statusCode: "301" });
  const [newKeyword, setNewKeyword] = useState({ keyword: "", cluster: "PRODUCT", targetUrl: "", city: "" });
  const [integInputs, setIntegInputs] = useState<Record<string, { publicId: string; apiSecret: string; mode: string }>>({});
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [crmSegment, setCrmSegment] = useState("ALL");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 3200);
  };

  const loadTab = useCallback(async (target: TabId) => {
    setLoading(true);
    try {
      if (target === "overview") {
        const res = await fetch("/api/admin/overview?days=30");
        if (res.ok) setOverview(await res.json());
      } else if (target === "products") {
        const [pRes, cRes] = await Promise.all([
          fetch("/api/products?status=ALL&limit=100"),
          fetch("/api/admin/collections"),
        ]);
        if (pRes.ok) setProducts((await pRes.json()).products || []);
        if (cRes.ok) {
          const cd = await cRes.json();
          setMetaCategories(cd.categories || []);
          setMetaCollections(cd.collections || []);
        }
      } else if (target === "inventory") {
        const res = await fetch("/api/admin/inventory");
        if (res.ok) setInventory(await res.json());
      } else if (target === "orders") {
        const [oRes, pRes] = await Promise.all([
          fetch("/api/orders"),
          fetch("/api/products?status=ACTIVE&limit=50"),
        ]);
        if (oRes.ok) setOrders((await oRes.json()).orders || []);
        if (pRes.ok) setProducts((await pRes.json()).products || []);
      } else if (target === "crm") {
        const res = await fetch(`/api/admin/customers?segment=${crmSegment}`);
        if (res.ok) setCustomers((await res.json()).customers || []);
      } else if (target === "discounts") {
        const res = await fetch("/api/admin/discounts");
        if (res.ok) setDiscountsData(await res.json());
      } else if (target === "homepage") {
        const res = await fetch("/api/admin/homepage");
        if (res.ok) setHomepageData(await res.json());
      } else if (target === "blogs") {
        const res = await fetch("/api/admin/blogs");
        if (res.ok) setBlogs((await res.json()).posts || []);
      } else if (target === "seo") {
        const [auditRes, pageRes] = await Promise.all([
          fetch("/api/admin/seo-audit"),
          fetch("/api/admin/page-seo"),
        ]);
        if (auditRes.ok) setSeoAudit(await auditRes.json());
        if (pageRes.ok) setPageSeoEntries((await pageRes.json()).entries || []);
      } else if (target === "integrations") {
        const res = await fetch("/api/admin/integrations");
        if (res.ok) setIntegrations((await res.json()).integrations || []);
      } else if (target === "automation" || target === "security") {
        const res = await fetch("/api/admin/staff");
        if (res.ok) setStaffData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [crmSegment]);

  useEffect(() => {
    loadTab(tab);
  }, [tab, loadTab]);

  // Global Cmd+K / Ctrl+K Shopify Command Search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
      if (e.key === "Escape") setCmdOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Home & Analytics", icon: LayoutDashboard },
    { id: "orders", label: "Orders, Shipping & GST", icon: ShoppingCart },
    { id: "products", label: "Products & Variants", icon: Package },
    { id: "collections", label: "Collections & Categories", icon: FolderKanban },
    { id: "inventory", label: "Inventory & Warehouses", icon: Warehouse },
    { id: "crm", label: "Customers & 360° CRM", icon: Users },
    { id: "discounts", label: "Discounts & Gift Cards", icon: Tag },
    { id: "homepage", label: "Homepage Visual CMS", icon: LayoutTemplate },
    { id: "blogs", label: "Blog CMS (Tiptap)", icon: FileText },
    { id: "pages", label: "Website Pages & Menus", icon: FileEdit },
    { id: "media", label: "Media Library", icon: ImageIcon },
    { id: "seo", label: "SEO, Sitemaps & Feeds", icon: SearchCheck },
    { id: "integrations", label: "Integration Manager", icon: Plug },
    { id: "automation", label: "Marketing Automation", icon: Zap },
    { id: "security", label: "Staff, Roles, MFA & Audit", icon: ShieldCheck },
    { id: "settings", label: "Store & GST Settings", icon: Settings },
  ];

  const shellClass = darkMode ? "bg-[#141312] text-[#f3efe9]" : "bg-[#f6f3ee] text-[#23211f]";
  const cardClass = darkMode ? "bg-[#1e1c1a] border-[#332f2b]" : "bg-white border-[#e5ddd3]";
  const mutedClass = darkMode ? "text-[#a99f95]" : "text-[#797068]";

  return (
    <div className={`min-h-screen flex ${shellClass}`}>
      {/* Sidebar */}
      <aside className={`w-64 shrink-0 border-r ${darkMode ? "bg-[#191715] border-[#332f2b]" : "bg-white border-[#e5ddd3]"} hidden lg:flex flex-col justify-between`}>
        <div>
          <div className="p-5 border-b border-inherit flex items-center justify-between">
            <div>
              <p className="font-heading text-base font-bold tracking-[0.14em] uppercase">UPHARIQ</p>
              <p className={`text-[11px] ${mutedClass}`}>Commerce Operating System</p>
            </div>
            <Link href="/" target="_blank" title="Open Storefront" className="p-1.5 rounded-lg hover:bg-black/5">
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setShowBlogEditor(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors text-left ${
                    active
                      ? darkMode
                        ? "bg-[#f3efe9] text-[#141312]"
                        : "bg-[#23211f] text-white"
                      : darkMode
                        ? "text-[#cfc7be] hover:bg-white/5"
                        : "text-[#443e38] hover:bg-[#f3efe9]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-inherit space-y-2 text-xs">
          <p className="font-semibold truncate">{user.name}</p>
          <p className={`truncate ${mutedClass}`}>{user.roleName || "Staff"} · {user.email}</p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-inherit"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? "Light" : "Dark"}
            </button>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                router.push("/login");
              }}
              className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-inherit"
            >
              <LogOut className="w-3.5 h-3.5" /> Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className={`px-6 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${cardClass}`}>
          <div className="flex items-center gap-3">
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value as TabId)}
              className="lg:hidden text-xs px-3 py-2 rounded-lg border border-inherit bg-transparent font-semibold"
            >
              {navItems.map((n) => (
                <option key={n.id} value={n.id}>{n.label}</option>
              ))}
            </select>
            <h1 className="font-heading text-lg font-semibold">
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="inline-flex items-center gap-2 text-xs px-3.5 py-1.5 rounded-lg border border-inherit opacity-85 hover:opacity-100"
            >
              <Search className="w-3.5 h-3.5" /> Search Admin <kbd className="text-[10px] opacity-60 font-mono">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => loadTab(tab)}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-inherit hover:opacity-80"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </button>
            <Link
              href="/"
              className="text-xs px-3.5 py-1.5 rounded-lg bg-[#23211f] text-white font-medium"
            >
              View Storefront
            </Link>
          </div>
        </header>

        <main className="p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* 1. OVERVIEW & ANALYTICS */}
          {tab === "overview" && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Total Revenue (30d)", val: formatInr(overview.kpis.totalRevenue) },
                  { label: "Orders (30d)", val: overview.kpis.totalOrders },
                  { label: "Average Order Value", val: formatInr(overview.kpis.averageOrderValue) },
                  { label: "Total CRM Customers", val: overview.kpis.totalCustomers },
                  { label: "Active Products", val: overview.kpis.activeProducts },
                  { label: "Avg Customer LTV", val: formatInr(overview.kpis.averageLtv) },
                  { label: "Repeat Purchase Rate", val: `${overview.kpis.repeatPurchaseRate}%` },
                  { label: "Connected Integrations", val: `${overview.kpis.connectedIntegrations} / ${overview.kpis.totalIntegrations}` },
                ].map((kpi) => (
                  <div key={kpi.label} className={`rounded-2xl border p-4 ${cardClass}`}>
                    <p className={`text-xs ${mutedClass}`}>{kpi.label}</p>
                    <p className="text-2xl font-semibold mt-1">{kpi.val}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className={`lg:col-span-7 rounded-2xl border p-5 ${cardClass}`}>
                  <h2 className="font-heading text-sm font-semibold mb-4">Revenue by Indian City (Real Stored Orders)</h2>
                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={overview.cityBreakdown}>
                        <XAxis dataKey="city" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#8c6239" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                  <h2 className="font-heading text-sm font-semibold">Channel Attribution & Store Alerts</h2>
                  <div className="space-y-2 text-xs">
                    {overview.channelBreakdown.map((ch: { channel: string; orders: number; revenue: number }) => (
                      <div key={ch.channel} className="flex justify-between py-1.5 border-b border-inherit">
                        <span>{ch.channel}</span>
                        <span className="font-semibold">{ch.orders} ord · {formatInr(ch.revenue)}</span>
                      </div>
                    ))}
                    <div className="pt-2 flex justify-between">
                      <span>Abandoned Carts</span>
                      <span className="font-semibold">{overview.kpis.abandonedCarts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Returns / RTOs</span>
                      <span className="font-semibold">{overview.kpis.returnCount} / {overview.kpis.rtoCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Refunds Processed</span>
                      <span className="font-semibold">{formatInr(overview.kpis.totalRefunds)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS & FULL SHOPIFY EDITOR */}
          {tab === "products" && (
            editingProductId ? (
              <ProductEditorPanel
                productId={editingProductId}
                categories={metaCategories}
                collections={metaCollections}
                cardClass={cardClass}
                mutedClass={mutedClass}
                onBack={() => setEditingProductId(null)}
                onSaved={(msg) => {
                  notify(msg);
                  setEditingProductId(null);
                  loadTab("products");
                }}
              />
            ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`text-xs ${mutedClass}`}>{products.length} total catalog items synced with PostgreSQL — click Edit to manage variants, media, collections, FAQs &amp; SEO</p>
                <a
                  href="/api/admin/bulk-csv"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> Export Catalog CSV
                </a>
              </div>

              {/* Quick Create Product */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/products", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      title: newProduct.title,
                      regularPrice: Number(newProduct.regularPrice),
                      descriptionHtml: newProduct.descriptionHtml,
                      stockQuantity: Number(newProduct.stockQuantity),
                      imageUrl: newProduct.imageUrl || undefined,
                    }),
                  });
                  if (res.ok) {
                    const created = await res.json();
                    setNewProduct({ title: "", regularPrice: "599", descriptionHtml: "<p>Crafted with 300 GSM matte laminate.</p>", stockQuantity: "30", imageUrl: "" });
                    notify("Product created! Opening full editor...");
                    if (created.product?.id) setEditingProductId(created.product.id);
                    else loadTab("products");
                  }
                }}
                className={`rounded-2xl border p-5 grid grid-cols-1 md:grid-cols-5 gap-3 ${cardClass}`}
              >
                <input required value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} placeholder="New Product Title *" className="md:col-span-2 text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                <input required type="number" value={newProduct.regularPrice} onChange={(e) => setNewProduct({ ...newProduct, regularPrice: e.target.value })} placeholder="Price (INR)" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                <input value={newProduct.imageUrl} onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })} placeholder="Image URL (optional)" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                <button type="submit" className="inline-flex items-center justify-center gap-1 bg-[#8c6239] text-white text-xs font-semibold rounded-lg py-2">
                  <Plus className="w-3.5 h-3.5" /> Add Product
                </button>
              </form>

              <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
                <table className="w-full text-xs">
                  <thead className="border-b border-inherit text-left opacity-75">
                    <tr>
                      <th className="p-3.5">Product</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Variants</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3.5 font-medium max-w-xs truncate">
                          <button type="button" onClick={() => setEditingProductId(p.id)} className="hover:underline text-left font-semibold">
                            {p.title}
                          </button>
                        </td>
                        <td className="p-3.5">{p.category?.name || "—"}</td>
                        <td className="p-3.5 font-semibold">{formatInr(p.salePrice || p.regularPrice)}</td>
                        <td className="p-3.5">{p.variants?.length || 0}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f3efe9] text-[#23211f]">
                            {p.status}
                          </span>
                        </td>
                        <td className="p-3.5 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setEditingProductId(p.id)}
                            className="px-2.5 py-1 rounded bg-[#23211f] text-white font-semibold"
                          >
                            Edit Product
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const next = p.status === "ACTIVE" ? "DRAFT" : "ACTIVE";
                              await fetch(`/api/products/${p.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: next }),
                              });
                              notify(`Product marked ${next}`);
                              loadTab("products");
                            }}
                            className="underline text-[#8c6239]"
                          >
                            {p.status === "ACTIVE" ? "Set Draft" : "Publish"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            )
          )}

          {/* 2B. COLLECTIONS & CATEGORIES CMS */}
          {tab === "collections" && (
            <CollectionsCmsPanel cardClass={cardClass} mutedClass={mutedClass} notify={notify} />
          )}

          {/* 3. INVENTORY & WAREHOUSES */}
          {tab === "inventory" && inventory && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {inventory.warehouses.map((w: { id: string; name: string; code: string; city: string; state: string; postalCode: string; isPrimary: boolean }) => (
                  <div key={w.id} className={`rounded-2xl border p-4 ${cardClass}`}>
                    <div className="flex justify-between items-center">
                      <p className="font-semibold text-sm">{w.name}</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f3efe9] text-[#23211f]">
                        {w.code} {w.isPrimary ? "· PRIMARY" : ""}
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${mutedClass}`}>{w.city}, {w.state} — {w.postalCode}</p>
                  </div>
                ))}
              </div>

              <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
                <table className="w-full text-xs">
                  <thead className="border-b border-inherit text-left opacity-75">
                    <tr>
                      <th className="p-3.5">SKU</th>
                      <th className="p-3.5">Product & Variant</th>
                      <th className="p-3.5">Available Stock</th>
                      <th className="p-3.5">Quick Restock / Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {inventory.variants.slice(0, 25).map((v: { id: string; sku: string; title: string; stockQuantity: number; lowStockThreshold: number; product: { title: string } }) => (
                      <tr key={v.id}>
                        <td className="p-3.5 font-mono text-[11px]">{v.sku}</td>
                        <td className="p-3.5">
                          <p className="font-medium truncate max-w-md">{v.product.title}</p>
                          <p className={mutedClass}>{v.title}</p>
                        </td>
                        <td className="p-3.5">
                          <span className={`font-semibold ${v.stockQuantity <= v.lowStockThreshold ? "text-red-600" : ""}`}>
                            {v.stockQuantity} units
                          </span>
                        </td>
                        <td className="p-3.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch("/api/admin/inventory", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ variantId: v.id, delta: 10, reason: "RESTOCK" }),
                              });
                              notify(`+10 restocked for ${v.sku}`);
                              loadTab("inventory");
                            }}
                            className="px-2.5 py-1 rounded bg-[#2c5e3b] text-white"
                          >
                            +10 Restock
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch("/api/admin/inventory", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ variantId: v.id, delta: -1, reason: "ADJUSTMENT" }),
                              });
                              notify(`-1 adjusted for ${v.sku}`);
                              loadTab("inventory");
                            }}
                            className="px-2.5 py-1 rounded border border-inherit"
                          >
                            -1
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. ORDERS, MANUAL ORDER CREATOR, SHIPPING & REFUNDS */}
          {tab === "orders" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`text-xs ${mutedClass}`}>{orders.length} orders · Create manual WhatsApp/phone orders, dispatch Shiprocket/Delhivery AWBs, or issue refunds</p>
                <button
                  type="button"
                  onClick={() => setShowManualOrder((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8c6239] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Manual Order (WhatsApp/B2B)
                </button>
              </div>

              {showManualOrder && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!manualOrder.variantId) return notify("Select a product variant");
                    const res = await fetch("/api/orders", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        email: manualOrder.email,
                        phone: manualOrder.phone,
                        paymentMethod: manualOrder.paymentMethod,
                        shippingAddress: {
                          fullName: manualOrder.fullName,
                          phone: manualOrder.phone,
                          line1: "Phone / WhatsApp Order",
                          city: manualOrder.city,
                          state: manualOrder.state,
                          postalCode: manualOrder.postalCode,
                        },
                        items: [{ variantId: manualOrder.variantId, quantity: Number(manualOrder.quantity) || 1 }],
                      }),
                    });
                    if (res.ok) {
                      setShowManualOrder(false);
                      notify("Manual order created with GST invoice!");
                      loadTab("orders");
                    }
                  }}
                  className={`rounded-2xl border p-4 grid grid-cols-1 md:grid-cols-4 gap-2.5 text-xs ${cardClass}`}
                >
                  <input required value={manualOrder.fullName} onChange={(e) => setManualOrder({ ...manualOrder, fullName: e.target.value })} placeholder="Customer Name *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  <input required type="email" value={manualOrder.email} onChange={(e) => setManualOrder({ ...manualOrder, email: e.target.value })} placeholder="Customer Email *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  <input required value={manualOrder.phone} onChange={(e) => setManualOrder({ ...manualOrder, phone: e.target.value })} placeholder="Phone (+91) *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  <input required value={manualOrder.postalCode} onChange={(e) => setManualOrder({ ...manualOrder, postalCode: e.target.value })} placeholder="PIN Code *" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  <select required value={manualOrder.variantId} onChange={(e) => setManualOrder({ ...manualOrder, variantId: e.target.value })} className="md:col-span-2 px-3 py-2 border border-inherit rounded-lg bg-transparent">
                    <option value="" className="text-black">Select Product &amp; Variant *</option>
                    {products.flatMap((p) =>
                      (p.variants || []).map((v: { id: string; title: string; price: string }) => (
                        <option key={v.id} value={v.id} className="text-black">
                          {p.title.slice(0, 48)} — {v.title} ({formatInr(v.price)})
                        </option>
                      ))
                    )}
                  </select>
                  <input type="number" min={1} value={manualOrder.quantity} onChange={(e) => setManualOrder({ ...manualOrder, quantity: e.target.value })} placeholder="Qty" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  <button type="submit" className="bg-[#23211f] text-white rounded-lg py-2 font-semibold">Create Order</button>
                </form>
              )}

              <div className={`rounded-2xl border overflow-x-auto ${cardClass}`}>
                <table className="w-full text-xs">
                  <thead className="border-b border-inherit text-left opacity-75">
                    <tr>
                      <th className="p-3.5">Order #</th>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Total &amp; Payment</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Fulfillment, Refund &amp; Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-3.5 font-semibold">
                          <Link href={`/order-confirmation/${o.orderNumber}`} target="_blank" className="underline">
                            {o.orderNumber}
                          </Link>
                          <p className={`text-[10px] ${mutedClass}`}>{o.invoiceNumber}</p>
                        </td>
                        <td className="p-3.5">
                          <p>{o.guestEmail}</p>
                          <p className={mutedClass}>{o.shippingAddress?.city}, {o.shippingAddress?.postalCode}</p>
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold">{formatInr(o.grandTotal)}</p>
                          <p className={mutedClass}>{o.paymentMethod} · {o.paymentStatus}</p>
                        </td>
                        <td className="p-3.5">
                          <select
                            value={o.status}
                            onChange={async (e) => {
                              await fetch(`/api/orders/${o.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ status: e.target.value }),
                              });
                              notify(`Order ${o.orderNumber} -> ${e.target.value}`);
                              loadTab("orders");
                            }}
                            className="text-xs px-2 py-1 rounded border border-inherit bg-transparent"
                          >
                            {["PENDING_PAYMENT", "CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED", "REFUND_PENDING", "REFUNDED"].map((st) => (
                              <option key={st} value={st} className="text-black">{st}</option>
                            ))}
                          </select>
                        </td>
                        <td className="p-3.5 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/orders/${o.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  shipment: { provider: "SHIPROCKET", courierName: "Delhivery Surface" },
                                }),
                              });
                              notify(`AWB generated & dispatched for ${o.orderNumber}`);
                              loadTab("orders");
                            }}
                            className="px-2.5 py-1 rounded bg-[#23211f] text-white"
                          >
                            Dispatch AWB
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const amt = window.prompt(`Enter refund amount in INR (max ₹${o.grandTotal}):`, String(o.grandTotal));
                              if (!amt) return;
                              await fetch(`/api/orders/${o.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ refund: { amount: Number(amt), reason: "Processed by Admin" } }),
                              });
                              notify(`Refund ₹${amt} recorded on ${o.orderNumber}`);
                              loadTab("orders");
                            }}
                            className="px-2.5 py-1 rounded border border-inherit text-red-700"
                          >
                            Refund
                          </button>
                          <Link
                            href={`/order-confirmation/${o.orderNumber}`}
                            target="_blank"
                            className="px-2.5 py-1 rounded border border-inherit"
                          >
                            GST Invoice
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. CUSTOMERS & 360° CRM + ABANDONED CARTS */}
          {tab === "crm" && (
            <CustomerCrmPanel cardClass={cardClass} mutedClass={mutedClass} notify={notify} />
          )}

          {/* 6. DISCOUNTS & GIFT CARDS */}
          {tab === "discounts" && discountsData && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/admin/discounts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...newDiscount,
                      value: Number(newDiscount.value),
                      minOrderAmount: Number(newDiscount.minOrderAmount),
                    }),
                  });
                  if (res.ok) {
                    setNewDiscount({ code: "", title: "", type: "PERCENTAGE", value: "10", minOrderAmount: "499" });
                    notify("Discount code created!");
                    loadTab("discounts");
                  }
                }}
                className={`rounded-2xl border p-5 grid grid-cols-1 md:grid-cols-5 gap-3 ${cardClass}`}
              >
                <input required value={newDiscount.code} onChange={(e) => setNewDiscount({ ...newDiscount, code: e.target.value.toUpperCase() })} placeholder="Code (e.g. DIWALI15)" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent font-mono" />
                <input required value={newDiscount.title} onChange={(e) => setNewDiscount({ ...newDiscount, title: e.target.value })} placeholder="Campaign Title" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                <select value={newDiscount.type} onChange={(e) => setNewDiscount({ ...newDiscount, type: e.target.value })} className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent">
                  <option value="PERCENTAGE" className="text-black">Percentage %</option>
                  <option value="FIXED_AMOUNT" className="text-black">Fixed ₹ Off</option>
                  <option value="FREE_SHIPPING" className="text-black">Free Shipping</option>
                </select>
                <input required type="number" value={newDiscount.value} onChange={(e) => setNewDiscount({ ...newDiscount, value: e.target.value })} placeholder="Value" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                <button type="submit" className="bg-[#23211f] text-white text-xs font-semibold rounded-lg py-2">Create Discount</button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {discountsData.discounts.map((d: { id: string; code: string; title: string; type: string; value: string; usageCount: number; isActive: boolean; isAutomatic: boolean }) => (
                  <div key={d.id} className={`rounded-2xl border p-4 flex items-center justify-between ${cardClass}`}>
                    <div>
                      <p className="font-mono font-bold text-sm">{d.code} {d.isAutomatic ? "(Auto)" : ""}</p>
                      <p className={`text-xs ${mutedClass}`}>{d.title} · Used {d.usageCount}x</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/discounts", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: d.id, isActive: !d.isActive }),
                        });
                        loadTab("discounts");
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${d.isActive ? "bg-[#2c5e3b] text-white" : "border border-inherit"}`}
                    >
                      {d.isActive ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. HOMEPAGE VISUAL CMS */}
          {tab === "homepage" && homepageData && (
            <div className="space-y-4">
              <p className={`text-xs ${mutedClass}`}>
                Edit headlines, subtitles, visibility, and publish live changes to the Uphariq homepage with zero code edits.
              </p>
              {homepageData.sections.map((sec: { id: string; key: string; type: string; title: string; subtitle: string | null; isVisible: boolean; sortOrder: number }) => (
                <div key={sec.id} className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#f3efe9] text-[#23211f]">
                      #{sec.sortOrder} · {sec.type}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/homepage", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: sec.id, isVisible: !sec.isVisible }),
                        });
                        notify(`Section ${sec.key} visibility updated`);
                        loadTab("homepage");
                      }}
                      className={`text-xs px-3 py-1 rounded-full font-semibold ${sec.isVisible ? "bg-[#2c5e3b] text-white" : "border border-inherit"}`}
                    >
                      {sec.isVisible ? "Visible" : "Hidden"}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      defaultValue={sec.title}
                      onBlur={async (e) => {
                        if (e.target.value !== sec.title) {
                          await fetch("/api/admin/homepage", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: sec.id, title: e.target.value }),
                          });
                          notify("Headline published to live homepage!");
                        }
                      }}
                      className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent font-medium"
                    />
                    <input
                      defaultValue={sec.subtitle || ""}
                      placeholder="Subtitle"
                      onBlur={async (e) => {
                        if (e.target.value !== (sec.subtitle || "")) {
                          await fetch("/api/admin/homepage", {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ id: sec.id, subtitle: e.target.value }),
                          });
                          notify("Subtitle published to live homepage!");
                        }
                      }}
                      className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 8. BLOG CMS (TIPTAP) */}
          {tab === "blogs" && (
            <div>
              {showBlogEditor ? (
                <TiptapBlogEditor
                  initialPost={editingBlog}
                  onCancel={() => {
                    setShowBlogEditor(false);
                    setEditingBlog(null);
                  }}
                  onSaved={(redirectCreated) => {
                    setShowBlogEditor(false);
                    setEditingBlog(null);
                    notify(redirectCreated ? "Saved & 301 redirect created automatically!" : "Blog article saved & sitemap refreshed!");
                    loadTab("blogs");
                  }}
                />
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <p className={`text-xs ${mutedClass}`}>{blogs.length} Uphariq Journal articles in PostgreSQL</p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlog(null);
                        setShowBlogEditor(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#23211f] text-white text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" /> New Article (Tiptap)
                    </button>
                  </div>
                  <div className={`rounded-2xl border divide-y divide-inherit ${cardClass}`}>
                    {blogs.map((b) => (
                      <div key={b.id} className="p-4 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{b.title}</p>
                          <p className={`text-xs ${mutedClass}`}>
                            /blog/{b.slug} · {b.status} · {b.readingTimeMin} min read · {b._count?.revisions || 0} revisions
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBlog({
                              id: b.id,
                              title: b.title,
                              slug: b.slug,
                              excerpt: b.excerpt || "",
                              contentHtml: b.contentHtml,
                              featuredImage: b.featuredImage || "",
                              category: b.category,
                              status: b.status,
                              seoTitle: b.seoTitle || "",
                              seoDescription: b.seoDescription || "",
                              primaryKeyword: b.primaryKeyword || "",
                              noIndex: b.noIndex,
                            });
                            setShowBlogEditor(true);
                          }}
                          className="shrink-0 px-3.5 py-1.5 rounded-lg border border-inherit text-xs font-medium"
                        >
                          Edit in Tiptap
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 9. SEO, SITEMAPS & MERCHANT FEEDS */}
          {tab === "seo" && seoAudit && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className={`rounded-2xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedClass}`}>Live SEO Health</p>
                  <p className="text-3xl font-bold text-[#2c5e3b] mt-1">{seoAudit.healthScore}/100</p>
                </div>
                <div className={`rounded-2xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedClass}`}>Indexable URLs</p>
                  <p className="text-2xl font-semibold mt-1">{seoAudit.summary.indexableUrls}</p>
                </div>
                <div className={`rounded-2xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedClass}`}>GMC Feed Ready</p>
                  <p className="text-2xl font-semibold mt-1">{seoAudit.summary.merchantFeedReadyProducts}</p>
                </div>
                <div className={`rounded-2xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedClass}`}>Active Redirects</p>
                  <p className="text-2xl font-semibold mt-1">{seoAudit.summary.activeRedirects}</p>
                </div>
                <div className={`rounded-2xl border p-4 ${cardClass}`}>
                  <p className={`text-xs ${mutedClass}`}>Audit Findings</p>
                  <p className="text-2xl font-semibold mt-1">{seoAudit.findings.length}</p>
                </div>
              </div>

              {/* Live XML Sitemaps & Product Feeds */}
              <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                <h2 className="font-heading text-sm font-semibold">Live XML Sitemaps, AI Discovery & Shopping Feeds</h2>
                <div className="flex flex-wrap gap-2 text-xs">
                  {[
                    { label: "/sitemap.xml", href: "/sitemap.xml" },
                    { label: "/sitemaps/products.xml", href: "/sitemaps/products.xml" },
                    { label: "/sitemaps/collections.xml", href: "/sitemaps/collections.xml" },
                    { label: "/sitemaps/blogs.xml", href: "/sitemaps/blogs.xml" },
                    { label: "/sitemaps/images.xml", href: "/sitemaps/images.xml" },
                    { label: "/robots.txt", href: "/robots.txt" },
                    { label: "/llms.txt", href: "/llms.txt" },
                    { label: "Google Merchant XML Feed", href: "/api/feeds/google-merchant?format=xml" },
                    { label: "Google Merchant CSV Feed", href: "/api/feeds/google-merchant?format=csv" },
                    { label: "Meta / Instagram Catalog CSV", href: "/api/feeds/meta-catalog?format=csv" },
                  ].map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-inherit hover:bg-[#23211f] hover:text-white transition-colors"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </div>

              {/* Redirects & Keywords */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch("/api/admin/seo-audit", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ kind: "redirect", ...newRedirect }),
                    });
                    setNewRedirect({ sourcePath: "", targetPath: "", statusCode: "301" });
                    notify("Redirect rule saved!");
                    loadTab("seo");
                  }}
                  className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}
                >
                  <h3 className="font-heading text-sm font-semibold">Add 301 / 308 Permanent Redirect</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input required value={newRedirect.sourcePath} onChange={(e) => setNewRedirect({ ...newRedirect, sourcePath: e.target.value })} placeholder="/old-url" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                    <input required value={newRedirect.targetPath} onChange={(e) => setNewRedirect({ ...newRedirect, targetPath: e.target.value })} placeholder="/new-url" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#23211f] text-white text-xs font-semibold">Save Redirect</button>
                </form>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await fetch("/api/admin/seo-audit", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ kind: "keyword", ...newKeyword }),
                    });
                    setNewKeyword({ keyword: "", cluster: "PRODUCT", targetUrl: "", city: "" });
                    notify("Keyword added to India SEO tracker!");
                    loadTab("seo");
                  }}
                  className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}
                >
                  <h3 className="font-heading text-sm font-semibold">Track India SEO Keyword</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <input required value={newKeyword.keyword} onChange={(e) => setNewKeyword({ ...newKeyword, keyword: e.target.value })} placeholder="Target keyword" className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                    <input value={newKeyword.targetUrl} onChange={(e) => setNewKeyword({ ...newKeyword, targetUrl: e.target.value })} placeholder="/collections/..." className="text-xs px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-[#23211f] text-white text-xs font-semibold">Add Keyword</button>
                </form>
              </div>

              {/* Findings */}
              <div className={`rounded-2xl border p-5 space-y-2 ${cardClass}`}>
                <h3 className="font-heading text-sm font-semibold">Automated Technical SEO Findings</h3>
                {seoAudit.findings.length === 0 ? (
                  <p className="text-xs text-[#2c5e3b] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> All active products, blogs, and redirects passed automated technical SEO checks!
                  </p>
                ) : (
                  seoAudit.findings.slice(0, 12).map((f: { severity: string; category: string; url: string; issue: string; recommendation: string }, i: number) => (
                    <div key={i} className="p-3 rounded-xl border border-inherit text-xs flex items-start gap-2.5">
                      <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${f.severity === "HIGH" ? "text-red-600" : "text-amber-600"}`} />
                      <div>
                        <p className="font-semibold">[{f.category}] {f.issue} — <span className="font-mono">{f.url}</span></p>
                        <p className={mutedClass}>{f.recommendation}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Central Page SEO & AI Search Manager (Section 31) */}
              <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-sm font-semibold">Central Page SEO &amp; AI Search Manager ({pageSeoEntries.length} Indexable Entities)</h3>
                    <p className={`text-xs ${mutedClass}`}>Edit Meta Title, Meta Description, Canonical URL, and index/noindex rules across Products, Categories, Collections, Blogs &amp; Pages.</p>
                  </div>
                </div>

                {editingSeo && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const res = await fetch("/api/admin/page-seo", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(editingSeo),
                      });
                      const data = await res.json();
                      if (!res.ok) notify(data.error || "SEO validation error");
                      else {
                        notify("Page SEO metadata saved & sitemap revalidated!");
                        setEditingSeo(null);
                        loadTab("seo");
                      }
                    }}
                    className="p-4 rounded-xl border border-[#8c6239] space-y-3 text-xs"
                  >
                    <p className="font-semibold">Editing [{editingSeo.entityType}] {editingSeo.path}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <input required value={editingSeo.seoTitle} onChange={(e) => setEditingSeo({ ...editingSeo, seoTitle: e.target.value })} placeholder="Meta Title (min 10 chars)" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                      <input value={editingSeo.canonicalUrl} onChange={(e) => setEditingSeo({ ...editingSeo, canonicalUrl: e.target.value })} placeholder="Canonical URL (optional override)" className="px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                    </div>
                    <textarea required rows={2} value={editingSeo.seoDescription} onChange={(e) => setEditingSeo({ ...editingSeo, seoDescription: e.target.value })} placeholder="Meta Description (min 40 chars)" className="w-full px-3 py-2 border border-inherit rounded-lg bg-transparent" />
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={Boolean(editingSeo.noIndex)} onChange={(e) => setEditingSeo({ ...editingSeo, noIndex: e.target.checked })} />
                        <span>Exclude from search engines (noindex)</span>
                      </label>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setEditingSeo(null)} className="px-3 py-1.5 rounded border border-inherit">Cancel</button>
                        <button type="submit" className="px-4 py-1.5 rounded bg-[#23211f] text-white font-semibold">Validate &amp; Save SEO</button>
                      </div>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto max-h-96">
                  <table className="w-full text-xs">
                    <thead className="border-b border-inherit text-left opacity-75">
                      <tr>
                        <th className="p-2.5">Type</th>
                        <th className="p-2.5">URL Path</th>
                        <th className="p-2.5">Meta Title</th>
                        <th className="p-2.5">Indexing</th>
                        <th className="p-2.5">Edit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-inherit">
                      {pageSeoEntries.slice(0, 35).map((en) => (
                        <tr key={`${en.entityType}-${en.id}`}>
                          <td className="p-2.5 font-mono text-[10px]">{en.entityType}</td>
                          <td className="p-2.5 font-mono text-[11px]">{en.path}</td>
                          <td className="p-2.5 max-w-xs truncate">{en.seoTitle || en.name}</td>
                          <td className="p-2.5">{en.noIndex ? "noindex" : "index"}</td>
                          <td className="p-2.5">
                            <button type="button" onClick={() => setEditingSeo({ ...en })} className="underline text-[#8c6239]">
                              Edit SEO
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 10. INTEGRATION MANAGER */}
          {tab === "integrations" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {integrations.map((intg) => {
                const state = integInputs[intg.key] || {
                  publicId: (intg.publicConfig?.id as string) || "",
                  apiSecret: "",
                  mode: intg.mode || "TEST",
                };
                return (
                  <div key={intg.key} className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8c6239]">
                          {intg.category}
                        </span>
                        <h3 className="font-heading text-sm font-semibold">{intg.name}</h3>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                          intg.isConnected ? "bg-[#2c5e3b] text-white" : "bg-[#f3efe9] text-[#5b534b]"
                        }`}
                      >
                        {intg.isConnected ? `Connected (${intg.mode})` : "Not Connected"}
                      </span>
                    </div>
                    <p className={`text-xs ${mutedClass}`}>{intg.description}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        value={state.publicId}
                        onChange={(e) => setIntegInputs({ ...integInputs, [intg.key]: { ...state, publicId: e.target.value } })}
                        placeholder="Public ID / Pixel / Key ID"
                        className="text-xs px-2.5 py-1.5 border border-inherit rounded-lg bg-transparent"
                      />
                      <input
                        type="password"
                        value={state.apiSecret}
                        onChange={(e) => setIntegInputs({ ...integInputs, [intg.key]: { ...state, apiSecret: e.target.value } })}
                        placeholder={intg.configuredSecretKeys?.length ? "Secret saved (AES-256)" : "API Secret / Token"}
                        className="text-xs px-2.5 py-1.5 border border-inherit rounded-lg bg-transparent"
                      />
                    </div>
                    {intg.lastError && <p className="text-[11px] text-red-600">{intg.lastError}</p>}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <select
                        value={state.mode}
                        onChange={(e) => setIntegInputs({ ...integInputs, [intg.key]: { ...state, mode: e.target.value } })}
                        className="text-[11px] px-2 py-1 border border-inherit rounded bg-transparent"
                      >
                        <option value="TEST" className="text-black">Test Mode</option>
                        <option value="PRODUCTION" className="text-black">Production</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/integrations", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                key: intg.key,
                                action: "test",
                                mode: state.mode,
                                publicConfig: state.publicId ? { id: state.publicId } : undefined,
                                secrets: state.apiSecret ? { apiSecret: state.apiSecret } : undefined,
                              }),
                            });
                            const data = await res.json();
                            notify(data.integration?.isConnected ? `${intg.name} verified & connected!` : data.integration?.lastError || "Credentials required");
                            loadTab("integrations");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#23211f] text-white text-xs font-semibold"
                        >
                          Save & Test
                        </button>
                        {intg.isConnected && (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch("/api/admin/integrations", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ key: intg.key, action: "disconnect" }),
                              });
                              notify(`${intg.name} disconnected`);
                              loadTab("integrations");
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-inherit text-xs"
                          >
                            Disconnect
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 11. MARKETING AUTOMATION */}
          {tab === "automation" && staffData && (
            <div className="space-y-3">
              {staffData.automations.map((a: { id: string; name: string; trigger: string; channel: string; requiresConsent: boolean; isEnabled: boolean; subject: string | null }) => (
                <div key={a.id} className={`rounded-2xl border p-5 flex items-center justify-between gap-4 ${cardClass}`}>
                  <div>
                    <p className="font-semibold text-sm">{a.name}</p>
                    <p className={`text-xs ${mutedClass}`}>
                      Trigger: {a.trigger} · Channel: {a.channel} · {a.requiresConsent ? "Requires Opt-In Consent" : "Transactional"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/staff", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ kind: "toggle_automation", id: a.id, isEnabled: !a.isEnabled }),
                      });
                      notify(`Workflow "${a.name}" ${!a.isEnabled ? "enabled" : "paused"}`);
                      loadTab("automation");
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold ${a.isEnabled ? "bg-[#2c5e3b] text-white" : "border border-inherit"}`}
                  >
                    {a.isEnabled ? "Enabled" : "Paused"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 12. STAFF, ROLES, MFA & AUDIT LOGS */}
          {tab === "security" && staffData && (
            <div className="space-y-6">
              {/* Personal Admin MFA */}
              <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                <h2 className="font-heading text-sm font-semibold">Administrator TOTP Multi-Factor Authentication (MFA)</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Status: <strong>{user.mfaEnabled ? "Enabled" : "Not Enabled"}</strong> — Protect your Super Admin account with Google Authenticator or Authy.
                </p>
                <div className="flex flex-wrap gap-2 items-center">
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/auth/me", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "setup" }),
                      });
                      if (res.ok) setMfaSetup(await res.json());
                    }}
                    className="px-4 py-2 rounded-lg bg-[#23211f] text-white text-xs font-semibold"
                  >
                    Generate TOTP Secret
                  </button>
                  {mfaSetup && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <code className="px-2.5 py-1 rounded bg-[#f3efe9] text-[#23211f]">Secret: {mfaSetup.secret}</code>
                      <input
                        value={mfaCode}
                        onChange={(e) => setMfaCode(e.target.value)}
                        placeholder="6-digit code"
                        className="px-2.5 py-1 border border-inherit rounded bg-transparent w-28"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/auth/me", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "enable", code: mfaCode }),
                          });
                          notify(res.ok ? "MFA Enabled!" : "Invalid 6-digit code");
                        }}
                        className="px-3 py-1 rounded bg-[#2c5e3b] text-white"
                      >
                        Verify & Enable
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* 11 RBAC Roles */}
              <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                <h2 className="font-heading text-sm font-semibold">Role-Based Access Control ({staffData.roles.length} System Roles)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {staffData.roles.map((r: { id: string; name: string; description: string; _count: { permissions: number; users: number } }) => (
                    <div key={r.id} className="p-3 rounded-xl border border-inherit">
                      <p className="font-semibold">{r.name}</p>
                      <p className={`text-[11px] mt-0.5 ${mutedClass}`}>{r.description}</p>
                      <p className="text-[11px] mt-1.5 font-mono">{r._count.permissions} permissions · {r._count.users} staff</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Audit Logs */}
              <div className={`rounded-2xl border p-5 space-y-3 ${cardClass}`}>
                <h2 className="font-heading text-sm font-semibold">Security & Admin Audit Trail</h2>
                <div className="divide-y divide-inherit text-xs max-h-80 overflow-y-auto">
                  {staffData.auditLogs.map((log: { id: string; actorEmail: string; action: string; entityType: string; createdAt: string }) => (
                    <div key={log.id} className="py-2 flex justify-between gap-4">
                      <span>
                        <strong>{log.action}</strong> ({log.entityType}) by {log.actorEmail}
                      </span>
                      <span className={mutedClass}>{new Date(log.createdAt).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 13. WEBSITE PAGES & MENUS CMS */}
          {tab === "pages" && (
            <CmsPagesMediaSettings mode="pages" cardClass={cardClass} mutedClass={mutedClass} notify={notify} />
          )}

          {/* 14. MEDIA LIBRARY */}
          {tab === "media" && (
            <CmsPagesMediaSettings mode="media" cardClass={cardClass} mutedClass={mutedClass} notify={notify} />
          )}

          {/* 15. STORE, GST & AI CRAWLER SETTINGS */}
          {tab === "settings" && (
            <CmsPagesMediaSettings mode="settings" cardClass={cardClass} mutedClass={mutedClass} notify={notify} />
          )}
        </main>
      </div>

      {/* Global Cmd+K Command Palette (Shopify-style Quick Jump) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center pt-20 px-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setCmdOpen(false)} />
          <div className={`relative w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${cardClass}`}>
            <div className="p-3 border-b border-inherit flex items-center gap-2">
              <Search className="w-4 h-4 opacity-60" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to Products, Collections, CRM, Orders, Blog, SEO, Settings..."
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button type="button" onClick={() => setCmdOpen(false)} className="text-xs opacity-60">ESC</button>
            </div>
            <div className="p-2 max-h-72 overflow-y-auto space-y-1">
              {navItems
                .filter((n) => n.label.toLowerCase().includes(cmdQuery.trim().toLowerCase()))
                .map((n) => {
                  const Icon = n.icon;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setTab(n.id);
                        setCmdOpen(false);
                        setCmdQuery("");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-left hover:bg-[#8c6239]/15"
                    >
                      <Icon className="w-4 h-4 text-[#8c6239]" />
                      <span className="font-medium">{n.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[90] bg-[#23211f] text-white text-xs px-4 py-2.5 rounded-full shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
