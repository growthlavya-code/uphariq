/* Uphariq Studio — Catalog module
 * Tabs: products, collections, inventory, categories, custom-fields, metaobjects
 * Static edition: catalog arrays persist through Studio.persistCatalog(); registries persist via Studio.set().
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;
  const on = S.on;

  /* ───────── CSS ───────── */
  if (!document.getElementById("st-css-catalog")) {
    const s = document.createElement("style");
    s.id = "st-css-catalog";
    s.textContent = `
.st-catalog-thumbcell{display:flex;align-items:center;gap:8px;min-width:170px;max-width:260px}
.st-catalog-thumbcell img,.st-catalog-ph{width:38px;height:38px;border-radius:8px;object-fit:cover;border:1px solid #DEE4EA;background:#F3F5F7;flex:none}
.st-catalog-ttl{font-weight:600;color:#18212A;line-height:1.3}
.st-catalog-media{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.st-catalog-mitem{border:1px solid #DEE4EA;border-radius:10px;padding:8px;background:#fff;display:flex;flex-direction:column;gap:6px;position:relative}
.st-catalog-mitem img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:6px;background:#F3F5F7}
.st-catalog-mitem.feat{border-color:#176C78;box-shadow:0 0 0 1px #176C78}
.st-catalog-mtools{display:flex;gap:4px;flex-wrap:wrap}
.st-catalog-mtools button{font-size:11px;padding:2px 6px;border:1px solid #DEE4EA;border-radius:6px;background:#fff;cursor:pointer}
.st-catalog-badge{position:absolute;top:12px;left:12px;background:#176C78;color:#fff;font-size:10.5px;padding:1px 7px;border-radius:999px}
.st-catalog-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.st-catalog-row>*{flex:none}
.st-catalog-grow{flex:1 1 auto!important;min-width:120px}
.st-catalog-vgroup{border:1px solid #DEE4EA;border-radius:10px;margin-top:10px;overflow:hidden}
.st-catalog-vgh{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#F3F5F7;font-weight:600;font-size:13px}
.st-catalog-vgh button.st-catalog-tog{border:0;background:none;cursor:pointer;font-size:13px;width:22px}
.st-catalog-vtable{width:100%;border-collapse:collapse;font-size:12.5px}
.st-catalog-vtable td,.st-catalog-vtable th{padding:6px 8px;border-top:1px solid #EEF1F4;text-align:left;vertical-align:middle}
.st-catalog-vtable input.sh-input{padding:4px 6px;font-size:12.5px;min-width:0}
.st-catalog-vlink{background:none;border:0;color:#176C78;font-weight:600;cursor:pointer;text-align:left;padding:0}
.st-catalog-opt{border:1px solid #DEE4EA;border-radius:10px;padding:10px;margin-bottom:8px}
.st-catalog-sugg{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px dashed #305FBC;border-radius:8px;margin:4px 0;background:#f4f7fd;font-size:12.5px}
.st-catalog-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
.st-catalog-gcard{border:1px solid #DEE4EA;border-radius:10px;overflow:hidden;background:#fff;font-size:12px}
.st-catalog-gcard img{width:100%;aspect-ratio:1/1;object-fit:cover;background:#F3F5F7;display:block}
.st-catalog-gcard div{padding:6px 8px}
.st-catalog-why{border:0;background:none;color:#305FBC;cursor:pointer;font-size:11.5px;padding:0;text-decoration:underline}
.st-catalog-cond{display:grid;grid-template-columns:1fr 1fr 1.2fr auto;gap:6px;align-items:center;margin:6px 0}
.st-catalog-faq{border:1px solid #DEE4EA;border-radius:10px;padding:10px;margin-bottom:8px;background:#fff}
.st-catalog-picker{max-height:220px;overflow:auto;border:1px solid #DEE4EA;border-radius:8px;padding:6px}
.st-catalog-picker label{display:flex;gap:6px;align-items:center;padding:3px 4px;font-size:12.5px}
.st-catalog-stat{font-size:12px;color:#626E79}
.st-catalog-err{color:#B83838;font-size:12px}
.st-catalog-inline{width:80px}
`;
    document.head.appendChild(s);
  }

  /* ───────── tiny utils ───────── */
  const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
  const uniq = (a) => [...new Set(a)];
  const D = () => S.data();
  const products = () => (D().products = D().products || []);
  const collections = () => (D().collections = D().collections || []);
  const LOW = 5;
  const toast = (m) => S.toast(m);

  /* ───────── draft editor binding ─────────
   * Fields render with data-bind="path"; a document listener writes values into ED.draft,
   * so re-renders never lose typed text. Rich text uses a wrapper with data-bind-html. */
  let ED = null;
  const getPath = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const setPath = (o, path, val) => {
    const ks = path.split(".");
    let cur = o;
    for (let i = 0; i < ks.length - 1; i++) {
      if (cur[ks[i]] == null || typeof cur[ks[i]] !== "object") cur[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {};
      cur = cur[ks[i]];
    }
    cur[ks[ks.length - 1]] = val;
  };
  const bindHandler = (e) => {
    if (!ED || !ED.draft) return;
    const el = e.target;
    if (!el || !el.getAttribute) return;
    const path = el.getAttribute("data-bind");
    if (path) {
      let v = el.type === "checkbox" ? el.checked : el.value;
      if (el.getAttribute("data-num")) v = v === "" ? "" : num(v);
      if (el.getAttribute("data-list")) v = String(v).split("\n").map((x) => x.trim()).filter(Boolean);
      setPath(ED.draft, path, v);
      if (typeof ED.afterBind === "function") ED.afterBind(path);
      if (el.getAttribute("data-live") && !el.closest("#studio-modal-root")) S.rerender();
      return;
    }
    const wrap = el.closest && el.closest("[data-bind-html]");
    if (wrap) {
      const body = wrap.querySelector(".sh-rte-body");
      if (body) setPath(ED.draft, wrap.getAttribute("data-bind-html"), body.innerHTML);
    }
  };
  if (!window.__stCatalogBound) {
    window.__stCatalogBound = true;
    document.addEventListener("input", bindHandler);
    document.addEventListener("change", bindHandler);
  }
  /** Get-or-create the draft for an editor; a fresh draft is created whenever navigation (S.go) produced new params. */
  const draftFor = (kind, key, load) => {
    if (!ED || ED.kind !== kind || ED.key !== key || ED.ref !== S.ui.params) ED = { kind, key, ref: S.ui.params, draft: load(), ui: {} };
    return ED;
  };
  const dirtyRerender = () => { S.markDirty(); S.rerender(); };
  const syncRtes = () => {
    document.querySelectorAll("[data-bind-html]").forEach((w) => {
      const b = w.querySelector(".sh-rte-body");
      if (b && ED && ED.draft) setPath(ED.draft, w.getAttribute("data-bind-html"), b.innerHTML);
    });
  };
  const dirt = `oninput="Studio.markDirty()" onchange="Studio.markDirty()"`;
  let FIDP = "";
  const fid = (path) => "cat-" + FIDP + path.replace(/[^a-zA-Z0-9_-]/g, "_");
  const fi = (o) =>
    `<label class="st-field"><span class="sh-label">${esc(o.label || "")}${o.required ? " *" : ""}</span><input class="sh-input" id="${fid(o.path)}" type="${o.type || "text"}" data-bind="${esc(o.path)}" ${o.num || o.type === "number" ? 'data-num="1"' : ""} ${o.live ? 'data-live="1"' : ""} ${dirt} value="${esc(o.value ?? "")}" placeholder="${esc(o.placeholder || "")}" ${o.step ? `step="${o.step}"` : o.type === "number" ? 'step="any"' : ""} ${o.min != null ? `min="${o.min}"` : ""}/>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  const fta = (o) =>
    `<label class="st-field"><span class="sh-label">${esc(o.label || "")}${o.required ? " *" : ""}</span><textarea class="sh-input" id="${fid(o.path)}" rows="${o.rows || 3}" data-bind="${esc(o.path)}" ${o.list ? 'data-list="1"' : ""} ${o.live ? 'data-live="1"' : ""} ${dirt} placeholder="${esc(o.placeholder || "")}">${esc(o.value ?? "")}</textarea>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  const fsel = (o) =>
    `<label class="st-field"><span class="sh-label">${esc(o.label || "")}</span><select class="sh-select" id="${fid(o.path)}" data-bind="${esc(o.path)}" ${o.num ? 'data-num="1"' : ""} ${o.live ? 'data-live="1"' : ""} ${dirt}>${(o.options || [])
      .map((op) => { const v = Array.isArray(op) ? op[0] : op; const l = Array.isArray(op) ? op[1] : op; return `<option value="${esc(v)}" ${String(v) === String(o.value ?? "") ? "selected" : ""}>${esc(l)}</option>`; })
      .join("")}</select>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
  const fchk = (o) =>
    `<label class="st-check"><input type="checkbox" id="${fid(o.path)}" data-bind="${esc(o.path)}" ${o.live ? 'data-live="1"' : ""} ${dirt} ${o.checked ? "checked" : ""}/> <span>${esc(o.label || "")}</span></label>${o.help ? `<small class="st-help">${o.help}</small>` : ""}`;
  const frte = (path, html, placeholder, minH) => `<div data-bind-html="${esc(path)}">${S.rte(fid(path), html || "", placeholder, minH)}</div>`;
  const miniBtn = (label, fn, title) => `<button type="button" class="st-icon-btn" ${title ? `title="${esc(title)}"` : ""} onclick="${on(fn)}">${label}</button>`;

  /* ───────── registries ───────── */
  const PRINT_ATTRS = [
    ["color", "Color", "multi", ["Black", "White", "Red", "Blue", "Pink", "Gold", "Green", "Yellow", "Orange", "Multicolor"]],
    ["material", "Material", "multi", ["Paper", "Matte laminated paper", "OHP plastic sheet", "Canvas"]],
    ["frame_material", "Frame material", "single", ["Fiber", "Wood", "MDF", "Metal", "No frame"]],
    ["art_movement", "Art movement", "single", ["Contemporary", "Traditional Indian", "Minimalism", "Pop art", "Abstract expressionism"]],
    ["style", "Style", "multi", ["Modern", "Minimalist", "Abstract", "Boho", "Devotional", "Typography", "Illustration"]],
    ["frame_style", "Frame style", "single", ["Framed", "Unframed", "Floating", "Thin border"]],
    ["orientation", "Orientation", "single", ["Portrait", "Landscape", "Square"]],
    ["theme", "Theme", "multi", ["Religious", "Nature", "Birds", "Botanical", "Motivational", "Gaming", "Japanese", "Ocean", "Books"]],
    ["authenticity", "Authenticity", "single", ["Reproduction", "Original"]],
    ["edition", "Edition", "single", ["Open edition", "Limited edition"]],
    ["printing_method", "Printing method", "single", ["Digital print", "Giclée", "Screen print"]],
    ["rarity", "Rarity", "single", ["Common", "Rare"]],
  ];
  const seedCategoryAttrs = () => ({
    categories: [
      { id: "prints", name: "Prints", attributes: PRINT_ATTRS.map(([key, name, type, values]) => ({ key, name, type, values })) },
      { id: "photo-frames", name: "Photo frames", attributes: [{ key: "color", name: "Color", type: "multi", values: ["Black", "White", "Gold"] }, { key: "frame_material", name: "Frame material", type: "single", values: ["Fiber", "Wood", "Metal"] }, { key: "orientation", name: "Orientation", type: "single", values: ["Portrait", "Landscape", "Square"] }] },
    ],
  });
  const catAttrs = () => { const v = S.get("categoryAttributes", null); if (v && Array.isArray(v.categories)) return v; const s = seedCategoryAttrs(); S.set("categoryAttributes", s); return s; };
  const saveCatAttrs = (v) => S.set("categoryAttributes", v);

  const CF_TYPES = [
    ["single_line_text", "Single line text"], ["multi_line_rich_text", "Multi-line rich text"], ["number_integer", "Number"], ["number_decimal", "Decimal"], ["boolean", "True / false"], ["date", "Date"], ["url", "URL"], ["color", "Color"], ["file", "File"], ["product_reference", "Product reference"], ["collection_reference", "Collection reference"], ["metaobject_reference", "Metaobject reference"], ["list", "List of values"], ["json", "JSON"],
  ];
  const CF_RESOURCES = [["product", "Products"], ["variant", "Variants"], ["collection", "Collections"], ["customer", "Customers"], ["order", "Orders"], ["page", "Pages"], ["blog_post", "Blog posts"]];
  const mkDef = (name, type, extra) => ({ id: S.uid("cf"), resource: "product", name, namespace: "custom", key: S.slugify(name).replace(/-/g, "_"), type, required: false, defaultValue: "", min: "", max: "", regex: "", storefront: true, api: true, pinned: true, description: "", metaobjectType: "", multiple: false, ...extra });
  const seedDefs = () => {
    const list = [
      mkDef("Short Description", "multi_line_rich_text", { description: "Shown under the product title." }),
      mkDef("Specifications", "multi_line_rich_text"),
      mkDef("Use Case", "single_line_text"),
      mkDef("Offers Tab", "multi_line_rich_text"),
      mkDef("Disclosure", "multi_line_rich_text"),
      mkDef("Crossword Frame Options", "metaobject_reference", { metaobjectType: "crossword_frame_option", multiple: true, pinned: false }),
      mkDef("Crossword Backgrounds", "metaobject_reference", { metaobjectType: "crossword_background", multiple: true, pinned: false }),
      mkDef("Birthday Calendar Designs", "metaobject_reference", { metaobjectType: "birthday_calendar_design", multiple: true, pinned: false }),
      mkDef("Collage Designs", "metaobject_reference", { metaobjectType: "collage_design", multiple: true, pinned: false }),
    ];
    list.forEach((d, i) => (d.order = i));
    return list;
  };
  const cfDefs = () => { const v = S.get("customFieldDefs", null); if (Array.isArray(v)) return v; const s = seedDefs(); S.set("customFieldDefs", s); return s; };
  const saveDefs = (v) => S.set("customFieldDefs", v);
  const defKey = (d) => `${d.namespace}:${d.key}`;
  const defsFor = (res) => cfDefs().filter((d) => d.resource === res).sort((a, b) => num(a.order) - num(b.order));

  const seedMeta = () => ({
    definitions: [
      { id: "collage_design", name: "Collage Design", fields: [{ key: "name", name: "Name", type: "text" }, { key: "image", name: "Image", type: "image" }, { key: "slots", name: "Slots", type: "number" }, { key: "price_adjustment", name: "Price adjustment (₹)", type: "number" }] },
      { id: "birthday_calendar_design", name: "Birthday Calendar Design", fields: [{ key: "name", name: "Name", type: "text" }, { key: "preview_image", name: "Preview image", type: "image" }, { key: "month_layout", name: "Month layout", type: "text" }, { key: "color_theme", name: "Color theme", type: "color" }] },
      { id: "crossword_frame_option", name: "Crossword Frame Option", fields: [{ key: "name", name: "Name", type: "text" }, { key: "size", name: "Size", type: "text" }, { key: "price", name: "Price (₹)", type: "number" }] },
      { id: "crossword_background", name: "Crossword Background", fields: [{ key: "name", name: "Name", type: "text" }, { key: "image", name: "Image", type: "image" }, { key: "color", name: "Color", type: "color" }] },
    ],
    entries: [],
  });
  const meta = () => { const v = S.get("metaobjects", null); if (v && Array.isArray(v.definitions)) return v; const s = seedMeta(); S.set("metaobjects", s); return s; };
  const saveMeta = (v) => S.set("metaobjects", v);
  const entryLabel = (e) => (e.values && (e.values.name || e.values.title)) || e.id;

  /* ───────── templates ───────── */
  const BUILTIN_TEMPLATES = [["default-product", "Default product"], ["personalised-product", "Personalised product"], ["devotional-product", "Devotional product"], ["crossword-product", "Crossword product"]];
  const productTemplates = () => {
    const extra = (S.get("themeTemplates", []) || []).filter((t) => t && t.type === "product").map((t) => [t.id, t.name || t.title || t.id]);
    const seen = new Set();
    return [...BUILTIN_TEMPLATES, ...extra].filter(([id]) => (seen.has(id) ? false : seen.add(id)));
  };
  const tplOf = (p) => p.template || "default-product";
  const tplName = (id) => (productTemplates().find((t) => t[0] === id) || [id, id])[1];

  /* ───────── product helpers ───────── */
  const statusOf = (p) => String(p.status || "active").toLowerCase();
  const totalStock = (p) => (p.variants && p.variants.length ? p.variants.reduce((s, v) => s + num(v.stockQuantity), 0) : num(p.stockQuantity));
  const priceOf = (p) => (p.variants && p.variants.length ? Math.min(...p.variants.map((v) => num(v.price))) : num(p.salePrice || p.regularPrice));
  const skuMissing = (p) => !p.sku || (p.variants || []).some((v) => !v.sku);
  const seoMissing = (p) => !p.seoTitle || !p.seoDescription;
  const stockState = (p) => { if (p.trackInventory === false) return "in"; const t = totalStock(p); return t <= 0 ? "out" : t <= LOW ? "low" : "in"; };
  const productType = (p) => p.productType || (p.category && p.category.name) || "Wall art";
  const thumb = (p) => (p.media && p.media[0] && p.media[0].url) || (p.variants && p.variants[0] && p.variants[0].imageUrl) || "";
  const DEFAULT_OPTION_NAMES = ["Size", "Print material", "Frame"];
  const parseOptions = (p) => {
    if (Array.isArray(p.options) && p.options.length) return S.clone(p.options);
    const vs = p.variants || [];
    const n = Math.max(0, ...vs.map((v) => String(v.title || "").split(" / ").length));
    if (!vs.length || (n === 1 && vs.length === 1 && /default/i.test(vs[0].title || ""))) return [];
    const opts = [];
    for (let i = 0; i < n; i++) opts.push({ name: n === 3 ? DEFAULT_OPTION_NAMES[i] : n === 1 ? "Size" : i === 0 ? "Size" : i === 1 ? "Print material" : "Option " + (i + 1), values: uniq(vs.map((v) => String(v.title || "").split(" / ")[i]).filter(Boolean)) });
    return opts;
  };
  const normalizeProduct = (src) => {
    const p = S.clone(src);
    p.status = statusOf(p);
    p.title = p.title || "";
    p.descriptionHtml = p.descriptionHtml || "";
    p.media = (p.media || []).map((m) => ({ url: m.url || "", alt: m.alt || "" }));
    p.variants = (p.variants || []).map((v) => ({ ...v, id: v.id || S.uid("var"), title: v.title || "", sku: v.sku || "", price: num(v.price), compareAtPrice: v.compareAtPrice == null ? "" : v.compareAtPrice, stockQuantity: num(v.stockQuantity), imageUrl: v.imageUrl || "", costPerItem: v.costPerItem ?? "", barcode: v.barcode || "", weight: v.weight ?? "", hsnCode: v.hsnCode || "", chargeTax: v.chargeTax !== false, trackInventory: v.trackInventory !== false, customFields: v.customFields || {} }));
    p.options = parseOptions(p);
    p.salePrice = num(p.salePrice || p.regularPrice);
    p.regularPrice = p.regularPrice == null ? "" : p.regularPrice;
    p.costPerItem = p.costPerItem ?? "";
    p.chargeTax = p.chargeTax !== false;
    p.trackInventory = p.trackInventory !== false;
    p.continueSelling = !!p.continueSelling;
    p.stockQuantity = num(p.stockQuantity);
    p.barcode = p.barcode || "";
    p.sku = p.sku || "";
    p.weight = p.weight ?? "";
    p.weightUnit = p.weightUnit || "kg";
    p.dims = p.dims || { l: "", w: "", h: "" };
    p.countryOfOrigin = p.countryOfOrigin || "India";
    p.hsnCode = p.hsnCode || "";
    p.vendor = p.vendor || p.brand || "Uphariq";
    p.productType = productType(p);
    p.taxonomyCategory = p.taxonomyCategory || "Prints";
    p.tags = Array.isArray(p.tags) ? p.tags : [];
    p.tagsText = p.tags.join(", ");
    p.template = tplOf(p);
    p.channels = p.channels || { online: true, google: true, meta: true };
    p.publishAt = p.publishAt || "";
    p.seoTitle = p.seoTitle || "";
    p.seoDescription = p.seoDescription || "";
    p.handle = p.slug || "";
    p.customFields = p.customFields || {};
    p.categoryAttributes = p.categoryAttributes || {};
    p.faqs = (p.faqs || []).map((f) => ({ q: f.q ?? f.question ?? "", a: f.a ?? f.answer ?? "", visible: f.visible !== false }));
    p.collectionSlugs = Array.isArray(p.collectionSlugs) ? p.collectionSlugs : [];
    return p;
  };
  const uniqueSlug = (base, exceptIdx, list) => {
    const arr = list || products();
    let s = S.slugify(base) || "product";
    const taken = (x) => arr.some((p, i) => i !== exceptIdx && p.slug === x);
    if (!taken(s)) return s;
    let n = 2;
    while (taken(`${s}-${n}`)) n++;
    return `${s}-${n}`;
  };
  const blankProduct = () => normalizeProduct({ id: S.uid("prod"), slug: "", title: "", status: "draft", descriptionHtml: "", media: [], variants: [], tags: [], category: { name: "", slug: "" }, collectionSlugs: [], faqs: [], reviews: [], salePrice: 0, regularPrice: "" });
  const cloneProduct = (p) => {
    const c = S.clone(p);
    c.id = S.uid("prod");
    c.title = (p.title || "Product") + " (Copy)";
    c.slug = uniqueSlug(p.slug + "-copy");
    c.status = "draft";
    c.variants = (c.variants || []).map((v) => ({ ...v, id: S.uid("var") }));
    c.reviews = [];
    return c;
  };

  /* ───────── collection rule engine ───────── */
  const FIELDS = [["tag", "Tag"], ["category", "Category"], ["price", "Price"], ["title", "Title"], ["type", "Product type"], ["vendor", "Vendor"], ["inventory", "Inventory stock"], ["status", "Status"]];
  const OPS = [["eq", "equals"], ["neq", "not equals"], ["contains", "contains"], ["ncontains", "does not contain"], ["gt", "greater than"], ["lt", "less than"], ["empty", "is empty"], ["nempty", "is not empty"]];
  const fieldVal = (p, f) => {
    switch (f) {
      case "tag": return (p.tags || []).map(String);
      case "category": return [p.category && p.category.name, p.category && p.category.slug].filter(Boolean);
      case "price": return priceOf(p);
      case "title": return p.title || "";
      case "type": return productType(p);
      case "vendor": return p.vendor || p.brand || "Uphariq";
      case "inventory": return totalStock(p);
      case "status": return statusOf(p);
      default: return "";
    }
  };
  const testCond = (p, c) => {
    const raw = fieldVal(p, c.field);
    const val = String(c.value ?? "").toLowerCase().trim();
    if (Array.isArray(raw)) {
      const arr = raw.map((x) => String(x).toLowerCase());
      switch (c.op) {
        case "eq": return arr.includes(val);
        case "neq": return !arr.includes(val);
        case "contains": return !!val && arr.some((x) => x.includes(val));
        case "ncontains": return !arr.some((x) => val && x.includes(val));
        case "empty": return arr.length === 0;
        case "nempty": return arr.length > 0;
        case "gt": return arr.some((x) => num(x, NaN) > num(val));
        case "lt": return arr.some((x) => num(x, NaN) < num(val));
      }
      return false;
    }
    if (typeof raw === "number") {
      const v = num(c.value, NaN);
      switch (c.op) {
        case "eq": return raw === v;
        case "neq": return raw !== v;
        case "gt": return raw > v;
        case "lt": return raw < v;
        case "contains": return String(raw).includes(val);
        case "ncontains": return !String(raw).includes(val);
        case "empty": return !raw;
        case "nempty": return !!raw;
      }
      return false;
    }
    const s = String(raw).toLowerCase();
    switch (c.op) {
      case "eq": return s === val;
      case "neq": return s !== val;
      case "contains": return !!val && s.includes(val);
      case "ncontains": return !val || !s.includes(val);
      case "gt": return num(s, NaN) > num(val);
      case "lt": return num(s, NaN) < num(val);
      case "empty": return !s;
      case "nempty": return !!s;
    }
    return false;
  };
  const condLabel = (c) => `${(FIELDS.find((f) => f[0] === c.field) || [, c.field])[1]} ${(OPS.find((o) => o[0] === c.op) || [, c.op])[1]}${c.op === "empty" || c.op === "nempty" ? "" : ` “${c.value}”`}`;
  const SORTS = [["manual", "Manual"], ["best", "Best selling"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["title-asc", "Title A–Z"], ["newest", "Newest"]];
  const normRules = (c) => {
    const r = c.rules && typeof c.rules === "object" ? S.clone(c.rules) : null;
    return {
      manual: r ? r.manual || [] : (c.productSlugs || []).slice(),
      exclude: r ? r.exclude || [] : [],
      groups: r ? (r.groups || []).map((g) => ({ match: g.match || "all", conditions: g.conditions || [] })) : [],
      sort: (r && r.sort) || c.sortOrder || "manual",
      includeDrafts: !!(r && r.includeDrafts),
    };
  };
  /** Pipeline: union sources → apply excludes → dedupe → publication filter → sort. Returns [{p, reasons}] */
  const evaluate = (rules, opts) => {
    const o = opts || {};
    const all = products();
    const bySlug = new Map(all.map((p) => [p.slug, p]));
    const hits = new Map();
    const add = (p, why) => { if (!p) return; if (!hits.has(p.slug)) hits.set(p.slug, { p, reasons: [] }); hits.get(p.slug).reasons.push(why); };
    (rules.manual || []).forEach((s) => add(bySlug.get(s), "Manually included"));
    (rules.groups || []).forEach((g, gi) => {
      const conds = (g.conditions || []).filter((c) => c.field && c.op);
      if (!conds.length) return;
      all.forEach((p) => {
        const res = conds.map((c) => [c, testCond(p, c)]);
        const ok = g.match === "any" ? res.some((x) => x[1]) : res.every((x) => x[1]);
        if (ok) add(p, `Condition group ${gi + 1} (match ${g.match === "any" ? "any" : "all"}): ` + res.filter((x) => x[1]).map((x) => condLabel(x[0])).join("; "));
      });
    });
    const ex = new Set(rules.exclude || []);
    let out = [...hits.values()].filter((h) => !ex.has(h.p.slug));
    const includeDrafts = o.includeDrafts != null ? o.includeDrafts : rules.includeDrafts;
    out = out.filter((h) => statusOf(h.p) === "active" || (includeDrafts && statusOf(h.p) === "draft"));
    const manualIdx = (s) => { const i = (rules.manual || []).indexOf(s); return i < 0 ? 1e9 : i; };
    const sorters = {
      manual: (a, b) => manualIdx(a.p.slug) - manualIdx(b.p.slug),
      best: (a, b) => num(b.p.reviewCount) - num(a.p.reviewCount) || (b.p.isBestSeller ? 1 : 0) - (a.p.isBestSeller ? 1 : 0),
      "price-asc": (a, b) => priceOf(a.p) - priceOf(b.p),
      "price-desc": (a, b) => priceOf(b.p) - priceOf(a.p),
      "title-asc": (a, b) => String(a.p.title).localeCompare(String(b.p.title)),
      newest: (a, b) => all.indexOf(b.p) - all.indexOf(a.p),
    };
    out.sort(sorters[rules.sort] || sorters.manual);
    return out;
  };
  const collType = (rules) => ((rules.groups || []).some((g) => (g.conditions || []).length) ? "smart" : "manual");
  /** Re-evaluate every collection and keep productSlugs / product.collectionSlugs consistent for the storefront. */
  const syncAllCollections = () => {
    const cols = collections();
    cols.forEach((c) => {
      const r = normRules(c);
      c.rules = r;
      c.productSlugs = evaluate(r, { includeDrafts: false }).map((h) => h.p.slug);
    });
    products().forEach((p) => { p.collectionSlugs = cols.filter((c) => c.productSlugs.includes(p.slug)).map((c) => c.slug); });
  };
  const collStatus = (c) => (c.published === false ? "draft" : "active");

  /* ═════════════════════════ PRODUCTS LIST ═════════════════════════ */
  const persistProducts = (msg) => { syncAllCollections(); S.persistCatalog(); if (msg) toast(msg); };
  const previewOnStore = (slug) => window.open(location.pathname + "#/products/" + encodeURIComponent(slug), "_blank");
  const findIdx = (slug) => products().findIndex((p) => p.slug === slug);
  const deleteProducts = (slugs) => {
    const set = new Set(slugs);
    D().products = products().filter((p) => !set.has(p.slug));
    collections().forEach((c) => {
      const r = normRules(c);
      r.manual = r.manual.filter((s) => !set.has(s));
      r.exclude = r.exclude.filter((s) => !set.has(s));
      c.rules = r;
    });
    persistProducts(`Deleted ${slugs.length} product${slugs.length === 1 ? "" : "s"}`);
    S.log("Deleted products", slugs.join(", "));
  };
  const duplicateProduct = (slug, open) => {
    const p = products().find((x) => x.slug === slug);
    if (!p) return;
    const c = cloneProduct(p);
    products().splice(findIdx(slug) + 1, 0, c);
    persistProducts(`Duplicated as draft “${c.title}”`);
    S.log("Duplicated product", c.slug);
    if (open) S.go("products", { edit: c.slug }); else S.rerender();
  };

  const renderProductList = () => {
    ED = null;
    S.editorHandlers = null;
    const list = products();
    const cats = uniq(list.map((p) => p.category && p.category.name).filter(Boolean));
    const tpls = productTemplates();
    const kpi = (l, v) => `<div class="sh-kpi-cell"><div class="sh-kpi-label">${esc(l)}</div><div class="sh-kpi-val">${v}</div></div>`;
    const counts = { active: 0, draft: 0, archived: 0, scheduled: 0 };
    list.forEach((p) => (counts[statusOf(p)] = (counts[statusOf(p)] || 0) + 1));
    const table = S.table({
      id: "products",
      noun: "products",
      rows: list,
      rowKey: (p) => p.slug,
      columns: [
        { key: "title", label: "Product", text: (p) => p.title, render: (p) => `<div class="st-catalog-thumbcell">${thumb(p) ? `<img src="${esc(thumb(p))}" alt="" loading="lazy"/>` : `<span class="st-catalog-ph"></span>`}<span class="st-catalog-ttl">${esc(String(p.title || "Untitled").slice(0, 70))}</span></div>` },
        { key: "status", label: "Status", text: statusOf, render: (p) => S.pill(statusOf(p)) },
        { key: "inventory", label: "Inventory", sort: totalStock, text: (p) => String(totalStock(p)), render: (p) => { const t = totalStock(p); const st = stockState(p); return `<span style="color:${st === "out" ? "#B83838" : st === "low" ? "#A26416" : "inherit"}">${t} in stock${p.variants && p.variants.length ? ` <span class="st-muted">for ${p.variants.length} variants</span>` : ""}</span>`; } },
        { key: "sku", label: "SKU", text: (p) => p.sku || "", render: (p) => (p.sku ? `<code>${esc(p.sku)}</code>` : `<span class="st-pill st-pill-warn">Missing</span>`) },
        { key: "category", label: "Category", text: (p) => (p.category && p.category.name) || "" },
        { key: "type", label: "Type", text: productType },
        { key: "vendor", label: "Vendor", text: (p) => p.vendor || p.brand || "Uphariq", hidden: true },
        { key: "variants", label: "Variants", sort: (p) => (p.variants || []).length, text: (p) => String((p.variants || []).length) },
        { key: "price", label: "Price", sort: priceOf, text: (p) => S.inr(priceOf(p)) },
        { key: "template", label: "Template", text: (p) => tplName(tplOf(p)), hidden: true },
      ],
      filters: [
        { key: "status", label: "Status", options: [["active", "Active"], ["draft", "Draft"], ["archived", "Archived"], ["scheduled", "Scheduled"]], test: (p, v) => statusOf(p) === v },
        { key: "category", label: "Category", options: cats.map((c) => [c, c]), test: (p, v) => p.category && p.category.name === v },
        { key: "sku", label: "SKU", options: [["missing", "Missing"], ["has", "Has SKU"]], test: (p, v) => (v === "missing" ? skuMissing(p) : !skuMissing(p)) },
        { key: "stock", label: "Stock", options: [["out", "Out of stock"], ["low", `Low (≤${LOW})`], ["in", "In stock"]], test: (p, v) => stockState(p) === v },
        { key: "template", label: "Template", options: tpls, test: (p, v) => tplOf(p) === v },
        { key: "seo", label: "SEO", options: [["missing", "Missing SEO"], ["ok", "SEO complete"]], test: (p, v) => (v === "missing" ? seoMissing(p) : !seoMissing(p)) },
      ],
      search: (p) => [p.title, p.sku, (p.variants || []).map((v) => v.sku).join(" "), (p.tags || []).join(" "), p.category && p.category.name].join(" "),
      presetViews: [
        { name: "Products Missing SKU", filters: { sku: "missing" } },
        { name: "Drafts", filters: { status: "draft" } },
        { name: "Out of stock", filters: { stock: "out" } },
        { name: "Missing SEO", filters: { seo: "missing" } },
      ],
      bulkActions: [
        ...["active", "draft", "archived"].map((st) => ({ label: `Set ${st}`, run: (rows) => S.confirm(`Set ${rows.length} product(s) to <b>${st}</b>?${st === "active" ? " They become visible on the live store." : ""}`, () => { rows.forEach((p) => (p.status = st)); persistProducts(`${rows.length} product(s) set to ${st}`); S.log("Bulk status", st); S.t.clearSel("products"); }, `Set ${st}`) })),
        { label: "Add tag", run: (rows) => S.ask("Add tag", "Tag to add", "", (t) => { rows.forEach((p) => { p.tags = uniq([...(p.tags || []), t]); }); persistProducts(`Tag “${t}” added to ${rows.length}`); S.t.clearSel("products"); }) },
        { label: "Remove tag", run: (rows) => S.ask("Remove tag", "Tag to remove", "", (t) => { const lt = t.toLowerCase(); rows.forEach((p) => { p.tags = (p.tags || []).filter((x) => String(x).toLowerCase() !== lt); }); persistProducts(`Tag “${t}” removed`); S.t.clearSel("products"); }) },
        { label: "Assign template", run: (rows) => S.modal({ title: `Assign template to ${rows.length} product(s)`, body: `<select class="sh-select" id="cat-bulk-tpl">${tpls.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select>`, actions: [{ label: "Cancel" }, { label: "Assign", kind: "primary", run: () => { const v = document.getElementById("cat-bulk-tpl").value; rows.forEach((p) => (p.template = v)); persistProducts(`Template “${tplName(v)}” assigned`); S.t.clearSel("products"); } }] }) },
        { label: "Delete", danger: true, run: (rows) => S.confirm(`Permanently delete ${rows.length} product(s)? This removes them from the store and every collection.`, () => { deleteProducts(rows.map((r) => r.slug)); S.t.clearSel("products"); }, "Delete") },
      ],
      rowActions: (p) => [
        { label: "Duplicate", run: () => duplicateProduct(p.slug, false) },
        { label: "Preview on store", run: () => previewOnStore(p.slug) },
        { label: statusOf(p) === "archived" ? "Unarchive (set draft)" : "Archive", run: () => { p.status = statusOf(p) === "archived" ? "draft" : "archived"; persistProducts(`“${p.title}” ${p.status === "archived" ? "archived" : "restored as draft"}`); S.rerender(); } },
      ],
      onOpen: (p) => S.go("products", { edit: p.slug }),
      emptyText: "No products match these conditions",
      exportName: "uphariq-products",
    });
    return S.page({
      title: "Products",
      actions: `${S.btn("⇩ Export all", on(() => S.t.exportCsv("products")))}${S.btn("Add product", on(() => S.go("products", { edit: "new" })), "primary")}`,
      body: `<div class="sh-kpi-strip">${kpi("Total products", list.length)}${kpi("Active", counts.active || 0)}${kpi("Drafts", counts.draft || 0)}${kpi("Out of stock", list.filter((p) => stockState(p) === "out").length)}${kpi("Missing SKU", list.filter(skuMissing).length)}</div>${table}`,
    });
  };

  /* ═════════════════════════ PRODUCT EDITOR ═════════════════════════ */
  const allSkus = (exceptSlug) => {
    const s = new Set();
    products().forEach((p) => { if (p.slug === exceptSlug) return; if (p.sku) s.add(p.sku); (p.variants || []).forEach((v) => v.sku && s.add(v.sku)); });
    return s;
  };
  const suggestSku = (d) => {
    const cat = String((d.category && d.category.name) || d.productType || "GEN").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 3).padEnd(3, "X");
    const t4 = String(d.title || "ITEM").replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4).padEnd(4, "X");
    const taken = allSkus(ED && ED.key);
    (d.variants || []).forEach((v) => v.sku && taken.add(v.sku));
    let n = 1;
    while (taken.has(`UPH-${cat}-${t4}-${n}`)) n++;
    return `UPH-${cat}-${t4}-${n}`;
  };
  const vTitle = (v) => (v.optionValues && v.optionValues.length ? v.optionValues.filter((x) => x !== "").join(" / ") : v.title);
  const ensureOptionValues = (d) => {
    d.variants.forEach((v) => {
      if (!Array.isArray(v.optionValues)) v.optionValues = String(v.title || "").split(" / ");
      while (v.optionValues.length < d.options.length) v.optionValues.push("");
      if (v.optionValues.length > d.options.length) v.optionValues = v.optionValues.slice(0, d.options.length);
    });
  };
  const generateVariants = (d) => {
    const opts = d.options.filter((o) => o.name && o.values && o.values.length);
    if (!opts.length) { toast("Add at least one option with values first"); return; }
    let combos = [[]];
    opts.forEach((o) => { combos = combos.flatMap((c) => o.values.map((v) => [...c, v])); });
    if (combos.length > 250) { toast(`That would create ${combos.length} variants — the limit is 250. Remove some values.`); return; }
    const old = new Map(d.variants.map((v) => [vTitle(v), v]));
    let kept = 0;
    d.options = opts;
    d.variants = combos.map((vals) => {
      const title = vals.join(" / ");
      const ex = old.get(title);
      if (ex) { kept++; return { ...ex, title, optionValues: vals }; }
      return { id: S.uid("var"), title, optionValues: vals, sku: "", price: num(d.salePrice), compareAtPrice: d.regularPrice === "" ? "" : num(d.regularPrice), stockQuantity: 0, imageUrl: (d.media[0] && d.media[0].url) || "", costPerItem: d.costPerItem, barcode: "", weight: d.weight, hsnCode: d.hsnCode, chargeTax: d.chargeTax, trackInventory: true, customFields: {} };
    });
    ED.ui.vsel = {};
    S.markDirty();
    toast(`Generated ${d.variants.length} variants (${kept} kept with existing data, ${d.variants.length - kept} new, ${Math.max(0, old.size - kept)} removed). Save to apply.`);
    S.rerender();
  };

  /* custom field input renderer (product / variant / collection) */
  const renderCfInput = (def, base, values) => {
    const k = defKey(def);
    const path = `${base}.${k}`;
    const v = values[k] ?? def.defaultValue ?? "";
    const label = def.name + (def.required ? " *" : "");
    const help = `<code>${esc(def.namespace)}.${esc(def.key)}</code>${def.description ? " · " + esc(def.description) : ""}`;
    switch (def.type) {
      case "multi_line_rich_text": return `<div class="st-field"><span class="sh-label">${esc(label)}</span>${frte(path, v, def.name, 90)}<small class="st-help">${help}</small></div>`;
      case "number_integer": return fi({ label, path, value: v, type: "number", step: "1", help });
      case "number_decimal": return fi({ label, path, value: v, type: "number", step: "0.01", help });
      case "boolean": return `<div class="st-field">${fchk({ label, path, checked: v === true || v === "true" })}<small class="st-help">${help}</small></div>`;
      case "date": return fi({ label, path, value: v, type: "date", help });
      case "url": case "file": return fi({ label, path, value: v, type: "url", placeholder: "https://", help });
      case "color": return fi({ label, path, value: v || "#176C78", type: "color", help });
      case "list": return fta({ label: label + " (one per line)", path, value: Array.isArray(v) ? v.join("\n") : v, list: true, help });
      case "json": return fta({ label, path, value: typeof v === "string" ? v : JSON.stringify(v, null, 2), rows: 4, help: help + " · must be valid JSON" });
      case "product_reference": return fsel({ label, path, value: v, options: [["", "— none —"], ...products().map((p) => [p.slug, p.title])], help });
      case "collection_reference": return fsel({ label, path, value: v, options: [["", "— none —"], ...collections().map((c) => [c.slug, c.title])], help });
      case "metaobject_reference": {
        const m = meta();
        const mdef = m.definitions.find((x) => x.id === def.metaobjectType);
        const entries = m.entries.filter((e) => e.type === def.metaobjectType);
        const sel = Array.isArray(v) ? v : v ? [v] : [];
        if (!mdef) return `<div class="st-field"><span class="sh-label">${esc(label)}</span><span class="st-catalog-err">Linked metaobject definition “${esc(def.metaobjectType)}” not found.</span></div>`;
        const toggle = (id, onOff) => {
          const cur = getPath(ED.draft, base) || {};
          let arr = Array.isArray(cur[k]) ? cur[k].slice() : cur[k] ? [cur[k]] : [];
          if (def.multiple) arr = onOff ? uniq([...arr, id]) : arr.filter((x) => x !== id);
          else arr = onOff ? [id] : [];
          setPath(ED.draft, path, def.multiple ? arr : arr[0] || "");
          dirtyRerender();
        };
        return `<div class="st-field"><span class="sh-label">${esc(label)} <span class="st-muted">→ ${esc(mdef.name)} entries</span></span>${
          entries.length
            ? `<div class="st-catalog-picker">${entries.map((e) => `<label><input type="${def.multiple ? "checkbox" : "radio"}" name="${esc(path)}" ${sel.includes(e.id) ? "checked" : ""} onchange="${on((ev) => toggle(e.id, ev.target.checked))}"/> ${esc(entryLabel(e))} ${e.status !== "active" ? S.pill("draft") : ""}</label>`).join("")}</div>`
            : `<div class="st-muted">No ${esc(mdef.name)} entries yet. ${S.btn("Create entries", on(() => S.go("metaobjects", { def: mdef.id })), "plain")}</div>`
        }<small class="st-help">${help}</small></div>`;
      }
      default: return fi({ label, path, value: v, help });
    }
  };
  const validateCf = (defs, values, where) => {
    const errs = [];
    defs.forEach((def) => {
      const k = defKey(def);
      let v = values[k];
      const empty = v == null || v === "" || (Array.isArray(v) && !v.length) || (def.type === "multi_line_rich_text" && !S.strip(v));
      if (def.required && empty && def.type !== "boolean") errs.push(`${where}${def.name} is required`);
      if (empty) return;
      if (def.type === "number_integer" || def.type === "number_decimal") {
        if (def.type === "number_integer" && !Number.isInteger(num(v, NaN))) errs.push(`${where}${def.name} must be a whole number`);
        if (def.min !== "" && def.min != null && num(v) < num(def.min)) errs.push(`${where}${def.name} must be ≥ ${def.min}`);
        if (def.max !== "" && def.max != null && num(v) > num(def.max)) errs.push(`${where}${def.name} must be ≤ ${def.max}`);
      }
      if (def.type === "single_line_text" || def.type === "url") {
        if (def.min !== "" && def.min != null && String(v).length < num(def.min)) errs.push(`${where}${def.name} needs at least ${def.min} characters`);
        if (def.max !== "" && def.max != null && String(v).length > num(def.max)) errs.push(`${where}${def.name} allows at most ${def.max} characters`);
      }
      if (def.regex) { try { if (!new RegExp(def.regex).test(String(v))) errs.push(`${where}${def.name} does not match the required pattern`); } catch { errs.push(`${def.name} has an invalid validation pattern`); } }
      if (def.type === "json" && typeof v === "string") { try { values[k] = JSON.parse(v); } catch { errs.push(`${where}${def.name} is not valid JSON`); } }
      if (def.type === "url" && !/^https?:\/\//i.test(String(v))) errs.push(`${where}${def.name} must start with http:// or https://`);
    });
    return errs;
  };

  /* category attribute suggestions (from title, tags, material, colour, sizes) */
  const suggestAttrs = (d, cat) => {
    const text = [d.title, (d.tagsText || ""), d.material, d.color, d.productType, d.category && d.category.name, S.strip(d.descriptionHtml).slice(0, 600), d.variants.map((v) => v.title).join(" ")].join(" ").toLowerCase();
    const rules = {
      color: { Black: /black/, White: /white/, Red: /\bred\b/, Blue: /blue/, Pink: /pink/, Gold: /gold/, Green: /green/, Yellow: /yellow/, Orange: /orange/ },
      material: { "Matte laminated paper": /matte lamin/, Paper: /gsm|paper/, "OHP plastic sheet": /ohp/, Canvas: /canvas/ },
      frame_material: { Fiber: /fib(er|re)/, Wood: /wood/, MDF: /\bmdf\b/, Metal: /metal/ },
      art_movement: { Contemporary: /modern|contemporary|abstract/, "Traditional Indian": /krishna|hanuman|ganesh|gita|geeta|devotional|mantra/, Minimalism: /minimal/ },
      style: { Modern: /modern/, Minimalist: /minimal/, Abstract: /abstract/, Boho: /boho/, Devotional: /devotional|pooja|god|krishna|hanuman|ganesh/, Typography: /quote|shlok|motivational|believe/, Illustration: /illustration/ },
      frame_style: { Framed: /frame/ },
      orientation: { Portrait: /8x12|12x18|portrait/, Landscape: /landscape/, Square: /square/ },
      theme: { Religious: /god|krishna|hanuman|ganesh|baba|gita|geeta|pooja|devotional/, Nature: /nature|ocean|sun|botanical|leaf/, Birds: /bird|peacock|flamingo/, Botanical: /botanical|floral|flower|leaf/, Motivational: /motivational|believe|quote/, Gaming: /gaming|gta/, Japanese: /japanese/, Ocean: /ocean|wave/, Books: /book/ },
      authenticity: { Reproduction: /print|poster|frame/ },
      edition: { "Open edition": /print|poster|frame/ },
      printing_method: { "Digital print": /print|gsm|hd/ },
      rarity: { Common: /./ },
    };
    const out = [];
    (cat ? cat.attributes : []).forEach((a) => {
      const r = rules[a.key];
      if (!r) return;
      const cur = d.categoryAttributes[a.key] || [];
      Object.entries(r).forEach(([val, re]) => { if (re.test(text) && !cur.includes(val)) out.push({ attr: a.key, attrName: a.name, value: val, why: "Matched in title / tags / details" }); });
    });
    return out;
  };

  const renderProductEditor = () => {
    const key = S.param("edit");
    const idx = key === "new" ? -1 : findIdx(key);
    if (key !== "new" && idx < 0) return S.page({ title: "Product not found", back: "products", body: `<div class="sh-card sh-empty"><strong>This product no longer exists.</strong><span class="st-muted">It may have been deleted or its URL handle changed.</span></div>` });
    const ed = draftFor("product", key, () => {
      const p = key === "new" ? blankProduct() : normalizeProduct(products()[idx]);
      ensureOptionValues(p);
      p.collectionSel = collections().filter((c) => (c.productSlugs || []).includes(p.slug)).map((c) => c.slug);
      return p;
    });
    const d = ed.draft;
    const ui = ed.ui;
    ui.vsel = ui.vsel || {};
    ui.collapsed = ui.collapsed || {};
    ensureOptionValues(d);
    ed.afterBind = (path) => {
      const m = /^variants\.(\d+)\.(price|costPerItem)$/.exec(path);
      if (m) { const el = document.getElementById("cat-vmargin"); if (el) el.innerHTML = marginText(d.variants[Number(m[1])].price, d.variants[Number(m[1])].costPerItem); }
    };
    S.editor({
      save: () => saveProduct(idx),
      discard: () => { ED = null; S.rerender(); toast("Changes discarded"); },
    });
    const keys = products().map((p) => p.slug);
    const title = key === "new" ? "Add product" : d.title || "Untitled product";
    const storeSlug = key === "new" ? "" : products()[idx].slug;
    const actions = key === "new"
      ? ""
      : `${S.prevNext("products", keys, key, "edit")}${S.btn("Duplicate", on(() => duplicateProduct(storeSlug, true)))}${S.btn("Preview", on(() => previewOnStore(storeSlug)))}${S.btn("Share link", on(() => S.copy(`${S.SITE}/products/${storeSlug}`)))}${S.more([
          { label: "Archive product", run: () => { d.status = "archived"; S.markDirty(); S.saveCurrent(); } },
          { label: "Delete product", danger: true, run: () => S.confirm(`Delete “${esc(d.title)}” permanently?`, () => { S.clearDirty(); deleteProducts([storeSlug]); S.go("products"); }, "Delete product") },
        ])}`;
    const main = [
      cardTitleDesc(d),
      cardMedia(d, ui),
      cardPricing(d),
      cardInventory(d, ui),
      cardShipping(d),
      cardVariants(d, ui),
      cardCategoryAttrs(d, ui),
      cardCustomFields(d, ui),
      cardFaqs(d),
      cardSeo(d),
    ].join("");
    const side = [cardStatus(d), cardOrganization(d, ui), cardTemplate(d)].join("");
    return S.page({
      title,
      back: "products",
      backLabel: "Back to products",
      badges: S.pill(d.status),
      subtitle: key === "new" ? "New product — saved as a draft until you set it active." : `<a href="#/products/${esc(storeSlug)}" target="_blank">/products/${esc(storeSlug)}</a> · ${d.variants.length} variant(s) · ${totalStock(d)} in stock`,
      actions,
      body: `${S.liveNotice(d.status)}<div class="st-layout"><div class="st-stack">${main}</div><div class="st-stack">${side}</div></div>`,
    });
  };

  const cardTitleDesc = (d) =>
    S.card(
      "Product details",
      `${fi({ label: "Title", path: "title", value: d.title, required: true, placeholder: "e.g. Radha Krishna Photo Frame – Matte, Glass-free" })}
      ${fi({ label: "Subtitle / short summary", path: "shortDescription", value: d.shortDescription || "", placeholder: "300 GSM archival matte laminated print in lightweight black fiber frame" })}
      <div class="st-field" style="margin-bottom:0"><span class="sh-label">Description</span>${frte("descriptionHtml", d.descriptionHtml, "Describe the artwork, sizes, finish, ideal room and gifting story…", 220)}</div>`
    );

  const cardMedia = (d, ui) => {
    const move = (i, j) => { if (j < 0 || j >= d.media.length) return; [d.media[i], d.media[j]] = [d.media[j], d.media[i]]; dirtyRerender(); };
    const addUrl = () => { const el = document.getElementById("cat-media-url"); const u = (el && el.value.trim()) || ""; if (!/^(https?:\/\/|data:image\/|\.\/)/.test(u)) return toast("Enter an image URL starting with https://"); d.media.push({ url: u, alt: d.title || "" }); dirtyRerender(); };
    const upload = (e) => {
      const files = [...(e.target.files || [])];
      files.forEach((f) => {
        if (f.size > 1.5 * 1024 * 1024) toast(`“${f.name}” is large (${(f.size / 1048576).toFixed(1)} MB) — browser storage may run out; prefer a hosted URL.`);
        const r = new FileReader();
        r.onload = () => { d.media.push({ url: String(r.result), alt: d.title || f.name.replace(/\.[^.]+$/, "") }); dirtyRerender(); };
        r.readAsDataURL(f);
      });
    };
    const ic = window.ic || (() => "");
    const items = d.media
      .map((m, i) => `<div class="st-catalog-mitem ${i === 0 ? "feat" : ""}">${i === 0 ? `<span class="st-catalog-badge">Featured</span>` : ""}<img src="${esc(m.url)}" alt="${esc(m.alt)}" loading="lazy"/>${fi({ label: "Alt text", path: `media.${i}.alt`, value: m.alt, placeholder: "Describe the image" })}${m.alt ? "" : `<small class="st-catalog-err">Alt text missing</small>`}<div class="st-catalog-mtools">${i ? `<button type="button" onclick="${on(() => { const [x] = d.media.splice(i, 1); d.media.unshift(x); dirtyRerender(); })}">${ic("star", 12)} Featured</button>` : ""}<button type="button" title="Move left" onclick="${on(() => move(i, i - 1))}">${ic("arrowLeft", 12)}</button><button type="button" title="Move right" onclick="${on(() => move(i, i + 1))}">${ic("arrowRight", 12)}</button><button type="button" style="color:#B83838" onclick="${on(() => { d.media.splice(i, 1); dirtyRerender(); })}">Remove</button></div></div>`)
      .join("");
    return S.card(
      `Media (${d.media.length})`,
      `${d.media.length ? `<div class="st-catalog-media">${items}</div>` : `<label style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:26px 16px;border:1.5px dashed #c8d2dc;border-radius:8px;background:#f8fafc;cursor:pointer;text-align:center"><span style="color:#176c78">${ic("upload", 24)}</span><strong style="font-size:13.5px;color:#18212a">Upload images or paste URL below</strong><span class="st-muted">PNG, JPG, WebP · First image becomes the featured product cover</span><input type="file" accept="image/*" multiple style="display:none" onchange="${on(upload)}"/></label>`}
      <div class="st-catalog-row" style="margin-top:12px"><input class="sh-input st-catalog-grow" id="cat-media-url" placeholder="https://… image URL"/>${S.btn("Add by URL", on(addUrl))}<label class="sh-btn" style="cursor:pointer">${ic("upload", 13)} Upload files<input type="file" accept="image/*" multiple style="display:none" onchange="${on(upload)}"/></label></div>`
    );
  };

  const marginText = (price, cost) => {
    const p = num(price), c = cost === "" || cost == null ? null : num(cost);
    if (c == null) return `<span class="st-muted">Add cost per item to see profit and margin.</span>`;
    const profit = p - c;
    const margin = p ? (profit / p) * 100 : 0;
    return `Profit <b>${S.inr(profit)}</b> · Margin <b style="color:${margin < 0 ? "#B83838" : "#19794E"}">${margin.toFixed(1)}%</b>`;
  };
  const cardPricing = (d) =>
    S.card(
      "Pricing",
      `${d.variants.length ? `<div class="st-notice st-notice-info" style="margin-bottom:8px">This product has ${d.variants.length} variants — the store shows variant prices (from ${S.inr(Math.min(...d.variants.map((v) => num(v.price))))}). These values are defaults for new variants.</div>` : ""}
      <div class="st-grid-3">${fi({ label: "Price (₹)", path: "salePrice", value: d.salePrice, type: "number", live: true })}${fi({ label: "Compare-at price (₹)", path: "regularPrice", value: d.regularPrice, type: "number", help: "Shown struck-through when higher than price." })}${fi({ label: "Cost per item (₹)", path: "costPerItem", value: d.costPerItem, type: "number", live: true, help: "Customers won’t see this." })}</div>
      <div class="st-catalog-row" style="justify-content:space-between;margin-top:6px"><span>${marginText(d.salePrice, d.costPerItem)}</span>${fchk({ label: "Charge GST on this product", path: "chargeTax", checked: d.chargeTax })}</div>`
    );

  const cardInventory = (d, ui) => {
    const hasV = d.variants.length > 0;
    return S.card(
      "Inventory",
      `${fchk({ label: "Track quantity", path: "trackInventory", checked: d.trackInventory, live: true })}
      <div class="st-grid-2" style="margin-top:8px">
        <div>${fi({ label: "SKU (stock keeping unit)", path: "sku", value: d.sku, placeholder: "UPH-HIN-RADH-1" })}
          <div class="st-catalog-row">${S.btn("Suggest SKU", on(() => { ui.skuSugg = suggestSku(d); S.rerender(); }), "plain")}${ui.skuSugg ? `<code>${esc(ui.skuSugg)}</code>${S.btn("Use suggestion", on(() => { d.sku = ui.skuSugg; ui.skuSugg = ""; dirtyRerender(); }))}${S.btn("Dismiss", on(() => { ui.skuSugg = ""; S.rerender(); }), "plain")}` : ""}</div>
        </div>
        ${fi({ label: "Barcode (ISBN, UPC, GTIN…)", path: "barcode", value: d.barcode, help: "Only enter a real barcode assigned to this product." })}
      </div>
      ${d.trackInventory ? (hasV ? `<div class="st-kv" style="margin-top:6px"><span class="st-muted">Quantity at Jodhpur warehouse is tracked per variant. Total available: <b>${totalStock(d)}</b>.</span></div>` : fi({ label: "Quantity — Jodhpur warehouse", path: "stockQuantity", value: d.stockQuantity, type: "number" })) : `<p class="st-muted">Quantity is not tracked — the product is always purchasable.</p>`}
      ${fchk({ label: "Continue selling when out of stock", path: "continueSelling", checked: d.continueSelling })}`
    );
  };

  const cardShipping = (d) =>
    S.card(
      "Shipping",
      `<div class="st-grid-3">${fi({ label: "Weight", path: "weight", value: d.weight, type: "number" })}${fsel({ label: "Unit", path: "weightUnit", value: d.weightUnit, options: [["kg", "kg"], ["g", "g"]] })}${fsel({ label: "Country of origin", path: "countryOfOrigin", value: d.countryOfOrigin, options: ["India", "China", "Nepal", "Other"] })}</div>
      <div class="st-grid-4">${fi({ label: "Package length (cm)", path: "dims.l", value: d.dims.l, type: "number" })}${fi({ label: "Width (cm)", path: "dims.w", value: d.dims.w, type: "number" })}${fi({ label: "Height (cm)", path: "dims.h", value: d.dims.h, type: "number" })}${fi({ label: "HSN code", path: "hsnCode", value: d.hsnCode, placeholder: "e.g. 4911 / 4414", help: "Used on GST invoices." })}</div>`
    );

  /* ───── variant workspace ───── */
  const cardVariants = (d, ui) => {
    const addOption = (name) => { if (d.options.length >= 3 && !confirm("More than 3 options can create a very large number of variants. Continue?")) return; d.options.push({ name, values: [] }); dirtyRerender(); };
    const optionsHtml = d.options
      .map((o, oi) => {
        const addVal = () => { const el = document.getElementById(`cat-optval-${oi}`); const v = (el && el.value.trim()) || ""; if (!v) return; if (o.values.includes(v)) return toast("That value already exists"); o.values.push(v); dirtyRerender(); setTimeout(() => document.getElementById(`cat-optval-${oi}`)?.focus(), 0); };
        return `<div class="st-catalog-opt"><div class="st-catalog-row"><div class="st-catalog-grow">${fi({ label: `Option ${oi + 1} name`, path: `options.${oi}.name`, value: o.name })}</div>${S.btn("Remove option", on(() => { d.options.splice(oi, 1); d.variants.forEach((v) => v.optionValues && v.optionValues.splice(oi, 1)); dirtyRerender(); }), "plain")}</div>
        <div>${o.values.map((v, vi) => `<span class="st-chip">${esc(v)} <button type="button" aria-label="Remove value" onclick="${on(() => { o.values.splice(vi, 1); dirtyRerender(); })}">×</button></span>`).join("") || `<span class="st-muted">No values yet</span>`}</div>
        <div class="st-catalog-row" style="margin-top:6px"><input class="sh-input st-catalog-grow" id="cat-optval-${oi}" placeholder="Add value (e.g. 8x12 inch)" onkeydown="if(event.key==='Enter'){event.preventDefault();${on(addVal)}}"/>${S.btn("Add value", on(addVal))}</div></div>`;
      })
      .join("");
    const missingPreset = DEFAULT_OPTION_NAMES.filter((n) => !d.options.some((o) => o.name.toLowerCase() === n.toLowerCase()));
    const editor = `${optionsHtml}<div class="st-catalog-row">${missingPreset.map((n) => S.btn("+ " + n, on(() => addOption(n)))).join("")}${S.btn("+ Custom option", on(() => S.ask("Add option", "Option name", "", (n) => addOption(n))))}${S.btn("Generate variants", on(() => generateVariants(d)), "primary")}</div><p class="st-help">Generating creates every combination. Variants whose title already exists keep their price, stock, SKU and image.</p>`;

    const gb = ui.groupBy == null ? (d.options.length > 1 ? "0" : "") : ui.groupBy;
    const q = (ui.vsearch || "").toLowerCase();
    const vis = d.variants.map((v, i) => ({ v, i })).filter(({ v }) => (!q || [vTitle(v), v.sku].join(" ").toLowerCase().includes(q)) && (ui.vfilter !== "out" || num(v.stockQuantity) <= 0) && (ui.vfilter !== "nosku" || !v.sku));
    const groups = new Map();
    vis.forEach((x) => { const g = gb === "" ? "All variants" : x.v.optionValues[Number(gb)] || "—"; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(x); });
    const selIds = Object.keys(ui.vsel).filter((id) => ui.vsel[id] && d.variants.some((v) => v.id === id));
    const selVariants = d.variants.filter((v) => ui.vsel[v.id]);
    const bulk = (fn, msg) => { selVariants.forEach(fn); toast(msg); dirtyRerender(); };
    const rowHtml = ({ v, i }) => `<tr><td style="width:28px"><input type="checkbox" ${ui.vsel[v.id] ? "checked" : ""} onchange="${on((e) => { ui.vsel[v.id] = e.target.checked; S.rerender(); })}" aria-label="Select variant"/></td>
      <td><div class="st-catalog-thumbcell" style="min-width:0">${v.imageUrl ? `<img src="${esc(v.imageUrl)}" alt=""/>` : `<span class="st-catalog-ph"></span>`}<button type="button" class="st-catalog-vlink" onclick="${on(() => openVariantModal(d, i))}">${esc(vTitle(v) || "Untitled variant")}</button></div></td>
      <td><input class="sh-input st-catalog-inline" id="${fid(`variants.${i}.price`)}" type="number" step="any" data-bind="variants.${i}.price" data-num="1" ${dirt} value="${esc(v.price)}" aria-label="Price"/></td>
      <td><input class="sh-input st-catalog-inline" id="${fid(`variants.${i}.stockQuantity`)}" type="number" step="1" data-bind="variants.${i}.stockQuantity" data-num="1" ${dirt} value="${esc(v.stockQuantity)}" aria-label="Available" style="${num(v.stockQuantity) <= 0 ? "border-color:#B83838" : ""}"/></td>
      <td><input class="sh-input" id="${fid(`variants.${i}.sku`)}" data-bind="variants.${i}.sku" ${dirt} value="${esc(v.sku)}" placeholder="Missing SKU" aria-label="SKU" style="min-width:150px;${v.sku ? "" : "border-color:#A26416"}"/></td></tr>`;
    const head = `<tr><th></th><th>Variant</th><th>Price (₹)</th><th>Available</th><th>SKU</th></tr>`;
    const groupsHtml = [...groups.entries()]
      .map(([g, rows]) => {
        const collapsed = !!ui.collapsed[g];
        const allSel = rows.every(({ v }) => ui.vsel[v.id]);
        const stock = rows.reduce((s, { v }) => s + num(v.stockQuantity), 0);
        const prices = rows.map(({ v }) => num(v.price));
        return `<div class="st-catalog-vgroup"><div class="st-catalog-vgh"><input type="checkbox" ${allSel ? "checked" : ""} title="Select all in group" onchange="${on((e) => { rows.forEach(({ v }) => (ui.vsel[v.id] = e.target.checked)); S.rerender(); })}"/><button type="button" class="st-catalog-tog" onclick="${on(() => { ui.collapsed[g] = !collapsed; S.rerender(); })}" aria-label="${collapsed ? "Expand" : "Collapse"} group">${collapsed ? "▸" : "▾"}</button><span>${esc(g)}</span><span class="st-catalog-stat">${rows.length} variant${rows.length === 1 ? "" : "s"} · ${stock} available · ${prices.length ? (Math.min(...prices) === Math.max(...prices) ? S.inr(prices[0]) : `${S.inr(Math.min(...prices))}–${S.inr(Math.max(...prices))}`) : ""}</span></div>${collapsed ? "" : `<table class="st-catalog-vtable"><thead>${head}</thead><tbody>${rows.map(rowHtml).join("")}</tbody></table>`}</div>`;
      })
      .join("");
    const toolbar = `<div class="st-catalog-row" style="margin-top:8px">
      <input class="sh-input st-catalog-grow" type="search" id="cat-vsearch" placeholder="Search variants or SKU…" value="${esc(ui.vsearch || "")}" oninput="${on((e) => { ui.vsearch = e.target.value; S.rerender(); })}"/>
      <select class="st-mini-select" id="cat-vgroup" aria-label="Group by" onchange="${on((e) => { ui.groupBy = e.target.value; ui.collapsed = {}; S.rerender(); })}"><option value="" ${gb === "" ? "selected" : ""}>Group by: none</option>${d.options.map((o, oi) => `<option value="${oi}" ${String(gb) === String(oi) ? "selected" : ""}>Group by: ${esc(o.name)}</option>`).join("")}</select>
      <select class="st-mini-select" id="cat-vfilter" aria-label="Filter variants" onchange="${on((e) => { ui.vfilter = e.target.value; S.rerender(); })}"><option value="">All variants</option><option value="out" ${ui.vfilter === "out" ? "selected" : ""}>Out of stock</option><option value="nosku" ${ui.vfilter === "nosku" ? "selected" : ""}>Missing SKU</option></select>
      ${S.btn("Expand all", on(() => { ui.collapsed = {}; S.rerender(); }), "plain")}${S.btn("Collapse all", on(() => { [...groups.keys()].forEach((g) => (ui.collapsed[g] = true)); S.rerender(); }), "plain")}
    </div>`;
    const bulkbar = selIds.length
      ? `<div class="st-bulkbar"><strong>${selIds.length} selected</strong>
        ${S.btn("Set price", on(() => S.ask("Set price", "New price (₹) for selected variants", "", (v) => bulk((x) => (x.price = num(v)), `Price set to ${S.inr(v)}`))))}
        ${S.btn("Adjust price %", on(() => S.ask("Adjust price by %", "Percent (e.g. 10 or -15)", "10", (v) => bulk((x) => (x.price = Math.round(num(x.price) * (1 + num(v) / 100))), `Prices adjusted by ${v}%`))))}
        ${S.btn("Set stock", on(() => S.ask("Set stock", "Available quantity at Jodhpur warehouse", "", (v) => bulk((x) => (x.stockQuantity = Math.max(0, Math.round(num(v)))), `Stock set to ${v}`))))}
        ${S.btn("Fill missing SKUs", on(() => { const base = d.sku || suggestSku(d); const taken = allSkus(ED.key); let n = 0; selVariants.forEach((x, k) => { if (x.sku) return; const code = (x.optionValues || []).map((o) => String(o).replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4)).join("-"); let s = `${base}-${code || k + 1}`; let j = 2; while (taken.has(s)) s = `${base}-${code}-${j++}`; taken.add(s); x.sku = s; n++; }); toast(`${n} SKU(s) filled — review before saving`); dirtyRerender(); }))}
        ${S.btn("Delete", on(() => S.confirm(`Remove ${selIds.length} variant(s) from this product? (Applies on save)`, () => { d.variants = d.variants.filter((v) => !ui.vsel[v.id]); ui.vsel = {}; dirtyRerender(); }, "Remove")), "danger")}
        <button class="st-btn-plain" onclick="${on(() => { ui.vsel = {}; S.rerender(); })}">Clear</button></div>`
      : "";
    return S.card(
      `Variants (${d.variants.length})`,
      `<details ${d.options.length && d.variants.length ? "" : "open"} id="cat-opt-details"><summary style="cursor:pointer;font-weight:600;margin-bottom:8px">Options: ${d.options.map((o) => `${esc(o.name)} (${o.values.length})`).join(", ") || "none"}</summary>${editor}</details>
      ${d.variants.length ? `${toolbar}${bulkbar}${groupsHtml || `<div class="sh-empty"><strong>No variants match</strong><span class="st-muted">Clear search or filter.</span></div>`}<p class="st-help">Showing ${vis.length} of ${d.variants.length}. Click a variant name for full details.</p>` : `<div class="sh-empty"><strong>No variants</strong><span class="st-muted">Add options like Size, Print material and Frame, then Generate variants.</span></div>`}`,
      `<span class="st-muted">${totalStock(d)} available</span>`
    );
  };

  const openVariantModal = (d, i) => {
    const v = d.variants[i];
    if (!v) return;
    FIDP = "m-";
    const b = `variants.${i}`;
    const vdefs = defsFor("variant");
    const body = `<div class="st-grid-2">
      <div>${v.imageUrl ? `<img src="${esc(v.imageUrl)}" alt="" style="width:100%;max-height:180px;object-fit:contain;border-radius:8px;background:#F3F5F7"/>` : ""}${fi({ label: "Image URL", path: `${b}.imageUrl`, value: v.imageUrl })}
        ${d.media.length ? `<div class="st-catalog-row">${d.media.slice(0, 8).map((m) => `<img src="${esc(m.url)}" alt="" title="Use this image" style="width:40px;height:40px;object-fit:cover;border-radius:6px;cursor:pointer;border:1px solid #DEE4EA" onclick="${on(() => { v.imageUrl = m.url; S.markDirty(); openVariantModal(d, i); })}"/>`).join("")}</div>` : ""}</div>
      <div>${d.options.map((o, oi) => fsel({ label: o.name, path: `${b}.optionValues.${oi}`, value: v.optionValues[oi], options: uniq([...(o.values || []), v.optionValues[oi]].filter((x) => x != null)) })).join("")}</div></div>
      <h4 style="margin:12px 0 4px">Pricing</h4><div class="st-grid-3">${fi({ label: "Price (₹)", path: `${b}.price`, value: v.price, type: "number" })}${fi({ label: "Compare-at (₹)", path: `${b}.compareAtPrice`, value: v.compareAtPrice, type: "number" })}${fi({ label: "Cost per item (₹)", path: `${b}.costPerItem`, value: v.costPerItem, type: "number" })}</div>
      <div id="cat-vmargin" style="margin-bottom:6px">${marginText(v.price, v.costPerItem)}</div>${fchk({ label: "Charge GST", path: `${b}.chargeTax`, checked: v.chargeTax })}
      <h4 style="margin:12px 0 4px">Inventory</h4>${fchk({ label: "Track quantity", path: `${b}.trackInventory`, checked: v.trackInventory })}
      <div class="st-grid-3">${fi({ label: "Jodhpur warehouse — available", path: `${b}.stockQuantity`, value: v.stockQuantity, type: "number" })}${fi({ label: "SKU", path: `${b}.sku`, value: v.sku })}${fi({ label: "Barcode", path: `${b}.barcode`, value: v.barcode })}</div>
      <h4 style="margin:12px 0 4px">Shipping</h4><div class="st-grid-2">${fi({ label: `Weight (${d.weightUnit})`, path: `${b}.weight`, value: v.weight, type: "number" })}${fi({ label: "HS / HSN code", path: `${b}.hsnCode`, value: v.hsnCode })}</div>
      <h4 style="margin:12px 0 4px">Custom fields</h4>${vdefs.length ? vdefs.map((def) => renderCfInput(def, `${b}.customFields`, v.customFields || {})).join("") : `<p class="st-muted">No variant custom fields defined. Add them in Custom fields → Variants.</p>`}`;
    FIDP = "";
    S.modal({
      title: `Variant: ${vTitle(v) || "Untitled"}`,
      wide: true,
      body,
      actions: [
        { label: "‹ Previous", run: () => { if (i > 0) setTimeout(() => openVariantModal(d, i - 1), 0); else return false; } },
        { label: "Next ›", run: () => { if (i < d.variants.length - 1) setTimeout(() => openVariantModal(d, i + 1), 0); else return false; } },
        { label: "Done", kind: "primary", run: () => { syncRtes(); v.title = vTitle(v); S.rerender(); } },
      ],
    });
  };

  const cardCategoryAttrs = (d, ui) => {
    const reg = catAttrs();
    const cat = reg.categories.find((c) => c.name === d.taxonomyCategory);
    const cur = d.categoryAttributes;
    const setVals = (k, arr) => { cur[k] = arr; dirtyRerender(); };
    const rows = cat
      ? cat.attributes.map((a) => {
          const vals = cur[a.key] || [];
          const add = (v) => { if (!v) return; setVals(a.key, a.type === "single" || a.type === "text" ? [v] : uniq([...vals, v])); };
          const control = a.type === "text"
            ? `<input class="sh-input" value="${esc(vals[0] || "")}" placeholder="Enter ${esc(a.name.toLowerCase())}" onchange="${on((e) => setVals(a.key, e.target.value.trim() ? [e.target.value.trim()] : []))}"/>`
            : `<select class="st-mini-select" onchange="${on((e) => { const v = e.target.value; if (v === "__custom") S.ask(`Add ${a.name} value`, "Value", "", add); else add(v); })}"><option value="">${a.type === "single" ? "Select…" : "Add value…"}</option>${a.values.filter((v) => !vals.includes(v)).map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("")}<option value="__custom">Custom value…</option></select>`;
          return `<div class="st-list-row" style="align-items:flex-start"><div style="min-width:130px"><b style="font-size:12.5px">${esc(a.name)}</b><div class="st-muted" style="font-size:11px">${a.type === "multi" ? "Multiple" : a.type === "single" ? "Single" : "Text"}</div></div><div class="st-catalog-grow" style="flex:1">${a.type !== "text" ? vals.map((v) => `<span class="st-chip">${esc(v)} <button type="button" onclick="${on(() => setVals(a.key, vals.filter((x) => x !== v)))}" aria-label="Remove">×</button></span>`).join("") : ""} ${control}</div>${vals.length ? S.btn("Clear", on(() => setVals(a.key, [])), "plain") : ""}</div>`;
        }).join("")
      : `<p class="st-muted">No attributes are defined for “${esc(d.taxonomyCategory)}”. Define them in Category attributes.</p>`;
    const sugg = ui.sugg || [];
    const suggHtml = sugg.length
      ? `<div style="margin-top:8px"><b style="font-size:12.5px">Suggestions — review each</b>${sugg.map((s, si) => `<div class="st-catalog-sugg"><span class="st-catalog-grow" style="flex:1">${esc(s.attrName)}: <b>${esc(s.value)}</b> <span class="st-muted">· ${esc(s.why)}</span></span><button class="sh-btn" type="button" onclick="${on(() => { const a = cat.attributes.find((x) => x.key === s.attr); const vals = cur[s.attr] || []; cur[s.attr] = a && a.type !== "multi" ? [s.value] : uniq([...vals, s.value]); ui.sugg.splice(si, 1); dirtyRerender(); })}">Accept</button><button class="st-btn-plain" type="button" onclick="${on(() => { ui.sugg.splice(si, 1); S.rerender(); })}">Reject</button></div>`).join("")}${S.btn("Accept all", on(() => { ui.sugg.forEach((s) => { const a = cat.attributes.find((x) => x.key === s.attr); const vals = cur[s.attr] || []; cur[s.attr] = a && a.type !== "multi" ? [s.value] : uniq([...vals, s.value]); }); ui.sugg = []; dirtyRerender(); }), "plain")}${S.btn("Reject all", on(() => { ui.sugg = []; S.rerender(); }), "plain")}</div>`
      : ui.suggRan ? `<p class="st-muted">No new suggestions found from the title, tags and details.</p>` : "";
    return S.card(
      "Category attributes",
      `<div class="st-catalog-row">${fsel({ label: "Product category", path: "taxonomyCategory", value: d.taxonomyCategory, options: reg.categories.map((c) => c.name), live: true })}</div><div class="st-list">${rows}</div>${suggHtml}`,
      cat ? S.btn(`${(window.ic || (() => ""))("sparkles", 13)} Suggest values`, on(() => { syncRtes(); ui.sugg = suggestAttrs(d, cat); ui.suggRan = true; S.rerender(); })) : ""
    );
  };

  const cardCustomFields = (d, ui) => {
    const defs = defsFor("product");
    const pinned = defs.filter((x) => x.pinned);
    const rest = defs.filter((x) => !x.pinned);
    return S.card(
      "Custom fields",
      defs.length
        ? `${pinned.map((def) => renderCfInput(def, "customFields", d.customFields)).join("")}${rest.length ? `<details ${ui.cfOpen ? "open" : ""} ontoggle="${on((e) => { ui.cfOpen = e.target.open; })}"><summary style="cursor:pointer;font-weight:600;margin:6px 0">Show all fields (${rest.length} more)</summary>${rest.map((def) => renderCfInput(def, "customFields", d.customFields)).join("")}</details>` : ""}`
        : `<p class="st-muted">No product custom fields yet.</p>`,
      S.btn("Manage", on(() => S.go("custom-fields", { res: "product" })), "plain")
    );
  };

  const faqEditor = (d, base) => {
    const list = getPath(d, base) || [];
    const ic = window.ic || (() => "");
    const mv = (i, j) => { if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; dirtyRerender(); };
    return `${list.map((f, i) => `<div class="st-catalog-faq"><div class="st-catalog-row" style="justify-content:space-between"><b style="font-size:12.5px">FAQ ${i + 1}</b><span class="st-catalog-row">${fchk({ label: "Visible", path: `${base}.${i}.visible`, checked: f.visible !== false })}${miniBtn(ic("arrowUp", 12), () => mv(i, i - 1), "Move up")}${miniBtn(ic("arrowDown", 12), () => mv(i, i + 1), "Move down")}${miniBtn(ic("close", 12), () => { list.splice(i, 1); dirtyRerender(); }, "Remove")}</span></div>${fi({ label: "Question", path: `${base}.${i}.q`, value: f.q })}${fta({ label: "Answer", path: `${base}.${i}.a`, value: f.a, rows: 2 })}</div>`).join("") || `<p class="st-muted">No FAQs yet. Structured FAQs are used for the FAQ section and FAQPage structured data.</p>`}${S.btn("+ Add FAQ", on(() => { list.push({ q: "", a: "", visible: true }); setPath(d, base, list); dirtyRerender(); }))}`;
  };
  const cardFaqs = (d) => S.card(`FAQs (${d.faqs.length})`, faqEditor(d, "faqs"));

  const cardSeo = (d) =>
    S.card(
      "Search engine listing",
      `${S.seoPreview(d.seoTitle || d.title, d.seoDescription || S.strip(d.descriptionHtml).slice(0, 160), "products/" + (S.slugify(d.handle) || S.slugify(d.title) || "new-product"))}
      ${fi({ label: "Page title", path: "seoTitle", value: d.seoTitle, live: true, placeholder: d.title, help: "Recommended ≤ 60 characters." })}
      ${fta({ label: "Meta description", path: "seoDescription", value: d.seoDescription, live: true, rows: 3, help: "Recommended ≤ 160 characters." })}
      ${fi({ label: "URL handle", path: "handle", value: d.handle, live: true, placeholder: S.slugify(d.title), help: `${S.SITE}/products/${esc(S.slugify(d.handle) || S.slugify(d.title))}` })}`
    );

  const cardStatus = (d) =>
    S.card(
      "Status",
      `${fsel({ label: "", path: "status", value: d.status, live: true, options: [["active", "Active"], ["draft", "Draft"], ["archived", "Archived"], ["scheduled", "Scheduled"]] })}
      ${d.status === "scheduled" ? fi({ label: "Publish at", path: "publishAt", value: d.publishAt, type: "datetime-local" }) : ""}
      <div class="sh-label" style="margin-top:8px">Publishing</div>
      ${fchk({ label: "Online Store", path: "channels.online", checked: d.channels.online })}<br/>${fchk({ label: "Google & YouTube", path: "channels.google", checked: d.channels.google })}<br/>${fchk({ label: "Facebook & Instagram", path: "channels.meta", checked: d.channels.meta })}
      <small class="st-help">Channel availability is saved with the product; feeds publish only after the channel connection passes its check.</small>`
    );

  const cardOrganization = (d, ui) => {
    const cats = D().categories || [];
    const q = (ui.colq || "").toLowerCase();
    const cols = collections().filter((c) => !q || c.title.toLowerCase().includes(q));
    return S.card(
      "Product organization",
      `${fi({ label: "Type", path: "productType", value: d.productType })}${fi({ label: "Vendor", path: "vendor", value: d.vendor })}
      ${fsel({ label: "Store category", path: "category.slug", value: d.category && d.category.slug, options: [["", "— none —"], ...cats.map((c) => [c.slug, c.name])] })}
      <div class="st-field"><span class="sh-label">Collections (${d.collectionSel.length})</span>
        <div>${d.collectionSel.map((s) => { const c = collections().find((x) => x.slug === s); return `<span class="st-chip">${esc(c ? c.title : s)} <button type="button" onclick="${on(() => { d.collectionSel = d.collectionSel.filter((x) => x !== s); dirtyRerender(); })}">×</button></span>`; }).join("")}</div>
        <input class="sh-input" id="cat-colq" type="search" placeholder="Search collections…" value="${esc(ui.colq || "")}" oninput="${on((e) => { ui.colq = e.target.value; S.rerender(); })}"/>
        <div class="st-catalog-picker">${cols.map((c) => `<label><input type="checkbox" ${d.collectionSel.includes(c.slug) ? "checked" : ""} onchange="${on((e) => { d.collectionSel = e.target.checked ? uniq([...d.collectionSel, c.slug]) : d.collectionSel.filter((x) => x !== c.slug); dirtyRerender(); })}"/> ${esc(c.title)} ${collType(normRules(c)) === "smart" ? '<span class="st-muted">(smart)</span>' : ""}</label>`).join("")}</div>
        <small class="st-help">Smart collections may still include this product through their rules; unticking adds it to that collection’s exclude list.</small></div>
      ${fi({ label: "Tags", path: "tagsText", value: d.tagsText, placeholder: "comma separated", help: "Separate tags with commas." })}`
    );
  };

  const cardTemplate = (d) => {
    const tpls = productTemplates();
    const usage = (id) => products().filter((p) => tplOf(p) === id).length;
    return S.card(
      "Theme template",
      `${fsel({ label: "", path: "template", value: d.template, live: true, options: tpls.map(([id, l]) => [id, `${l} (${usage(id)} products)`]) })}
      <div class="st-list" style="margin-top:6px">${tpls.map(([id, l]) => `<div class="st-list-row"><span>${esc(l)}</span><span class="st-muted">${usage(id)} use${usage(id) === 1 ? "s" : ""}</span></div>`).join("")}</div>
      <div style="margin-top:8px">${S.btn("Open in theme editor", on(() => S.go("theme-editor", { template: d.template })))}</div>`
    );
  };

  const saveProduct = (idx) => {
    syncRtes();
    const d = ED.draft;
    const errs = [];
    if (!String(d.title).trim()) errs.push("Title is required");
    if (d.status === "scheduled" && !d.publishAt) errs.push("Choose a publish date for a scheduled product");
    errs.push(...validateCf(defsFor("product"), d.customFields, ""));
    d.variants.forEach((v, i) => errs.push(...validateCf(defsFor("variant"), v.customFields || {}, `Variant ${i + 1}: `)));
    const skus = d.variants.map((v) => v.sku).filter(Boolean);
    if (new Set(skus).size !== skus.length) errs.push("Two or more variants share the same SKU");
    if (errs.length) { S.modal({ title: "Fix these before saving", body: `<ul>${errs.map((e) => `<li class="st-catalog-err">${esc(e)}</li>`).join("")}</ul>` }); return false; }
    const list = products();
    const old = idx >= 0 ? list[idx] : null;
    const oldSlug = old ? old.slug : null;
    const slug = uniqueSlug(S.slugify(d.handle) || d.title, idx);
    const cat = (D().categories || []).find((c) => c.slug === (d.category && d.category.slug));
    const p = S.clone(d);
    delete p.tagsText; delete p.handle; delete p.collectionSel;
    p.slug = slug;
    p.title = String(p.title).trim();
    p.tags = uniq(String(d.tagsText || "").split(",").map((t) => t.trim()).filter(Boolean));
    p.category = cat ? { name: cat.name, slug: cat.slug } : { name: "", slug: "" };
    p.salePrice = num(p.salePrice);
    p.regularPrice = p.regularPrice === "" ? p.salePrice : Math.max(num(p.regularPrice), p.salePrice);
    p.variants = p.variants.map((v) => ({ ...v, title: vTitle(v), price: num(v.price), compareAtPrice: v.compareAtPrice === "" ? null : num(v.compareAtPrice), stockQuantity: Math.max(0, Math.round(num(v.stockQuantity))) }));
    if (!p.sku && p.variants[0]) p.sku = p.variants[0].sku || "";
    p.media = p.media.filter((m) => m.url);
    p.faqs = p.faqs.filter((f) => f.q || f.a);
    p.vendor = p.vendor || "Uphariq";
    p.brand = p.brand || p.vendor;
    if (!p.status || p.status === "") p.status = "active";
    p.updatedAt = new Date().toISOString();
    p.reviews = p.reviews || [];
    p.specifications = p.specifications || {};
    if (idx >= 0) list[idx] = p; else { p.createdAt = p.updatedAt; list.unshift(p); }
    // collections: rename slug + membership from the picker
    collections().forEach((c) => {
      const r = normRules(c);
      if (oldSlug && oldSlug !== slug) { r.manual = r.manual.map((s) => (s === oldSlug ? slug : s)); r.exclude = r.exclude.map((s) => (s === oldSlug ? slug : s)); }
      c.rules = r;
    });
    const sel = new Set(d.collectionSel);
    collections().forEach((c) => {
      const r = c.rules;
      const inNow = evaluate(r, { includeDrafts: true }).some((h) => h.p.slug === slug);
      if (sel.has(c.slug) && !inNow) { r.exclude = r.exclude.filter((s) => s !== slug); if (!evaluate(r, { includeDrafts: true }).some((h) => h.p.slug === slug)) r.manual = uniq([...r.manual, slug]); }
      if (!sel.has(c.slug) && inNow) { r.manual = r.manual.filter((s) => s !== slug); if (evaluate(r, { includeDrafts: true }).some((h) => h.p.slug === slug)) r.exclude = uniq([...r.exclude, slug]); }
    });
    syncAllCollections();
    try { S.persistCatalog(); } catch (e) { toast("Browser storage is full — remove uploaded images or use hosted URLs."); return false; }
    S.log(idx >= 0 ? "Updated product" : "Created product", p.title);
    toast(p.status === "active" ? "Product saved — live on the store" : "Product saved");
    S.clearDirty();
    ED = null;
    S.go("products", { edit: slug });
    return true;
  };

  S.register("products", { title: "Products", render: () => (S.param("edit") ? renderProductEditor() : renderProductList()) });

  /* ═════════════════════════ COLLECTIONS ═════════════════════════ */
  const collTemplates = () => {
    const extra = (S.get("themeTemplates", []) || []).filter((t) => t && t.type === "collection").map((t) => [t.id, t.name || t.title || t.id]);
    return [["default-collection", "Default collection"], ...extra];
  };
  const legacyFaqs = (c) => {
    const out = [];
    for (let i = 1; i <= 10; i++) {
      const o = c["faq" + i];
      let q = "", a = "";
      if (o && typeof o === "object") { q = o.q || o.question || ""; a = o.a || o.answer || ""; }
      else if (typeof o === "string" && o.trim()) { const [x, ...y] = o.split("|"); q = x.trim(); a = y.join("|").trim(); }
      q = q || c[`faq${i}_question`] || c[`faq${i}Question`] || c[`faq${i}_q`] || "";
      a = a || c[`faq${i}_answer`] || c[`faq${i}Answer`] || c[`faq${i}_a`] || "";
      if (q || a) out.push({ q, a, visible: true, _legacy: i });
    }
    return out;
  };
  const stripLegacy = (c) => { for (let i = 1; i <= 10; i++) ["", "_question", "Question", "_q", "_answer", "Answer", "_a"].forEach((s) => delete c[`faq${i}${s}`]); };
  const normalizeCollection = (src) => {
    const c = S.clone(src);
    c.title = c.title || "";
    c.descriptionHtml = c.descriptionHtml || (c.description ? `<p>${esc(c.description)}</p>` : "");
    c.heroImage = c.heroImage || "";
    c.seoTitle = c.seoTitle || "";
    c.seoDescription = c.seoDescription || "";
    c.handle = c.slug || "";
    c.template = c.template || "default-collection";
    c.published = c.published !== false;
    c.isFeatured = !!c.isFeatured;
    c.rules = normRules(c);
    c.faqs = (c.faqs || []).map((f) => ({ q: f.q ?? f.question ?? "", a: f.a ?? f.answer ?? "", visible: f.visible !== false }));
    return c;
  };
  const productPicker = (id, selected, q, onToggle, onQ) => {
    const ql = (q || "").toLowerCase();
    const rows = products().filter((p) => !ql || [p.title, p.sku, (p.tags || []).join(" ")].join(" ").toLowerCase().includes(ql)).slice(0, 60);
    return `<input class="sh-input" type="search" id="${id}" placeholder="Search products to add…" value="${esc(q || "")}" oninput="${on((e) => onQ(e.target.value))}"/><div class="st-catalog-picker">${rows.map((p) => `<label><input type="checkbox" ${selected.includes(p.slug) ? "checked" : ""} onchange="${on((e) => onToggle(p.slug, e.target.checked))}"/> ${esc(p.title.slice(0, 70))} ${statusOf(p) !== "active" ? S.pill(statusOf(p)) : ""}</label>`).join("") || `<span class="st-muted">No products match.</span>`}</div>`;
  };

  const renderCollectionList = () => {
    ED = null;
    S.editorHandlers = null;
    const cols = collections();
    const count = (c) => evaluate(normRules(c), { includeDrafts: false }).length;
    const table = S.table({
      id: "collections",
      noun: "collections",
      rows: cols,
      rowKey: (c) => c.slug,
      columns: [
        { key: "title", label: "Collection", text: (c) => c.title, render: (c) => `<div class="st-catalog-thumbcell">${c.heroImage ? `<img src="${esc(c.heroImage)}" alt="" loading="lazy"/>` : `<span class="st-catalog-ph"></span>`}<span class="st-catalog-ttl">${esc(c.title)}</span></div>` },
        { key: "type", label: "Type", text: (c) => collType(normRules(c)), render: (c) => S.pill(collType(normRules(c)) === "smart" ? "Smart" : "Manual", collType(normRules(c)) === "smart" ? "info" : "neutral") },
        { key: "count", label: "Products", sort: count, text: (c) => String(count(c)) },
        { key: "status", label: "Status", text: collStatus, render: (c) => S.pill(collStatus(c)) },
        { key: "featured", label: "Featured", text: (c) => (c.isFeatured ? "Yes" : "No") },
        { key: "group", label: "Group", text: (c) => c.collectionType || "", hidden: true },
      ],
      filters: [
        { key: "type", label: "Type", options: [["manual", "Manual"], ["smart", "Smart"]], test: (c, v) => collType(normRules(c)) === v },
        { key: "status", label: "Status", options: [["active", "Published"], ["draft", "Hidden"]], test: (c, v) => collStatus(c) === v },
        { key: "featured", label: "Featured", options: [["yes", "Yes"], ["no", "No"]], test: (c, v) => (v === "yes") === !!c.isFeatured },
      ],
      search: (c) => [c.title, c.slug, c.description].join(" "),
      presetViews: [{ name: "Smart collections", filters: { type: "smart" } }, { name: "Empty", search: "" }].slice(0, 1),
      bulkActions: [
        { label: "Publish", run: (rows) => { rows.forEach((c) => (c.published = true)); S.persistCatalog(); toast(`${rows.length} published`); S.t.clearSel("collections"); } },
        { label: "Hide", run: (rows) => { rows.forEach((c) => (c.published = false)); S.persistCatalog(); toast(`${rows.length} hidden`); S.t.clearSel("collections"); } },
        { label: "Delete", danger: true, run: (rows) => S.confirm(`Delete ${rows.length} collection(s)? Products are not deleted.`, () => { const set = new Set(rows.map((r) => r.slug)); D().collections = cols.filter((c) => !set.has(c.slug)); syncAllCollections(); S.persistCatalog(); S.t.clearSel("collections"); toast("Deleted"); }, "Delete") },
      ],
      rowActions: (c) => [
        { label: "View on store", run: () => window.open(location.pathname + "#/collections/" + encodeURIComponent(c.slug), "_blank") },
        { label: "Duplicate", run: () => { const n = S.clone(c); n.title += " (Copy)"; n.slug = uniqueSlug(c.slug + "-copy", -1, cols); n.published = false; cols.push(n); S.persistCatalog(); toast("Duplicated (hidden)"); S.rerender(); } },
      ],
      onOpen: (c) => S.go("collections", { edit: c.slug }),
      exportName: "uphariq-collections",
    });
    return S.page({ title: "Collections", actions: S.btn("Create collection", on(() => S.go("collections", { edit: "new" })), "primary"), body: table });
  };

  const renderCollectionEditor = () => {
    const key = S.param("edit");
    const idx = key === "new" ? -1 : collections().findIndex((c) => c.slug === key);
    if (key !== "new" && idx < 0) return S.page({ title: "Collection not found", back: "collections", body: `<div class="sh-card sh-empty"><strong>This collection no longer exists.</strong></div>` });
    const ed = draftFor("collection", key, () => normalizeCollection(key === "new" ? { slug: "", title: "", description: "", productSlugs: [], published: false, collectionType: "CURATED" } : collections()[idx]));
    const d = ed.draft;
    const ui = ed.ui;
    ui.view = ui.view || "grid";
    ui.pageSize = ui.pageSize || 12;
    ui.page = ui.page || 1;
    ed.afterBind = null;
    S.editor({ save: () => saveCollection(idx), discard: () => { ED = null; S.rerender(); toast("Changes discarded"); } });
    const r = d.rules;
    const res = evaluate(r, { includeDrafts: !!ui.includeDrafts });
    const pages = Math.max(1, Math.ceil(res.length / ui.pageSize));
    if (ui.page > pages) ui.page = pages;
    const pageRows = res.slice((ui.page - 1) * ui.pageSize, ui.page * ui.pageSize);
    const why = (h) => S.modal({ title: `Why is “${h.p.title.slice(0, 60)}” included?`, body: `<ul>${h.reasons.map((x) => `<li style="margin:4px 0">${esc(x)}</li>`).join("")}</ul><p class="st-muted">Status: ${esc(statusOf(h.p))} · Price ${S.inr(priceOf(h.p))} · Stock ${totalStock(h.p)} · Tags: ${esc((h.p.tags || []).join(", ") || "none")}</p>` });
    const toggleList = (list, slug, onOff) => { const arr = r[list]; r[list] = onOff ? uniq([...arr, slug]) : arr.filter((s) => s !== slug); dirtyRerender(); };
    const chips = (list) => r[list].map((s) => { const p = products().find((x) => x.slug === s); return `<span class="st-chip">${esc(p ? p.title.slice(0, 40) : s + " (missing)")} <button type="button" onclick="${on(() => toggleList(list, s, false))}">×</button></span>`; }).join("") || `<span class="st-muted">None</span>`;
    const groupsHtml = r.groups
      .map((g, gi) => `<div class="st-catalog-opt"><div class="st-catalog-row" style="justify-content:space-between"><b>Condition group ${gi + 1}</b><span class="st-catalog-row">${fsel({ label: "", path: `rules.groups.${gi}.match`, value: g.match, live: true, options: [["all", "Products must match all conditions"], ["any", "Products can match any condition"]] })}${S.btn("Remove group", on(() => { r.groups.splice(gi, 1); dirtyRerender(); }), "plain")}</span></div>
        ${g.conditions.map((c, ci) => `<div class="st-catalog-cond">${fsel({ label: "", path: `rules.groups.${gi}.conditions.${ci}.field`, value: c.field, live: true, options: FIELDS })}${fsel({ label: "", path: `rules.groups.${gi}.conditions.${ci}.op`, value: c.op, live: true, options: OPS })}${c.op === "empty" || c.op === "nempty" ? "<span></span>" : fi({ label: "", path: `rules.groups.${gi}.conditions.${ci}.value`, value: c.value, live: true, placeholder: "value" })}${miniBtn((window.ic || (() => ""))("close", 12), () => { g.conditions.splice(ci, 1); dirtyRerender(); }, "Remove condition")}</div>`).join("")}
        ${S.btn("+ Add condition", on(() => { g.conditions.push({ field: "tag", op: "contains", value: "" }); dirtyRerender(); }))}
        <div class="st-catalog-stat" style="margin-top:4px">${evaluate({ manual: [], exclude: [], groups: [g], sort: "manual" }, { includeDrafts: true }).length} products match this group (all statuses)</div></div>`)
      .join("");
    const preview = pageRows.length
      ? ui.view === "grid"
        ? `<div class="st-catalog-grid">${pageRows.map((h) => `<div class="st-catalog-gcard">${thumb(h.p) ? `<img src="${esc(thumb(h.p))}" alt="" loading="lazy"/>` : `<span class="st-catalog-ph" style="width:100%;height:120px;display:block"></span>`}<div><b>${esc(h.p.title.slice(0, 48))}</b><br/>${S.inr(priceOf(h.p))} ${statusOf(h.p) !== "active" ? S.pill(statusOf(h.p)) : ""}<br/><button type="button" class="st-catalog-why" onclick="${on(() => why(h))}">Why included?</button></div></div>`).join("")}</div>`
        : `<table class="sh-table"><thead><tr><th>Product</th><th>Status</th><th>Price</th><th>Stock</th><th></th></tr></thead><tbody>${pageRows.map((h) => `<tr><td><div class="st-catalog-thumbcell">${thumb(h.p) ? `<img src="${esc(thumb(h.p))}" alt=""/>` : ""}<span>${esc(h.p.title.slice(0, 60))}</span></div></td><td>${S.pill(statusOf(h.p))}</td><td>${S.inr(priceOf(h.p))}</td><td>${totalStock(h.p)}</td><td><button type="button" class="st-catalog-why" onclick="${on(() => why(h))}">Why included?</button></td></tr>`).join("")}</tbody></table>`
      : `<div class="sh-empty"><strong>No products in this collection yet</strong><span class="st-muted">Add products manually or create a condition group.</span></div>`;
    const main = [
      S.card("Collection details", `${fi({ label: "Title", path: "title", value: d.title, required: true, placeholder: "e.g. Hindu God Photo Frames" })}<div class="st-field" style="margin-bottom:0"><span class="sh-label">Description</span>${frte("descriptionHtml", d.descriptionHtml, "Describe this collection…", 160)}</div>`),
      S.card(
        "Products",
        `<p class="st-help">Products are combined from the manual list and every condition group, then excluded products are removed, duplicates merged, unpublished products filtered out, and the result sorted.</p>
        <h4 style="margin:8px 0 4px">Manually included (${r.manual.length})</h4><div>${chips("manual")}</div>${productPicker("cat-mq", r.manual, ui.mq, (s, v) => toggleList("manual", s, v), (q) => { ui.mq = q; S.rerender(); })}
        <h4 style="margin:12px 0 4px">Automated conditions</h4>${groupsHtml || `<p class="st-muted">No condition groups — this is a manual collection.</p>`}${S.btn("+ Add condition group", on(() => { r.groups.push({ match: "all", conditions: [{ field: "tag", op: "contains", value: "" }] }); dirtyRerender(); }))}
        <h4 style="margin:12px 0 4px">Always exclude (${r.exclude.length})</h4><div>${chips("exclude")}</div><details ${ui.xOpen ? "open" : ""} ontoggle="${on((e) => { ui.xOpen = e.target.open; })}"><summary style="cursor:pointer" class="st-muted">Choose products to exclude</summary>${productPicker("cat-xq", r.exclude, ui.xq, (s, v) => toggleList("exclude", s, v), (q) => { ui.xq = q; S.rerender(); })}</details>`
      ),
      S.card(
        `Results preview (${res.length})`,
        `<div class="st-catalog-row" style="margin-bottom:8px"><label class="st-check"><input type="checkbox" ${ui.includeDrafts ? "checked" : ""} onchange="${on((e) => { ui.includeDrafts = e.target.checked; S.rerender(); })}"/> <span>Include drafts in preview</span></label>
        <span class="st-catalog-grow"></span>${fsel({ label: "", path: "rules.sort", value: r.sort, live: true, options: SORTS.map(([v, l]) => [v, "Sort: " + l]) })}
        <select class="st-mini-select" onchange="${on((e) => { ui.pageSize = Number(e.target.value); ui.page = 1; S.rerender(); })}">${[12, 24, 48].map((n) => `<option value="${n}" ${n === ui.pageSize ? "selected" : ""}>${n} / page</option>`).join("")}</select>
        <span class="st-tabs" style="margin:0"><button type="button" class="st-tab ${ui.view === "grid" ? "active" : ""}" onclick="${on(() => { ui.view = "grid"; S.rerender(); })}">Grid</button><button type="button" class="st-tab ${ui.view === "list" ? "active" : ""}" onclick="${on(() => { ui.view = "list"; S.rerender(); })}">List</button></span></div>
        ${preview}
        <div class="st-pager"><span class="st-muted">Page ${ui.page} of ${pages}</span><span><button class="sh-btn" ${ui.page <= 1 ? "disabled" : ""} onclick="${on(() => { ui.page--; S.rerender(); })}">‹ Prev</button> <button class="sh-btn" ${ui.page >= pages ? "disabled" : ""} onclick="${on(() => { ui.page++; S.rerender(); })}">Next ›</button></span></div>`
      ),
      S.card(
        `FAQs (${d.faqs.length})`,
        faqEditor(d, "faqs"),
        S.btn("Migrate FAQ1–FAQ10 fields", on(() => { const l = legacyFaqs(d); if (!l.length) return toast("No legacy FAQ1–FAQ10 fields found on this collection"); d.faqs = [...d.faqs, ...l.map(({ _legacy, ...f }) => f)]; stripLegacy(d); toast(`Migrated ${l.length} FAQ(s) — save to keep`); dirtyRerender(); }), "plain")
      ),
      S.card("Search engine listing", `${S.seoPreview(d.seoTitle || d.title, d.seoDescription || S.strip(d.descriptionHtml), "collections/" + (S.slugify(d.handle) || S.slugify(d.title)))}${fi({ label: "Page title", path: "seoTitle", value: d.seoTitle, live: true })}${fta({ label: "Meta description", path: "seoDescription", value: d.seoDescription, live: true })}${fi({ label: "URL handle", path: "handle", value: d.handle, live: true, placeholder: S.slugify(d.title) })}`),
    ].join("");
    const side = [
      S.card("Visibility", `${fchk({ label: "Published on Online Store", path: "published", checked: d.published, live: true })}<br/>${fchk({ label: "Featured collection", path: "isFeatured", checked: d.isFeatured })}`),
      S.card("Image", `${d.heroImage ? `<img src="${esc(d.heroImage)}" alt="" style="width:100%;border-radius:8px;max-height:180px;object-fit:cover"/>` : `<div class="sh-empty"><span class="st-muted">No image</span></div>`}${fi({ label: "Image URL", path: "heroImage", value: d.heroImage, live: true, placeholder: "https://" })}<label class="sh-btn" style="cursor:pointer">Upload<input type="file" accept="image/*" style="display:none" onchange="${on((e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { d.heroImage = String(rd.result); dirtyRerender(); }; rd.readAsDataURL(f); })}"/></label>`),
      S.card("Theme template", fsel({ label: "", path: "template", value: d.template, options: collTemplates() })),
      S.card("Summary", `<dl class="st-kv"><dt>Type</dt><dd>${collType(r) === "smart" ? "Smart (conditions)" : "Manual"}</dd><dt>Published products</dt><dd>${evaluate(r, { includeDrafts: false }).length}</dd><dt>Manual</dt><dd>${r.manual.length}</dd><dt>Excluded</dt><dd>${r.exclude.length}</dd></dl>`),
    ].join("");
    const keys = collections().map((c) => c.slug);
    return S.page({
      title: key === "new" ? "Create collection" : d.title || "Untitled collection",
      back: "collections",
      badges: S.pill(d.published ? "active" : "draft"),
      actions: key === "new" ? "" : `${S.prevNext("collections", keys, key, "edit")}${S.btn("View", on(() => window.open(location.pathname + "#/collections/" + encodeURIComponent(key), "_blank")))}${S.more([{ label: "Delete collection", danger: true, run: () => S.confirm("Delete this collection? Products are not deleted.", () => { S.clearDirty(); D().collections = collections().filter((c) => c.slug !== key); syncAllCollections(); S.persistCatalog(); S.go("collections"); }, "Delete") }])}`,
      body: `${S.liveNotice(d.published ? "active" : "draft")}<div class="st-layout"><div class="st-stack">${main}</div><div class="st-stack">${side}</div></div>`,
    });
  };

  const saveCollection = (idx) => {
    syncRtes();
    const d = ED.draft;
    if (!String(d.title).trim()) { toast("Title is required"); return false; }
    const cols = collections();
    const c = S.clone(d);
    c.slug = uniqueSlug(S.slugify(d.handle) || d.title, idx, cols);
    delete c.handle;
    c.title = c.title.trim();
    c.description = S.strip(c.descriptionHtml);
    c.rules.groups = c.rules.groups.map((g) => ({ match: g.match, conditions: g.conditions.filter((x) => x.field && x.op) })).filter((g) => g.conditions.length);
    c.kind = collType(c.rules);
    c.sortOrder = c.rules.sort;
    c.faqs = c.faqs.filter((f) => f.q || f.a);
    c.productSlugs = evaluate(c.rules, { includeDrafts: false }).map((h) => h.p.slug);
    c.collectionType = c.collectionType || "CURATED";
    if (idx >= 0) cols[idx] = c; else cols.push(c);
    syncAllCollections();
    S.persistCatalog();
    S.log(idx >= 0 ? "Updated collection" : "Created collection", `${c.title} (${c.productSlugs.length} products)`);
    toast(`Collection saved — ${c.productSlugs.length} published products`);
    S.clearDirty();
    ED = null;
    S.go("collections", { edit: c.slug });
    return true;
  };
  S.register("collections", { title: "Collections", render: () => (S.param("edit") ? renderCollectionEditor() : renderCollectionList()) });

  /* ═════════════════════════ INVENTORY ═════════════════════════ */
  const LOCATION = "Jodhpur warehouse";
  const OPEN_ORDER = (o) => !/^(DELIVERED|CANCELLED|CANCELED|RETURNED|FULFILLED|REFUNDED|RTO)/i.test(String(o.status || "")) && !/fulfilled|delivered/i.test(String(o.fulfillmentStatus || ""));
  const committedMap = () => {
    const m = {};
    ((window.state && window.state.orders) || []).filter(OPEN_ORDER).forEach((o) => (o.items || []).forEach((it) => { const k = it.sku || `${it.slug || it.productSlug}::${it.variantId || ""}`; m[k] = (m[k] || 0) + num(it.quantity || it.qty || 1); }));
    return m;
  };
  const incomingMap = () => {
    const m = {};
    (S.get("purchaseOrders", []) || []).filter((po) => /^(ordered|partial)/i.test(String(po.status || ""))).forEach((po) =>
      (po.items || po.lines || []).forEach((l) => {
        const left = Math.max(0, num(l.quantity ?? l.qty ?? l.ordered) - num(l.received));
        [l.sku, l.variantId, l.slug && l.variantId ? `${l.slug}::${l.variantId}` : null].filter(Boolean).forEach((k) => (m[k] = (m[k] || 0) + left));
      })
    );
    return m;
  };
  const invRows = () => {
    const cm = committedMap(), im = incomingMap();
    const rows = [];
    products().forEach((p) => {
      const vs = p.variants && p.variants.length ? p.variants : [null];
      vs.forEach((v) => {
        const sku = v ? v.sku : p.sku;
        const id = v ? v.id : "";
        const available = v ? num(v.stockQuantity) : num(p.stockQuantity);
        const committed = (sku && cm[sku]) || 0;
        const incoming = (sku && im[sku]) || im[id] || 0;
        rows.push({ key: `${p.slug}::${id}`, p, v, sku: sku || "", title: p.title, variant: v ? v.title : "Default", available, committed, incoming, onHand: available + committed });
      });
    });
    return rows;
  };
  const REASONS = [["correction", "Correction"], ["damaged", "Damaged"], ["received", "Received"], ["returned", "Returned"]];
  const applyAdjust = (row, to, reason, note) => {
    const from = row.available;
    to = Math.max(0, Math.round(num(to)));
    if (row.v) row.v.stockQuantity = to; else row.p.stockQuantity = to;
    const h = S.get("inventoryHistory", []);
    h.unshift({ id: S.uid("inv"), at: new Date().toISOString(), key: row.key, product: row.title, variant: row.variant, sku: row.sku, location: LOCATION, from, to, delta: to - from, reason, note: note || "" });
    S.set("inventoryHistory", h.slice(0, 2000));
  };
  const adjustModal = (row, to) =>
    S.modal({
      title: `Adjust available — ${row.title.slice(0, 40)} · ${row.variant}`,
      body: `<p>${LOCATION}: <b>${row.available}</b> → <input class="sh-input" id="cat-inv-to" type="number" value="${esc(to ?? row.available)}" style="width:100px;display:inline-block"/></p>
        <label class="st-field"><span class="sh-label">Reason</span><select class="sh-select" id="cat-inv-reason">${REASONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>
        <label class="st-field"><span class="sh-label">Note (optional)</span><input class="sh-input" id="cat-inv-note"/></label>`,
      actions: [{ label: "Cancel", run: () => S.rerender() }, { label: "Save adjustment", kind: "primary", run: () => { const t = document.getElementById("cat-inv-to").value; if (t === "") return false; applyAdjust(row, t, document.getElementById("cat-inv-reason").value, document.getElementById("cat-inv-note").value); S.persistCatalog(); toast("Inventory adjusted"); S.rerender(); } }],
    });
  const historyModal = (row) => {
    const h = S.get("inventoryHistory", []).filter((x) => x.key === row.key);
    S.modal({ title: `History — ${row.title.slice(0, 40)} · ${row.variant}`, wide: true, body: h.length ? `<table class="sh-table"><thead><tr><th>When</th><th>Change</th><th>Reason</th><th>Note</th></tr></thead><tbody>${h.map((x) => `<tr><td>${S.date(x.at)}</td><td>${x.from} → ${x.to} (<b style="color:${x.delta < 0 ? "#B83838" : "#19794E"}">${x.delta > 0 ? "+" : ""}${x.delta}</b>)</td><td>${esc(x.reason)}</td><td>${esc(x.note)}</td></tr>`).join("")}</tbody></table>` : `<p class="st-muted">No adjustments recorded for this variant yet.</p>` });
  };
  const renderInventory = () => {
    ED = null;
    S.editorHandlers = null;
    if (S.param("view") === "history") {
      const h = S.get("inventoryHistory", []);
      return S.page({
        title: "Inventory history",
        back: "inventory",
        body: S.table({
          id: "inventory-history", noun: "adjustments", rows: h, rowKey: (x) => x.id,
          columns: [{ key: "at", label: "When", sort: (x) => x.at, text: (x) => S.date(x.at) }, { key: "product", label: "Product" }, { key: "variant", label: "Variant" }, { key: "sku", label: "SKU" }, { key: "change", label: "Change", sort: (x) => x.delta, text: (x) => `${x.from} → ${x.to} (${x.delta > 0 ? "+" : ""}${x.delta})` }, { key: "reason", label: "Reason" }, { key: "note", label: "Note" }],
          filters: [{ key: "reason", label: "Reason", options: REASONS, test: (x, v) => x.reason === v }],
          search: (x) => [x.product, x.variant, x.sku, x.note].join(" "),
          emptyText: "No inventory adjustments yet — adjust quantities on the Inventory page.", exportName: "uphariq-inventory-history",
        }),
      });
    }
    const rows = invRows();
    const table = S.table({
      id: "inventory",
      noun: "variants",
      rows,
      rowKey: (r) => r.key,
      columns: [
        { key: "title", label: "Product", text: (r) => r.title, render: (r) => `<div class="st-catalog-thumbcell">${thumb(r.p) ? `<img src="${esc((r.v && r.v.imageUrl) || thumb(r.p))}" alt="" loading="lazy"/>` : ""}<span class="st-catalog-ttl">${esc(r.title.slice(0, 50))}</span></div>` },
        { key: "variant", label: "Variant" },
        { key: "sku", label: "SKU", render: (r) => (r.sku ? `<code>${esc(r.sku)}</code>` : `<span class="st-pill st-pill-warn">Missing</span>`) },
        { key: "location", label: "Location", text: () => LOCATION },
        { key: "available", label: "Available", sort: (r) => r.available, text: (r) => String(r.available), render: (r) => `<input class="sh-input st-catalog-inline" type="number" value="${r.available}" aria-label="Available" style="${r.available <= 0 ? "border-color:#B83838" : r.available <= LOW ? "border-color:#A26416" : ""}" onchange="${on((e) => adjustModal(r, e.target.value))}"/>` },
        { key: "committed", label: "Committed", sort: (r) => r.committed, text: (r) => String(r.committed) },
        { key: "incoming", label: "Incoming", sort: (r) => r.incoming, text: (r) => String(r.incoming) },
        { key: "onHand", label: "On hand", sort: (r) => r.onHand, text: (r) => String(r.onHand) },
      ],
      filters: [
        { key: "stock", label: "Stock", options: [["out", "Out of stock"], ["low", `Low (≤${LOW})`], ["in", "In stock"]], test: (r, v) => (v === "out" ? r.available <= 0 : v === "low" ? r.available > 0 && r.available <= LOW : r.available > LOW) },
        { key: "sku", label: "SKU", options: [["missing", "Missing"]], test: (r) => !r.sku },
        { key: "incoming", label: "Incoming", options: [["yes", "Has incoming"]], test: (r) => r.incoming > 0 },
      ],
      search: (r) => [r.title, r.variant, r.sku].join(" "),
      presetViews: [{ name: "Out of stock", filters: { stock: "out" } }, { name: "Low stock", filters: { stock: "low" } }],
      bulkActions: [
        { label: "Set quantity", run: (sel) => S.modal({ title: `Set available for ${sel.length} variant(s)`, body: `<label class="st-field"><span class="sh-label">Quantity at ${LOCATION}</span><input class="sh-input" id="cat-inv-bulk" type="number" min="0"/></label><label class="st-field"><span class="sh-label">Reason</span><select class="sh-select" id="cat-inv-bulk-r">${REASONS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>`, actions: [{ label: "Cancel" }, { label: "Apply", kind: "primary", run: () => { const q = document.getElementById("cat-inv-bulk").value; if (q === "") return false; const reason = document.getElementById("cat-inv-bulk-r").value; sel.forEach((r) => applyAdjust(r, q, reason, "Bulk update")); S.persistCatalog(); toast(`Set ${sel.length} variant(s) to ${q}`); S.t.clearSel("inventory"); } }] }) },
      ],
      rowActions: (r) => [{ label: "Adjust…", run: () => adjustModal(r) }, { label: "History", run: () => historyModal(r) }, { label: "Open product", run: () => S.go("products", { edit: r.p.slug }) }],
      exportName: "uphariq-inventory",
    });
    const tot = rows.reduce((a, r) => ({ av: a.av + r.available, cm: a.cm + r.committed, inc: a.inc + r.incoming }), { av: 0, cm: 0, inc: 0 });
    const kpi = (l, v) => `<div class="sh-kpi-cell"><div class="sh-kpi-label">${esc(l)}</div><div class="sh-kpi-val">${v}</div></div>`;
    return S.page({
      title: "Inventory",
      subtitle: `Location: ${LOCATION}. Committed = units in open orders placed on this store (this browser); incoming = open purchase orders.`,
      actions: S.btn("Adjustment history", on(() => S.go("inventory", { view: "history" }))),
      body: `<div class="sh-kpi-strip">${kpi("Available", tot.av)}${kpi("Committed", tot.cm)}${kpi("Incoming", tot.inc)}${kpi("Out of stock", rows.filter((r) => r.available <= 0).length)}${kpi("Low stock", rows.filter((r) => r.available > 0 && r.available <= LOW).length)}</div>${table}`,
    });
  };
  S.register("inventory", { title: "Inventory", render: renderInventory });

  /* ═════════════════════════ CATEGORY ATTRIBUTES ═════════════════════════ */
  let catSel = null;
  const attrModal = (catId, attr) => {
    const reg = catAttrs();
    const cat = reg.categories.find((c) => c.id === catId);
    const a = attr ? S.clone(attr) : { key: "", name: "", type: "multi", values: [] };
    const st = { ...a, values: a.values.slice() };
    const draw = () => {
      const readTop = () => { const n = document.getElementById("cat-attr-name"); if (n) { st.name = n.value; st.key = document.getElementById("cat-attr-key").value; st.type = document.getElementById("cat-attr-type").value; } };
      S.modal({
        title: attr ? `Edit attribute — ${attr.name}` : `Add attribute to ${cat.name}`,
        body: `<div class="st-grid-3"><label class="st-field"><span class="sh-label">Name</span><input class="sh-input" id="cat-attr-name" value="${esc(st.name)}" oninput="if(!document.getElementById('cat-attr-key').dataset.touched)document.getElementById('cat-attr-key').value=this.value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')"/></label>
          <label class="st-field"><span class="sh-label">Key</span><input class="sh-input" id="cat-attr-key" value="${esc(st.key)}" ${attr ? 'data-touched="1"' : ""} oninput="this.dataset.touched='1'"/></label>
          <label class="st-field"><span class="sh-label">Type</span><select class="sh-select" id="cat-attr-type">${[["single", "Single select"], ["multi", "Multi select"], ["text", "Text"]].map(([v, l]) => `<option value="${v}" ${st.type === v ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
          <div class="sh-label">Allowed values (${st.values.length})</div><div>${st.values.map((v, i) => `<span class="st-chip">${esc(v)} <button type="button" onclick="${on(() => { readTop(); st.values.splice(i, 1); draw(); })}">×</button></span>`).join("") || `<span class="st-muted">No values — text attributes don’t need any.</span>`}</div>
          <div class="st-catalog-row" style="margin-top:6px"><input class="sh-input st-catalog-grow" id="cat-attr-val" placeholder="New value" onkeydown="if(event.key==='Enter'){event.preventDefault();document.getElementById('cat-attr-addbtn').click();}"/><button type="button" class="sh-btn" id="cat-attr-addbtn" onclick="${on(() => { readTop(); const v = document.getElementById("cat-attr-val").value.trim(); if (v && !st.values.includes(v)) st.values.push(v); draw(); setTimeout(() => document.getElementById("cat-attr-val")?.focus(), 40); })}">Add value</button></div>`,
        actions: [
          { label: "Cancel" },
          { label: "Save attribute", kind: "primary", run: () => {
            readTop();
            const key = S.slugify(st.key || st.name).replace(/-/g, "_");
            if (!st.name.trim() || !key) { toast("Name is required"); return false; }
            const r2 = catAttrs();
            const c2 = r2.categories.find((c) => c.id === catId);
            if (c2.attributes.some((x) => x.key === key && (!attr || x.key !== attr.key))) { toast("An attribute with this key already exists"); return false; }
            const next = { key, name: st.name.trim(), type: st.type, values: st.values };
            c2.attributes = attr ? c2.attributes.map((x) => (x.key === attr.key ? next : x)) : [...c2.attributes, next];
            saveCatAttrs(r2);
            toast("Attribute saved");
            S.rerender();
          } },
        ],
      });
    };
    draw();
  };
  const renderCategories = () => {
    ED = null;
    S.editorHandlers = null;
    const reg = catAttrs();
    if (!catSel || !reg.categories.some((c) => c.id === catSel)) catSel = reg.categories[0] && reg.categories[0].id;
    const cat = reg.categories.find((c) => c.id === catSel);
    const usage = (name) => products().filter((p) => (p.taxonomyCategory || "Prints") === name).length;
    const tabs = `<div class="st-tabs">${reg.categories.map((c) => `<button class="st-tab ${c.id === catSel ? "active" : ""}" onclick="${on(() => { catSel = c.id; S.rerender(); })}">${esc(c.name)} <span class="st-muted">(${c.attributes.length})</span></button>`).join("")}</div>`;
    const body = cat
      ? `${tabs}<div class="st-catalog-row" style="margin:8px 0"><span class="st-muted">${usage(cat.name)} product(s) use “${esc(cat.name)}”.</span><span class="st-catalog-grow"></span>${S.btn("Rename category", on(() => S.ask("Rename category", "Name", cat.name, (n) => { const r2 = catAttrs(); const old = cat.name; r2.categories.find((c) => c.id === cat.id).name = n; saveCatAttrs(r2); products().forEach((p) => { if (p.taxonomyCategory === old) p.taxonomyCategory = n; }); S.persistCatalog(); S.rerender(); })))}${S.btn("Delete category", on(() => S.confirm(`Delete category “${esc(cat.name)}” and its ${cat.attributes.length} attribute definitions? Product values are kept but no longer shown.`, () => { const r2 = catAttrs(); r2.categories = r2.categories.filter((c) => c.id !== cat.id); saveCatAttrs(r2); catSel = null; S.rerender(); }, "Delete")), "danger")}${S.btn("Add attribute", on(() => attrModal(cat.id, null)), "primary")}</div>
        ${S.table({
          id: "category-attrs-" + cat.id,
          noun: "attributes",
          rows: cat.attributes,
          rowKey: (a) => a.key,
          columns: [
            { key: "name", label: "Attribute" },
            { key: "key", label: "Key", render: (a) => `<code>${esc(a.key)}</code>` },
            { key: "type", label: "Type", text: (a) => ({ single: "Single select", multi: "Multi select", text: "Text" })[a.type] || a.type },
            { key: "values", label: "Allowed values", sort: (a) => a.values.length, text: (a) => a.values.join(", "), render: (a) => a.values.slice(0, 8).map((v) => `<span class="st-chip" style="padding-right:10px">${esc(v)}</span>`).join("") + (a.values.length > 8 ? ` <span class="st-muted">+${a.values.length - 8}</span>` : "") },
            { key: "used", label: "Products with value", sort: (a) => products().filter((p) => (p.categoryAttributes || {})[a.key]?.length).length, text: (a) => String(products().filter((p) => (p.categoryAttributes || {})[a.key]?.length).length) },
          ],
          search: (a) => [a.name, a.key, a.values.join(" ")].join(" "),
          bulkActions: [{ label: "Delete", danger: true, run: (rows) => S.confirm(`Delete ${rows.length} attribute(s)?`, () => { const r2 = catAttrs(); const c2 = r2.categories.find((c) => c.id === cat.id); const ks = new Set(rows.map((r) => r.key)); c2.attributes = c2.attributes.filter((x) => !ks.has(x.key)); saveCatAttrs(r2); S.t.clearSel("category-attrs-" + cat.id); }, "Delete") }],
          rowActions: (a) => [
            { label: "Edit", run: () => attrModal(cat.id, a) },
            { label: "Move up", run: () => { const r2 = catAttrs(); const c2 = r2.categories.find((c) => c.id === cat.id); const i = c2.attributes.findIndex((x) => x.key === a.key); if (i > 0) { [c2.attributes[i - 1], c2.attributes[i]] = [c2.attributes[i], c2.attributes[i - 1]]; saveCatAttrs(r2); S.rerender(); } } },
            { label: "Delete", run: () => S.confirm(`Delete attribute “${esc(a.name)}”?`, () => { const r2 = catAttrs(); const c2 = r2.categories.find((c) => c.id === cat.id); c2.attributes = c2.attributes.filter((x) => x.key !== a.key); saveCatAttrs(r2); S.rerender(); }, "Delete") },
          ],
          onOpen: (a) => attrModal(cat.id, a),
          emptyText: "No attributes yet — add one",
          exportName: "uphariq-category-attributes",
        })}`
      : `<div class="sh-card sh-empty"><strong>No categories</strong><span class="st-muted">Add a category such as “Prints”.</span></div>`;
    return S.page({
      title: "Category attributes",
      subtitle: "Structured attributes per product category. They appear in the product editor’s Category attributes card and feed filters and structured data.",
      actions: `${S.btn("Reset to defaults", on(() => S.confirm("Replace the registry with the default Prints / Photo frames attributes?", () => { saveCatAttrs(seedCategoryAttrs()); catSel = null; S.rerender(); }, "Reset")), "plain")}${S.btn("Add category", on(() => S.ask("Add category", "Category name", "", (n) => { const r2 = catAttrs(); const id = uniqueSlug(n, -1, r2.categories.map((c) => ({ slug: c.id }))); r2.categories.push({ id, name: n, attributes: [] }); saveCatAttrs(r2); catSel = id; S.rerender(); })), "primary")}`,
      body,
    });
  };
  S.register("categories", { title: "Category attributes", render: renderCategories });

  /* ═════════════════════════ CUSTOM FIELDS ═════════════════════════ */
  let cfRes = "product";
  const moveDef = (id, dir) => {
    const all = cfDefs();
    const d0 = all.find((x) => x.id === id);
    const list = all.filter((x) => x.resource === d0.resource).sort((a, b) => num(a.order) - num(b.order));
    list.forEach((x, i) => (x.order = i));
    const i = list.findIndex((x) => x.id === id), j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i].order, list[j].order] = [list[j].order, list[i].order];
    saveDefs(all);
    S.rerender();
  };
  const renderCfList = () => {
    ED = null;
    S.editorHandlers = null;
    if (S.param("res")) cfRes = S.param("res");
    const all = cfDefs();
    const rows = defsFor(cfRes);
    const tabs = `<div class="st-tabs">${CF_RESOURCES.map(([v, l]) => `<button class="st-tab ${v === cfRes ? "active" : ""}" onclick="${on(() => { cfRes = v; S.ui.params = { ...S.ui.params, res: v }; S.rerender(); })}">${esc(l)} <span class="st-muted">(${all.filter((x) => x.resource === v).length})</span></button>`).join("")}</div>`;
    const typeL = (t) => (CF_TYPES.find((x) => x[0] === t) || [t, t])[1];
    const table = S.table({
      id: "custom-fields-" + cfRes,
      noun: "field definitions",
      rows,
      rowKey: (d) => d.id,
      columns: [
        { key: "name", label: "Name", render: (d) => `<b>${esc(d.name)}</b>${d.description ? `<div class="st-muted" style="font-size:11.5px">${esc(d.description)}</div>` : ""}` },
        { key: "nk", label: "Namespace and key", text: (d) => `${d.namespace}.${d.key}`, render: (d) => `<code>${esc(d.namespace)}.${esc(d.key)}</code>` },
        { key: "type", label: "Type", text: (d) => typeL(d.type) + (d.type === "metaobject_reference" ? ` → ${d.metaobjectType}${d.multiple ? " (list)" : ""}` : "") },
        { key: "required", label: "Required", text: (d) => (d.required ? "Yes" : "No") },
        { key: "storefront", label: "Storefront", text: (d) => (d.storefront ? "Visible" : "Hidden") },
        { key: "api", label: "API", text: (d) => (d.api ? "Read/write" : "Off"), hidden: true },
        { key: "pinned", label: "Pinned", text: (d) => (d.pinned ? "Pinned" : "—") },
        { key: "order", label: "Order", sort: (d) => num(d.order), text: (d) => String(num(d.order) + 1), render: (d) => `<span style="white-space:nowrap">${miniBtn("↑", () => moveDef(d.id, -1), "Move up")}${miniBtn("↓", () => moveDef(d.id, 1), "Move down")}</span>` },
      ],
      filters: [{ key: "type", label: "Type", options: CF_TYPES, test: (d, v) => d.type === v }, { key: "pinned", label: "Pinned", options: [["yes", "Pinned"], ["no", "Not pinned"]], test: (d, v) => (v === "yes") === !!d.pinned }],
      search: (d) => [d.name, d.namespace, d.key, d.type].join(" "),
      bulkActions: [
        { label: "Pin", run: (sel) => { const ids = new Set(sel.map((x) => x.id)); const a = cfDefs(); a.forEach((x) => ids.has(x.id) && (x.pinned = true)); saveDefs(a); S.t.clearSel("custom-fields-" + cfRes); } },
        { label: "Unpin", run: (sel) => { const ids = new Set(sel.map((x) => x.id)); const a = cfDefs(); a.forEach((x) => ids.has(x.id) && (x.pinned = false)); saveDefs(a); S.t.clearSel("custom-fields-" + cfRes); } },
        { label: "Delete", danger: true, run: (sel) => S.confirm(`Delete ${sel.length} definition(s)? Stored values remain on resources but are no longer editable.`, () => { const ids = new Set(sel.map((x) => x.id)); saveDefs(cfDefs().filter((x) => !ids.has(x.id))); S.t.clearSel("custom-fields-" + cfRes); }, "Delete") },
      ],
      rowActions: (d) => [
        { label: "Move up", run: () => moveDef(d.id, -1) },
        { label: "Move down", run: () => moveDef(d.id, 1) },
        { label: "Delete", run: () => S.confirm(`Delete “${esc(d.name)}”?`, () => { saveDefs(cfDefs().filter((x) => x.id !== d.id)); S.rerender(); }, "Delete") },
      ],
      onOpen: (d) => S.go("custom-fields", { res: cfRes, edit: d.id }),
      emptyText: "No definitions for this resource yet",
      exportName: "uphariq-custom-fields-" + cfRes,
    });
    return S.page({
      title: "Custom fields",
      subtitle: "Define extra fields once; they appear in the matching editor (products, variants, collections…). Values can reference reusable content entries.",
      actions: `${S.btn("Restore default product fields", on(() => { const a = cfDefs(); const have = new Set(a.map(defKey)); const add = seedDefs().filter((x) => !have.has(defKey(x))); add.forEach((x, i) => (x.order = a.filter((y) => y.resource === "product").length + i)); saveDefs([...a, ...add]); toast(add.length ? `Restored ${add.length} field(s)` : "All default fields already exist"); S.rerender(); }), "plain")}${S.btn("Add definition", on(() => S.go("custom-fields", { res: cfRes, edit: "new" })), "primary")}`,
      body: tabs + table,
    });
  };
  const renderCfEditor = () => {
    const key = S.param("edit");
    const res = S.param("res") || cfRes;
    const existing = cfDefs().find((x) => x.id === key);
    if (key !== "new" && !existing) return S.page({ title: "Definition not found", back: "custom-fields", body: `<div class="sh-card sh-empty"><strong>This definition no longer exists.</strong></div>` });
    const ed = draftFor("cfdef", key, () => (existing ? S.clone(existing) : { ...mkDef("", "single_line_text", { resource: res, pinned: true }), key: "" }));
    const d = ed.draft;
    ed.ui.keyTouched = ed.ui.keyTouched || (key !== "new");
    ed.afterBind = (path) => {
      if (path === "key") ed.ui.keyTouched = true;
      if (path === "name" && !ed.ui.keyTouched) { d.key = S.slugify(d.name).replace(/-/g, "_"); const el = document.getElementById(fid("key")); if (el) el.value = d.key; }
    };
    S.editor({
      save: () => {
        const nk = S.slugify(d.key || d.name).replace(/-/g, "_");
        const ns = S.slugify(d.namespace || "custom").replace(/-/g, "_");
        if (!String(d.name).trim()) { toast("Name is required"); return false; }
        if (!nk) { toast("Key is required"); return false; }
        if (d.regex) { try { new RegExp(d.regex); } catch { toast("Validation pattern is not a valid regular expression"); return false; } }
        if (d.type === "metaobject_reference" && !d.metaobjectType) { toast("Choose which metaobject definition this field references"); return false; }
        const all = cfDefs();
        if (all.some((x) => x.id !== d.id && x.resource === d.resource && x.namespace === ns && x.key === nk)) { toast(`${ns}.${nk} already exists for this resource`); return false; }
        const out = { ...d, key: nk, namespace: ns, name: d.name.trim() };
        if (existing) saveDefs(all.map((x) => (x.id === d.id ? out : x)));
        else { out.order = all.filter((x) => x.resource === d.resource).length; saveDefs([...all, out]); }
        S.log("Saved custom field", `${ns}.${nk}`);
        toast("Definition saved");
        S.clearDirty();
        ED = null;
        S.go("custom-fields", { res: d.resource });
        return true;
      },
      discard: () => { ED = null; S.rerender(); },
    });
    const m = meta();
    const isNum = d.type === "number_integer" || d.type === "number_decimal";
    const isText = d.type === "single_line_text" || d.type === "url" || d.type === "multi_line_rich_text";
    return S.page({
      title: key === "new" ? "Add custom field definition" : d.name || "Definition",
      back: "custom-fields",
      body: `<div class="st-layout"><div class="st-stack">
        ${S.card("Definition", `<div class="st-grid-2">${fi({ label: "Name", path: "name", value: d.name, required: true, placeholder: "e.g. Short Description" })}${fsel({ label: "Resource", path: "resource", value: d.resource, options: CF_RESOURCES })}</div>
          <div class="st-grid-2">${fi({ label: "Namespace", path: "namespace", value: d.namespace, placeholder: "custom" })}${fi({ label: "Key", path: "key", value: d.key, placeholder: "auto from name", help: "Auto-generated from the name until you edit it." })}</div>
          ${fi({ label: "Description", path: "description", value: d.description })}
          ${fsel({ label: "Type", path: "type", value: d.type, options: CF_TYPES, live: true })}
          ${d.type === "metaobject_reference" ? `<div class="st-grid-2">${fsel({ label: "Metaobject definition", path: "metaobjectType", value: d.metaobjectType, options: [["", "— choose —"], ...m.definitions.map((x) => [x.id, x.name])] })}<div style="padding-top:22px">${fchk({ label: "Allow multiple entries (list)", path: "multiple", checked: d.multiple })}</div></div>` : ""}
          ${fi({ label: "Default value", path: "defaultValue", value: d.defaultValue })}`)}
        ${S.card("Validation", `${fchk({ label: "Required", path: "required", checked: d.required })}${isNum || isText ? `<div class="st-grid-2">${fi({ label: isNum ? "Minimum value" : "Minimum length", path: "min", value: d.min, type: "number" })}${fi({ label: isNum ? "Maximum value" : "Maximum length", path: "max", value: d.max, type: "number" })}</div>` : ""}${fi({ label: "Regular expression", path: "regex", value: d.regex, placeholder: "e.g. ^[A-Z0-9-]+$", help: "Values must match this pattern (optional)." })}`)}
      </div><div class="st-stack">
        ${S.card("Access", `${fchk({ label: "Visible on storefront", path: "storefront", checked: d.storefront })}<br/>${fchk({ label: "API access (read/write)", path: "api", checked: d.api })}<br/>${fchk({ label: "Pin to editor", path: "pinned", checked: d.pinned, help: "Pinned fields show first in the editor; others are under “Show all fields”." })}`)}
        ${S.card("Usage", `<code>${esc(d.namespace)}.${esc(d.key || "…")}</code><p class="st-muted">In theme sections: <code>{{ ${esc(d.resource)}.fields.${esc(d.namespace)}.${esc(d.key || "key")} }}</code></p>`)}
      </div></div>`,
    });
  };
  S.register("custom-fields", { title: "Custom fields", render: () => (S.param("edit") ? renderCfEditor() : renderCfList()) });

  /* ═════════════════════════ METAOBJECTS (Reusable content) ═════════════════════════ */
  let moSel = null;
  const MO_FIELD_TYPES = ["text", "number", "image", "color", "url", "boolean"];
  const refCount = (entryId) => products().filter((p) => Object.values(p.customFields || {}).some((v) => (Array.isArray(v) ? v.includes(entryId) : v === entryId))).length;
  const entryModal = (def, entry) => {
    const e = entry ? S.clone(entry) : { id: S.uid("mo"), type: def.id, status: "draft", values: {} };
    const field = (f) => {
      const v = e.values[f.key] ?? "";
      const id = "cat-mo-" + f.key;
      if (f.type === "number") return `<label class="st-field"><span class="sh-label">${esc(f.name)}</span><input class="sh-input" type="number" step="any" id="${id}" value="${esc(v)}"/></label>`;
      if (f.type === "color") return `<label class="st-field"><span class="sh-label">${esc(f.name)}</span><input class="sh-input" type="color" id="${id}" value="${esc(v || "#176C78")}"/></label>`;
      if (f.type === "boolean") return `<label class="st-check"><input type="checkbox" id="${id}" ${v ? "checked" : ""}/> <span>${esc(f.name)}</span></label>`;
      if (f.type === "image") return `<label class="st-field"><span class="sh-label">${esc(f.name)} (URL)</span><input class="sh-input" id="${id}" value="${esc(v)}" placeholder="https://"/>${v ? `<img src="${esc(v)}" alt="" style="max-width:120px;margin-top:6px;border-radius:6px"/>` : ""}</label>`;
      return `<label class="st-field"><span class="sh-label">${esc(f.name)}</span><input class="sh-input" id="${id}" value="${esc(v)}"/></label>`;
    };
    S.modal({
      title: entry ? `Edit ${def.name}` : `New ${def.name}`,
      body: `${def.fields.map(field).join("")}<label class="st-field"><span class="sh-label">Status</span><select class="sh-select" id="cat-mo-status"><option value="draft" ${e.status !== "active" ? "selected" : ""}>Draft</option><option value="active" ${e.status === "active" ? "selected" : ""}>Active</option></select></label>${entry ? `<p class="st-muted">Referenced by ${refCount(e.id)} product(s).</p>` : ""}`,
      actions: [
        { label: "Cancel" },
        { label: "Save entry", kind: "primary", run: () => {
          def.fields.forEach((f) => { const el = document.getElementById("cat-mo-" + f.key); if (!el) return; e.values[f.key] = f.type === "boolean" ? el.checked : f.type === "number" ? (el.value === "" ? "" : num(el.value)) : el.value.trim(); });
          if (def.fields[0] && !String(e.values[def.fields[0].key] ?? "").trim()) { toast(`${def.fields[0].name} is required`); return false; }
          e.status = document.getElementById("cat-mo-status").value;
          e.updatedAt = new Date().toISOString();
          const m = meta();
          m.entries = entry ? m.entries.map((x) => (x.id === e.id ? e : x)) : [...m.entries, e];
          saveMeta(m);
          S.log("Saved reusable content", `${def.name}: ${entryLabel(e)}`);
          toast("Entry saved");
          S.rerender();
        } },
      ],
    });
  };
  const defModal = (def) => {
    const lines = def ? def.fields.map((f) => `${f.name} | ${f.type}`).join("\n") : "Name | text\nImage | image";
    S.modal({
      title: def ? `Edit definition — ${def.name}` : "Add metaobject definition",
      body: `<label class="st-field"><span class="sh-label">Name</span><input class="sh-input" id="cat-mod-name" value="${esc(def ? def.name : "")}"/></label><label class="st-field"><span class="sh-label">Fields — one per line: <code>Field name | type</code> (types: ${MO_FIELD_TYPES.join(", ")})</span><textarea class="sh-input" id="cat-mod-fields" rows="6">${esc(lines)}</textarea></label><p class="st-muted">The first field is used as the entry’s display name.</p>`,
      actions: [
        { label: "Cancel" },
        { label: "Save definition", kind: "primary", run: () => {
          const name = document.getElementById("cat-mod-name").value.trim();
          const fields = document.getElementById("cat-mod-fields").value.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => { const [n, t] = l.split("|").map((x) => (x || "").trim()); return { key: S.slugify(n).replace(/-/g, "_"), name: n, type: MO_FIELD_TYPES.includes(t) ? t : "text" }; }).filter((f) => f.key);
          if (!name || !fields.length) { toast("Name and at least one field are required"); return false; }
          if (new Set(fields.map((f) => f.key)).size !== fields.length) { toast("Field names must be unique"); return false; }
          const m = meta();
          if (def) m.definitions = m.definitions.map((x) => (x.id === def.id ? { ...x, name, fields } : x));
          else { const id = S.slugify(name).replace(/-/g, "_"); if (m.definitions.some((x) => x.id === id)) { toast("A definition with this name exists"); return false; } m.definitions.push({ id, name, fields }); moSel = id; }
          saveMeta(m);
          toast("Definition saved");
          S.rerender();
        } },
      ],
    });
  };
  const renderMetaobjects = () => {
    ED = null;
    S.editorHandlers = null;
    const m = meta();
    if (S.param("def") && m.definitions.some((x) => x.id === S.param("def"))) { moSel = S.param("def"); S.ui.params = { ...S.ui.params, def: undefined }; }
    if (!moSel || !m.definitions.some((x) => x.id === moSel)) moSel = m.definitions[0] && m.definitions[0].id;
    const def = m.definitions.find((x) => x.id === moSel);
    const tabs = `<div class="st-tabs">${m.definitions.map((x) => `<button class="st-tab ${x.id === moSel ? "active" : ""}" onclick="${on(() => { moSel = x.id; S.rerender(); })}">${esc(x.name)} <span class="st-muted">(${m.entries.filter((e) => e.type === x.id).length})</span></button>`).join("")}</div>`;
    const usedBy = (d) => cfDefs().filter((c) => c.type === "metaobject_reference" && c.metaobjectType === d.id).map((c) => c.name);
    let body = tabs;
    if (def) {
      const rows = m.entries.filter((e) => e.type === def.id);
      const fieldCol = (f) => ({
        key: "f_" + f.key, label: f.name,
        text: (e) => String(e.values[f.key] ?? ""),
        render: (e) => { const v = e.values[f.key]; if (f.type === "image" && v) return `<img src="${esc(v)}" alt="" style="width:36px;height:36px;object-fit:cover;border-radius:6px"/>`; if (f.type === "color" && v) return `<span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${esc(v)};vertical-align:middle;border:1px solid #DEE4EA"></span> ${esc(v)}`; return esc(v ?? ""); },
      });
      body += `<div class="st-catalog-row" style="margin:8px 0"><span class="st-muted">Used by fields: ${usedBy(def).map(esc).join(", ") || "none yet"} · fields: ${def.fields.map((f) => `${esc(f.name)} <i>(${f.type})</i>`).join(", ")}</span><span class="st-catalog-grow"></span>${S.btn("Edit definition", on(() => defModal(def)), "plain")}${S.btn("Delete definition", on(() => { if (rows.length) return toast("Delete this definition’s entries first"); S.confirm(`Delete definition “${esc(def.name)}”?`, () => { const m2 = meta(); m2.definitions = m2.definitions.filter((x) => x.id !== def.id); saveMeta(m2); moSel = null; S.rerender(); }, "Delete"); }), "plain")}${S.btn(`Add ${esc(def.name)}`, on(() => entryModal(def, null)), "primary")}</div>`;
      body += S.table({
        id: "metaobjects-" + def.id,
        noun: "entries",
        rows,
        rowKey: (e) => e.id,
        columns: [...def.fields.slice(0, 5).map(fieldCol), { key: "status", label: "Status", text: (e) => e.status, render: (e) => S.pill(e.status) }, { key: "refs", label: "Used by", sort: (e) => refCount(e.id), text: (e) => `${refCount(e.id)} product(s)` }],
        filters: [{ key: "status", label: "Status", options: [["active", "Active"], ["draft", "Draft"]], test: (e, v) => e.status === v }],
        search: (e) => Object.values(e.values || {}).join(" "),
        bulkActions: [
          { label: "Set active", run: (sel) => { const ids = new Set(sel.map((x) => x.id)); const m2 = meta(); m2.entries.forEach((x) => ids.has(x.id) && (x.status = "active")); saveMeta(m2); S.t.clearSel("metaobjects-" + def.id); } },
          { label: "Set draft", run: (sel) => { const ids = new Set(sel.map((x) => x.id)); const m2 = meta(); m2.entries.forEach((x) => ids.has(x.id) && (x.status = "draft")); saveMeta(m2); S.t.clearSel("metaobjects-" + def.id); } },
          { label: "Delete", danger: true, run: (sel) => S.confirm(`Delete ${sel.length} entr${sel.length === 1 ? "y" : "ies"}? Products referencing them will lose the reference.`, () => { const ids = new Set(sel.map((x) => x.id)); const m2 = meta(); m2.entries = m2.entries.filter((x) => !ids.has(x.id)); saveMeta(m2); S.t.clearSel("metaobjects-" + def.id); }, "Delete") },
        ],
        rowActions: (e) => [
          { label: "Duplicate", run: () => { const m2 = meta(); const c = { ...S.clone(e), id: S.uid("mo"), status: "draft" }; if (def.fields[0]) c.values[def.fields[0].key] = String(c.values[def.fields[0].key] || "") + " (Copy)"; m2.entries.push(c); saveMeta(m2); S.rerender(); } },
          { label: "Delete", run: () => S.confirm(`Delete “${esc(entryLabel(e))}”?${refCount(e.id) ? ` It is referenced by ${refCount(e.id)} product(s).` : ""}`, () => { const m2 = meta(); m2.entries = m2.entries.filter((x) => x.id !== e.id); saveMeta(m2); S.rerender(); }, "Delete") },
        ],
        onOpen: (e) => entryModal(def, e),
        emptyText: `No ${def.name} entries yet — click “Add ${def.name}”`,
        exportName: "uphariq-" + def.id,
      });
    } else body += `<div class="sh-card sh-empty"><strong>No definitions</strong><span class="st-muted">Add a definition to start creating reusable content.</span></div>`;
    return S.page({
      title: "Reusable content",
      subtitle: "Metaobject definitions and entries — referenced from product custom fields (collage designs, calendar designs, crossword options and backgrounds).",
      actions: S.btn("Add definition", on(() => defModal(null)), "primary"),
      body,
    });
  };
  S.register("metaobjects", { title: "Reusable content", render: renderMetaobjects });

  /* expose a small API for other modules (read-only helpers) */
  S.catalog = { evaluateCollection: (c) => evaluate(normRules(c), { includeDrafts: false }).map((h) => h.p.slug), syncAllCollections, customFieldDefs: cfDefs, metaobjects: meta, categoryAttributes: catAttrs };
})();
