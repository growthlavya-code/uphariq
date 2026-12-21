/* Uphariq Commerce Studio — Operations module
 * Tabs: home, orders, drafts, abandoned, returns, production, po, transfers, gift-cards, reviews,
 *       customers, segments, discounts, campaigns, automations, analytics, reports
 * Static edition: admin-side changes persist in this browser via Studio.get/set (localStorage).
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;

  /* ───────── CSS (module-scoped) ───────── */
  if (!document.getElementById("st-css-ops")) {
    const s = document.createElement("style");
    s.id = "st-css-ops";
    s.textContent = `
.st-ops-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.st-ops-between{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.st-ops-items td,.st-ops-items th{vertical-align:top}
.st-ops-pers{margin-top:4px;font-size:11.5px;color:#305FBC;background:#f1f5fc;border-radius:4px;padding:3px 6px;display:inline-block}
.st-ops-sum{width:100%;font-size:13px;border-collapse:collapse}
.st-ops-sum td{padding:4px 0}.st-ops-sum td:last-child{text-align:right}
.st-ops-sum tr.tot td{font-weight:700;border-top:1px solid #DEE4EA;padding-top:8px}
.st-ops-tl{list-style:none;margin:0;padding:0;border-left:2px solid #DEE4EA}
.st-ops-tl li{position:relative;padding:0 0 12px 14px;font-size:12.5px}
.st-ops-tl li::before{content:"";position:absolute;left:-6px;top:3px;width:10px;height:10px;border-radius:50%;background:#176C78}
.st-ops-tl small{color:#626E79;display:block}
.st-ops-hero{position:relative;border-radius:8px;overflow:hidden;background:#eaeef2;display:block}
.st-ops-hero img{display:block;width:100%;height:190px;object-fit:cover}
.st-ops-hero span{position:absolute;left:10px;bottom:10px;background:rgba(24,33,42,.8);color:#fff;padding:4px 10px;border-radius:999px;font-size:12px}
.st-ops-qa{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}
.st-ops-qa button{text-align:left;padding:10px 12px;border:1px solid #DEE4EA;background:#fff;border-radius:8px;cursor:pointer;font-size:13px;font-weight:600;color:#18212A}
.st-ops-qa button:hover{border-color:#176C78;color:#176C78}
.st-ops-todo{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid #eef1f4;font-size:13px}
.st-ops-todo:last-child{border-bottom:0}
.st-ops-todo b{font-size:15px;margin-right:6px}
.st-ops-pick{max-height:340px;overflow:auto;margin-top:8px;border:1px solid #DEE4EA;border-radius:6px}
.st-ops-pick button{display:flex;justify-content:space-between;width:100%;text-align:left;border:0;border-bottom:1px solid #eef1f4;background:#fff;padding:8px 10px;cursor:pointer;font-size:12.5px;gap:8px}
.st-ops-pick button:hover{background:#f3f5f7}
.st-ops-bars{width:100%;height:auto;display:block}
.st-ops-step{border:1px solid #DEE4EA;border-radius:8px;padding:10px;margin-bottom:8px;background:#fff}
.st-ops-step-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px}
.st-ops-steptype{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#176C78}
.st-ops-cond{display:grid;grid-template-columns:1.2fr 1fr 1fr auto;gap:8px;align-items:end;margin-bottom:6px}
.st-ops-mini{font-size:11.5px;color:#626E79}
.st-ops-kmeta{display:flex;justify-content:space-between;gap:6px;margin-top:6px;font-size:11.5px;color:#626E79}
.st-ops-kbtns{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}
.st-ops-kbtns button{font-size:11px;padding:2px 7px;border:1px solid #DEE4EA;background:#fff;border-radius:4px;cursor:pointer}
.st-ops-proof{width:100%;height:80px;object-fit:cover;border-radius:4px;margin-top:6px;display:block}
.st-ops-line{display:grid;grid-template-columns:minmax(0,2fr) 90px 110px 110px 34px;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #eef1f4;font-size:12.5px}
.st-ops-line input{width:100%}
.st-ops-small-input{padding:5px 7px;border:1px solid #DEE4EA;border-radius:5px;font-size:12.5px}
.st-ops-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
`;
    document.head.appendChild(s);
  }

  /* ───────── small helpers ───────── */
  const now = () => new Date().toISOString();
  const num = (v) => { const n = Number(v); return isFinite(n) ? n : 0; };
  const r2 = (n) => Math.round(num(n) * 100) / 100;
  const D = () => S.data();
  const products = () => D().products || [];
  const lc = (s) => String(s || "").toLowerCase();
  const titleCase = (s) => String(s || "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const dayKey = (d) => { const x = new Date(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const daysAgo = (n) => Date.now() - n * 86400000;
  const shortDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
  const list = (key) => S.get(key, []);
  const saveList = (key, v) => S.set(key, v);
  const upsert = (key, obj, idKey = "id") => {
    const arr = list(key);
    const i = arr.findIndex((x) => x[idKey] === obj[idKey]);
    if (i >= 0) arr[i] = obj; else arr.unshift(obj);
    saveList(key, arr);
    return obj;
  };
  const kpi = (label, val, sub) => `<div class="sh-kpi-cell"><div class="sh-kpi-label">${esc(label)}</div><div class="sh-kpi-val">${val}</div>${sub ? `<div class="st-muted" style="font-size:11.5px;margin-top:2px">${sub}</div>` : ""}</div>`;
  const empty = (title, text, action) => `<div class="sh-empty"><strong>${esc(title)}</strong><span class="st-muted">${text || ""}</span>${action ? `<div style="margin-top:10px">${action}</div>` : ""}</div>`;
  const tabsBar = (items, cur, onPick) => `<div class="st-tabs">${items.map(([k, l]) => `<button class="st-tab ${k === cur ? "active" : ""}" onclick="${S.on(() => onPick(k))}">${esc(l)}</button>`).join("")}</div>`;
  const toastLog = (msg, action, detail) => { S.toast(msg); if (action) S.log(action, detail); };
  const sampleTag = () => S.pill("Sample", "info");
  const tz = "Asia/Kolkata";
  const istStr = (d) => (d ? new Date(d).toLocaleString("en-IN", { timeZone: tz, dateStyle: "medium", timeStyle: "short" }) + " IST" : "—");
  /* datetime-local <-> ISO (interpreted as Asia/Kolkata, UTC+05:30) */
  const isoToLocalIST = (iso) => { if (!iso) return ""; const d = new Date(new Date(iso).getTime() + 330 * 60000); return d.toISOString().slice(0, 16); };
  const localISTToIso = (v) => (v ? new Date(v + ":00+05:30").toISOString() : "");

  /* ───────── working-copy form fields (edit an object in place) ─────────
   * F.text(obj, key, label, {type, help, live, dirty, placeholder}) etc.
   * live:true re-renders on change so computed totals update.  */
  let fseq = 0;
  const fid = (prefix, key) => "ops_" + prefix + "_" + String(key).replace(/[^a-z0-9]/gi, "_");
  const fset = (obj, key, v, o) => {
    obj[key] = v;
    if (o.dirty !== false) S.markDirty();
    if (o.onset) o.onset(v);
    if (o.live) S.rerender();
  };
  const F = {
    text: (obj, key, label, o = {}) => {
      const id = o.id || fid(o.prefix || "f", key);
      const t = o.type || "text";
      return `<label class="st-field"><span class="sh-label">${esc(label)}${o.required ? " *" : ""}</span><input class="sh-input" id="${id}" type="${t}" ${o.step ? `step="${o.step}"` : ""} ${o.min != null ? `min="${o.min}"` : ""} ${o.disabled ? "disabled" : ""} value="${esc(obj[key] ?? "")}" placeholder="${esc(o.placeholder || "")}" oninput="${S.on((e) => fset(obj, key, t === "number" ? (e.target.value === "" ? "" : num(e.target.value)) : e.target.value, o))}"/>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
    },
    num: (obj, key, label, o = {}) => F.text(obj, key, label, { ...o, type: "number", step: o.step || "any" }),
    area: (obj, key, label, o = {}) => {
      const id = o.id || fid(o.prefix || "f", key);
      return `<label class="st-field"><span class="sh-label">${esc(label)}</span><textarea class="sh-input" id="${id}" rows="${o.rows || 3}" ${o.disabled ? "disabled" : ""} placeholder="${esc(o.placeholder || "")}" oninput="${S.on((e) => fset(obj, key, e.target.value, o))}">${esc(obj[key] ?? "")}</textarea>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
    },
    sel: (obj, key, label, options, o = {}) => {
      const id = o.id || fid(o.prefix || "f", key);
      return `<label class="st-field"><span class="sh-label">${esc(label)}</span><select class="sh-select" id="${id}" ${o.disabled ? "disabled" : ""} onchange="${S.on((e) => fset(obj, key, e.target.value, { live: true, ...o }))}">${options
        .map((op) => { const v = Array.isArray(op) ? op[0] : op; const l = Array.isArray(op) ? op[1] : op; return `<option value="${esc(v)}" ${String(v) === String(obj[key] ?? "") ? "selected" : ""}>${esc(l)}</option>`; })
        .join("")}</select>${o.help ? `<small class="st-help">${o.help}</small>` : ""}</label>`;
    },
    chk: (obj, key, label, o = {}) => {
      const id = o.id || fid(o.prefix || "f", key);
      return `<label class="st-check" style="margin:4px 14px 8px 0"><input type="checkbox" id="${id}" ${o.disabled ? "disabled" : ""} ${obj[key] ? "checked" : ""} onchange="${S.on((e) => fset(obj, key, e.target.checked, { live: true, ...o }))}"/> <span>${esc(label)}</span></label>${o.help ? `<small class="st-help" style="display:block">${o.help}</small>` : ""}`;
    },
    sw: (on, onToggle, label) => `<label class="st-ops-row" style="gap:8px;cursor:pointer"><label class="st-switch"><input type="checkbox" ${on ? "checked" : ""} onchange="${S.on((e) => onToggle(e.target.checked))}"><span></span></label>${label ? `<span style="font-size:13px">${esc(label)}</span>` : ""}</label>`,
  };
  /* Working copies so editors survive re-renders. */
  const WORK = {};
  const work = (key, init) => {
    if (!WORK[key]) WORK[key] = init();
    return WORK[key];
  };
  const dropWork = (key) => { delete WORK[key]; };

  /* ───────── catalog helpers ───────── */
  const allVariants = () => products().flatMap((p) => (p.variants && p.variants.length ? p.variants : [{ sku: p.sku, title: "Default", price: p.salePrice || p.regularPrice, stockQuantity: 0 }]).map((v) => ({ p, v })));
  const findBySku = (sku) => allVariants().find((x) => x.v.sku === sku);
  const productImg = (p) => (p && p.media && p.media[0] && p.media[0].url) || "";
  const isPersonalizable = (p) => !!(p && p.personalizationConfig && (p.personalizationConfig.fields || []).length);

  /** Variant picker modal → onPick({p, v, qty}) */
  const pickVariant = (onPick, opts = {}) => {
    const render = (q) => {
      const qq = lc(q);
      return allVariants()
        .filter(({ p, v }) => !qq || lc(p.title + " " + v.title + " " + v.sku).includes(qq))
        .slice(0, 60)
        .map(({ p, v }) => `<button type="button" onclick="${S.on(() => { const qty = Math.max(1, num(document.getElementById("ops-vp-qty")?.value) || 1); S.closeModal(); onPick({ p, v, qty }); })}"><span><strong>${esc(p.title.slice(0, 70))}</strong><br><span class="st-ops-mini">${esc(v.title)} · ${esc(v.sku || "")}</span></span><span style="text-align:right;white-space:nowrap">${S.inr(opts.cost ? v.costPrice || 0 : v.price)}<br><span class="st-ops-mini">Stock ${num(v.stockQuantity)}</span></span></button>`)
        .join("") || `<div style="padding:12px" class="st-muted">No products match.</div>`;
    };
    S.modal({
      title: opts.title || "Add product",
      wide: true,
      body: `<div class="st-ops-row"><input class="sh-input" style="flex:1" id="ops-vp-q" placeholder="Search products, variants or SKU…" oninput="${S.on((e) => { document.getElementById("ops-vp-list").innerHTML = render(e.target.value); })}"/><label class="st-ops-row" style="gap:6px;font-size:12.5px">Qty <input id="ops-vp-qty" class="st-ops-small-input" type="number" min="1" value="1" style="width:70px"/></label></div><div class="st-ops-pick" id="ops-vp-list">${render("")}</div>`,
      actions: [{ label: "Close" }],
    });
  };

  /* ───────── ORDERS data layer ───────── */
  const orderMeta = () => S.get("orderMeta", {});
  const patchMeta = (no, fn) => {
    const all = orderMeta();
    const m = all[no] || {};
    fn(m);
    all[no] = m;
    S.set("orderMeta", all);
    return m;
  };
  const addTimeline = (no, title, extra) => patchMeta(no, (m) => { (m.timeline = m.timeline || []).push({ title, createdAt: now(), actor: "Owner", ...(extra || {}) }); });

  const normItem = (i) => {
    const qty = num(i.quantity ?? i.qty) || 1;
    const total = i.totalPrice != null ? num(i.totalPrice) : num(i.price) * qty;
    const pers = { ...(i.personalization || {}) };
    if (i.customName) pers.customName = i.customName;
    if (i.giftMessage) pers.giftMessage = i.giftMessage;
    Object.keys(pers).forEach((k) => { if (pers[k] == null || pers[k] === "") delete pers[k]; });
    return { title: i.productTitle || i.title || "Item", variant: i.variantTitle || i.variant || "", sku: i.sku || "", qty, price: i.price != null ? num(i.price) : r2(total / qty), total, personalization: pers, custom: !!i.custom };
  };
  const normOrder = (o, src) => {
    const m = orderMeta()[o.orderNumber] || {};
    const a = o.shippingAddress || o.address || {};
    const items = (o.items || []).map(normItem);
    const total = num(o.grandTotal ?? o.total);
    const rawPay = lc(o.paymentStatus || "pending");
    let pay = m.paymentStatus || (rawPay === "paid" ? "paid" : rawPay === "refunded" ? "refunded" : "pending");
    const refunds = m.refunds || [];
    const refunded = r2(refunds.reduce((s, r) => s + num(r.amount), 0));
    if (pay === "paid" && refunded > 0) pay = refunded >= total ? "refunded" : "partially refunded";
    const rawStatus = String(o.status || "").toUpperCase();
    let ful = m.fulfillment ? m.fulfillment.status : ["SHIPPED", "DELIVERED", "FULFILLED"].includes(rawStatus) ? "fulfilled" : "unfulfilled";
    const status = m.cancelled ? "cancelled" : m.archived ? "archived" : "open";
    const pm = String(o.paymentMethod || "").toUpperCase();
    return {
      orderNumber: o.orderNumber,
      invoiceNumber: o.invoiceNumber || "INV-" + o.orderNumber,
      createdAt: o.createdAt,
      source: src,
      sample: src === "sample",
      channel: o.channel || (src === "admin" ? "Draft order" : "Online store"),
      customer: { name: a.fullName || (o.customer && o.customer.name) || "Guest", email: o.guestEmail || (o.customer && o.customer.email) || "", phone: a.phone || (o.customer && o.customer.phone) || "" },
      items,
      itemCount: items.reduce((s, i) => s + i.qty, 0),
      personalised: items.some((i) => Object.keys(i.personalization).length),
      subtotal: num(o.subtotal),
      discount: num(o.discountTotal ?? o.discount),
      shipping: num(o.shippingTotal ?? o.shipping),
      tax: num(o.taxTotal ?? o.tax),
      total,
      refunded,
      refunds,
      paymentStatus: pay,
      paymentMethod: pm === "COD" ? "COD" : pm === "RAZORPAY" ? "Razorpay" : pm === "UPI" ? "UPI" : titleCase(pm || "Manual"),
      fulfillmentStatus: ful,
      fulfillment: m.fulfillment || null,
      status,
      rawStatus,
      address: a,
      interstate: o.isInterstateGst != null ? !!o.isInterstateGst : lc(a.state) !== "rajasthan",
      notes: m.notes != null ? m.notes : o.notes || "",
      tags: m.tags || o.tags || [],
      risk: m.risk || "",
      cancelled: m.cancelled || null,
      deliveryMethod: m.deliveryMethod || o.deliveryMethod || (pm === "COD" ? "Standard shipping (COD)" : "Standard shipping"),
      timeline: [...(o.timeline || []).map((t) => ({ title: t.title || titleCase(t.status), createdAt: t.createdAt, actor: t.actor === "SYSTEM" ? "System" : t.actor || "System" })), ...(m.timeline || [])].sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt)),
      raw: o,
    };
  };
  const getOrders = (opts = {}) => {
    const real = ((window.state && window.state.orders) || []).map((o) => normOrder(o, "store"));
    const admin = list("adminOrders").map((o) => normOrder(o, "admin"));
    const sample = opts.noSample ? [] : (D().seedOrders || []).map((o) => normOrder(o, "sample"));
    const seen = new Set();
    return [...admin, ...real, ...sample].filter((o) => (seen.has(o.orderNumber) ? false : seen.add(o.orderNumber))).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };
  const getOrder = (no) => getOrders().find((o) => o.orderNumber === no);
  const salesOrders = (opts) => getOrders(opts).filter((o) => o.status !== "cancelled");
  const netSales = (o) => o.total - o.refunded;

  /* ───────── orders: actions ───────── */
  const CARRIERS = ["Shiprocket", "Delhivery", "India Post", "Blue Dart", "DTDC", "Self-delivery"];
  const markFulfilled = (no, info) => {
    patchMeta(no, (m) => {
      m.fulfillment = { status: "fulfilled", carrier: (info && info.carrier) || "", tracking: (info && info.tracking) || "", at: now() };
      (m.timeline = m.timeline || []).push({ title: `Fulfilled${info && info.carrier ? " via " + info.carrier : ""}${info && info.tracking ? " · AWB " + info.tracking : ""}`, createdAt: now(), actor: "Owner" });
      if (info && info.notify) m.timeline.push({ title: "Shipping confirmation prepared for customer (static demo — no message delivered; connect an email/WhatsApp app in production)", createdAt: now(), actor: "System" });
    });
    const board = list("productionBoard");
    board.forEach((c) => { if (c.orderNumber === no) c.stage = "Shipped"; });
    saveList("productionBoard", board);
  };
  const restockSku = (sku, qty) => {
    const hit = findBySku(sku);
    if (!hit || !hit.v) return false;
    hit.v.stockQuantity = num(hit.v.stockQuantity) + num(qty);
    return true;
  };
  const sendToProduction = (o) => {
    const board = list("productionBoard");
    if (board.some((c) => c.orderNumber === o.orderNumber)) { S.toast("Already on the production board"); return; }
    board.unshift({ id: S.uid("job"), orderNumber: o.orderNumber, title: `${o.orderNumber} · ${o.customer.name}`, items: o.items.map((i) => `${i.qty}× ${i.title.slice(0, 50)} (${i.variant})${Object.keys(i.personalization).length ? " — " + Object.entries(i.personalization).map(([k, v]) => `${k}: ${v}`).join(", ") : ""}`).join("\n"), stage: "New", staff: "", due: "", proof: "", notes: "", createdAt: now() });
    saveList("productionBoard", board);
    addTimeline(o.orderNumber, "Sent to production queue");
    toastLog("Added to production queue", "Order sent to production", o.orderNumber);
  };
  const createReturnFor = (o) => {
    const r = { id: S.uid("ret"), number: "RET-" + String(list("returns").length + 1001), orderNumber: o.orderNumber, customer: o.customer.name, type: "return", reason: "Damaged in transit", status: "requested", items: o.items.map((i) => ({ title: i.title, variant: i.variant, sku: i.sku, qty: i.qty, selected: true })), refundAmount: o.total - o.refunded, restock: true, courier: "", awb: "", notes: "", createdAt: now(), history: [{ at: now(), text: "Return requested" }] };
    upsert("returns", r);
    addTimeline(o.orderNumber, "Return requested " + r.number);
    S.log("Return created", r.number);
    S.go("returns", { edit: r.id });
  };
  const riskOf = (o) => {
    if (o.risk) return { level: "Manual", text: o.risk };
    if (o.paymentMethod === "COD" && o.total >= 2000) return { level: "Medium", text: "High-value COD order — confirm by phone/WhatsApp before dispatch to reduce RTO." };
    if (o.paymentMethod === "COD") return { level: "Low", text: "COD order — standard address/phone confirmation recommended." };
    return { level: "Low", text: "Prepaid order. Payment captured by gateway." };
  };
  const payPill = (s) => S.pill(titleCase(s), s === "paid" ? "ok" : s === "pending" ? "warn" : s === "refunded" ? "muted" : "info");
  const fulPill = (s) => S.pill(titleCase(s), s === "fulfilled" ? "ok" : "warn");

  /* ───────── HOME ───────── */
  const verifiedApps = () => {
    const a = S.get("apps", null) || S.get("integrations", null) || {};
    const ints = D().integrations || [];
    return ints.filter((i) => { const v = Array.isArray(a) ? a.find((x) => x.key === i.key) : a[i.key]; return v && (v.status === "verified" || v.verified === true); }).length;
  };
  const lowStock = () => allVariants().filter(({ v }) => v.stockQuantity != null && num(v.stockQuantity) <= 5);
  const goPreset = (tab, idx) => { S.go(tab); setTimeout(() => S.t.apply(tab, "__preset" + idx), 0); };

  S.register("home", {
    title: "Home",
    render: () => {
      const real = salesOrders({ noSample: true });
      const sum = (arr) => arr.reduce((s, o) => s + netSales(o), 0);
      const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
      const today = real.filter((o) => new Date(o.createdAt) >= startToday);
      const d7 = real.filter((o) => new Date(o.createdAt) >= daysAgo(7));
      const d30 = real.filter((o) => new Date(o.createdAt) >= daysAgo(30));
      const aov = d30.length ? sum(d30) / d30.length : 0;
      const all = getOrders();
      const unful = all.filter((o) => o.status === "open" && o.fulfillmentStatus !== "fulfilled");
      const low = lowStock();
      const draftProducts = products().filter((p) => lc(p.status) === "draft");
      const comments = S.get("blogComments", []);
      const pendingComments = (Array.isArray(comments) ? comments : []).filter((c) => lc(c.status || "pending") === "pending");
      const ints = D().integrations || [];
      const notVerified = ints.length - verifiedApps();
      const openDrafts = list("draftOrders").filter((d) => d.status !== "completed");
      const pendingReturns = list("returns").filter((r) => ["requested", "approved", "received"].includes(r.status));
      const todo = [
        [unful.length, "orders to fulfil", "Fulfil orders", () => goPreset("orders", 0)],
        [low.length, "variants low on stock (≤5)", "Review inventory", () => S.go("inventory")],
        [draftProducts.length, "draft products not yet published", "Review drafts", () => S.go("products")],
        [pendingComments.length, "blog comments awaiting moderation", "Moderate", () => S.go("comments")],
        [notVerified, "apps not verified", "Connect apps", () => S.go("apps")],
        [openDrafts.length, "open draft orders", "View drafts", () => S.go("drafts")],
        [pendingReturns.length, "returns in progress", "View returns", () => S.go("returns")],
      ];
      const missingSeo = products().filter((p) => !p.seoTitle || !p.seoDescription);
      const emptyCols = (D().collections || []).filter((c) => !(c.productSlugs || []).length);
      const noAlt = products().filter((p) => (p.media || []).some((m) => !m.alt));
      const noReviews = products().filter((p) => !(p.reviews || []).length);
      const recs = [
        missingSeo.length && [`${missingSeo.length} products are missing an SEO title or meta description`, "Fix SEO", () => S.go("seo")],
        emptyCols.length && [`${emptyCols.length} collections have no products`, "Open collections", () => S.go("collections")],
        noAlt.length && [`${noAlt.length} products have images without alt text`, "Open products", () => S.go("products")],
        noReviews.length && [`${noReviews.length} products have no reviews yet — turn on a post-purchase review request`, "Set up automation", () => S.go("automations")],
        !list("discounts").length && !(D().discounts || []).some((d) => d.isAutomatic) && ["No automatic discount is active", "Create discount", () => S.go("discounts", { edit: "new" })],
      ].filter(Boolean);
      const activity = S.get("activity", []).slice(0, 8);
      const recent24 = real.filter((o) => new Date(o.createdAt) >= daysAgo(1));
      const abandoned = list("abandonedCheckouts").filter((a) => !a.recovered);
      const notes = [
        recent24.length && [`${recent24.length} new storefront order${recent24.length > 1 ? "s" : ""} in the last 24 hours`, "info"],
        low.length && [`${low.length} variants are at or below 5 units`, "warn"],
        abandoned.length && [`${abandoned.length} abandoned checkouts to recover`, "warn"],
        notVerified && [`${notVerified} of ${ints.length} apps are not verified — analytics, payments and messaging run in demo mode`, "info"],
        pendingReturns.length && [`${pendingReturns.length} returns need action`, "warn"],
      ].filter(Boolean);
      const ic0 = window.ic || (() => "");
      const qa = [
        ["tag", "Add product", () => S.go("products", { edit: "new" })],
        ["orders", "Create draft order", () => S.go("drafts", { edit: "new" })],
        ["edit", "Write blog post", () => S.go("blogs", { edit: "new" })],
        ["layout", "Customize theme", () => S.go("theme-editor")],
        ["grid", "Connect apps", () => S.go("apps")],
        ["percent", "Create discount", () => S.go("discounts", { edit: "new" })],
      ];
      const body = `
        <div class="sh-kpi-strip st-ops-kpis" style="margin-bottom:14px">
          ${kpi("Sales today", S.inr(sum(today)), `${today.length} orders`)}
          ${kpi("Sales · 7 days", S.inr(sum(d7)), `${d7.length} orders`)}
          ${kpi("Sales · 30 days", S.inr(sum(d30)), `${d30.length} orders`)}
          ${kpi("Average order value", S.inr(aov), "30 days")}
          ${kpi("Conversion rate", `<button class="st-btn-plain" style="font-size:13px" onclick="${S.on(() => S.go("apps"))}">Connect analytics →</button>`, "Needs GA4 sessions")}
        </div>
        ${real.length ? "" : `<div class="st-notice st-notice-info">No storefront orders have been placed in this browser yet. KPIs use real checkout orders only; the 2 Sample orders in Orders are excluded.</div>`}
        <div class="st-layout">
          <div>
            ${S.card("Things to do", todo.map(([n, label, cta, run]) => `<div class="st-ops-todo"><span><b>${n}</b>${esc(label)}</span>${n ? `<button class="sh-btn" onclick="${S.on(run)}">${esc(cta)}</button>` : `<span class="st-muted">All clear</span>`}</div>`).join(""))}
            ${S.card("Quick actions", `<div class="st-ops-qa">${qa.map(([icName, l, run]) => `<button onclick="${S.on(run)}">${ic0(icName, 13)} ${esc(l)}</button>`).join("")}</div>`)}
            ${S.card("Business recommendations", recs.length ? recs.map(([t, cta, run]) => `<div class="st-ops-todo"><span>${esc(t)}</span><button class="sh-btn" onclick="${S.on(run)}">${esc(cta)}</button></div>`).join("") : empty("Nothing to recommend right now", "Your catalog passes the basic checks."))}
            ${S.card("Recent activity", activity.length ? `<ul class="st-ops-tl">${activity.map((a) => `<li>${esc(a.action)}${a.detail ? ` — <span class="st-muted">${esc(String(a.detail).slice(0, 90))}</span>` : ""}<small>${S.date(a.at)}</small></li>`).join("")}</ul>` : empty("No activity yet", "Actions you take in Studio appear here."))}
          </div>
          <div>
            ${S.card("Live store", `<a class="st-ops-hero" href="#/" title="Open the online store"><img src="./brand/hero-desktop.jpg" width="640" height="190" alt="Uphariq storefront hero banner" loading="eager"/><span>● Live · View store ↗</span></a><div class="st-ops-between" style="margin-top:10px"><span class="st-muted">uphariq.com</span><span class="st-ops-row"><a class="sh-btn" href="#/">View store</a><button class="sh-btn" onclick="${S.on(() => S.go("theme-editor"))}">Customize</button></span></div>`)}
            ${S.card("Notifications", notes.length ? `<div class="st-list">${notes.map(([t, tone]) => `<div class="st-list-row"><span>${esc(t)}</span>${S.pill(tone === "warn" ? "Action" : "Info", tone)}</div>`).join("")}</div>` : empty("You're all caught up", ""))}
            ${S.card("Store snapshot", `<dl class="st-kv"><dt>Products</dt><dd>${products().length}</dd><dt>Collections</dt><dd>${(D().collections || []).length}</dd><dt>Customers</dt><dd>${customersAll().length}</dd><dt>Orders (incl. Sample)</dt><dd>${all.length}</dd><dt>Blog posts</dt><dd>${(D().blogs || []).length}</dd></dl>`)}
          </div>
        </div>`;
      return S.page({ title: "Home", subtitle: "Good to see you. Here's what's happening with Uphariq.", actions: `<a class="sh-btn" href="#/">View store ↗</a>`, body });
    },
  });

  /* ───────── ORDERS list + detail ───────── */
  const orderPreview = (o) => S.modal({ title: o.orderNumber, wide: true, body: `${o.sample ? `<p>${sampleTag()}</p>` : ""}<table class="sh-table st-ops-items"><tr><th>Item</th><th>Qty</th><th>Total</th></tr>${o.items.map((i) => `<tr><td>${esc(i.title)}<div class="st-muted">${esc(i.variant)}</div></td><td>${i.qty}</td><td>${S.inr(i.total)}</td></tr>`).join("")}</table><p style="margin-top:10px"><strong>Total ${S.inr(o.total)}</strong> · ${payPill(o.paymentStatus)} ${fulPill(o.fulfillmentStatus)}</p>`, actions: [{ label: "Close" }, { label: "Open order", kind: "primary", run: () => S.go("orders", { edit: o.orderNumber }) }] });

  const ordersList = () => {
    const rows = getOrders();
    const table = S.table({
      id: "orders",
      noun: "orders",
      rows,
      rowKey: (o) => o.orderNumber,
      columns: [
        { key: "orderNumber", label: "Order", render: (o) => `<strong>${esc(o.orderNumber)}</strong> ${o.sample ? sampleTag() : ""}${o.status !== "open" ? " " + S.pill(titleCase(o.status)) : ""}` },
        { key: "createdAt", label: "Date", render: (o) => esc(S.date(o.createdAt)), sort: (o) => new Date(o.createdAt).getTime(), text: (o) => o.createdAt },
        { key: "customer", label: "Customer", render: (o) => `${esc(o.customer.name)}<div class="st-muted">${esc(o.customer.email)}</div>`, text: (o) => o.customer.name, sort: (o) => o.customer.name },
        { key: "channel", label: "Channel" },
        { key: "total", label: "Total", render: (o) => S.inr(o.total), sort: (o) => o.total, text: (o) => o.total },
        { key: "paymentStatus", label: "Payment", render: (o) => payPill(o.paymentStatus), text: (o) => o.paymentStatus },
        { key: "fulfillmentStatus", label: "Fulfilment", render: (o) => fulPill(o.fulfillmentStatus), text: (o) => o.fulfillmentStatus },
        { key: "itemCount", label: "Items", sort: (o) => o.itemCount },
        { key: "tags", label: "Tags", render: (o) => o.tags.map((t) => `<span class="st-chip">${esc(t)}</span>`).join(" "), text: (o) => o.tags.join(", ") },
        { key: "deliveryMethod", label: "Delivery method" },
        { key: "paymentMethod", label: "Payment method", hidden: true },
      ],
      filters: [
        { key: "payment", label: "Payment", options: [["paid", "Paid"], ["pending", "Pending"], ["partially refunded", "Partially refunded"], ["refunded", "Refunded"]], test: (o, v) => o.paymentStatus === v },
        { key: "fulfilment", label: "Fulfilment", options: [["unfulfilled", "Unfulfilled"], ["fulfilled", "Fulfilled"]], test: (o, v) => o.fulfillmentStatus === v },
        { key: "status", label: "Status", options: [["open", "Open"], ["archived", "Archived"], ["cancelled", "Cancelled"]], test: (o, v) => o.status === v },
        { key: "method", label: "Method", options: [["COD", "COD"], ["UPI", "UPI"], ["Razorpay", "Razorpay"], ["Manual", "Manual"]], test: (o, v) => o.paymentMethod === v },
        { key: "pers", label: "Personalised", options: [["yes", "Yes"], ["no", "No"]], test: (o, v) => (v === "yes") === o.personalised },
        { key: "source", label: "Source", options: [["store", "Storefront (this browser)"], ["admin", "Draft order"], ["sample", "Sample"]], test: (o, v) => o.source === v },
      ],
      search: (o) => [o.orderNumber, o.customer.name, o.customer.email, o.customer.phone, o.tags.join(" "), o.items.map((i) => i.title + " " + i.sku).join(" ")].join(" "),
      presetViews: [
        { name: "Unfulfilled", filters: { fulfilment: "unfulfilled", status: "open" } },
        { name: "Unpaid", filters: { payment: "pending" } },
        { name: "COD", filters: { method: "COD" } },
        { name: "Personalised items", filters: { pers: "yes" } },
      ],
      bulkActions: [
        { label: "Mark as fulfilled", run: (rs) => { rs.forEach((o) => markFulfilled(o.orderNumber, {})); S.t.clearSel("orders"); toastLog(`${rs.length} orders marked fulfilled`, "Orders fulfilled", rs.map((o) => o.orderNumber).join(", ")); } },
        { label: "Add tag", run: (rs) => S.ask("Add tag", "Tag", "", (t) => { rs.forEach((o) => patchMeta(o.orderNumber, (m) => { m.tags = [...new Set([...(m.tags || o.tags), t])]; })); S.rerender(); S.toast("Tag added"); }) },
        { label: "Archive", run: (rs) => { rs.forEach((o) => patchMeta(o.orderNumber, (m) => { m.archived = true; })); S.t.clearSel("orders"); S.toast(`${rs.length} archived`); } },
        { label: "Print packing slips", run: (rs) => { S.set("packingSlipQueue", rs.map((o) => o.orderNumber)); S.go("shipping-docs", { orders: rs.map((o) => o.orderNumber).join(",") }); } },
        { label: "Send to production", run: (rs) => { rs.forEach(sendToProduction); S.rerender(); } },
      ],
      rowActions: (o) => [
        { label: "Open", run: () => S.go("orders", { edit: o.orderNumber }) },
        { label: "Mark as fulfilled", run: () => { markFulfilled(o.orderNumber, {}); S.rerender(); } },
        { label: "Send to production", run: () => { sendToProduction(o); S.rerender(); } },
        { label: o.status === "archived" ? "Unarchive" : "Archive", run: () => { patchMeta(o.orderNumber, (m) => { m.archived = o.status !== "archived"; }); S.rerender(); } },
      ],
      onOpen: (o) => S.go("orders", { edit: o.orderNumber }),
      preview: orderPreview,
      emptyText: "No orders match these conditions",
      exportName: "uphariq-orders",
    });
    const hasReal = rows.some((o) => !o.sample);
    return S.page({
      title: "Orders",
      subtitle: `${rows.length} orders${rows.some((o) => o.sample) ? " · includes Sample orders" : ""}`,
      actions: `${S.btn("Export", "Studio.t.exportCsv('orders')")}${S.btn("Create order", S.on(() => S.go("drafts", { edit: "new" })), "primary")}`,
      body: `${hasReal ? "" : `<div class="st-notice st-notice-info">Orders placed through the storefront checkout in this browser appear here automatically. Rows labelled <b>Sample</b> are demonstration data.</div>`}${table}`,
    });
  };

  const orderDetail = (no) => {
    const o = getOrder(no);
    if (!o) return S.page({ title: "Order not found", back: "orders", body: S.card("", empty("This order doesn't exist", "It may have been placed in another browser.", S.btn("Back to orders", S.on(() => S.go("orders"))))) });
    const keys = getOrders().map((x) => x.orderNumber);
    const paid = o.paymentStatus === "paid" || o.paymentStatus === "partially refunded";
    const refundable = r2(o.total - o.refunded);
    const risk = riskOf(o);
    const onBoard = list("productionBoard").find((c) => c.orderNumber === no);
    const ret = list("returns").filter((r) => r.orderNumber === no);
    const commentId = "ops-order-comment";
    const refund = () => {
      if (!paid || refundable <= 0) return S.toast("Nothing left to refund");
      S.modal({
        title: "Refund " + no,
        body: `<label class="st-field"><span class="sh-label">Amount (max ${S.inr(refundable)})</span><input class="sh-input" id="ops-rf-amt" type="number" step="0.01" min="0" max="${refundable}" value="${refundable}"/></label>
          <label class="st-field"><span class="sh-label">Reason</span><select class="sh-select" id="ops-rf-reason"><option>Customer request</option><option>Damaged in transit</option><option>Wrong item / print error</option><option>Order cancelled</option><option>RTO — returned to origin</option><option>Other</option></select></label>
          <label class="st-check"><input type="checkbox" id="ops-rf-restock" checked/> <span>Restock items (adds quantities back to inventory)</span></label>
          <p class="st-muted" style="margin-top:8px">In production the refund is issued through Razorpay. In this static demo it is recorded only.</p>`,
        actions: [{ label: "Cancel" }, { label: "Refund", kind: "danger", run: () => {
          const amt = r2(document.getElementById("ops-rf-amt").value);
          if (!(amt > 0) || amt > refundable + 0.001) { S.toast(`Enter an amount between ₹0.01 and ${S.inr(refundable)}`); return false; }
          const restock = document.getElementById("ops-rf-restock").checked;
          const reason = document.getElementById("ops-rf-reason").value;
          let restocked = 0;
          if (restock) { o.items.forEach((i) => { if (restockSku(i.sku, i.qty)) restocked += i.qty; }); if (restocked) S.persistCatalog(); }
          patchMeta(no, (m) => { (m.refunds = m.refunds || []).push({ id: S.uid("rf"), amount: amt, reason, restock, restocked, at: now() }); (m.timeline = m.timeline || []).push({ title: `Refunded ${S.inr(amt)} — ${reason}${restocked ? ` · ${restocked} items restocked` : ""}`, createdAt: now(), actor: "Owner" }); });
          toastLog("Refund recorded", "Order refunded", `${no} ${S.inr(amt)}`);
          S.rerender();
        } }],
      });
    };
    const fulfil = () => S.modal({
      title: "Fulfil items",
      body: `<p class="st-muted" style="margin-bottom:10px">${o.itemCount} items · ship to ${esc(o.address.city || "")}${o.address.state ? ", " + esc(o.address.state) : ""}</p>
        <label class="st-field"><span class="sh-label">Carrier</span><select class="sh-select" id="ops-ff-carrier">${CARRIERS.map((c) => `<option>${c}</option>`).join("")}</select></label>
        <label class="st-field"><span class="sh-label">Tracking number (AWB)</span><input class="sh-input" id="ops-ff-awb" placeholder="e.g. 1490811234567"/></label>
        <label class="st-check"><input type="checkbox" id="ops-ff-notify" checked/> <span>Notify customer</span></label>`,
      actions: [{ label: "Cancel" }, { label: "Fulfil", kind: "primary", run: () => { markFulfilled(no, { carrier: document.getElementById("ops-ff-carrier").value, tracking: document.getElementById("ops-ff-awb").value.trim(), notify: document.getElementById("ops-ff-notify").checked }); toastLog("Order fulfilled", "Order fulfilled", no); S.rerender(); } }],
    });
    const cancel = () => S.modal({
      title: "Cancel order " + no,
      body: `<p style="font-size:13px;margin-bottom:10px">Cancelling stops fulfilment. Refund any captured payment separately.</p><label class="st-field"><span class="sh-label">Reason</span><select class="sh-select" id="ops-cn-reason"><option>Customer changed mind</option><option>Fraudulent / unverifiable</option><option>Out of stock</option><option>Address not serviceable</option><option>Other</option></select></label>`,
      actions: [{ label: "Keep order" }, { label: "Cancel order", kind: "danger", run: () => { const reason = document.getElementById("ops-cn-reason").value; patchMeta(no, (m) => { m.cancelled = { reason, at: now() }; (m.timeline = m.timeline || []).push({ title: "Order cancelled — " + reason, createdAt: now(), actor: "Owner" }); }); toastLog("Order cancelled", "Order cancelled", no); S.rerender(); } }],
    });
    const itemsHtml = `<table class="sh-table st-ops-items"><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th style="text-align:right">Total</th></tr></thead><tbody>${o.items
      .map((i) => {
        const hit = findBySku(i.sku);
        const img = hit ? hit.v.imageUrl || productImg(hit.p) : "";
        return `<tr><td><div class="st-ops-row" style="align-items:flex-start;flex-wrap:nowrap">${img ? `<img class="sh-thumb" src="${esc(img)}" width="40" height="40" alt="" style="object-fit:cover"/>` : ""}<div><strong>${esc(i.title)}</strong><div class="st-muted">${esc(i.variant)}${i.sku ? " · " + esc(i.sku) : ""}</div>${Object.keys(i.personalization).length ? Object.entries(i.personalization).map(([k, v]) => `<div class="st-ops-pers">${(window.ic || (() => ""))("sparkles", 12)} ${esc(titleCase(k.replace(/([A-Z])/g, " $1")))}: ${esc(v)}</div>`).join(" ") : ""}</div></div></td><td>${S.inr(i.price)}</td><td>${i.qty}</td><td style="text-align:right">${S.inr(i.total)}</td></tr>`;
      })
      .join("")}</tbody></table>`;
    const main = `
      ${o.sample ? `<div class="st-notice st-notice-info">Sample order — demonstration data shipped with the static demo.</div>` : ""}
      ${o.cancelled ? `<div class="st-notice st-notice-err">Cancelled ${S.date(o.cancelled.at)} — ${esc(o.cancelled.reason)}</div>` : ""}
      ${S.card(`${titleCase(o.fulfillmentStatus)} (${o.itemCount})`, `${itemsHtml}${o.fulfillment && o.fulfillment.status === "fulfilled" ? `<div class="st-notice st-notice-live" style="margin-top:10px">Fulfilled ${S.date(o.fulfillment.at)}${o.fulfillment.carrier ? " · " + esc(o.fulfillment.carrier) : ""}${o.fulfillment.tracking ? " · AWB " + esc(o.fulfillment.tracking) : ""}</div>` : ""}<div class="st-ops-row" style="justify-content:flex-end;margin-top:10px">${onBoard ? S.pill("Production: " + onBoard.stage, "info") : S.btn("Send to production", S.on(() => { sendToProduction(o); S.rerender(); }))}${o.fulfillmentStatus !== "fulfilled" && !o.cancelled ? S.btn("Fulfil items", S.on(fulfil), "primary") : ""}</div>`, fulPill(o.fulfillmentStatus))}
      ${S.card("Payment", `<table class="st-ops-sum"><tr><td>Subtotal</td><td>${o.itemCount} items</td><td>${S.inr(o.subtotal)}</td></tr><tr><td>Discount</td><td></td><td>−${S.inr(o.discount)}</td></tr><tr><td>Shipping</td><td>${esc(o.deliveryMethod)}</td><td>${S.inr(o.shipping)}</td></tr><tr><td>GST (included)</td><td>${o.interstate ? "IGST" : "CGST + SGST"}</td><td>${S.inr(o.tax)}</td></tr><tr class="tot"><td>Total</td><td></td><td>${S.inr(o.total)}</td></tr><tr><td>${paid || o.paymentStatus === "refunded" ? "Paid by customer" : "Balance due"}</td><td>${esc(o.paymentMethod)}</td><td>${S.inr(o.total)}</td></tr>${o.refunded ? `<tr><td>Refunded</td><td></td><td>−${S.inr(o.refunded)}</td></tr><tr class="tot"><td>Net payment</td><td></td><td>${S.inr(o.total - o.refunded)}</td></tr>` : ""}</table>
        <div class="st-ops-row" style="justify-content:flex-end;margin-top:10px">${o.paymentStatus === "pending" && !o.cancelled ? S.btn("Mark as paid", S.on(() => { patchMeta(no, (m) => { m.paymentStatus = "paid"; (m.timeline = m.timeline || []).push({ title: `Payment of ${S.inr(o.total)} marked as received (${o.paymentMethod})`, createdAt: now(), actor: "Owner" }); }); toastLog("Marked as paid", "Order marked paid", no); S.rerender(); }), "primary") : ""}${paid && refundable > 0 ? S.btn("Refund", S.on(refund)) : ""}</div>`, payPill(o.paymentStatus))}
      ${o.refunds.length ? S.card("Refunds", `<table class="sh-table"><tr><th>Date</th><th>Amount</th><th>Reason</th><th>Restocked</th></tr>${o.refunds.map((r) => `<tr><td>${S.date(r.at)}</td><td>${S.inr(r.amount)}</td><td>${esc(r.reason)}</td><td>${r.restock ? (r.restocked || 0) + " items" : "No"}</td></tr>`).join("")}</table>`) : ""}
      ${ret.length ? S.card("Returns", ret.map((r) => `<div class="st-list-row"><button class="st-btn-plain" onclick="${S.on(() => S.go("returns", { edit: r.id }))}">${esc(r.number)}</button>${S.pill(titleCase(r.status))}</div>`).join("")) : ""}
      ${S.card("Timeline", `<div class="st-ops-row" style="margin-bottom:12px;flex-wrap:nowrap"><input class="sh-input" id="${commentId}" placeholder="Leave a comment…" style="flex:1"/>${S.btn("Post", S.on(() => { const v = (document.getElementById(commentId).value || "").trim(); if (!v) return; addTimeline(no, "Note: " + v); S.rerender(); }), "primary")}</div><ul class="st-ops-tl">${o.timeline.map((t) => `<li>${esc(window.stripLeadEmoji ? window.stripLeadEmoji(t.title) : t.title)}<small>${S.date(t.createdAt)} · ${esc(t.actor || "")}</small></li>`).join("") || "<li>No events yet</li>"}</ul>`)}`;
    const a = o.address;
    const side = `
      ${S.card("Notes", `<textarea class="sh-input" id="ops-order-notes" rows="3" placeholder="No notes from customer">${esc(o.notes)}</textarea><div style="margin-top:8px;text-align:right">${S.btn("Save note", S.on(() => { patchMeta(no, (m) => { m.notes = document.getElementById("ops-order-notes").value; }); S.toast("Note saved"); }))}</div>`)}
      ${S.card("Customer", `<div><button class="st-btn-plain" onclick="${S.on(() => S.go("customers", { edit: o.customer.email || o.customer.name }))}"><strong>${esc(o.customer.name)}</strong></button></div><div class="st-muted">${customerOrders(o.customer.email).length} orders</div><h4 style="font-size:12.5px;margin:10px 0 4px">Contact</h4><div>${o.customer.email ? `<a href="mailto:${esc(o.customer.email)}">${esc(o.customer.email)}</a>` : "No email"}</div><div>${esc(o.customer.phone || "No phone")}</div>${o.customer.phone ? `<a class="st-btn-plain" target="_blank" rel="noopener" href="https://wa.me/${esc(String(o.customer.phone).replace(/\D/g, ""))}">WhatsApp ↗</a>` : ""}`)}
      ${S.card("Shipping address", `<div style="font-size:13px;line-height:1.6">${esc(a.fullName || "")}<br>${esc(a.line1 || "")}${a.line2 ? "<br>" + esc(a.line2) : ""}<br>${esc(a.city || "")} ${esc(a.postalCode || "")}<br>${esc(a.state || "")}, ${esc(a.country || "India")}</div>${S.btn("Copy address", S.on(() => S.copy([a.fullName, a.line1, a.line2, a.city + " " + (a.postalCode || ""), a.state, a.country || "India", a.phone].filter(Boolean).join("\n"))), "plain")}`)}
      ${S.card("Tags", `<div class="st-ops-row">${o.tags.map((t) => `<span class="st-chip">${esc(t)} <button aria-label="Remove tag" onclick="${S.on(() => { patchMeta(no, (m) => { m.tags = o.tags.filter((x) => x !== t); }); S.rerender(); })}">×</button></span>`).join("") || `<span class="st-muted">No tags</span>`}</div><div style="margin-top:8px">${S.btn("Add tag", S.on(() => S.ask("Add tag", "Tag", "", (t) => { patchMeta(no, (m) => { m.tags = [...new Set([...o.tags, t])]; }); S.rerender(); })))}</div>`)}
      ${S.card("Order risk", `<p style="font-size:13px"><strong>${esc(risk.level)}</strong> — ${esc(risk.text)}</p><div style="margin-top:8px">${S.btn("Edit risk note", S.on(() => S.ask("Risk note", "Note (leave as-is to keep)", o.risk || "", (v) => { patchMeta(no, (m) => { m.risk = v; }); S.rerender(); })), "plain")}</div>`)}`;
    const more = S.more([
      { label: "Print packing slip", run: () => { S.set("packingSlipQueue", [no]); S.go("shipping-docs", { orders: no }); } },
      { label: "Create return / RTO", run: () => createReturnFor(o) },
      { label: "Send to production", run: () => { sendToProduction(o); S.rerender(); } },
      { label: o.status === "archived" ? "Unarchive" : "Archive", run: () => { patchMeta(no, (m) => { m.archived = o.status !== "archived"; }); S.rerender(); } },
      ...(o.cancelled ? [] : [{ label: "Cancel order", danger: true, run: cancel }]),
    ]);
    return S.page({
      title: o.orderNumber,
      back: "orders",
      badges: `${payPill(o.paymentStatus)} ${fulPill(o.fulfillmentStatus)} ${o.sample ? sampleTag() : ""}`,
      subtitle: `${esc(S.date(o.createdAt))} · ${esc(o.channel)}`,
      actions: `${S.btn("Refund", S.on(refund))}${S.btn("Return", S.on(() => createReturnFor(o)))}${more}${S.prevNext("orders", keys, no, "edit")}`,
      body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>`,
    });
  };
  S.register("orders", { title: "Orders", render: () => (S.param("edit") ? orderDetail(S.param("edit")) : ordersList()) });

  /* ───────── DRAFT ORDERS ───────── */
  const GST = 12;
  const FLAT_SHIP = 79;
  const draftTotals = (d) => {
    const lines = (d.items || []).map((i) => {
      let price = num(i.price);
      if (!i.custom && !d.lockPrices) { const hit = findBySku(i.sku); if (hit) price = num(hit.v.price); }
      return { ...i, price, total: r2(price * num(i.qty)) };
    });
    const subtotal = r2(lines.reduce((s, l) => s + l.total, 0));
    const ds = d.discount || {};
    let discount = 0;
    if (ds.type === "fixed") discount = Math.min(subtotal, num(ds.value));
    if (ds.type === "percent") discount = (subtotal * Math.min(100, num(ds.value))) / 100;
    discount = r2(discount);
    const sh = d.shipping || {};
    const shipping = sh.type === "flat" ? FLAT_SHIP : sh.type === "custom" ? num(sh.amount) : 0;
    const taxableSub = lines.filter((l) => l.taxable !== false).reduce((s, l) => s + l.total, 0);
    const taxBase = subtotal ? taxableSub * (1 - discount / subtotal) : 0;
    const tax = r2((taxBase * GST) / (100 + GST));
    return { lines, subtotal, discount, shipping, tax, total: r2(subtotal - discount + shipping) };
  };
  const draftStatusPill = (s) => S.pill(titleCase(s), s === "completed" ? "ok" : s === "invoice sent" ? "info" : "warn");
  const paymentLink = (d) => `${S.SITE}/checkout/draft/${d.id}`;
  const newDraft = () => ({ id: S.uid("draft"), number: "#D" + (1001 + list("draftOrders").length), status: "open", items: [], customer: { name: "", email: "", phone: "", line1: "", city: "", state: "Rajasthan", postalCode: "" }, discount: { type: "none", value: 0, reason: "" }, shipping: { type: "free", amount: 0 }, notes: "", tags: "", lockPrices: false, createdAt: now(), history: [], __new: true });

  const convertDraft = (id) => {
    const stored = list("draftOrders").find((x) => x.id === id);
    if (!stored) { S.toast("Save the draft first"); return false; }
    if (stored.status === "completed" || stored.orderNumber) { S.toast(`Already converted to ${stored.orderNumber || "an order"} — a draft can only be converted once.`); return false; }
    if (!(stored.items || []).length) { S.toast("Add at least one item"); return false; }
    const t = draftTotals(stored);
    const admin = list("adminOrders");
    const orderNumber = "UPH-" + new Date().getFullYear() + "-D" + String(5001 + admin.length);
    const c = stored.customer || {};
    const order = {
      orderNumber, invoiceNumber: "INV-" + orderNumber, guestEmail: c.email || "", status: "CONFIRMED", paymentMethod: "MANUAL", paymentStatus: "PAID", channel: "Draft order",
      subtotal: t.subtotal, discountTotal: t.discount, shippingTotal: t.shipping, taxTotal: t.tax, grandTotal: t.total, isInterstateGst: lc(c.state) !== "rajasthan",
      shippingAddress: { fullName: c.name || "Customer", phone: c.phone || "", line1: c.line1 || "", city: c.city || "", state: c.state || "", postalCode: c.postalCode || "", country: "India" },
      createdAt: now(), notes: stored.notes || "", tags: String(stored.tags || "").split(",").map((x) => x.trim()).filter(Boolean), draftId: stored.id,
      items: t.lines.map((l) => ({ productTitle: l.title, variantTitle: l.variant || (l.custom ? "Custom item" : ""), sku: l.sku || "", quantity: num(l.qty), price: l.price, totalPrice: l.total, personalization: l.personalization || {}, custom: !!l.custom })),
      timeline: [{ status: "CONFIRMED", title: `Created from draft order ${stored.number}`, createdAt: now(), actor: "Owner" }, { status: "PAID", title: `Payment of ${S.inr(t.total)} marked as received`, createdAt: now(), actor: "Owner" }],
    };
    admin.unshift(order);
    saveList("adminOrders", admin);
    let stockChanged = false;
    t.lines.forEach((l) => { if (!l.custom) { const hit = findBySku(l.sku); if (hit && hit.v.stockQuantity != null) { hit.v.stockQuantity = Math.max(0, num(hit.v.stockQuantity) - num(l.qty)); stockChanged = true; } } });
    if (stockChanged) S.persistCatalog();
    stored.status = "completed";
    stored.orderNumber = orderNumber;
    stored.completedAt = now();
    stored.items = t.lines.map((l) => ({ ...l }));
    stored.lockPrices = true;
    (stored.history = stored.history || []).push({ at: now(), text: "Marked as paid and converted to " + orderNumber });
    upsert("draftOrders", stored);
    dropWork("draft:" + id);
    toastLog(`Order ${orderNumber} created`, "Draft converted to order", `${stored.number} → ${orderNumber}`);
    return orderNumber;
  };

  const pickCustomer = (onPick) => {
    const render = (q) => customersAll().filter((c) => !q || lc(c.name + " " + c.email + " " + c.phone).includes(lc(q))).slice(0, 40).map((c) => `<button type="button" onclick="${S.on(() => { S.closeModal(); onPick(c); })}"><span><strong>${esc(c.name)}</strong> ${c.sample ? sampleTag() : ""}<br><span class="st-ops-mini">${esc(c.email)} ${esc(c.phone)}</span></span><span class="st-ops-mini">${c.orders} orders</span></button>`).join("") || `<div style="padding:12px" class="st-muted">No customers found.</div>`;
    S.modal({ title: "Select customer", wide: true, body: `<input class="sh-input" id="ops-cp-q" placeholder="Search customers…" oninput="${S.on((e) => { document.getElementById("ops-cp-list").innerHTML = render(e.target.value); })}"/><div class="st-ops-pick" id="ops-cp-list">${render("")}</div>`, actions: [{ label: "Close" }] });
  };

  const draftEditor = (id) => {
    const isNew = id === "new";
    const d = work("draft:" + id, () => (isNew ? newDraft() : S.clone(list("draftOrders").find((x) => x.id === id))));
    if (!d) return S.page({ title: "Draft not found", back: "drafts", body: S.card("", empty("This draft order doesn't exist", "")) });
    const ro = d.status === "completed";
    const t = draftTotals(d);
    const save = () => {
      if (ro) return;
      const out = S.clone(d);
      delete out.__new;
      out.updatedAt = now();
      upsert("draftOrders", out);
      d.__new = false;
      S.log(isNew ? "Draft order created" : "Draft order saved", out.number);
      S.toast("Draft order saved");
      if (isNew) { WORK["draft:" + out.id] = d; dropWork("draft:new"); S.ui.params = { edit: out.id }; }
      setTimeout(S.rerender, 0);
    };
    const discard = () => { dropWork("draft:" + id); if (isNew) S.go("drafts"); else S.rerender(); };
    if (!ro) S.editor({ save, discard });
    const touch = () => { S.markDirty(); S.rerender(); };
    const addCatalog = () => pickVariant(({ p, v, qty }) => {
      const ex = d.items.find((i) => !i.custom && i.sku === v.sku);
      if (ex) ex.qty = num(ex.qty) + qty;
      else d.items.push({ key: S.uid("li"), sku: v.sku, slug: p.slug, title: p.title, variant: v.title, price: num(v.price), qty, taxable: true, custom: false });
      touch();
    });
    const addCustom = () => S.modal({
      title: "Add custom item",
      body: `<label class="st-field"><span class="sh-label">Item name</span><input class="sh-input" id="ops-ci-t" placeholder="e.g. Custom 24x36 family portrait"/></label><div class="st-grid-2"><label class="st-field"><span class="sh-label">Price (₹, GST incl.)</span><input class="sh-input" id="ops-ci-p" type="number" min="0" step="0.01"/></label><label class="st-field"><span class="sh-label">Quantity</span><input class="sh-input" id="ops-ci-q" type="number" min="1" value="1"/></label></div><label class="st-check"><input type="checkbox" id="ops-ci-tx" checked/> <span>Item is taxable (GST ${GST}%)</span></label>`,
      actions: [{ label: "Cancel" }, { label: "Add item", kind: "primary", run: () => {
        const title = document.getElementById("ops-ci-t").value.trim();
        const price = num(document.getElementById("ops-ci-p").value);
        if (!title || !(price >= 0)) { S.toast("Enter a name and price"); return false; }
        d.items.push({ key: S.uid("li"), sku: "", title, variant: "Custom item", price, qty: Math.max(1, num(document.getElementById("ops-ci-q").value) || 1), taxable: document.getElementById("ops-ci-tx").checked, custom: true });
        touch();
      } }],
    });
    const linesHtml = d.items.length
      ? `<div class="st-ops-line" style="font-weight:600;color:#626E79"><span>Product</span><span>Qty</span><span>Price</span><span style="text-align:right">Total</span><span></span></div>${t.lines
          .map((l, idx) => {
            const it = d.items[idx];
            return `<div class="st-ops-line"><span><strong>${esc(l.title)}</strong><br><span class="st-ops-mini">${esc(l.variant)}${l.sku ? " · " + esc(l.sku) : ""}${l.taxable === false ? " · not taxable" : ""}</span>${!ro && !l.custom ? `<br><input class="st-ops-small-input" id="ops-dl-pers-${idx}" placeholder="Personalisation (name/date/message)" value="${esc((it.personalization && it.personalization.customName) || "")}" oninput="${S.on((e) => { it.personalization = e.target.value ? { customName: e.target.value } : {}; S.markDirty(); })}"/>` : l.personalization && l.personalization.customName ? `<div class="st-ops-pers">${(window.ic || (() => ""))("sparkles", 12)} ${esc(l.personalization.customName)}</div>` : ""}</span>
              <span>${ro ? l.qty : `<input class="st-ops-small-input" id="ops-dl-q-${idx}" type="number" min="1" value="${esc(it.qty)}" oninput="${S.on((e) => { it.qty = Math.max(1, num(e.target.value) || 1); touch(); })}"/>`}</span>
              <span>${ro || (!l.custom && !d.lockPrices) ? S.inr(l.price) : `<input class="st-ops-small-input" id="ops-dl-p-${idx}" type="number" min="0" step="0.01" value="${esc(it.price)}" oninput="${S.on((e) => { it.price = num(e.target.value); touch(); })}"/>`}</span>
              <span style="text-align:right">${S.inr(l.total)}</span>
              <span>${ro ? "" : `<button class="st-icon-btn" title="Remove" onclick="${S.on(() => { d.items.splice(idx, 1); touch(); })}">×</button>`}</span></div>`;
          })
          .join("")}`
      : empty("No items yet", "Add products from your catalog or a custom item.");
    const c = d.customer;
    const opt = { live: true };
    const main = `
      ${ro ? `<div class="st-notice st-notice-live">Completed — converted to order <button class="st-btn-plain" onclick="${S.on(() => S.go("orders", { edit: d.orderNumber }))}"><b>${esc(d.orderNumber)}</b></button> on ${S.date(d.completedAt)}. This draft is now read-only.</div>` : ""}
      ${S.card("Products", `${linesHtml}${ro ? "" : `<div class="st-ops-row" style="margin-top:10px">${S.btn("+ Add product", S.on(addCatalog))}${S.btn("+ Add custom item", S.on(addCustom))}</div>`}`, ro ? "" : F.sw(d.lockPrices, (v) => { d.lockPrices = v; touch(); }, "Lock prices"))}
      ${ro ? "" : `<p class="st-muted" style="margin:-6px 0 12px">Lock prices keeps the line prices you set; when unlocked, catalog items always use the current catalog price.</p>`}
      ${S.card("Payment", `<div class="st-grid-2">${F.sel(d.discount, "type", "Discount", [["none", "No discount"], ["fixed", "Fixed amount (₹)"], ["percent", "Percentage (%)"]], { prefix: "dd", disabled: ro })}${d.discount.type !== "none" ? F.num(d.discount, "value", d.discount.type === "percent" ? "Discount %" : "Discount ₹", { prefix: "dd", disabled: ro, ...opt }) : "<span></span>"}</div>
        ${d.discount.type !== "none" ? F.text(d.discount, "reason", "Reason (shown to customer)", { prefix: "dd", disabled: ro, placeholder: "e.g. Bulk corporate gifting" }) : ""}
        <div class="st-grid-2">${F.sel(d.shipping, "type", "Shipping", [["free", "Free shipping"], ["flat", `Standard flat rate (${S.inr(FLAT_SHIP)})`], ["custom", "Custom rate"]], { prefix: "ds", disabled: ro })}${d.shipping.type === "custom" ? F.num(d.shipping, "amount", "Custom shipping ₹", { prefix: "ds", disabled: ro, ...opt }) : "<span></span>"}</div>
        <table class="st-ops-sum"><tr><td>Subtotal</td><td>${S.inr(t.subtotal)}</td></tr><tr><td>Discount${d.discount.reason ? " · " + esc(d.discount.reason) : ""}</td><td>−${S.inr(t.discount)}</td></tr><tr><td>Shipping</td><td>${S.inr(t.shipping)}</td></tr><tr><td>Estimated GST ${GST}% (included)</td><td>${S.inr(t.tax)}</td></tr><tr class="tot"><td>Total</td><td>${S.inr(t.total)}</td></tr></table>
        ${ro ? "" : `<div class="st-ops-row" style="justify-content:flex-end;margin-top:12px">${S.btn("Send invoice", S.on(() => sendInvoice(d, t)))}${S.btn("Mark as paid → convert to order", S.on(() => {
          if (!d.items.length) return S.toast("Add at least one item");
          if (S.dirty || d.__new) S.saveCurrent();
          S.confirm(`Mark ${S.inr(t.total)} as received and create an order? This can only be done once.`, () => { const no = convertDraft(d.id); if (no) { S.clearDirty(); S.go("orders", { edit: no }); } }, "Create order");
        }), "primary")}</div>`}`)}
      ${S.card("Payment link", `${S.copyBox(paymentLink(d), "Checkout link for this draft")}<p class="st-muted" style="margin-top:6px">Placeholder link. In production the real payment link is created by Razorpay when the invoice is sent.</p>`)}`;
    const side = `
      ${S.card("Customer", `${c.name || c.email ? `<div><strong>${esc(c.name || "—")}</strong></div><div class="st-muted">${esc(c.email)} ${esc(c.phone)}</div>` : `<p class="st-muted">No customer selected</p>`}
        ${ro ? "" : `<div class="st-ops-row" style="margin:8px 0">${S.btn("Select existing", S.on(() => pickCustomer((cu) => { Object.assign(d.customer, { name: cu.name, email: cu.email, phone: cu.phone, line1: cu.address.line1 || "", city: cu.address.city || "", state: cu.address.state || "", postalCode: cu.address.postalCode || "" }); touch(); })))}</div>
        ${F.text(c, "name", "Name", { prefix: "dc" })}${F.text(c, "email", "Email", { prefix: "dc", type: "email" })}${F.text(c, "phone", "Phone", { prefix: "dc" })}${F.text(c, "line1", "Address", { prefix: "dc" })}<div class="st-grid-2">${F.text(c, "city", "City", { prefix: "dc" })}${F.text(c, "postalCode", "PIN code", { prefix: "dc" })}</div>${F.text(c, "state", "State", { prefix: "dc", help: "Rajasthan → CGST+SGST; other states → IGST" })}`}`)}
      ${S.card("Notes & tags", ro ? `<p>${esc(d.notes || "No notes")}</p>` : `${F.area(d, "notes", "Notes", { prefix: "dn" })}${F.text(d, "tags", "Tags (comma separated)", { prefix: "dn" })}`)}
      ${S.card("History", (d.history || []).length ? `<ul class="st-ops-tl">${d.history.slice().reverse().map((h) => `<li>${esc(h.text)}<small>${S.date(h.at)}</small></li>`).join("")}</ul>` : `<span class="st-muted">No events yet</span>`)}`;
    return S.page({
      title: isNew ? "Create draft order" : `Draft ${d.number}`,
      back: "drafts",
      badges: isNew ? "" : draftStatusPill(d.status),
      actions: ro ? S.btn("View order", S.on(() => S.go("orders", { edit: d.orderNumber })), "primary") : `${S.btn("Save", "Studio.saveCurrent()", "primary")}`,
      body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>`,
    });
  };
  const sendInvoice = (d, t) => {
    const c = d.customer || {};
    if (!c.email) return S.toast("Add a customer email first");
    const body = `Hi ${c.name || ""},\n\nHere is your Uphariq invoice for draft order ${d.number}.\n\n${t.lines.map((l) => `${l.qty} × ${l.title} (${l.variant}) — ${S.inr(l.total)}`).join("\n")}\n\nTotal: ${S.inr(t.total)} (GST included)\n\nPay securely: ${paymentLink(d)}\n\nThank you,\nUphariq · Jodhpur`;
    window.open(`mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent("Invoice for Uphariq order " + d.number)}&body=${encodeURIComponent(body)}`, "_blank");
    if (d.status === "open") d.status = "invoice sent";
    (d.history = d.history || []).push({ at: now(), text: "Invoice email drafted for " + c.email });
    if (!d.__new) { const stored = list("draftOrders").find((x) => x.id === d.id); if (stored) { stored.status = d.status; stored.history = d.history; upsert("draftOrders", stored); } }
    S.rerender();
  };
  const draftsList = () => {
    const rows = list("draftOrders");
    return S.page({
      title: "Draft orders",
      actions: S.btn("Create draft order", S.on(() => S.go("drafts", { edit: "new" })), "primary"),
      body: S.table({
        id: "drafts", noun: "draft orders", rows, rowKey: (d) => d.id,
        columns: [
          { key: "number", label: "Draft", render: (d) => `<strong>${esc(d.number)}</strong>` },
          { key: "createdAt", label: "Date", render: (d) => S.date(d.createdAt), sort: (d) => new Date(d.createdAt).getTime() },
          { key: "customer", label: "Customer", render: (d) => esc((d.customer && (d.customer.name || d.customer.email)) || "—"), text: (d) => (d.customer && d.customer.name) || "" },
          { key: "status", label: "Status", render: (d) => draftStatusPill(d.status), text: (d) => d.status },
          { key: "items", label: "Items", render: (d) => String((d.items || []).reduce((s, i) => s + num(i.qty), 0)), sort: (d) => (d.items || []).length },
          { key: "total", label: "Total", render: (d) => S.inr(draftTotals(d).total), sort: (d) => draftTotals(d).total, text: (d) => draftTotals(d).total },
          { key: "orderNumber", label: "Order", render: (d) => (d.orderNumber ? esc(d.orderNumber) : "—") },
        ],
        filters: [{ key: "status", label: "Status", options: [["open", "Open"], ["invoice sent", "Invoice sent"], ["completed", "Completed"]], test: (d, v) => d.status === v }],
        search: (d) => [d.number, d.customer && d.customer.name, d.customer && d.customer.email, (d.items || []).map((i) => i.title).join(" ")].join(" "),
        presetViews: [{ name: "Open", filters: { status: "open" } }, { name: "Invoice sent", filters: { status: "invoice sent" } }, { name: "Completed", filters: { status: "completed" } }],
        bulkActions: [{ label: "Delete", danger: true, run: (rs) => { const done = rs.filter((r) => r.status === "completed"); if (done.length) return S.toast("Completed drafts are kept for records and can't be deleted"); S.confirm(`Delete ${rs.length} draft orders?`, () => { const ids = new Set(rs.map((r) => r.id)); saveList("draftOrders", list("draftOrders").filter((x) => !ids.has(x.id))); S.t.clearSel("drafts"); }, "Delete"); } }],
        rowActions: (d) => [{ label: "Duplicate", run: () => { const c = { ...S.clone(d), id: S.uid("draft"), number: "#D" + (1001 + list("draftOrders").length), status: "open", orderNumber: null, completedAt: null, createdAt: now(), history: [{ at: now(), text: "Duplicated from " + d.number }] }; upsert("draftOrders", c); S.go("drafts", { edit: c.id }); } }],
        onOpen: (d) => S.go("drafts", { edit: d.id }),
        emptyText: "No draft orders yet — create one for phone, WhatsApp or corporate orders.",
        exportName: "uphariq-draft-orders",
      }),
    });
  };
  S.register("drafts", { title: "Draft orders", render: () => (S.param("edit") ? draftEditor(S.param("edit")) : draftsList()) });

  /* ───────── ABANDONED CHECKOUTS ───────── */
  const abandonedRows = () => {
    const metaA = S.get("abandonedMeta", {});
    const rows = list("abandonedCheckouts").map((a) => ({ ...a, source: "checkout", recovered: !!(a.recovered || (metaA[a.id] && metaA[a.id].recovered)) }));
    let cart = [];
    try { cart = (window.state && window.state.cart) || JSON.parse(localStorage.getItem("uphariq_gh_cart_v1") || "[]"); } catch {}
    if (cart && cart.length) {
      const items = cart.map((ci) => { const p = products().find((x) => x.slug === ci.slug); const v = p && ((p.variants || []).find((x) => x.sku === ci.sku) || (p.variants || [])[0]); return { title: p ? p.title : ci.slug, variant: v ? v.title : "", sku: ci.sku, qty: num(ci.qty), price: (v ? num(v.price) : 0) + (ci.customName ? 99 : 0), customName: ci.customName || "" }; });
      rows.unshift({ id: "browser-cart", source: "browser", name: "Current browser cart", email: "", phone: "", items, createdAt: (metaA["browser-cart"] && metaA["browser-cart"].seen) || now(), recovered: !!(metaA["browser-cart"] && metaA["browser-cart"].recovered) });
    }
    return rows.map((r) => ({ ...r, value: r2((r.items || []).reduce((s, i) => s + num(i.price) * num(i.qty), 0)), itemCount: (r.items || []).reduce((s, i) => s + num(i.qty), 0) }));
  };
  const recoveryLink = (a) => `${S.SITE}/cart/recover/${encodeURIComponent(a.id)}`;
  const recoveryMsg = (a) => `Hi ${a.name && a.source !== "browser" ? a.name.split(" ")[0] : "there"}! You left ${a.itemCount} item${a.itemCount > 1 ? "s" : ""} in your Uphariq cart (${S.inr(a.value)}). Complete your order here: ${recoveryLink(a)} — free shipping above ₹499, hand-packed in Jodhpur.`;
  const markRecovered = (a, val) => {
    if (a.source === "checkout") { const arr = list("abandonedCheckouts"); const x = arr.find((y) => y.id === a.id); if (x) { x.recovered = val; saveList("abandonedCheckouts", arr); } }
    const m = S.get("abandonedMeta", {}); m[a.id] = { ...(m[a.id] || {}), recovered: val }; S.set("abandonedMeta", m);
    S.toast(val ? "Marked as recovered" : "Marked as not recovered");
    S.rerender();
  };
  const abandonedOpen = (a) => S.modal({
    title: a.source === "browser" ? "Current browser cart" : "Abandoned checkout · " + (a.email || a.name || a.id),
    wide: true,
    body: `<table class="sh-table"><tr><th>Item</th><th>Qty</th><th>Price</th></tr>${a.items.map((i) => `<tr><td>${esc(i.title)}<div class="st-muted">${esc(i.variant)}${i.customName ? ` · ${(window.ic || (() => ""))("sparkles", 11)} ` + esc(i.customName) : ""}</div></td><td>${i.qty}</td><td>${S.inr(i.price)}</td></tr>`).join("")}</table><p style="margin:10px 0"><strong>Value ${S.inr(a.value)}</strong></p>
      ${S.copyBox(recoveryLink(a), "Recovery link")}
      <label class="st-field" style="margin-top:10px"><span class="sh-label">Message template</span><textarea class="sh-input" rows="4" id="ops-ab-msg">${esc(recoveryMsg(a))}</textarea></label>
      <div class="st-ops-row">${a.phone ? `<a class="sh-btn" target="_blank" rel="noopener" href="https://wa.me/${esc(String(a.phone).replace(/\D/g, ""))}?text=${encodeURIComponent(recoveryMsg(a))}">Open WhatsApp ↗</a>` : `<span class="st-muted">No phone captured — WhatsApp unavailable</span>`}${a.email ? `<a class="sh-btn" href="mailto:${esc(a.email)}?subject=${encodeURIComponent("You left something in your Uphariq cart")}&body=${encodeURIComponent(recoveryMsg(a))}">Email template ↗</a>` : ""}${S.btn("Copy message", S.on(() => S.copy(document.getElementById("ops-ab-msg").value)))}</div>`,
    actions: [{ label: "Close" }, { label: a.recovered ? "Mark not recovered" : "Mark recovered", kind: "primary", run: () => markRecovered(a, !a.recovered) }],
  });
  S.register("abandoned", {
    title: "Abandoned checkouts",
    render: () => {
      const rows = abandonedRows();
      const body = rows.length
        ? S.table({
            id: "abandoned", noun: "checkouts", rows, rowKey: (a) => a.id,
            columns: [
              { key: "name", label: "Checkout", render: (a) => `<strong>${esc(a.source === "browser" ? "Current browser cart" : a.name || a.email || a.id)}</strong>${a.source === "browser" ? ` ${S.pill("This browser", "info")}` : ""}` },
              { key: "createdAt", label: "Date", render: (a) => S.date(a.createdAt), sort: (a) => new Date(a.createdAt).getTime() },
              { key: "email", label: "Contact", render: (a) => esc([a.email, a.phone].filter(Boolean).join(" · ") || "Not captured") },
              { key: "itemCount", label: "Items" },
              { key: "value", label: "Value", render: (a) => S.inr(a.value), sort: (a) => a.value },
              { key: "recovered", label: "Recovery", render: (a) => S.pill(a.recovered ? "Recovered" : "Not recovered", a.recovered ? "ok" : "warn"), text: (a) => (a.recovered ? "recovered" : "not recovered") },
            ],
            filters: [{ key: "rec", label: "Recovery", options: [["no", "Not recovered"], ["yes", "Recovered"]], test: (a, v) => (v === "yes") === a.recovered }],
            search: (a) => [a.name, a.email, a.phone, a.items.map((i) => i.title).join(" ")].join(" "),
            presetViews: [{ name: "Not recovered", filters: { rec: "no" } }],
            bulkActions: [{ label: "Mark recovered", run: (rs) => rs.forEach((a) => markRecovered(a, true)) }],
            rowActions: (a) => [{ label: "Copy recovery link", run: () => S.copy(recoveryLink(a)) }, { label: a.recovered ? "Mark not recovered" : "Mark recovered", run: () => markRecovered(a, !a.recovered) }],
            onOpen: abandonedOpen, preview: abandonedOpen,
            exportName: "uphariq-abandoned-checkouts",
          })
        : "";
      return S.page({
        title: "Abandoned checkouts",
        body: `<div class="st-notice st-notice-info">Abandoned checkouts appear when a customer enters contact details at checkout but doesn't pay (captured server-side in production). The static demo also shows the cart currently stored in this browser.</div>${rows.length ? body : S.card("", empty("No abandoned checkouts yet", "They appear here when customers enter contact details at checkout in production. No sample rows are shown."))}`,
      });
    },
  });

  /* ───────── RETURNS & RTO ───────── */
  const RETURN_STATUSES = ["requested", "approved", "received", "refunded", "rejected"];
  const RETURN_REASONS = ["Damaged in transit", "Wrong item / print error", "Personalisation mistake", "Size / colour not as expected", "Changed mind", "RTO — customer unavailable", "RTO — refused at delivery", "RTO — address issue"];
  const returnPill = (s) => S.pill(titleCase(s), s === "refunded" || s === "received" ? "ok" : s === "rejected" ? "err" : s === "approved" ? "info" : "warn");
  const newReturnModal = () => {
    const orders = getOrders().filter((o) => o.status !== "cancelled");
    S.modal({
      title: "Create return",
      body: orders.length ? `<label class="st-field"><span class="sh-label">Order</span><select class="sh-select" id="ops-nr-order">${orders.map((o) => `<option value="${esc(o.orderNumber)}">${esc(o.orderNumber)} · ${esc(o.customer.name)} · ${S.inr(o.total)}${o.sample ? " (Sample)" : ""}</option>`).join("")}</select></label><label class="st-field"><span class="sh-label">Type</span><select class="sh-select" id="ops-nr-type"><option value="return">Customer return</option><option value="rto">RTO — courier returned to origin</option></select></label>` : empty("No orders yet", "Returns are created from orders."),
      actions: [{ label: "Cancel" }, ...(orders.length ? [{ label: "Create", kind: "primary", run: () => { const o = getOrder(document.getElementById("ops-nr-order").value); const type = document.getElementById("ops-nr-type").value; createReturnFor(o); if (type === "rto") { const arr = list("returns"); arr[0].type = "rto"; arr[0].reason = "RTO — customer unavailable"; arr[0].rtoStatus = "in transit to origin"; saveList("returns", arr); WORK["ret:" + arr[0].id] = null; S.rerender(); } } }] : [])],
    });
  };
  const returnEditor = (id) => {
    const stored = list("returns").find((r) => r.id === id);
    if (!stored) return S.page({ title: "Return not found", back: "returns", body: "" });
    if (!WORK["ret:" + id]) WORK["ret:" + id] = S.clone(stored);
    const r = WORK["ret:" + id];
    const o = getOrder(r.orderNumber);
    const persist = (msg) => { (r.history = r.history || []).push({ at: now(), text: msg }); upsert("returns", S.clone(r)); S.clearDirty(); S.log("Return updated", `${r.number}: ${msg}`); S.toast(msg); S.rerender(); };
    S.editor({ save: () => { persist("Return details saved"); }, discard: () => { dropWork("ret:" + id); S.rerender(); } });
    const receive = () => {
      if (r.restock && !r.restocked) {
        let n = 0;
        r.items.filter((i) => i.selected).forEach((i) => { if (restockSku(i.sku, i.qty)) n += num(i.qty); });
        if (n) S.persistCatalog();
        r.restocked = n;
      }
      r.status = "received";
      if (r.type === "rto") r.rtoStatus = "delivered to origin";
      persist(`Items received at Jodhpur warehouse${r.restocked ? ` · ${r.restocked} units restocked` : ""}`);
    };
    const refund = () => {
      if (!o) return S.toast("Original order not found");
      const max = r2(o.total - o.refunded);
      const amt = Math.min(num(r.refundAmount), max);
      if (!(amt > 0)) return S.toast(`Nothing to refund (max ${S.inr(max)})`);
      if (o.paymentStatus === "pending") return S.toast("Order is unpaid (e.g. COD RTO) — mark as refunded not required; reject or close instead.");
      patchMeta(o.orderNumber, (m) => { (m.refunds = m.refunds || []).push({ id: S.uid("rf"), amount: amt, reason: `${r.number}: ${r.reason}`, restock: false, at: now() }); (m.timeline = m.timeline || []).push({ title: `Refunded ${S.inr(amt)} for return ${r.number}`, createdAt: now(), actor: "Owner" }); });
      r.status = "refunded";
      r.refunded = amt;
      persist(`Refunded ${S.inr(amt)}`);
    };
    const main = `
      ${S.card("Items", `${r.items.map((i, idx) => `<div class="st-list-row"><label class="st-check"><input type="checkbox" id="ops-ri-${idx}" ${i.selected ? "checked" : ""} onchange="${S.on((e) => { i.selected = e.target.checked; S.markDirty(); })}"/> <span>${esc(i.title)}<br><span class="st-ops-mini">${esc(i.variant)} · ${esc(i.sku)}</span></span></label><input class="st-ops-small-input" style="width:70px" type="number" min="1" id="ops-riq-${idx}" value="${i.qty}" oninput="${S.on((e) => { i.qty = Math.max(1, num(e.target.value)); S.markDirty(); })}"/></div>`).join("")}`)}
      ${S.card("Details", `<div class="st-grid-2">${F.sel(r, "type", "Type", [["return", "Customer return"], ["rto", "RTO (returned to origin)"]], { prefix: "rt" })}${F.sel(r, "reason", "Reason", RETURN_REASONS, { prefix: "rt" })}</div>
        <div class="st-grid-2">${F.sel(r, "courier", "Return courier", ["", ...CARRIERS], { prefix: "rt" })}${F.text(r, "awb", "Return AWB / tracking", { prefix: "rt" })}</div>
        ${r.type === "rto" ? F.sel(r, "rtoStatus", "RTO tracking", [["in transit to origin", "In transit to origin"], ["delivered to origin", "Delivered to origin"], ["lost", "Lost in transit"]], { prefix: "rt" }) : ""}
        <div class="st-grid-2">${F.num(r, "refundAmount", "Refund amount ₹", { prefix: "rt", help: o ? `Refundable on order: ${S.inr(o.total - o.refunded)}` : "" })}<div style="padding-top:24px">${F.chk(r, "restock", "Restock items when received", { prefix: "rt", live: false })}</div></div>
        ${F.area(r, "notes", "Internal notes", { prefix: "rt" })}`)}`;
    const side = `
      ${S.card("Status", `<p>${returnPill(r.status)} ${r.type === "rto" ? S.pill("RTO", "info") : ""}</p><div class="st-ops-row" style="margin-top:10px">
        ${r.status === "requested" ? S.btn("Approve", S.on(() => { r.status = "approved"; persist("Return approved"); }), "primary") + S.btn("Reject", S.on(() => S.confirm("Reject this return?", () => { r.status = "rejected"; persist("Return rejected"); }, "Reject")), "danger") : ""}
        ${["requested", "approved"].includes(r.status) ? S.btn("Mark received", S.on(receive)) : ""}
        ${["approved", "received"].includes(r.status) ? S.btn("Refund", S.on(refund), "primary") : ""}</div>${r.restocked ? `<p class="st-muted" style="margin-top:8px">${r.restocked} units restocked.</p>` : ""}`)}
      ${S.card("Order", o ? `<button class="st-btn-plain" onclick="${S.on(() => S.go("orders", { edit: o.orderNumber }))}"><b>${esc(o.orderNumber)}</b></button> ${o.sample ? sampleTag() : ""}<div class="st-muted">${esc(o.customer.name)} · ${S.inr(o.total)} · ${esc(o.paymentMethod)}</div>` : `<span class="st-muted">${esc(r.orderNumber)} (not found)</span>`)}
      ${S.card("History", `<ul class="st-ops-tl">${(r.history || []).slice().reverse().map((h) => `<li>${esc(h.text)}<small>${S.date(h.at)}</small></li>`).join("")}</ul>`)}`;
    return S.page({ title: r.number, back: "returns", badges: returnPill(r.status), subtitle: `${r.type === "rto" ? "RTO" : "Return"} for ${esc(r.orderNumber)}`, actions: S.btn("Save", "Studio.saveCurrent()", "primary"), body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>` });
  };
  S.register("returns", {
    title: "Returns & RTO",
    render: () => {
      if (S.param("edit")) return returnEditor(S.param("edit"));
      const rows = list("returns");
      return S.page({
        title: "Returns & RTO",
        actions: S.btn("Create return", S.on(newReturnModal), "primary"),
        body: S.table({
          id: "returns", noun: "returns", rows, rowKey: (r) => r.id,
          columns: [
            { key: "number", label: "Return", render: (r) => `<strong>${esc(r.number)}</strong> ${r.type === "rto" ? S.pill("RTO", "info") : ""}` },
            { key: "orderNumber", label: "Order" },
            { key: "customer", label: "Customer" },
            { key: "reason", label: "Reason" },
            { key: "status", label: "Status", render: (r) => returnPill(r.status), text: (r) => r.status },
            { key: "refundAmount", label: "Refund", render: (r) => S.inr(r.refunded || r.refundAmount), sort: (r) => num(r.refundAmount) },
            { key: "awb", label: "Tracking", render: (r) => esc([r.courier, r.awb, r.rtoStatus].filter(Boolean).join(" · ") || "—") },
            { key: "createdAt", label: "Created", render: (r) => S.date(r.createdAt), sort: (r) => new Date(r.createdAt).getTime() },
          ],
          filters: [
            { key: "status", label: "Status", options: RETURN_STATUSES.map((s) => [s, titleCase(s)]), test: (r, v) => r.status === v },
            { key: "type", label: "Type", options: [["return", "Return"], ["rto", "RTO"]], test: (r, v) => r.type === v },
          ],
          search: (r) => [r.number, r.orderNumber, r.customer, r.reason, r.awb].join(" "),
          presetViews: [{ name: "Needs action", filters: { status: "requested" } }, { name: "RTO", filters: { type: "rto" } }],
          bulkActions: [{ label: "Approve", run: (rs) => { const arr = list("returns"); arr.forEach((x) => { if (rs.some((r) => r.id === x.id) && x.status === "requested") { x.status = "approved"; (x.history = x.history || []).push({ at: now(), text: "Return approved" }); } }); saveList("returns", arr); Object.keys(WORK).forEach((k) => k.startsWith("ret:") && delete WORK[k]); S.t.clearSel("returns"); } }],
          onOpen: (r) => { dropWork("ret:" + r.id); S.go("returns", { edit: r.id }); },
          emptyText: "No returns yet — create one from an order when a customer requests a return or a courier marks RTO.",
          exportName: "uphariq-returns",
        }),
      });
    },
  });

  /* ───────── PRODUCTION QUEUE (Kanban) ───────── */
  const STAGES = ["New", "Design proof", "Awaiting approval", "Printing", "Framing", "QC", "Packed", "Shipped"];
  const STAFF = () => S.get("staff", ["Owner", "Designer", "Print operator", "Framer", "Packer"]);
  const syncProduction = () => {
    const board = list("productionBoard");
    const dismissed = S.get("productionDismissed", []);
    const have = new Set(board.map((c) => c.orderNumber).filter(Boolean));
    const add = getOrders().filter((o) => o.personalised && o.status === "open" && !have.has(o.orderNumber) && !dismissed.includes(o.orderNumber));
    if (!add.length) return board;
    add.forEach((o) => board.push({ id: S.uid("job"), orderNumber: o.orderNumber, auto: true, title: `${o.orderNumber} · ${o.customer.name}`, items: o.items.filter((i) => Object.keys(i.personalization).length).map((i) => `${i.qty}× ${i.title.slice(0, 50)} (${i.variant}) — ${Object.entries(i.personalization).map(([k, v]) => `${k}: ${v}`).join(", ")}`).join("\n"), stage: o.fulfillmentStatus === "fulfilled" ? "Shipped" : "New", staff: "", due: "", proof: "", notes: "", createdAt: now() }));
    saveList("productionBoard", board);
    return board;
  };
  const moveCard = (id, dir) => {
    const board = list("productionBoard");
    const c = board.find((x) => x.id === id);
    if (!c) return;
    const i = STAGES.indexOf(c.stage) + dir;
    if (i < 0 || i >= STAGES.length) return;
    c.stage = STAGES[i];
    (c.history = c.history || []).push({ at: now(), text: "Moved to " + c.stage });
    saveList("productionBoard", board);
    if (c.orderNumber) addTimeline(c.orderNumber, "Production: " + c.stage);
    S.rerender();
  };
  const editCard = (c) => {
    const isNew = !c;
    c = c || { id: S.uid("job"), title: "", items: "", stage: "New", staff: "", due: "", proof: "", notes: "", createdAt: now() };
    S.modal({
      title: isNew ? "New production job" : "Edit job",
      body: `<label class="st-field"><span class="sh-label">Title</span><input class="sh-input" id="ops-pj-title" value="${esc(c.title)}" placeholder="e.g. Corporate order — 20 framed certificates"/></label>
        <label class="st-field"><span class="sh-label">Items & personalisation</span><textarea class="sh-input" rows="3" id="ops-pj-items">${esc(c.items)}</textarea></label>
        <div class="st-grid-2"><label class="st-field"><span class="sh-label">Stage</span><select class="sh-select" id="ops-pj-stage">${STAGES.map((s) => `<option ${s === c.stage ? "selected" : ""}>${s}</option>`).join("")}</select></label>
        <label class="st-field"><span class="sh-label">Assigned to</span><select class="sh-select" id="ops-pj-staff"><option value="">Unassigned</option>${STAFF().map((s) => `<option ${s === c.staff ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></label></div>
        <label class="st-field"><span class="sh-label">Due date</span><input class="sh-input" type="date" id="ops-pj-due" value="${esc(c.due)}"/></label>
        <label class="st-field"><span class="sh-label">Proof image URL</span><input class="sh-input" id="ops-pj-proof" value="${esc(c.proof)}" placeholder="https://…"/><small class="st-help">Paste the design proof link shared with the customer for approval.</small></label>
        <label class="st-field"><span class="sh-label">Notes</span><textarea class="sh-input" rows="2" id="ops-pj-notes">${esc(c.notes)}</textarea></label>`,
      actions: [
        ...(isNew ? [] : [{ label: "Remove", kind: "danger", run: () => { saveList("productionBoard", list("productionBoard").filter((x) => x.id !== c.id)); if (c.orderNumber) S.set("productionDismissed", [...S.get("productionDismissed", []), c.orderNumber]); S.rerender(); } }]),
        { label: "Cancel" },
        { label: "Save", kind: "primary", run: () => {
          const title = document.getElementById("ops-pj-title").value.trim();
          if (!title) { S.toast("Add a title"); return false; }
          const board = list("productionBoard");
          const prevStage = c.stage;
          const next = { ...c, title, items: document.getElementById("ops-pj-items").value, stage: document.getElementById("ops-pj-stage").value, staff: document.getElementById("ops-pj-staff").value, due: document.getElementById("ops-pj-due").value, proof: document.getElementById("ops-pj-proof").value.trim(), notes: document.getElementById("ops-pj-notes").value };
          const i = board.findIndex((x) => x.id === c.id);
          if (i >= 0) board[i] = next; else board.unshift(next);
          saveList("productionBoard", board);
          if (next.orderNumber && prevStage !== next.stage) addTimeline(next.orderNumber, "Production: " + next.stage);
          S.log(isNew ? "Production job created" : "Production job updated", title);
          S.rerender();
        } },
      ],
    });
  };
  S.register("production", {
    title: "Production queue",
    render: () => {
      const board = syncProduction();
      const view = S.param("view") || "board";
      const today = dayKey(new Date());
      const card = (c) => {
        const i = STAGES.indexOf(c.stage);
        const overdue = c.due && c.due < today && c.stage !== "Shipped";
        const ic0 = window.ic || (() => "");
        return `<div class="st-kcard" data-job="${esc(c.id)}"><strong>${esc(c.title)}</strong>${c.items ? `<div class="st-ops-mini" style="white-space:pre-line;margin-top:4px">${esc(c.items.slice(0, 220))}</div>` : ""}${c.proof ? `<img class="st-ops-proof" src="${esc(c.proof)}" alt="Design proof" width="200" height="80" loading="lazy"/>` : ""}${c.notes ? `<div class="st-ops-mini" style="margin-top:4px">${ic0("fileText", 12)} ${esc(c.notes.slice(0, 100))}</div>` : ""}
          <div class="st-ops-kmeta"><span>${c.staff ? `${ic0("users", 12)} ` + esc(c.staff) : "Unassigned"}</span><span style="${overdue ? "color:#B83838;font-weight:700" : ""}">${c.due ? (overdue ? "Overdue " : "Due ") + esc(shortDate(c.due)) : ""}</span></div>
          <div class="st-ops-kbtns"><button ${i <= 0 ? "disabled" : ""} title="Move left" onclick="${S.on(() => moveCard(c.id, -1))}">${ic0("arrowLeft", 12)}</button><button ${i >= STAGES.length - 1 ? "disabled" : ""} title="Move right" onclick="${S.on(() => moveCard(c.id, 1))}">${ic0("arrowRight", 12)}</button><button onclick="${S.on(() => editCard(c))}">Edit</button>${c.orderNumber ? `<button onclick="${S.on(() => S.go("orders", { edit: c.orderNumber }))}">Order</button>` : ""}</div></div>`;
      };
      const boardHtml = `<div class="st-kanban">${STAGES.map((s) => { const cs = board.filter((c) => c.stage === s); return `<div class="st-kcol"><h3><span>${esc(s)}</span><span class="st-muted">${cs.length}</span></h3>${cs.map(card).join("") || `<div class="st-ops-mini">No jobs</div>`}</div>`; }).join("")}</div>`;
      const listHtml = S.table({
        id: "production", noun: "jobs", rows: board, rowKey: (c) => c.id,
        columns: [
          { key: "title", label: "Job", render: (c) => `<strong>${esc(c.title)}</strong>` },
          { key: "stage", label: "Stage", render: (c) => S.pill(c.stage, c.stage === "Shipped" ? "ok" : "info"), sort: (c) => STAGES.indexOf(c.stage), text: (c) => c.stage },
          { key: "staff", label: "Assigned", render: (c) => esc(c.staff || "—") },
          { key: "due", label: "Due", render: (c) => (c.due ? esc(shortDate(c.due)) : "—") },
          { key: "orderNumber", label: "Order", render: (c) => esc(c.orderNumber || "Manual") },
          { key: "items", label: "Items", render: (c) => `<span class="st-ops-mini">${esc(String(c.items || "").slice(0, 80))}</span>` },
        ],
        filters: [{ key: "stage", label: "Stage", options: STAGES.map((s) => [s, s]), test: (c, v) => c.stage === v }, { key: "staff", label: "Assigned", options: STAFF().map((s) => [s, s]), test: (c, v) => c.staff === v }],
        search: (c) => [c.title, c.items, c.staff, c.orderNumber, c.notes].join(" "),
        bulkActions: STAGES.slice(1).map((s) => ({ label: "Move to " + s, run: (rs) => { const b = list("productionBoard"); b.forEach((c) => { if (rs.some((r) => r.id === c.id)) c.stage = s; }); saveList("productionBoard", b); S.t.clearSel("production"); } })).slice(0, 4),
        rowActions: (c) => [{ label: "Move right →", run: () => moveCard(c.id, 1) }, { label: "← Move left", run: () => moveCard(c.id, -1) }],
        onOpen: (c) => editCard(c),
        emptyText: "No production jobs",
        exportName: "uphariq-production",
      });
      return S.page({
        title: "Production queue",
        subtitle: "Personalised orders flow from design proof to dispatch. Orders with personalisation details are added automatically.",
        actions: `${S.btn(view === "board" ? "List view" : "Board view", S.on(() => S.setParam("view", view === "board" ? "list" : "board")))}${S.btn("+ Manual job", S.on(() => editCard(null)), "primary")}`,
        body: `<div class="sh-kpi-strip st-ops-kpis" style="margin-bottom:14px">${kpi("Open jobs", board.filter((c) => c.stage !== "Shipped").length)}${kpi("Awaiting approval", board.filter((c) => c.stage === "Awaiting approval").length)}${kpi("Overdue", board.filter((c) => c.due && c.due < today && c.stage !== "Shipped").length)}${kpi("Shipped", board.filter((c) => c.stage === "Shipped").length)}</div>${view === "board" ? (board.length ? boardHtml : S.card("", empty("No production jobs yet", "Orders with personalised items appear here automatically; use + Manual job for phone/WhatsApp or corporate work.", S.btn("+ Manual job", S.on(() => editCard(null)), "primary")))) : listHtml}`,
      });
    },
  });

  /* ───────── PURCHASE ORDERS ───────── */
  const LOCATIONS = ["Jodhpur warehouse", "Jaipur studio", "Delhi 3PL"];
  const PO_STATUSES = ["draft", "ordered", "partial", "received", "closed", "cancelled"];
  const poPill = (s) => S.pill(titleCase(s), s === "received" || s === "closed" ? "ok" : s === "partial" ? "warn" : s === "ordered" ? "info" : s === "cancelled" ? "muted" : "neutral");
  const poTotals = (po) => { const sub = r2((po.items || []).reduce((s, i) => s + num(i.qty) * num(i.cost), 0)); const tax = r2((sub * num(po.taxPct)) / 100); return { sub, tax, total: r2(sub + tax + num(po.shipping)), qty: (po.items || []).reduce((s, i) => s + num(i.qty), 0), received: (po.items || []).reduce((s, i) => s + num(i.received), 0) }; };
  const addSupplierModal = (onDone) => S.modal({
    title: "Add supplier",
    body: `<label class="st-field"><span class="sh-label">Company name *</span><input class="sh-input" id="ops-su-name" placeholder="e.g. Marwar Frames & Mouldings"/></label><div class="st-grid-2"><label class="st-field"><span class="sh-label">Contact person</span><input class="sh-input" id="ops-su-contact"/></label><label class="st-field"><span class="sh-label">Phone</span><input class="sh-input" id="ops-su-phone"/></label></div><div class="st-grid-2"><label class="st-field"><span class="sh-label">Email</span><input class="sh-input" id="ops-su-email" type="email"/></label><label class="st-field"><span class="sh-label">GSTIN</span><input class="sh-input" id="ops-su-gst" placeholder="08ABCDE1234F1Z5"/></label></div><label class="st-field"><span class="sh-label">Address</span><input class="sh-input" id="ops-su-addr"/></label>`,
    actions: [{ label: "Cancel" }, { label: "Add supplier", kind: "primary", run: () => {
      const name = document.getElementById("ops-su-name").value.trim();
      if (!name) { S.toast("Enter a supplier name"); return false; }
      const sup = { id: S.uid("sup"), name, contact: document.getElementById("ops-su-contact").value, phone: document.getElementById("ops-su-phone").value, email: document.getElementById("ops-su-email").value, gstin: document.getElementById("ops-su-gst").value, address: document.getElementById("ops-su-addr").value, createdAt: now() };
      saveList("suppliers", [...list("suppliers"), sup]);
      S.log("Supplier added", name);
      if (onDone) onDone(sup);
    } }],
  });
  const receivePO = (id) => {
    const po = list("purchaseOrders").find((x) => x.id === id);
    if (!po) return;
    const open = po.items.map((i, idx) => ({ i, idx, left: Math.max(0, num(i.qty) - num(i.received)) })).filter((x) => x.left > 0);
    if (!open.length) return S.toast("All items already received");
    S.modal({
      title: `Receive items · ${po.number}`,
      wide: true,
      body: `<p class="st-muted" style="margin-bottom:8px">Enter the quantities that arrived at ${esc(po.destination)}. Partial quantities are fine — the rest stays on order.</p><table class="sh-table"><tr><th>Item</th><th>Ordered</th><th>Received</th><th>Receive now</th></tr>${open.map((x) => `<tr><td>${esc(x.i.title)}<div class="st-muted">${esc(x.i.variant)} · ${esc(x.i.sku)}</div></td><td>${x.i.qty}</td><td>${num(x.i.received)}</td><td><input class="st-ops-small-input ops-rcv" style="width:80px" type="number" min="0" max="${x.left}" value="${x.left}" data-idx="${x.idx}" id="ops-rcv-${x.idx}"/></td></tr>`).join("")}</table>`,
      actions: [{ label: "Cancel" }, { label: "Receive", kind: "primary", run: () => {
        const arr = list("purchaseOrders");
        const p = arr.find((x) => x.id === id);
        const lines = [];
        let bad = false;
        document.querySelectorAll(".ops-rcv").forEach((el) => {
          const idx = Number(el.dataset.idx);
          const it = p.items[idx];
          const left = num(it.qty) - num(it.received);
          const q = Math.floor(num(el.value));
          if (q < 0 || q > left) bad = true;
          else if (q > 0) lines.push({ idx, q });
        });
        if (bad) { S.toast("Quantities must be between 0 and the outstanding amount"); return false; }
        if (!lines.length) { S.toast("Enter at least one quantity"); return false; }
        const missing = [];
        lines.forEach(({ idx, q }) => { const it = p.items[idx]; it.received = num(it.received) + q; if (p.destination === "Jodhpur warehouse" || true) { if (!restockSku(it.sku, q)) missing.push(it.sku); } });
        S.persistCatalog();
        (p.receipts = p.receipts || []).push({ at: now(), lines: lines.map(({ idx, q }) => ({ sku: p.items[idx].sku, title: p.items[idx].title, qty: q })) });
        const t = poTotals(p);
        p.status = t.received >= t.qty ? "received" : "partial";
        (p.history = p.history || []).push({ at: now(), text: `Received ${lines.reduce((s, l) => s + l.q, 0)} units${missing.length ? ` (${missing.length} SKUs not in catalog)` : ""}` });
        saveList("purchaseOrders", arr);
        dropWork("po:" + id);
        toastLog(`Received ${lines.reduce((s, l) => s + l.q, 0)} units — inventory updated`, "PO received", p.number);
        S.rerender();
      } }],
    });
  };
  const poEditor = (id) => {
    const isNew = id === "new";
    const po = work("po:" + id, () => (isNew ? { id: S.uid("po"), number: "PO-" + (1001 + list("purchaseOrders").length), supplierId: (list("suppliers")[0] || {}).id || "", destination: "Jodhpur warehouse", items: [], taxPct: 12, shipping: 0, expected: "", notes: "", reference: "", status: "draft", createdAt: now(), history: [], receipts: [] } : S.clone(list("purchaseOrders").find((x) => x.id === id))));
    if (!po) return S.page({ title: "Purchase order not found", back: "po", body: "" });
    const editable = po.status === "draft";
    const t = poTotals(po);
    const sups = list("suppliers");
    const sup = sups.find((s) => s.id === po.supplierId);
    const save = () => {
      if (!po.supplierId) { S.toast("Choose a supplier"); return false; }
      upsert("purchaseOrders", S.clone(po));
      S.log(isNew ? "Purchase order created" : "Purchase order saved", po.number);
      S.toast("Purchase order saved");
      if (isNew) { WORK["po:" + po.id] = po; dropWork("po:new"); S.ui.params = { edit: po.id }; }
      setTimeout(S.rerender, 0);
    };
    S.editor({ save, discard: () => { dropWork("po:" + id); isNew ? S.go("po") : S.rerender(); } });
    const touch = () => { S.markDirty(); S.rerender(); };
    const setStatus = (s, msg) => {
      if (S.dirty || isNew) { if (save() === false) return; S.clearDirty(); }
      const arr = list("purchaseOrders"); const p = arr.find((x) => x.id === po.id); if (!p) return;
      p.status = s; (p.history = p.history || []).push({ at: now(), text: msg }); saveList("purchaseOrders", arr); dropWork("po:" + po.id); S.log("PO " + s, p.number); S.toast(msg); setTimeout(S.rerender, 0);
    };
    const lines = po.items.length ? `<div class="st-ops-line" style="font-weight:600;color:#626E79"><span>Product</span><span>Qty</span><span>Unit cost ₹</span><span style="text-align:right">Total</span><span></span></div>${po.items.map((it, idx) => `<div class="st-ops-line"><span><strong>${esc(it.title)}</strong><br><span class="st-ops-mini">${esc(it.variant)} · ${esc(it.sku)}${!editable ? ` · received ${num(it.received)}/${it.qty}` : ""}</span></span><span>${editable ? `<input class="st-ops-small-input" type="number" min="1" id="ops-pol-q-${idx}" value="${it.qty}" oninput="${S.on((e) => { it.qty = Math.max(1, Math.floor(num(e.target.value)) || 1); touch(); })}"/>` : it.qty}</span><span>${editable ? `<input class="st-ops-small-input" type="number" min="0" step="0.01" id="ops-pol-c-${idx}" value="${it.cost}" oninput="${S.on((e) => { it.cost = num(e.target.value); touch(); })}"/>` : S.inr(it.cost)}</span><span style="text-align:right">${S.inr(num(it.qty) * num(it.cost))}</span><span>${editable ? `<button class="st-icon-btn" title="Remove" onclick="${S.on(() => { po.items.splice(idx, 1); touch(); })}">×</button>` : ""}</span></div>`).join("")}` : empty("No items", "Add product variants you're ordering from the supplier.");
    const main = `
      ${S.card("Supplier & destination", `<div class="st-grid-2"><div>${F.sel(po, "supplierId", "Supplier", [["", sups.length ? "Select supplier…" : "No suppliers yet"], ...sups.map((s) => [s.id, s.name])], { prefix: "po", disabled: !editable })}${editable ? S.btn("+ Add supplier", S.on(() => addSupplierModal((s) => { po.supplierId = s.id; touch(); })), "plain") : ""}${sup ? `<div class="st-muted" style="margin-top:6px">${esc([sup.contact, sup.phone, sup.email, sup.gstin && "GSTIN " + sup.gstin].filter(Boolean).join(" · "))}</div>` : ""}</div><div>${F.sel(po, "destination", "Destination", LOCATIONS, { prefix: "po", disabled: !editable })}</div></div>`)}
      ${S.card("Products", `${lines}${editable ? `<div style="margin-top:10px">${S.btn("+ Add products", S.on(() => pickVariant(({ p, v, qty }) => { const ex = po.items.find((i) => i.sku === v.sku); if (ex) ex.qty += qty; else po.items.push({ sku: v.sku, title: p.title, variant: v.title, qty, cost: num(v.costPrice) || 0, received: 0 }); touch(); }, { title: "Add products to purchase order", cost: true })))}</div>` : ""}`)}
      ${S.card("Cost summary", `<div class="st-grid-2">${F.num(po, "taxPct", "Tax % (GST on purchase)", { prefix: "po", live: true, disabled: !editable })}${F.num(po, "shipping", "Shipping / freight ₹", { prefix: "po", live: true, disabled: !editable })}</div><table class="st-ops-sum"><tr><td>Subtotal (${t.qty} units)</td><td>${S.inr(t.sub)}</td></tr><tr><td>Tax</td><td>${S.inr(t.tax)}</td></tr><tr><td>Shipping</td><td>${S.inr(po.shipping)}</td></tr><tr class="tot"><td>Total</td><td>${S.inr(t.total)}</td></tr></table>`)}
      ${(po.receipts || []).length ? S.card("Receive history", `<table class="sh-table"><tr><th>Date</th><th>Items</th></tr>${po.receipts.map((r) => `<tr><td>${S.date(r.at)}</td><td>${r.lines.map((l) => `${l.qty}× ${esc(l.title.slice(0, 40))} (${esc(l.sku)})`).join("<br>")}</td></tr>`).join("")}</table>`) : ""}`;
    const side = `
      ${S.card("Status", `<p>${poPill(po.status)}</p><p class="st-muted" style="margin:6px 0">Received ${t.received} of ${t.qty} units</p><div class="st-ops-row">
        ${po.status === "draft" ? S.btn("Mark as ordered", S.on(() => { if (!po.items.length) return S.toast("Add items first"); setStatus("ordered", "Marked as ordered"); }), "primary") : ""}
        ${["ordered", "partial"].includes(po.status) ? S.btn("Receive items", S.on(() => receivePO(po.id)), "primary") : ""}
        ${["partial", "received"].includes(po.status) ? S.btn("Close PO", S.on(() => setStatus("closed", "Purchase order closed"))) : ""}
        ${["draft", "ordered"].includes(po.status) ? S.btn("Cancel PO", S.on(() => S.confirm("Cancel this purchase order?", () => setStatus("cancelled", "Purchase order cancelled"), "Cancel PO")), "danger") : ""}</div>`)}
      ${S.card("Details", `${F.text(po, "expected", "Expected arrival", { prefix: "po", type: "date" })}${F.text(po, "reference", "Reference number", { prefix: "po", placeholder: "Supplier invoice / quote #" })}${F.area(po, "notes", "Notes to supplier", { prefix: "po" })}`)}
      ${S.card("History", (po.history || []).length ? `<ul class="st-ops-tl">${po.history.slice().reverse().map((h) => `<li>${esc(h.text)}<small>${S.date(h.at)}</small></li>`).join("")}</ul>` : `<span class="st-muted">No events yet</span>`)}`;
    return S.page({ title: isNew ? "Create purchase order" : po.number, back: "po", badges: isNew ? "" : poPill(po.status), actions: S.btn("Save", "Studio.saveCurrent()", "primary"), body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>` });
  };
  S.register("po", {
    title: "Purchase orders",
    render: () => {
      if (S.param("edit")) return poEditor(S.param("edit"));
      const sups = list("suppliers");
      const supName = (id) => (sups.find((s) => s.id === id) || {}).name || "—";
      return S.page({
        title: "Purchase orders",
        actions: `${S.btn("Add supplier", S.on(() => addSupplierModal(() => S.rerender())))}${S.btn("Create purchase order", S.on(() => S.go("po", { edit: "new" })), "primary")}`,
        body: `${S.table({
          id: "po", noun: "purchase orders", rows: list("purchaseOrders"), rowKey: (p) => p.id,
          columns: [
            { key: "number", label: "Purchase order", render: (p) => `<strong>${esc(p.number)}</strong>` },
            { key: "supplier", label: "Supplier", render: (p) => esc(supName(p.supplierId)), text: (p) => supName(p.supplierId) },
            { key: "destination", label: "Destination" },
            { key: "status", label: "Status", render: (p) => poPill(p.status), text: (p) => p.status },
            { key: "received", label: "Received", render: (p) => { const t = poTotals(p); return `${t.received} / ${t.qty}`; }, sort: (p) => poTotals(p).received },
            { key: "total", label: "Total", render: (p) => S.inr(poTotals(p).total), sort: (p) => poTotals(p).total, text: (p) => poTotals(p).total },
            { key: "expected", label: "Expected", render: (p) => (p.expected ? esc(shortDate(p.expected)) : "—") },
            { key: "reference", label: "Reference", hidden: true },
          ],
          filters: [{ key: "status", label: "Status", options: PO_STATUSES.map((s) => [s, titleCase(s)]), test: (p, v) => p.status === v }, { key: "dest", label: "Destination", options: LOCATIONS.map((l) => [l, l]), test: (p, v) => p.destination === v }],
          search: (p) => [p.number, supName(p.supplierId), p.reference, p.items.map((i) => i.title + " " + i.sku).join(" ")].join(" "),
          presetViews: [{ name: "Open", filters: { status: "ordered" } }, { name: "Partially received", filters: { status: "partial" } }],
          rowActions: (p) => (["ordered", "partial"].includes(p.status) ? [{ label: "Receive items", run: () => receivePO(p.id) }] : []),
          onOpen: (p) => { dropWork("po:" + p.id); S.go("po", { edit: p.id }); },
          emptyText: "No purchase orders yet — create one to restock frames, prints and packaging.",
          exportName: "uphariq-purchase-orders",
        })}${S.card(`Suppliers (${sups.length})`, sups.length ? `<div class="st-list">${sups.map((s) => `<div class="st-list-row"><span><strong>${esc(s.name)}</strong><br><span class="st-ops-mini">${esc([s.contact, s.phone, s.email, s.gstin].filter(Boolean).join(" · "))}</span></span><button class="st-btn-plain st-danger-text" onclick="${S.on(() => S.confirm(`Remove supplier ${esc(s.name)}?`, () => { saveList("suppliers", list("suppliers").filter((x) => x.id !== s.id)); S.rerender(); }, "Remove"))}">Remove</button></div>`).join("")}</div>` : empty("No suppliers yet", "Add the vendors you buy frames, prints and packaging from."))}`,
      });
    },
  });

  /* ───────── TRANSFERS ───────── */
  const trPill = (s) => S.pill(titleCase(s), s === "received" ? "ok" : s === "in transit" ? "info" : "neutral");
  const transferEditor = (id) => {
    const isNew = id === "new";
    const tr = work("tr:" + id, () => (isNew ? { id: S.uid("tr"), number: "T-" + (1001 + list("transfers").length), origin: "Jodhpur warehouse", destination: "Jaipur studio", items: [], status: "draft", expected: "", notes: "", createdAt: now(), history: [] } : S.clone(list("transfers").find((x) => x.id === id))));
    if (!tr) return S.page({ title: "Transfer not found", back: "transfers", body: "" });
    const editable = tr.status === "draft";
    const save = () => {
      if (tr.origin === tr.destination) { S.toast("Origin and destination must differ"); return false; }
      upsert("transfers", S.clone(tr)); S.toast("Transfer saved"); S.log("Transfer saved", tr.number);
      if (isNew) { WORK["tr:" + tr.id] = tr; dropWork("tr:new"); S.ui.params = { edit: tr.id }; }
      setTimeout(S.rerender, 0);
    };
    S.editor({ save, discard: () => { dropWork("tr:" + id); isNew ? S.go("transfers") : S.rerender(); } });
    const setStatus = (s, msg) => { if (save() === false) return; S.clearDirty(); tr.status = s; (tr.history = tr.history || []).push({ at: now(), text: msg }); upsert("transfers", S.clone(tr)); S.log("Transfer " + s, tr.number); };
    const touch = () => { S.markDirty(); S.rerender(); };
    return S.page({
      title: isNew ? "Create transfer" : tr.number, back: "transfers", badges: isNew ? "" : trPill(tr.status),
      actions: `${editable ? S.btn("Mark in transit", S.on(() => { if (!tr.items.length) return S.toast("Add items first"); setStatus("in transit", "Shipped — in transit"); })) : ""}${tr.status === "in transit" ? S.btn("Receive transfer", S.on(() => setStatus("received", "Received at " + tr.destination)), "primary") : ""}${S.btn("Save", "Studio.saveCurrent()", "primary")}`,
      body: `<div class="st-layout"><div>
        ${S.card("Locations", `<div class="st-grid-2">${F.sel(tr, "origin", "Origin", LOCATIONS, { prefix: "tr", disabled: !editable })}${F.sel(tr, "destination", "Destination", LOCATIONS, { prefix: "tr", disabled: !editable })}</div>`)}
        ${S.card("Products", `${tr.items.length ? tr.items.map((it, idx) => `<div class="st-list-row"><span><strong>${esc(it.title)}</strong><br><span class="st-ops-mini">${esc(it.variant)} · ${esc(it.sku)}</span></span><span class="st-ops-row">${editable ? `<input class="st-ops-small-input" style="width:80px" type="number" min="1" id="ops-trq-${idx}" value="${it.qty}" oninput="${S.on((e) => { it.qty = Math.max(1, Math.floor(num(e.target.value)) || 1); S.markDirty(); })}"/><button class="st-icon-btn" onclick="${S.on(() => { tr.items.splice(idx, 1); touch(); })}">×</button>` : it.qty + " units"}</span></div>`).join("") : empty("No items", "Add the variants you're moving.")}${editable ? `<div style="margin-top:10px">${S.btn("+ Add products", S.on(() => pickVariant(({ p, v, qty }) => { const ex = tr.items.find((i) => i.sku === v.sku); if (ex) ex.qty += qty; else tr.items.push({ sku: v.sku, title: p.title, variant: v.title, qty }); touch(); }, { title: "Add products to transfer" })))}</div>` : ""}`)}
        <div class="st-notice">The static demo tracks a single stock pool per variant, so transfers record movement history only. Per-location stock is kept by the production build.</div>
      </div><div>
        ${S.card("Details", `${F.text(tr, "expected", "Expected arrival", { prefix: "tr", type: "date" })}${F.area(tr, "notes", "Notes", { prefix: "tr" })}`)}
        ${S.card("History", (tr.history || []).length ? `<ul class="st-ops-tl">${tr.history.slice().reverse().map((h) => `<li>${esc(h.text)}<small>${S.date(h.at)}</small></li>`).join("")}</ul>` : `<span class="st-muted">No events yet</span>`)}
      </div></div>`,
    });
  };
  S.register("transfers", {
    title: "Transfers",
    render: () => {
      if (S.param("edit")) return transferEditor(S.param("edit"));
      return S.page({
        title: "Transfers",
        actions: S.btn("Create transfer", S.on(() => S.go("transfers", { edit: "new" })), "primary"),
        body: S.table({
          id: "transfers", noun: "transfers", rows: list("transfers"), rowKey: (t) => t.id,
          columns: [
            { key: "number", label: "Transfer", render: (t) => `<strong>${esc(t.number)}</strong>` },
            { key: "origin", label: "Origin" }, { key: "destination", label: "Destination" },
            { key: "status", label: "Status", render: (t) => trPill(t.status), text: (t) => t.status },
            { key: "qty", label: "Units", render: (t) => String(t.items.reduce((s, i) => s + num(i.qty), 0)), sort: (t) => t.items.reduce((s, i) => s + num(i.qty), 0) },
            { key: "expected", label: "Expected", render: (t) => (t.expected ? esc(shortDate(t.expected)) : "—") },
            { key: "createdAt", label: "Created", render: (t) => S.date(t.createdAt), sort: (t) => new Date(t.createdAt).getTime() },
          ],
          filters: [{ key: "status", label: "Status", options: [["draft", "Draft"], ["in transit", "In transit"], ["received", "Received"]], test: (t, v) => t.status === v }],
          search: (t) => [t.number, t.origin, t.destination, t.items.map((i) => i.title + " " + i.sku).join(" ")].join(" "),
          presetViews: [{ name: "In transit", filters: { status: "in transit" } }],
          onOpen: (t) => { dropWork("tr:" + t.id); S.go("transfers", { edit: t.id }); },
          emptyText: "No transfers yet — move stock between Jodhpur warehouse, Jaipur studio and Delhi 3PL.",
          exportName: "uphariq-transfers",
        }),
      });
    },
  });

  /* ───────── GIFT CARDS ───────── */
  const gcCode = () => { const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = ""; for (let i = 0; i < 16; i++) { s += a[Math.floor(Math.random() * a.length)]; if (i % 4 === 3 && i < 15) s += "-"; } return s; };
  const gcStatus = (g) => (g.disabled ? "disabled" : g.expiry && g.expiry < dayKey(new Date()) ? "expired" : num(g.balance) <= 0 ? "used" : "active");
  const gcModal = (g) => {
    const isNew = !g;
    g = g || { id: S.uid("gc"), code: gcCode(), initial: 500, balance: 500, expiry: "", customer: "", note: "", disabled: false, createdAt: now(), history: [] };
    S.modal({
      title: isNew ? "Issue gift card" : "Gift card ····" + g.code.slice(-4),
      body: `${S.copyBox(g.code, "Code")}
        ${isNew ? `<label class="st-field" style="margin-top:10px"><span class="sh-label">Initial value ₹</span><input class="sh-input" id="ops-gc-val" type="number" min="1" value="${g.initial}"/></label>` : `<p style="margin:10px 0">Balance <strong>${S.inr(g.balance)}</strong> of ${S.inr(g.initial)} · ${S.pill(titleCase(gcStatus(g)))}</p><label class="st-field"><span class="sh-label">Adjust balance (+/− ₹)</span><input class="sh-input" id="ops-gc-adj" type="number" value="0"/></label>`}
        <label class="st-field"><span class="sh-label">Expiry date (optional)</span><input class="sh-input" type="date" id="ops-gc-exp" value="${esc(g.expiry)}"/></label>
        <label class="st-field"><span class="sh-label">Customer email</span><input class="sh-input" id="ops-gc-cust" list="ops-gc-custlist" value="${esc(g.customer)}"/><datalist id="ops-gc-custlist">${customersAll().filter((c) => c.email).map((c) => `<option value="${esc(c.email)}">${esc(c.name)}</option>`).join("")}</datalist></label>
        <label class="st-field"><span class="sh-label">Internal note</span><input class="sh-input" id="ops-gc-note" value="${esc(g.note)}"/></label>
        ${!isNew && (g.history || []).length ? `<ul class="st-ops-tl">${g.history.slice().reverse().map((h) => `<li>${esc(h.text)}<small>${S.date(h.at)}</small></li>`).join("")}</ul>` : ""}
        <p class="st-muted">Gift card redemption at checkout is processed by the production build; this demo records issuance and balances.</p>`,
      actions: [
        ...(isNew ? [] : [{ label: g.disabled ? "Enable" : "Disable", kind: g.disabled ? "" : "danger", run: () => { g.disabled = !g.disabled; (g.history = g.history || []).push({ at: now(), text: g.disabled ? "Disabled" : "Enabled" }); upsert("giftCards", g); S.rerender(); } }]),
        { label: "Cancel" },
        { label: isNew ? "Issue" : "Save", kind: "primary", run: () => {
          if (isNew) { const v = num(document.getElementById("ops-gc-val").value); if (!(v > 0)) { S.toast("Enter a value"); return false; } g.initial = v; g.balance = v; g.history = [{ at: now(), text: `Issued for ${S.inr(v)}` }]; }
          else { const adj = num(document.getElementById("ops-gc-adj").value); if (adj) { if (num(g.balance) + adj < 0) { S.toast("Balance can't go below ₹0"); return false; } g.balance = r2(num(g.balance) + adj); (g.history = g.history || []).push({ at: now(), text: `Balance adjusted ${adj > 0 ? "+" : ""}${S.inr(adj)}` }); } }
          g.expiry = document.getElementById("ops-gc-exp").value; g.customer = document.getElementById("ops-gc-cust").value.trim(); g.note = document.getElementById("ops-gc-note").value;
          upsert("giftCards", g); S.log(isNew ? "Gift card issued" : "Gift card updated", "····" + g.code.slice(-4)); S.rerender();
        } },
      ],
    });
  };
  S.register("gift-cards", {
    title: "Gift cards",
    render: () => {
      const rows = list("giftCards");
      return S.page({
        title: "Gift cards",
        actions: S.btn("Issue gift card", S.on(() => gcModal(null)), "primary"),
        body: `<div class="sh-kpi-strip st-ops-kpis" style="margin-bottom:14px">${kpi("Active cards", rows.filter((g) => gcStatus(g) === "active").length)}${kpi("Outstanding balance", S.inr(rows.filter((g) => gcStatus(g) === "active").reduce((s, g) => s + num(g.balance), 0)))}${kpi("Issued value", S.inr(rows.reduce((s, g) => s + num(g.initial), 0)))}</div>${S.table({
          id: "gift-cards", noun: "gift cards", rows, rowKey: (g) => g.id,
          columns: [
            { key: "code", label: "Code", render: (g) => `<code>····${esc(g.code.slice(-4))}</code>`, text: (g) => g.code },
            { key: "status", label: "Status", render: (g) => S.pill(titleCase(gcStatus(g)), gcStatus(g) === "active" ? "ok" : "muted"), text: (g) => gcStatus(g), sort: (g) => gcStatus(g) },
            { key: "customer", label: "Customer", render: (g) => esc(g.customer || "—") },
            { key: "balance", label: "Balance", render: (g) => `${S.inr(g.balance)} <span class="st-muted">/ ${S.inr(g.initial)}</span>`, sort: (g) => num(g.balance), text: (g) => g.balance },
            { key: "expiry", label: "Expires", render: (g) => (g.expiry ? esc(shortDate(g.expiry)) : "Never") },
            { key: "createdAt", label: "Issued", render: (g) => S.date(g.createdAt), sort: (g) => new Date(g.createdAt).getTime() },
          ],
          filters: [{ key: "status", label: "Status", options: [["active", "Active"], ["disabled", "Disabled"], ["expired", "Expired"], ["used", "Fully used"]], test: (g, v) => gcStatus(g) === v }],
          search: (g) => [g.code, g.customer, g.note].join(" "),
          presetViews: [{ name: "Active", filters: { status: "active" } }],
          bulkActions: [{ label: "Disable", danger: true, run: (rs) => { const arr = list("giftCards"); arr.forEach((g) => { if (rs.some((r) => r.id === g.id)) { g.disabled = true; (g.history = g.history || []).push({ at: now(), text: "Disabled" }); } }); saveList("giftCards", arr); S.t.clearSel("gift-cards"); } }],
          rowActions: (g) => [{ label: "Copy code", run: () => S.copy(g.code) }, { label: g.disabled ? "Enable" : "Disable", run: () => { g.disabled = !g.disabled; upsert("giftCards", g); S.rerender(); } }],
          onOpen: (g) => gcModal(S.clone(g)), preview: (g) => gcModal(S.clone(g)),
          emptyText: "No gift cards issued yet",
          exportName: "uphariq-gift-cards",
        })}`,
      });
    },
  });

  /* ───────── REVIEWS moderation ───────── */
  const reviewRows = () => {
    const ov = S.get("reviewOverrides", {});
    return products().flatMap((p) => (p.reviews || []).map((r, idx) => {
      const id = p.slug + "#" + idx;
      const o = ov[id] || {};
      return { id, idx, p, product: p.title, slug: p.slug, author: r.authorName || "Customer", city: r.authorCity || "", rating: num(r.rating), title: r.title || "", body: r.body || "", verified: !!r.verifiedPurchase, status: o.status || r.status || "published", reply: o.reply != null ? o.reply : r.reply || "", featured: o.featured != null ? o.featured : !!r.featured, source: r.source || "Imported with catalog", createdAt: r.createdAt || "" };
    }));
  };
  const setReview = (rows, patch) => {
    const ov = S.get("reviewOverrides", {});
    rows.forEach((r) => {
      ov[r.id] = { ...(ov[r.id] || {}), ...patch };
      const rv = (r.p.reviews || [])[r.idx];
      if (rv) Object.assign(rv, patch); // mirror into catalog so the production importer receives moderation state
    });
    S.set("reviewOverrides", ov);
    S.persistCatalog();
    S.log("Reviews moderated", `${rows.length} × ${JSON.stringify(patch).slice(0, 60)}`);
    S.rerender();
  };
  const stars = (n) => `<span style="color:#A26416">${window.starsSvg ? window.starsSvg(n, 13) : `${Math.round(n)}/5`}</span>`;
  const reviewModal = (r) => S.modal({
    title: `Review · ${r.author}`,
    wide: true,
    body: `<p>${stars(r.rating)} ${r.verified ? S.pill("Verified purchase", "ok") : ""} ${S.pill(titleCase(r.status))} <span class="st-muted">· ${esc(r.source)}</span></p><h4 style="margin:8px 0 4px">${esc(r.title)}</h4><p style="font-size:13px;line-height:1.6">${esc(r.body)}</p><p class="st-muted">${esc(r.author)}${r.city ? ", " + esc(r.city) : ""} · on <b>${esc(r.product)}</b></p><label class="st-field" style="margin-top:12px"><span class="sh-label">Public reply from Uphariq</span><textarea class="sh-input" rows="3" id="ops-rv-reply">${esc(r.reply)}</textarea></label>`,
    actions: [{ label: "Close" }, { label: r.status === "hidden" ? "Publish" : "Hide", run: () => setReview([r], { status: r.status === "hidden" ? "published" : "hidden" }) }, { label: r.featured ? "Unfeature" : "Feature", run: () => setReview([r], { featured: !r.featured }) }, { label: "Save reply", kind: "primary", run: () => setReview([r], { reply: document.getElementById("ops-rv-reply").value.trim() }) }],
  });
  S.register("reviews", {
    title: "Reviews",
    render: () => {
      const rows = reviewRows();
      const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0;
      const ic0 = window.ic || (() => "");
      return S.page({
        title: "Product reviews",
        subtitle: "Real reviews imported with the catalog. Reviews are never generated — collect more with a post-purchase review request automation.",
        actions: S.btn("Set up review requests", S.on(() => S.go("automations"))),
        body: `<div class="sh-kpi-strip st-ops-kpis" style="margin-bottom:14px">${kpi("Reviews", rows.length)}${kpi("Average rating", rows.length ? `${avg.toFixed(2)} / 5` : "—")}${kpi("Products with reviews", new Set(rows.map((r) => r.slug)).size + " / " + products().length)}${kpi("Pending / hidden", rows.filter((r) => r.status !== "published").length)}</div>${S.table({
          id: "reviews", noun: "reviews", rows, rowKey: (r) => r.id,
          columns: [
            { key: "title", label: "Review", render: (r) => `<strong>${esc(r.title || r.body.slice(0, 40))}</strong>${r.featured ? " " + S.pill("Featured", "info") : ""}<div class="st-muted">${esc(r.body.slice(0, 90))}…</div>` },
            { key: "rating", label: "Rating", render: (r) => stars(r.rating), sort: (r) => r.rating, text: (r) => r.rating },
            { key: "product", label: "Product", render: (r) => esc(r.product.slice(0, 50)) },
            { key: "author", label: "Author", render: (r) => `${esc(r.author)}<div class="st-muted">${esc(r.city)}</div>` },
            { key: "status", label: "Status", render: (r) => S.pill(titleCase(r.status)), text: (r) => r.status },
            { key: "verified", label: "Verified", render: (r) => (r.verified ? "Yes" : "No") },
            { key: "source", label: "Source" },
            { key: "reply", label: "Reply", render: (r) => (r.reply ? `${ic0("check", 12)} Replied` : "—"), text: (r) => r.reply },
          ],
          filters: [
            { key: "status", label: "Status", options: [["published", "Published"], ["pending", "Pending"], ["hidden", "Hidden"]], test: (r, v) => r.status === v },
            { key: "rating", label: "Rating", options: [["5", "5 stars"], ["4", "4 stars"], ["3", "3 stars"], ["low", "1–2 stars"]], test: (r, v) => (v === "low" ? r.rating <= 2 : r.rating === Number(v)) },
          ],
          search: (r) => [r.title, r.body, r.author, r.product].join(" "),
          presetViews: [{ name: "Pending", filters: { status: "pending" } }, { name: "Low ratings", filters: { rating: "low" } }],
          bulkActions: [{ label: "Publish", run: (rs) => setReview(rs, { status: "published" }) }, { label: "Mark pending", run: (rs) => setReview(rs, { status: "pending" }) }, { label: "Hide", run: (rs) => setReview(rs, { status: "hidden" }) }, { label: "Feature", run: (rs) => setReview(rs, { featured: true }) }],
          rowActions: (r) => [{ label: "Reply", run: () => reviewModal(r) }, { label: r.status === "hidden" ? "Publish" : "Hide", run: () => setReview([r], { status: r.status === "hidden" ? "published" : "hidden" }) }, { label: r.featured ? "Unfeature" : "Feature", run: () => setReview([r], { featured: !r.featured }) }],
          onOpen: reviewModal, preview: reviewModal,
          emptyText: "No reviews yet",
          exportName: "uphariq-reviews",
        })}`,
      });
    },
  });

  /* ───────── CUSTOMERS ───────── */
  const custKey = (email, name) => (email ? lc(email) : "name:" + lc(name));
  const customerOrders = (emailOrKey) => { const k = lc(emailOrKey); return getOrders().filter((o) => (o.customer.email && lc(o.customer.email) === k) || custKey(o.customer.email, o.customer.name) === k); };
  const customersAll = () => {
    const map = new Map();
    const orders = getOrders();
    (D().seedCustomers || []).forEach((c) => {
      const name = [c.firstName, c.lastName].filter(Boolean).join(" ") || c.name || c.email;
      const k = custKey(c.email, name);
      map.set(k, { key: k, rec: c, name, firstName: c.firstName || "", lastName: c.lastName || "", email: c.email || "", phone: c.phone || "", address: (c.addresses && c.addresses[0]) || { city: c.city || "", state: c.state || "" }, segment: c.segment || "", acceptsEmail: !!c.acceptsEmailMkt, acceptsSms: !!c.acceptsSmsMkt, acceptsWhatsapp: !!c.acceptsWhatsappMkt, tags: c.tags || [], notes: c.notes || "", sample: c.source !== "studio", seedOrders: num(c.ordersCount), seedSpent: num(c.totalSpent), createdAt: c.createdAt || "" });
    });
    orders.forEach((o) => {
      const k = custKey(o.customer.email, o.customer.name);
      if (!map.has(k)) map.set(k, { key: k, rec: null, name: o.customer.name, firstName: o.customer.name.split(" ")[0], lastName: o.customer.name.split(" ").slice(1).join(" "), email: o.customer.email, phone: o.customer.phone, address: o.address, segment: "", acceptsEmail: false, acceptsSms: false, acceptsWhatsapp: false, tags: [], notes: "", sample: o.sample, seedOrders: 0, seedSpent: 0, createdAt: o.createdAt, derived: true });
      const c = map.get(k);
      (c.orderList = c.orderList || []).push(o);
    });
    return [...map.values()].map((c) => {
      const ol = (c.orderList || []).filter((o) => o.status !== "cancelled");
      const ordersN = ol.length || c.seedOrders;
      const spent = ol.length ? r2(ol.reduce((s, o) => s + netSales(o), 0)) : c.seedSpent;
      const last = ol.length ? ol.map((o) => o.createdAt).sort().pop() : "";
      const segment = c.segment || (spent >= 2000 ? "HIGH_VALUE" : ordersN >= 2 ? "REPEAT" : ordersN === 1 ? "NEW" : "PROSPECT");
      return { ...c, orders: ordersN, spent, lastOrderAt: last, segment, city: (c.address && c.address.city) || "", state: (c.address && c.address.state) || "", subscribed: c.acceptsEmail || c.acceptsSms || c.acceptsWhatsapp };
    });
  };
  const subLabel = (c) => [c.acceptsEmail && "Email", c.acceptsSms && "SMS", c.acceptsWhatsapp && "WhatsApp"].filter(Boolean).join(", ") || "Not subscribed";
  const saveCustomerRecord = (w, origKey) => {
    const D0 = D();
    D0.seedCustomers = D0.seedCustomers || [];
    let rec = D0.seedCustomers.find((c) => custKey(c.email, [c.firstName, c.lastName].filter(Boolean).join(" ")) === origKey);
    if (!rec) { rec = { source: "studio", createdAt: now(), ordersCount: 0, totalSpent: 0 }; D0.seedCustomers.push(rec); }
    Object.assign(rec, { email: w.email.trim(), firstName: w.firstName.trim(), lastName: w.lastName.trim(), phone: w.phone.trim(), segment: w.segment || rec.segment || "", acceptsEmailMkt: !!w.acceptsEmail, acceptsSmsMkt: !!w.acceptsSms, acceptsWhatsappMkt: !!w.acceptsWhatsapp, tags: String(w.tagsText || "").split(",").map((x) => x.trim()).filter(Boolean), notes: w.notes, addresses: w.addresses, city: (w.addresses[0] || {}).city || "", state: (w.addresses[0] || {}).state || "" });
    rec.timeline = [...(rec.timeline || []), ...(w.newEvents || [])];
    S.persistCatalog();
    return rec;
  };
  const customerDetail = (key) => {
    const isNew = key === "new";
    const all = customersAll();
    const c = isNew ? null : all.find((x) => x.key === lc(key) || lc(x.email) === lc(key) || lc(x.name) === lc(key));
    if (!isNew && !c) return S.page({ title: "Customer not found", back: "customers", body: S.card("", empty("This customer doesn't exist", "")) });
    const wk = "cust:" + (isNew ? "new" : c.key);
    const w = work(wk, () => (isNew ? { firstName: "", lastName: "", email: "", phone: "", segment: "", acceptsEmail: false, acceptsSms: false, acceptsWhatsapp: false, tagsText: "", notes: "", addresses: [{ line1: "", city: "", state: "", postalCode: "", country: "India" }], newEvents: [] } : { firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone, segment: c.rec ? c.rec.segment || "" : "", acceptsEmail: c.acceptsEmail, acceptsSms: c.acceptsSms, acceptsWhatsapp: c.acceptsWhatsapp, tagsText: (c.tags || []).join(", "), notes: c.notes, addresses: S.clone((c.rec && c.rec.addresses) || [{ line1: c.address.line1 || "", city: c.address.city || "", state: c.address.state || "", postalCode: c.address.postalCode || "", country: "India" }]), newEvents: [] }));
    const save = () => {
      if (!w.email.trim() && !w.phone.trim()) { S.toast("Add an email or phone"); return false; }
      if (!w.firstName.trim()) { S.toast("Add a first name"); return false; }
      const dup = isNew && customersAll().some((x) => w.email && lc(x.email) === lc(w.email.trim()));
      if (dup) { S.toast("A customer with this email already exists"); return false; }
      const prevConsent = c ? [c.acceptsEmail, c.acceptsSms, c.acceptsWhatsapp].join() : "";
      if (c && prevConsent !== [w.acceptsEmail, w.acceptsSms, w.acceptsWhatsapp].join()) w.newEvents.push({ at: now(), text: "Marketing consent updated: " + subLabel(w) });
      if (isNew) w.newEvents.push({ at: now(), text: "Customer created in Studio" });
      const rec = saveCustomerRecord(w, isNew ? "__none__" : c.key);
      S.log(isNew ? "Customer created" : "Customer updated", rec.email || rec.phone);
      S.toast("Customer saved");
      dropWork(wk);
      const nk = custKey(rec.email, [rec.firstName, rec.lastName].filter(Boolean).join(" "));
      S.ui.params = { edit: nk };
      setTimeout(S.rerender, 0);
    };
    S.editor({ save, discard: () => { dropWork(wk); isNew ? S.go("customers") : S.rerender(); } });
    const ol = c ? (c.orderList || []) : [];
    const keys = all.map((x) => x.key);
    const timeline = [...((c && c.rec && c.rec.timeline) || []), ...ol.map((o) => ({ at: o.createdAt, text: `Placed order ${o.orderNumber} · ${S.inr(o.total)}` }))].sort((a, b) => new Date(b.at) - new Date(a.at));
    const main = `
      ${c && c.sample ? `<div class="st-notice st-notice-info">Sample customer — demonstration data. Edits are saved in this browser.</div>` : ""}
      ${c ? `<div class="sh-kpi-strip st-ops-kpis" style="margin-bottom:14px">${kpi("Lifetime value", S.inr(c.spent))}${kpi("Orders", c.orders)}${kpi("Average order", S.inr(c.orders ? c.spent / c.orders : 0))}${kpi("Last order", c.lastOrderAt ? shortDate(c.lastOrderAt) : "—")}</div>` : ""}
      ${S.card("Profile", `<div class="st-grid-2">${F.text(w, "firstName", "First name", { prefix: "cu", required: true })}${F.text(w, "lastName", "Last name", { prefix: "cu" })}</div><div class="st-grid-2">${F.text(w, "email", "Email", { prefix: "cu", type: "email" })}${F.text(w, "phone", "Phone", { prefix: "cu", placeholder: "+91 98xxxxxxxx" })}</div>${F.sel(w, "segment", "Segment override", [["", "Automatic (from orders)"], ["NEW", "New"], ["REPEAT", "Repeat"], ["HIGH_VALUE", "High value"], ["VIP", "VIP"], ["CORPORATE", "Corporate"]], { prefix: "cu", live: false })}`)}
      ${S.card("Addresses", `${w.addresses.map((a, i) => `<div style="${i ? "border-top:1px solid #eef1f4;padding-top:10px;margin-top:6px" : ""}"><div class="st-ops-between"><strong style="font-size:12.5px">${i === 0 ? "Default address" : "Address " + (i + 1)}</strong>${i ? `<button class="st-btn-plain st-danger-text" onclick="${S.on(() => { w.addresses.splice(i, 1); S.markDirty(); S.rerender(); })}">Remove</button>` : ""}</div>${F.text(a, "line1", "Address", { prefix: "ca" + i })}<div class="st-grid-3">${F.text(a, "city", "City", { prefix: "ca" + i })}${F.text(a, "state", "State", { prefix: "ca" + i })}${F.text(a, "postalCode", "PIN", { prefix: "ca" + i })}</div></div>`).join("")}${S.btn("＋ Add address", S.on(() => { w.addresses.push({ line1: "", city: "", state: "", postalCode: "", country: "India" }); S.markDirty(); S.rerender(); }), "plain")}`)}
      ${c ? S.card(`Orders (${ol.length})`, ol.length ? `<table class="sh-table"><tr><th>Order</th><th>Date</th><th>Total</th><th>Payment</th><th>Fulfilment</th></tr>${ol.map((o) => `<tr><td><button class="st-btn-plain" onclick="${S.on(() => S.go("orders", { edit: o.orderNumber }))}"><b>${esc(o.orderNumber)}</b></button> ${o.sample ? sampleTag() : ""}</td><td>${S.date(o.createdAt)}</td><td>${S.inr(o.total)}</td><td>${payPill(o.paymentStatus)}</td><td>${fulPill(o.fulfillmentStatus)}</td></tr>`).join("")}</table>` : empty("No orders yet", ""), S.btn("Create order", S.on(() => { const d = newDraft(); d.customer = { name: c.name, email: c.email, phone: c.phone, line1: c.address.line1 || "", city: c.city, state: c.state, postalCode: c.address.postalCode || "" }; WORK["draft:new"] = d; S.go("drafts", { edit: "new" }); }))) : ""}
      ${c ? S.card("Timeline", timeline.length ? `<ul class="st-ops-tl">${timeline.map((t) => `<li>${esc(t.text)}<small>${S.date(t.at)}</small></li>`).join("")}</ul>` : `<span class="st-muted">No events yet</span>`) : ""}`;
    const side = `
      ${S.card("Marketing consent", `${F.chk(w, "acceptsEmail", "Email marketing", { prefix: "cm", live: false })}<br>${F.chk(w, "acceptsSms", "SMS marketing", { prefix: "cm", live: false })}<br>${F.chk(w, "acceptsWhatsapp", "WhatsApp marketing", { prefix: "cm", live: false })}<p class="st-muted" style="margin-top:8px">Only record consent the customer actually gave (DPDP Act 2023).</p>`)}
      ${S.card("Tags", F.text(w, "tagsText", "Tags (comma separated)", { prefix: "ct", placeholder: "corporate, jodhpur, wedding" }))}
      ${S.card("Notes", F.area(w, "notes", "Internal notes", { prefix: "cn", rows: 4 }))}
      ${c && (c.email || c.phone) ? S.card("Contact", `${c.email ? `<a class="sh-btn" href="mailto:${esc(c.email)}">Email</a> ` : ""}${c.phone ? `<a class="sh-btn" target="_blank" rel="noopener" href="https://wa.me/${esc(String(c.phone).replace(/\D/g, ""))}">WhatsApp ↗</a>` : ""}`) : ""}`;
    return S.page({
      title: isNew ? "New customer" : c.name,
      back: "customers",
      badges: c ? `${S.pill(titleCase(c.segment), "info")} ${c.sample ? sampleTag() : ""}` : "",
      subtitle: c ? `${esc(c.city || "")}${c.state ? ", " + esc(c.state) : ""} · Customer for ${c.createdAt ? Math.max(0, Math.round((Date.now() - new Date(c.createdAt)) / 86400000)) + " days" : "—"}` : "",
      actions: `${S.btn("Save", "Studio.saveCurrent()", "primary")}${c ? S.prevNext("customers", keys, c.key, "edit") : ""}`,
      body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>`,
    });
  };
  const customersList = () => {
    const rows = customersAll();
    return S.page({
      title: "Customers",
      subtitle: `${rows.length} customers · built from Sample customers and checkout orders in this browser`,
      actions: `${S.btn("Segments", S.on(() => S.go("segments")))}${S.btn("Add customer", S.on(() => S.go("customers", { edit: "new" })), "primary")}`,
      body: S.table({
        id: "customers", noun: "customers", rows, rowKey: (c) => c.key,
        columns: [
          { key: "name", label: "Customer", render: (c) => `<strong>${esc(c.name)}</strong> ${c.sample ? sampleTag() : ""}` },
          { key: "email", label: "Email" },
          { key: "phone", label: "Phone" },
          { key: "location", label: "Location", render: (c) => esc([c.city, c.state].filter(Boolean).join(", ") || "—"), text: (c) => [c.city, c.state].filter(Boolean).join(", ") },
          { key: "orders", label: "Orders", sort: (c) => c.orders },
          { key: "spent", label: "Amount spent", render: (c) => S.inr(c.spent), sort: (c) => c.spent, text: (c) => c.spent },
          { key: "segment", label: "Segment", render: (c) => S.pill(titleCase(c.segment), "info"), text: (c) => c.segment },
          { key: "subscribed", label: "Subscribed", render: (c) => esc(subLabel(c)), text: (c) => subLabel(c) },
          { key: "tags", label: "Tags", render: (c) => (c.tags || []).map((t) => `<span class="st-chip">${esc(t)}</span>`).join(" "), text: (c) => (c.tags || []).join(", ") },
        ],
        filters: [
          { key: "segment", label: "Segment", options: [["NEW", "New"], ["REPEAT", "Repeat"], ["HIGH_VALUE", "High value"], ["PROSPECT", "Prospect"], ["VIP", "VIP"], ["CORPORATE", "Corporate"]], test: (c, v) => c.segment === v },
          { key: "sub", label: "Subscribed", options: [["email", "Email"], ["sms", "SMS"], ["whatsapp", "WhatsApp"], ["none", "Not subscribed"]], test: (c, v) => (v === "email" ? c.acceptsEmail : v === "sms" ? c.acceptsSms : v === "whatsapp" ? c.acceptsWhatsapp : !c.subscribed) },
          { key: "orders", label: "Orders", options: [["0", "No orders"], ["1", "1 order"], ["2", "2+ orders"]], test: (c, v) => (v === "2" ? c.orders >= 2 : c.orders === Number(v)) },
        ],
        search: (c) => [c.name, c.email, c.phone, c.city, c.state, (c.tags || []).join(" ")].join(" "),
        presetViews: [{ name: "Repeat buyers", filters: { orders: "2" } }, { name: "WhatsApp subscribers", filters: { sub: "whatsapp" } }, { name: "High value", filters: { segment: "HIGH_VALUE" } }],
        bulkActions: [{ label: "Add tag", run: (rs) => S.ask("Add tag", "Tag", "", (t) => { rs.forEach((c) => { const w = { firstName: c.firstName || c.name, lastName: c.lastName, email: c.email, phone: c.phone, segment: c.rec ? c.rec.segment : "", acceptsEmail: c.acceptsEmail, acceptsSms: c.acceptsSms, acceptsWhatsapp: c.acceptsWhatsapp, tagsText: [...new Set([...(c.tags || []), t])].join(", "), notes: c.notes, addresses: (c.rec && c.rec.addresses) || [c.address || {}], newEvents: [{ at: now(), text: "Tag added: " + t }] }; saveCustomerRecord(w, c.key); }); S.t.clearSel("customers"); S.toast("Tag added"); }) }],
        rowActions: (c) => [{ label: "Create draft order", run: () => { const d = newDraft(); d.customer = { name: c.name, email: c.email, phone: c.phone, line1: (c.address && c.address.line1) || "", city: c.city, state: c.state, postalCode: (c.address && c.address.postalCode) || "" }; WORK["draft:new"] = d; S.go("drafts", { edit: "new" }); } }],
        onOpen: (c) => { dropWork("cust:" + c.key); S.go("customers", { edit: c.key }); },
        emptyText: "No customers yet",
        exportName: "uphariq-customers",
      }),
    });
  };
  S.register("customers", { title: "Customers", render: () => (S.param("edit") ? customerDetail(S.param("edit")) : customersList()) });

  /* ───────── SEGMENTS ───────── */
  const SEG_FIELDS = [["orders", "Number of orders"], ["spent", "Amount spent (₹)"], ["lastOrderDays", "Days since last order"], ["tag", "Customer tag"], ["city", "City"], ["state", "State"], ["subscribed", "Subscribed to"]];
  const SEG_OPS = { orders: [[">=", "at least"], ["<=", "at most"], ["=", "exactly"]], spent: [[">=", "at least"], ["<=", "at most"]], lastOrderDays: [["<=", "within (days)"], [">=", "more than (days)"]], tag: [["has", "has"], ["not", "doesn't have"]], city: [["is", "is"], ["not", "is not"]], state: [["is", "is"], ["not", "is not"]], subscribed: [["is", "is"]] };
  const SEG_PRESETS = [
    { id: "preset-repeat", name: "Repeat buyers", match: "all", conditions: [{ field: "orders", op: ">=", value: 2 }], preset: true },
    { id: "preset-high", name: "High value ₹2000+", match: "all", conditions: [{ field: "spent", op: ">=", value: 2000 }], preset: true },
    { id: "preset-wa", name: "Subscribed to WhatsApp", match: "all", conditions: [{ field: "subscribed", op: "is", value: "whatsapp" }], preset: true },
  ];
  const allSegments = () => [...SEG_PRESETS, ...list("segments")];
  const condTest = (c, k) => {
    const v = k.value;
    switch (k.field) {
      case "orders": case "spent": { const x = k.field === "orders" ? c.orders : c.spent; return k.op === ">=" ? x >= num(v) : k.op === "<=" ? x <= num(v) : x === num(v); }
      case "lastOrderDays": { if (!c.lastOrderAt) return k.op === ">="; const d = (Date.now() - new Date(c.lastOrderAt)) / 86400000; return k.op === "<=" ? d <= num(v) : d >= num(v); }
      case "tag": { const has = (c.tags || []).map(lc).includes(lc(v)); return k.op === "not" ? !has : has; }
      case "city": case "state": { const eq = lc(c[k.field]) === lc(v); return k.op === "not" ? !eq : eq; }
      case "subscribed": return v === "email" ? c.acceptsEmail : v === "sms" ? c.acceptsSms : v === "whatsapp" ? c.acceptsWhatsapp : c.subscribed;
    }
    return true;
  };
  const segMembers = (seg, custs) => { custs = custs || customersAll(); const cs = seg.conditions || []; if (!cs.length) return custs; return custs.filter((c) => (seg.match === "any" ? cs.some((k) => condTest(c, k)) : cs.every((k) => condTest(c, k)))); };
  S.register("segments", {
    title: "Segments",
    render: () => {
      const segs = allSegments();
      const selId = S.param("seg") || segs[0].id;
      const base = segs.find((s) => s.id === selId) || segs[0];
      const seg = work("seg:" + base.id, () => S.clone(base));
      const members = segMembers(seg);
      const total = customersAll().length;
      const touch = () => S.rerender();
      const save = (asNew) => {
        if (!seg.name.trim()) return S.toast("Name the segment");
        const out = S.clone(seg);
        if (asNew || seg.preset) { out.id = S.uid("seg"); out.preset = false; if (seg.preset || asNew) out.name = seg.preset ? seg.name + " (custom)" : seg.name; }
        out.updatedAt = now();
        upsert("segments", out);
        dropWork("seg:" + base.id);
        S.log("Segment saved", out.name);
        S.toast(`Segment “${out.name}” saved — it stores conditions and re-evaluates live`);
        S.go("segments", { seg: out.id });
      };
      const fieldOpts = (k) => k.field === "subscribed" ? [["email", "Email"], ["sms", "SMS"], ["whatsapp", "WhatsApp"], ["any", "Any channel"]] : null;
      const condRows = (seg.conditions || []).map((k, i) => `<div class="st-ops-cond">${F.sel(k, "field", i ? (seg.match === "any" ? "OR" : "AND") : "Where", SEG_FIELDS, { prefix: "sg" + i, dirty: false, onset: () => { k.op = SEG_OPS[k.field][0][0]; k.value = k.field === "subscribed" ? "whatsapp" : ""; } })}${F.sel(k, "op", "Condition", SEG_OPS[k.field] || [], { prefix: "sg" + i, dirty: false })}${fieldOpts(k) ? F.sel(k, "value", "Value", fieldOpts(k), { prefix: "sg" + i, dirty: false }) : F.text(k, "value", "Value", { prefix: "sg" + i, dirty: false, live: true, type: ["orders", "spent", "lastOrderDays"].includes(k.field) ? "number" : "text" })}<button class="st-icon-btn" style="margin-bottom:14px" title="Remove condition" onclick="${S.on(() => { seg.conditions.splice(i, 1); touch(); })}">×</button></div>`).join("");
      const left = S.card("Segments", `<div class="st-list">${segs.map((s) => `<div class="st-list-row ${s.id === base.id ? "st-tree-row sel" : ""}" style="cursor:pointer" onclick="${S.on(() => S.go("segments", { seg: s.id }))}"><span>${esc(s.name)} ${s.preset ? S.pill("Preset", "muted") : ""}</span><span class="st-muted">${segMembers(s).length}</span></div>`).join("")}</div><div style="margin-top:10px">${S.btn("＋ New segment", S.on(() => { const n = { id: S.uid("seg"), name: "Untitled segment", match: "all", conditions: [{ field: "orders", op: ">=", value: 1 }] }; upsert("segments", n); S.go("segments", { seg: n.id }); }))}</div>`);
      const builder = `${S.card("Conditions", `${F.text(seg, "name", "Segment name", { prefix: "sgn", dirty: false })}<div class="st-ops-row" style="margin-bottom:10px"><span class="sh-label">Customers must match</span>${F.sel(seg, "match", "", [["all", "ALL conditions (AND)"], ["any", "ANY condition (OR)"]], { prefix: "sgm", dirty: false })}</div>${condRows || `<p class="st-muted">No conditions — matches all customers.</p>`}<div class="st-ops-between" style="margin-top:8px">${S.btn("＋ Add condition", S.on(() => { seg.conditions.push({ field: "spent", op: ">=", value: 1000 }); touch(); }))}<span class="st-ops-row">${seg.preset ? "" : S.btn("Delete", S.on(() => S.confirm("Delete this segment? Customers are not affected.", () => { saveList("segments", list("segments").filter((x) => x.id !== base.id)); S.go("segments"); }, "Delete")), "danger")}${seg.preset ? "" : S.btn("Save as new", S.on(() => save(true)))}${S.btn(seg.preset ? "Save as custom segment" : "Save segment", S.on(() => save(false)), "primary")}</span></div>`, `<strong style="font-size:15px">${members.length}</strong> <span class="st-muted">of ${total} customers</span>`)}
        ${S.table({ id: "segment-members", noun: "members", rows: members, rowKey: (c) => c.key, columns: [{ key: "name", label: "Customer", render: (c) => `<strong>${esc(c.name)}</strong> ${c.sample ? sampleTag() : ""}` }, { key: "email", label: "Email" }, { key: "orders", label: "Orders", sort: (c) => c.orders }, { key: "spent", label: "Spent", render: (c) => S.inr(c.spent), sort: (c) => c.spent }, { key: "city", label: "City" }, { key: "sub", label: "Subscribed", render: (c) => esc(subLabel(c)) }], search: (c) => c.name + " " + c.email, onOpen: (c) => S.go("customers", { edit: c.key }), emptyText: "No customers match this segment yet", exportName: "segment-" + S.slugify(seg.name) })}`;
      return S.page({ title: "Segments", subtitle: "Segments store conditions and re-evaluate every time they're opened or used in a campaign.", actions: S.btn("Create campaign for this segment", S.on(() => { const c = newCampaign(); c.segmentId = base.id; WORK["camp:new"] = c; S.go("campaigns", { edit: "new" }); })), body: `<div class="st-layout" style="grid-template-columns:minmax(220px,1fr) minmax(0,2.4fr)"><div>${left}</div><div>${builder}</div></div>` });
    },
  });

  /* ───────── DISCOUNTS ───────── */
  const discKey = (d) => d.id || d.code;
  const discKind = (d) => d.kind || (d.type === "FREE_SHIPPING" ? "shipping" : d.type === "BUY_X_GET_Y" ? "bxgy" : d.appliesTo && d.appliesTo !== "all" ? "products" : "order");
  const discStatus = (d) => { if (d.disabled) return "disabled"; const t = Date.now(); if (d.startsAt && new Date(d.startsAt).getTime() > t) return "scheduled"; if (d.endsAt && new Date(d.endsAt).getTime() < t) return "expired"; if (d.usageLimit && num(d.usageCount) >= num(d.usageLimit)) return "expired"; return "active"; };
  const discPill = (s) => S.pill(titleCase(s), s === "active" ? "ok" : s === "scheduled" ? "info" : "muted");
  const KIND_LABEL = { products: "Amount off products", order: "Amount off order", bxgy: "Buy X get Y", shipping: "Free shipping" };
  const discValueText = (d) => { const k = discKind(d); if (k === "shipping") return "Free shipping"; if (k === "bxgy") return `Buy ${d.buyQty || 2} get ${d.getQty || 1} ${num(d.getPercent ?? 100) >= 100 ? "free" : num(d.getPercent) + "% off"}`; const pct = d.valueType ? d.valueType === "percent" : d.type !== "FIXED_AMOUNT"; return pct ? `${num(d.value)}% off` : `${S.inr(d.value)} off`; };
  const discSummary = (d) => [discValueText(d), d.minOrderAmount ? `min ${S.inr(d.minOrderAmount)}` : d.minQuantity ? `min ${d.minQuantity} items` : "", d.isAutomatic ? "automatic" : "code"].filter(Boolean).join(" · ");
  const discountEditor = (id) => {
    const isNew = id === "new";
    const src = isNew ? null : (D().discounts || []).find((d) => discKey(d) === id);
    if (!isNew && !src) return S.page({ title: "Discount not found", back: "discounts", body: "" });
    const w = work("disc:" + id, () => {
      const d = S.clone(src || {});
      return {
        id: d.id || S.uid("disc"), code: d.code || "", title: d.title || "", description: d.description || "", kind: isNew ? "order" : discKind(d),
        method: d.isAutomatic ? "automatic" : "code", valueType: d.valueType || (d.type === "FIXED_AMOUNT" ? "fixed" : "percent"), value: d.value ?? 10, maxDiscountAmount: d.maxDiscountAmount ?? "",
        appliesTo: d.appliesTo || "all", appliesToIds: d.appliesToIds || [], minReq: d.minOrderAmount ? "amount" : d.minQuantity ? "qty" : "none", minOrderAmount: d.minOrderAmount || 0, minQuantity: d.minQuantity || 0,
        eligibility: d.eligibility || "all", segmentId: d.segmentId || "", customerEmails: d.customerEmails || "", usageLimit: d.usageLimit || "", oncePerCustomer: !!d.oncePerCustomer,
        combineProduct: !!d.combineProduct, combineOrder: !!d.combineOrder, combineShipping: d.combineShipping !== false,
        startsLocal: isoToLocalIST(d.startsAt || (isNew ? now() : "")), endsLocal: isoToLocalIST(d.endsAt || ""), hasEnd: !!d.endsAt, disabled: !!d.disabled,
        buyQty: d.buyQty || 2, getQty: d.getQty || 1, getPercent: d.getPercent ?? 100, origType: d.type || "", usageCount: d.usageCount || 0,
      };
    });
    const save = () => {
      const code = w.code.trim().toUpperCase().replace(/\s+/g, "");
      if (w.method === "code" && !code) { S.toast("Enter a discount code"); return false; }
      if (!w.title.trim() && w.method === "automatic") { S.toast("Enter a title for the automatic discount"); return false; }
      if (["order", "products"].includes(w.kind) && !(num(w.value) > 0)) { S.toast("Enter a discount value"); return false; }
      if (w.valueType === "percent" && num(w.value) > 100) { S.toast("Percentage can't exceed 100"); return false; }
      if (w.hasEnd && w.endsLocal && w.startsLocal && w.endsLocal <= w.startsLocal) { S.toast("End date must be after the start date"); return false; }
      const finalCode = code || S.slugify(w.title).toUpperCase().replace(/-/g, "").slice(0, 16) || "AUTO" + Date.now().toString(36).toUpperCase();
      const dup = (D().discounts || []).find((d) => d.code === finalCode && discKey(d) !== id && d.id !== w.id);
      if (dup) { S.toast("Another discount already uses this code"); return false; }
      const type = w.kind === "shipping" ? "FREE_SHIPPING" : w.kind === "bxgy" ? "BUY_X_GET_Y" : w.origType === "BUY_MORE_SAVE_MORE" && w.valueType === "percent" ? "BUY_MORE_SAVE_MORE" : w.valueType === "percent" ? "PERCENTAGE" : "FIXED_AMOUNT";
      const rec = {
        ...(src || {}), id: w.id, code: finalCode, title: w.title.trim() || finalCode, description: w.description || (w.title || finalCode), type, kind: w.kind, valueType: w.valueType,
        value: w.kind === "shipping" ? 0 : w.kind === "bxgy" ? num(w.getPercent) : num(w.value), maxDiscountAmount: num(w.maxDiscountAmount) || (w.valueType === "fixed" ? num(w.value) : 1000),
        minOrderAmount: w.minReq === "amount" ? num(w.minOrderAmount) : 0, minQuantity: w.minReq === "qty" ? num(w.minQuantity) : w.kind === "bxgy" ? num(w.buyQty) : 0, isAutomatic: w.method === "automatic",
        appliesTo: w.kind === "products" ? w.appliesTo : "all", appliesToIds: w.kind === "products" ? w.appliesToIds : [], eligibility: w.eligibility, segmentId: w.segmentId, customerEmails: w.customerEmails,
        usageLimit: num(w.usageLimit) || null, oncePerCustomer: w.oncePerCustomer, combineProduct: w.combineProduct, combineOrder: w.combineOrder, combineShipping: w.combineShipping,
        startsAt: localISTToIso(w.startsLocal) || now(), endsAt: w.hasEnd ? localISTToIso(w.endsLocal) : null, disabled: w.disabled, buyQty: num(w.buyQty), getQty: num(w.getQty), getPercent: num(w.getPercent), usageCount: num(w.usageCount), updatedAt: now(),
      };
      const arr = D().discounts = D().discounts || [];
      const i = arr.findIndex((d) => discKey(d) === id || d.id === w.id);
      if (i >= 0) arr[i] = rec; else arr.unshift(rec);
      S.persistCatalog();
      S.log(isNew ? "Discount created" : "Discount saved", rec.code);
      S.toast("Discount saved");
      dropWork("disc:" + id);
      S.ui.params = { edit: discKey(rec) };
      setTimeout(S.rerender, 0);
    };
    S.editor({ save, discard: () => { dropWork("disc:" + id); isNew ? S.go("discounts") : S.rerender(); } });
    const preview = { ...w, isAutomatic: w.method === "automatic", type: w.valueType === "fixed" ? "FIXED_AMOUNT" : "PERCENTAGE", minOrderAmount: w.minReq === "amount" ? w.minOrderAmount : 0, minQuantity: w.minReq === "qty" ? w.minQuantity : 0, startsAt: localISTToIso(w.startsLocal), endsAt: w.hasEnd ? localISTToIso(w.endsLocal) : null };
    const pickTargets = () => {
      const opts = w.appliesTo === "collections" ? (D().collections || []).map((c) => [c.slug, c.title]) : products().map((p) => [p.slug, p.title]);
      S.modal({ title: w.appliesTo === "collections" ? "Choose collections" : "Choose products", wide: true, body: `<div class="st-ops-pick" style="max-height:420px">${opts.map(([v, l]) => `<label class="st-list-row" style="padding:7px 10px"><span class="st-check"><input type="checkbox" class="ops-dt" value="${esc(v)}" ${w.appliesToIds.includes(v) ? "checked" : ""}/> ${esc(l.slice(0, 80))}</span></label>`).join("")}</div>`, actions: [{ label: "Cancel" }, { label: "Done", kind: "primary", run: () => { w.appliesToIds = [...document.querySelectorAll(".ops-dt:checked")].map((x) => x.value); S.markDirty(); S.rerender(); } }] });
    };
    const lv = { prefix: "dz", live: true };
    const main = `
      ${S.card(KIND_LABEL[w.kind], `${F.sel(w, "kind", "Discount type", Object.entries(KIND_LABEL), { prefix: "dz" })}
        <div class="st-ops-row" style="margin-bottom:10px">${["code", "automatic"].map((m) => `<label class="st-check" style="margin-right:14px"><input type="radio" name="ops-dz-method" ${w.method === m ? "checked" : ""} onchange="${S.on(() => { w.method = m; S.markDirty(); S.rerender(); })}"/> ${m === "code" ? "Discount code" : "Automatic discount"}</label>`).join("")}</div>
        ${w.method === "code" ? `<div class="st-ops-row" style="align-items:flex-end">${`<div style="flex:1">${F.text(w, "code", "Discount code", { prefix: "dz", placeholder: "e.g. DIWALI20", help: "Customers enter this code at checkout." })}</div>`}${S.btn("Generate", S.on(() => { w.code = "UPH" + Math.random().toString(36).slice(2, 8).toUpperCase(); S.markDirty(); S.rerender(); }))}</div>` : ""}
        ${F.text(w, "title", w.method === "automatic" ? "Title (shown at checkout)" : "Internal title", { prefix: "dz" })}${F.text(w, "description", "Offer description (Offer display / banners)", { prefix: "dz" })}`)}
      ${["order", "products"].includes(w.kind) ? S.card("Value", `<div class="st-grid-2">${F.sel(w, "valueType", "Type", [["percent", "Percentage"], ["fixed", "Fixed amount (₹)"]], { prefix: "dz" })}${F.num(w, "value", w.valueType === "percent" ? "Percentage %" : "Amount ₹", lv)}</div>${w.valueType === "percent" ? F.num(w, "maxDiscountAmount", "Maximum discount ₹ (cap)", { prefix: "dz" }) : ""}
        ${w.kind === "products" ? `${F.sel(w, "appliesTo", "Applies to", [["all", "All products"], ["collections", "Specific collections"], ["products", "Specific products"]], { prefix: "dz", onset: () => { w.appliesToIds = []; } })}${w.appliesTo !== "all" ? `<div class="st-ops-row">${S.btn("Browse " + w.appliesTo, S.on(pickTargets))}<span class="st-muted">${w.appliesToIds.length} selected</span></div>` : ""}` : ""}`) : ""}
      ${w.kind === "bxgy" ? S.card("Customer buys / gets", `<div class="st-grid-3">${F.num(w, "buyQty", "Buys quantity", lv)}${F.num(w, "getQty", "Gets quantity", lv)}${F.num(w, "getPercent", "Discount on 'get' items %", { ...lv, help: "100 = free" })}</div>`) : ""}
      ${w.kind === "shipping" ? S.card("Shipping", `<p class="st-muted">Free standard shipping across India. Combine with a minimum requirement below (e.g. ₹499).</p>`) : ""}
      ${S.card("Minimum purchase requirements", `${F.sel(w, "minReq", "Requirement", [["none", "No minimum requirements"], ["amount", "Minimum purchase amount (₹)"], ["qty", "Minimum quantity of items"]], { prefix: "dz" })}${w.minReq === "amount" ? F.num(w, "minOrderAmount", "Minimum amount ₹", lv) : w.minReq === "qty" ? F.num(w, "minQuantity", "Minimum quantity", lv) : ""}`)}
      ${S.card("Customer eligibility", `${F.sel(w, "eligibility", "Eligibility", [["all", "All customers"], ["segment", "Specific customer segment"], ["customers", "Specific customers"]], { prefix: "dz" })}${w.eligibility === "segment" ? F.sel(w, "segmentId", "Segment", [["", "Choose…"], ...allSegments().map((s) => [s.id, `${s.name} (${segMembers(s).length})`])], { prefix: "dz" }) : w.eligibility === "customers" ? F.area(w, "customerEmails", "Customer emails (comma separated)", { prefix: "dz" }) : ""}`)}
      ${S.card("Maximum discount uses", `${F.num(w, "usageLimit", "Limit total number of uses (blank = unlimited)", { prefix: "dz" })}${F.chk(w, "oncePerCustomer", "Limit to one use per customer", { prefix: "dz", live: false })}`)}
      ${S.card("Combinations", `<p class="st-muted" style="margin-bottom:6px">This discount can be combined with:</p>${F.chk(w, "combineProduct", "Product discounts", { prefix: "dz", live: false })}${F.chk(w, "combineOrder", "Order discounts", { prefix: "dz", live: false })}${F.chk(w, "combineShipping", "Shipping discounts", { prefix: "dz", live: false })}`)}
      ${S.card("Active dates (Asia/Kolkata)", `<div class="st-grid-2">${F.text(w, "startsLocal", "Start date & time (IST)", { ...lv, type: "datetime-local" })}${w.hasEnd ? F.text(w, "endsLocal", "End date & time (IST)", { ...lv, type: "datetime-local" }) : "<span></span>"}</div>${F.chk(w, "hasEnd", "Set end date", { prefix: "dz" })}`)}`;
    const st = discStatus(preview);
    const side = `${S.card("Summary", `<p><strong>${esc(w.method === "code" ? w.code || "No code yet" : w.title || "Automatic discount")}</strong></p><p class="st-muted">${esc(KIND_LABEL[w.kind])} · ${w.method === "code" ? "Code" : "Automatic"}</p><ul style="font-size:13px;line-height:1.7;margin:8px 0 0 16px"><li>${esc(discValueText({ ...preview, kind: w.kind }))}</li>${w.kind === "products" && w.appliesTo !== "all" ? `<li>Applies to ${w.appliesToIds.length} ${w.appliesTo}</li>` : ""}<li>${w.minReq === "amount" ? "Minimum purchase " + S.inr(w.minOrderAmount) : w.minReq === "qty" ? "Minimum " + w.minQuantity + " items" : "No minimum"}</li><li>${w.eligibility === "all" ? "All customers" : w.eligibility === "segment" ? "Segment only" : "Specific customers"}</li><li>${w.usageLimit ? `Limited to ${w.usageLimit} uses` : "No usage limit"}${w.oncePerCustomer ? ", one per customer" : ""}</li><li>Active from ${esc(istStr(preview.startsAt))}${preview.endsAt ? " until " + esc(istStr(preview.endsAt)) : ""}</li></ul><p style="margin-top:10px">${discPill(st)}</p>`)}
      ${S.card("Status", `${F.sw(!w.disabled, (v) => { w.disabled = !v; S.markDirty(); S.rerender(); }, w.disabled ? "Disabled" : "Enabled")}<p class="st-muted" style="margin-top:8px">Status is computed from enabled state, dates and usage. The production checkout enforces dates, eligibility and limits; the static storefront demo applies codes by amount/quantity only.</p>`)}
      ${S.card("Usage", `<p>${num(w.usageCount)} uses recorded</p>`)}`;
    return S.page({ title: isNew ? "Create discount" : w.code || w.title, back: "discounts", badges: isNew ? "" : discPill(st), actions: `${isNew ? "" : S.more([{ label: "Duplicate", run: () => { const c = { ...S.clone(src), id: S.uid("disc"), code: (src.code || "COPY") + "-COPY", disabled: true, usageCount: 0 }; D().discounts.unshift(c); S.persistCatalog(); S.go("discounts", { edit: c.id }); } }, { label: "Delete", danger: true, run: () => S.confirm("Delete this discount? Customers can no longer use it.", () => { D().discounts = D().discounts.filter((d) => discKey(d) !== id); S.persistCatalog(); S.log("Discount deleted", id); S.clearDirty(); S.go("discounts"); }, "Delete") }])}${S.btn("Save", "Studio.saveCurrent()", "primary")}`, body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>` });
  };
  S.register("discounts", {
    title: "Discounts",
    render: () => {
      if (S.param("edit")) return discountEditor(S.param("edit"));
      const rows = D().discounts || [];
      const setDisabled = (rs, v) => { rs.forEach((r) => { r.disabled = v; }); S.persistCatalog(); S.t.clearSel("discounts"); S.toast(v ? "Deactivated" : "Activated"); };
      return S.page({
        title: "Discounts",
        actions: S.btn("Create discount", S.on(() => S.go("discounts", { edit: "new" })), "primary"),
        body: `<div class="st-notice st-notice-info">Discounts feed checkout and the Offer display module on the storefront.</div>${S.table({
          id: "discounts", noun: "discounts", rows, rowKey: discKey,
          columns: [
            { key: "code", label: "Title", render: (d) => `<strong>${esc(d.isAutomatic ? d.title : d.code)}</strong><div class="st-muted">${esc(discSummary(d))}</div>`, text: (d) => d.code },
            { key: "status", label: "Status", render: (d) => discPill(discStatus(d)), text: (d) => discStatus(d), sort: (d) => discStatus(d) },
            { key: "method", label: "Method", render: (d) => (d.isAutomatic ? "Automatic" : "Code"), text: (d) => (d.isAutomatic ? "Automatic" : "Code") },
            { key: "kind", label: "Type", render: (d) => esc(KIND_LABEL[discKind(d)]), text: (d) => KIND_LABEL[discKind(d)] },
            { key: "value", label: "Value", render: (d) => esc(discValueText(d)), sort: (d) => num(d.value) },
            { key: "used", label: "Used", render: (d) => `${num(d.usageCount)}${d.usageLimit ? " / " + d.usageLimit : ""}`, sort: (d) => num(d.usageCount) },
            { key: "dates", label: "Active dates", render: (d) => esc(d.startsAt ? shortDate(d.startsAt) + (d.endsAt ? " – " + shortDate(d.endsAt) : " – no end") : "Always"), sort: (d) => d.startsAt || "" },
          ],
          filters: [
            { key: "status", label: "Status", options: [["active", "Active"], ["scheduled", "Scheduled"], ["expired", "Expired"], ["disabled", "Disabled"]], test: (d, v) => discStatus(d) === v },
            { key: "method", label: "Method", options: [["code", "Code"], ["automatic", "Automatic"]], test: (d, v) => (v === "automatic") === !!d.isAutomatic },
            { key: "kind", label: "Type", options: Object.entries(KIND_LABEL), test: (d, v) => discKind(d) === v },
          ],
          search: (d) => [d.code, d.title, d.description].join(" "),
          presetViews: [{ name: "Active", filters: { status: "active" } }, { name: "Scheduled", filters: { status: "scheduled" } }, { name: "Expired", filters: { status: "expired" } }],
          bulkActions: [{ label: "Activate", run: (rs) => setDisabled(rs, false) }, { label: "Deactivate", run: (rs) => setDisabled(rs, true) }, { label: "Delete", danger: true, run: (rs) => S.confirm(`Delete ${rs.length} discounts?`, () => { const ks = new Set(rs.map(discKey)); D().discounts = rows.filter((d) => !ks.has(discKey(d))); S.persistCatalog(); S.t.clearSel("discounts"); }, "Delete") }],
          rowActions: (d) => [{ label: "Copy code", run: () => S.copy(d.code) }, { label: d.disabled ? "Activate" : "Deactivate", run: () => setDisabled([d], !d.disabled) }],
          onOpen: (d) => { dropWork("disc:" + discKey(d)); S.go("discounts", { edit: discKey(d) }); },
          emptyText: "No discounts yet",
          exportName: "uphariq-discounts",
        })}`,
      });
    },
  });
  /* ───────── 14. CAMPAIGNS (Email / WhatsApp / SMS) ───────── */
  const seedCampaigns = () => {
    const cur = S.get("campaigns", null);
    if (Array.isArray(cur)) return cur;
    const seeded = [
      {
        id: "camp_festive_frames",
        name: "Festive Pooja Room & Gift Frames Launch",
        channel: "whatsapp",
        segmentId: "all",
        subject: "New Handcrafted Devotional & Personalised Frames — Uphariq",
        bodyHtml: "<p>Namaste! Explore our latest Jodhpur-crafted devotional wall frames and personalised family crossword keepsakes.</p>",
        utmSource: "whatsapp",
        utmMedium: "broadcast",
        utmCampaign: "festive_frames",
        landingPath: "/collections/all",
        scheduleLocal: "",
        status: "draft",
        sample: true,
        updatedAt: now(),
      },
    ];
    S.set("campaigns", seeded);
    return seeded;
  };

  const campaignAudienceCount = (segId) => {
    const all = customersAll();
    if (!segId || segId === "all") return all.length;
    const seg = allSegments().find((s) => s.id === segId);
    return seg ? segMembers(seg, all).length : all.length;
  };

  const campaignUtmUrl = (c) => {
    const base = S.SITE + (String(c.landingPath || "/").startsWith("/") ? c.landingPath : "/" + c.landingPath);
    const params = new URLSearchParams();
    if (c.utmSource) params.set("utm_source", c.utmSource);
    if (c.utmMedium) params.set("utm_medium", c.utmMedium);
    if (c.utmCampaign) params.set("utm_campaign", c.utmCampaign);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  };

  const campaignEditor = (id) => {
    const rows = seedCampaigns();
    const isNew = id === "new";
    const existing = !isNew ? rows.find((x) => x.id === id) : null;
    const w = work("camp:" + id, () =>
      existing
        ? S.clone(existing)
        : {
            id: S.uid("camp"),
            name: "",
            channel: "email",
            segmentId: "all",
            subject: "",
            bodyHtml: "<p>Write your campaign message here…</p>",
            utmSource: "newsletter",
            utmMedium: "email",
            utmCampaign: "",
            landingPath: "/shop",
            scheduleLocal: "",
            status: "draft",
            updatedAt: now(),
          }
    );

    const saveCamp = (nextStatus) => {
      const bodyEl = document.getElementById("ops_camp_rte");
      if (bodyEl) w.bodyHtml = S.sanitize(bodyEl.innerHTML);
      if (!String(w.name || "").trim()) {
        S.toast("Enter a campaign name first");
        return false;
      }
      if (nextStatus) w.status = nextStatus;
      else if (w.scheduleLocal && w.status === "draft") w.status = "scheduled";
      w.updatedAt = now();
      delete w.sample;
      upsert("campaigns", S.clone(w));
      dropWork("camp:" + id);
      toastLog(nextStatus === "sent" ? "Demo send recorded (no external messages delivered)" : "Campaign saved", "Campaign saved", w.name);
      S.clearDirty();
      S.go("campaigns");
    };

    S.editor({ save: () => saveCamp(), discard: () => { dropWork("camp:" + id); S.go("campaigns"); } });
    const segOpts = [["all", `All customers (${customersAll().length})`], ...allSegments().map((s) => [s.id, `${s.name} (${segMembers(s).length})`])];
    const audCount = campaignAudienceCount(w.segmentId);
    const taggedUrl = campaignUtmUrl(w);

    const main = `
      <div class="st-notice st-notice-info">Static browser demo: sending records a <strong>Demo send — no messages delivered</strong> log until Email SMTP / WhatsApp Cloud API / SMS credentials are verified on the Next.js server.</div>
      ${S.card("Campaign details", `<div class="st-grid-2">${F.text(w, "name", "Campaign name", { required: true, prefix: "cp", placeholder: "Diwali Early Access" })}${F.sel(w, "channel", "Channel", [["email", "Email"], ["whatsapp", "WhatsApp template broadcast"], ["sms", "SMS (DLT template)"]], { prefix: "cp" })}</div><div class="st-grid-2">${F.sel(w, "segmentId", "Audience segment", segOpts, { prefix: "cp" })}${F.text(w, "subject", w.channel === "email" ? "Email subject line" : "Template header / title", { prefix: "cp", placeholder: "Handcrafted frames for your home" })}</div>`)}
      ${S.card("Message content (Visual editor)", `${S.rte("ops_camp_rte", w.bodyHtml, "Compose your message…", 200)}<small class="st-help">Include your tracked landing link below when adding call-to-action buttons.</small>`)}
      ${S.card("UTM attribution builder", `<div class="st-grid-2">${F.text(w, "landingPath", "Landing path", { prefix: "cp", live: true, placeholder: "/collections/devotional" })}${F.text(w, "utmCampaign", "utm_campaign", { prefix: "cp", live: true, placeholder: "diwali_2026" })}</div><div class="st-grid-2">${F.text(w, "utmSource", "utm_source", { prefix: "cp", live: true })}${F.text(w, "utmMedium", "utm_medium", { prefix: "cp", live: true })}</div>${S.copyBox(taggedUrl, "Tracked campaign URL")}`)}
    `;
    const side = `
      ${S.card("Delivery & schedule", `<p class="st-muted" style="margin-bottom:8px">Estimated recipients: <strong>${audCount}</strong> customer(s) in selected segment.</p>${F.text(w, "scheduleLocal", "Schedule send (IST, optional)", { prefix: "cp", type: "datetime-local", live: true })}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${S.btn("Save draft", S.on(() => saveCamp("draft")))}${w.scheduleLocal ? S.btn("Schedule", S.on(() => saveCamp("scheduled")), "primary") : ""}${S.btn("Demo send now", S.on(() => saveCamp("sent")), "primary")}</div>`)}
      ${S.card("Status", `<p>${S.pill(w.status === "sent" ? "Demo send — no messages delivered" : titleCase(w.status), w.status === "sent" ? "info" : w.status === "scheduled" ? "warn" : "neutral")}</p><p class="st-muted" style="margin-top:6px">Last updated: ${esc(istStr(w.updatedAt))}</p>`)}
    `;
    return S.page({
      title: isNew ? "Create campaign" : w.name || "Edit campaign",
      back: "campaigns",
      actions: S.btn("Save", "Studio.saveCurrent()", "primary"),
      body: `<div class="st-layout"><div>${main}</div><div>${side}</div></div>`,
    });
  };

  S.register("campaigns", {
    title: "Campaigns",
    render: () => {
      if (S.param("edit")) return campaignEditor(S.param("edit"));
      const rows = seedCampaigns();
      return S.page({
        title: "Marketing campaigns",
        actions: `${S.btn("Automations", S.on(() => S.go("automations")))}${S.btn("Create campaign", S.on(() => { dropWork("camp:new"); S.go("campaigns", { edit: "new" }); }), "primary")}`,
        body: S.table({
          id: "campaigns",
          noun: "campaigns",
          rows,
          rowKey: (r) => r.id,
          columns: [
            { key: "name", label: "Campaign", render: (r) => `<strong>${esc(r.name)}</strong> ${r.sample ? sampleTag() : ""}<div class="st-muted">${esc(r.subject || "—")}</div>`, text: (r) => r.name },
            { key: "channel", label: "Channel", render: (r) => S.pill(titleCase(r.channel), "neutral"), text: (r) => r.channel },
            { key: "audience", label: "Audience", render: (r) => `${campaignAudienceCount(r.segmentId)} recipients`, sort: (r) => campaignAudienceCount(r.segmentId) },
            { key: "status", label: "Status", render: (r) => S.pill(r.status === "sent" ? "Demo send — no messages delivered" : titleCase(r.status), r.status === "sent" ? "info" : r.status === "scheduled" ? "warn" : "neutral"), text: (r) => r.status },
            { key: "updatedAt", label: "Updated", render: (r) => esc(shortDate(r.updatedAt)), sort: (r) => r.updatedAt || "" },
          ],
          filters: [
            { key: "channel", label: "Channel", options: [["email", "Email"], ["whatsapp", "WhatsApp"], ["sms", "SMS"]], test: (r, v) => r.channel === v },
            { key: "status", label: "Status", options: [["draft", "Draft"], ["scheduled", "Scheduled"], ["sent", "Demo sent"]], test: (r, v) => r.status === v },
          ],
          search: (r) => [r.name, r.subject, r.utmCampaign].join(" "),
          bulkActions: [
            { label: "Delete", danger: true, run: (rs) => S.confirm(`Delete ${rs.length} campaign(s)?`, () => { const ks = new Set(rs.map((x) => x.id)); saveList("campaigns", rows.filter((x) => !ks.has(x.id))); S.t.clearSel("campaigns"); }, "Delete") },
          ],
          rowActions: (r) => [
            { label: "Copy UTM URL", run: () => S.copy(campaignUtmUrl(r)) },
            { label: "Duplicate", run: () => { const copy = { ...S.clone(r), id: S.uid("camp"), name: r.name + " (Copy)", status: "draft", updatedAt: now() }; upsert("campaigns", copy); S.rerender(); } },
          ],
          onOpen: (r) => { dropWork("camp:" + r.id); S.go("campaigns", { edit: r.id }); },
          emptyText: "No campaigns created yet",
          exportName: "uphariq-campaigns",
        }),
      });
    },
  });

  /* ───────── 15. AUTOMATIONS (Trigger → Wait → Condition → Action) ───────── */
  const seedAutomations = () => {
    const cur = S.get("automations", null);
    if (Array.isArray(cur)) return cur;
    const seeded = [
      {
        id: "auto_abandoned",
        name: "Abandoned checkout reminder",
        active: false,
        trigger: "checkout_abandoned",
        steps: [
          { id: "s1", type: "wait", summary: "Wait 1 hour" },
          { id: "s2", type: "condition", summary: "Order still not placed & marketing consent granted" },
          { id: "s3", type: "action", summary: "Send WhatsApp / Email cart recovery link" },
        ],
      },
      {
        id: "auto_welcome",
        name: "Welcome series",
        active: false,
        trigger: "customer_created",
        steps: [
          { id: "s1", type: "wait", summary: "Wait 10 minutes" },
          { id: "s2", type: "action", summary: "Send brand story & Best Sellers link via Email" },
        ],
      },
      {
        id: "auto_review",
        name: "Post-purchase review request",
        active: false,
        trigger: "order_delivered",
        steps: [
          { id: "s1", type: "wait", summary: "Wait 5 days after delivery" },
          { id: "s2", type: "condition", summary: "No return or support dispute open" },
          { id: "s3", type: "action", summary: "Send photo review invitation link" },
        ],
      },
      {
        id: "auto_winback",
        name: "Win-back inactive customers",
        active: false,
        trigger: "no_order_60_days",
        steps: [
          { id: "s1", type: "condition", summary: "Lifetime orders ≥ 1 and subscribed" },
          { id: "s2", type: "action", summary: "Send New Arrivals showcase email" },
        ],
      },
      {
        id: "auto_backinstock",
        name: "Back-in-stock notification",
        active: false,
        trigger: "variant_restocked",
        steps: [
          { id: "s1", type: "condition", summary: "Variant stock ≥ 3 units" },
          { id: "s2", type: "action", summary: "Notify subscribed waitlist customers" },
        ],
      },
    ];
    S.set("automations", seeded);
    return seeded;
  };

  const TRIGGERS = [
    ["checkout_abandoned", "Checkout abandoned"],
    ["customer_created", "New customer subscribed"],
    ["order_paid", "Order paid"],
    ["order_delivered", "Order delivered"],
    ["no_order_60_days", "No purchase for 60 days"],
    ["variant_restocked", "Product variant restocked"],
  ];

  const automationEditor = (id) => {
    const all = seedAutomations();
    const isNew = id === "new";
    const src = !isNew ? all.find((x) => x.id === id) : null;
    const w = work("auto:" + id, () =>
      src
        ? S.clone(src)
        : {
            id: S.uid("auto"),
            name: "",
            active: false,
            trigger: "checkout_abandoned",
            steps: [{ id: S.uid("st"), type: "wait", summary: "Wait 30 minutes" }, { id: S.uid("st"), type: "action", summary: "Send notification" }],
          }
    );
    const saveAuto = () => {
      if (!String(w.name || "").trim()) { S.toast("Workflow name is required"); return false; }
      upsert("automations", S.clone(w));
      dropWork("auto:" + id);
      toastLog("Automation saved", "Automation updated", w.name);
      S.clearDirty();
      S.go("automations");
    };
    S.editor({ save: saveAuto, discard: () => { dropWork("auto:" + id); S.go("automations"); } });

    const moveStep = (idx, dir) => {
      const j = idx + dir;
      if (j < 0 || j >= w.steps.length) return;
      [w.steps[idx], w.steps[j]] = [w.steps[j], w.steps[idx]];
      S.markDirty();
      S.rerender();
    };
    const addStep = (type) => {
      w.steps.push({
        id: S.uid("st"),
        type,
        summary: type === "wait" ? "Wait 2 hours" : type === "condition" ? "Customer has marketing opt-in" : "Send Email / WhatsApp template",
      });
      S.markDirty();
      S.rerender();
    };

    const stepsHtml = w.steps
      .map(
        (st, idx) => `<div class="st-ops-step">
          <div class="st-ops-step-h">
            <span class="st-ops-steptype">${idx + 1}. ${esc(st.type)}</span>
            <span>
              <button class="sh-btn" onclick="${S.on(() => moveStep(idx, -1))}" ${idx === 0 ? "disabled" : ""}>↑</button>
              <button class="sh-btn" onclick="${S.on(() => moveStep(idx, 1))}" ${idx === w.steps.length - 1 ? "disabled" : ""}>↓</button>
              <button class="sh-btn st-btn-danger" onclick="${S.on(() => { w.steps.splice(idx, 1); S.markDirty(); S.rerender(); })}">Remove</button>
            </span>
          </div>
          <div class="st-grid-2">
            ${F.sel(st, "type", "Step type", [["wait", "Wait / Delay"], ["condition", "Condition check"], ["action", "Send message / tag"]], { prefix: "ast" + idx })}
            ${F.text(st, "summary", "Configuration", { prefix: "ast" + idx })}
          </div>
        </div>`
      )
      .join("");

    return S.page({
      title: isNew ? "New automation workflow" : w.name,
      back: "automations",
      badges: S.pill(w.active ? "Enabled" : "Paused", w.active ? "ok" : "muted"),
      actions: S.btn("Save workflow", "Studio.saveCurrent()", "primary"),
      body: `<div class="st-layout">
        <div>
          ${S.card("Trigger", `${F.text(w, "name", "Workflow name", { required: true, prefix: "au" })}${F.sel(w, "trigger", "When this happens", TRIGGERS, { prefix: "au" })}`)}
          ${S.card("Workflow steps (Trigger → Wait → Condition → Action)", `${stepsHtml || `<p class="st-muted">No steps yet.</p>`}<div class="st-ops-row" style="margin-top:8px">${S.btn("+ Wait step", S.on(() => addStep("wait")))}${S.btn("+ Condition", S.on(() => addStep("condition")))}${S.btn("+ Action", S.on(() => addStep("action")))}</div>`)}
        </div>
        <div>
          ${S.card("Status", `${F.sw(w.active, (v) => { w.active = v; S.markDirty(); S.rerender(); }, w.active ? "Active" : "Paused")}<p class="st-muted" style="margin-top:8px">Background worker execution requires verified Email SMTP or WhatsApp Cloud API credentials on the production server. Always stops reminders after purchase or opt-out.</p>`)}
        </div>
      </div>`,
    });
  };

  S.register("automations", {
    title: "Marketing automations",
    render: () => {
      if (S.param("edit")) return automationEditor(S.param("edit"));
      const rows = seedAutomations();
      return S.page({
        title: "Marketing automations",
        actions: `${S.btn("Campaigns", S.on(() => S.go("campaigns")))}${S.btn("New workflow", S.on(() => { dropWork("auto:new"); S.go("automations", { edit: "new" }); }), "primary")}`,
        body: S.table({
          id: "automations",
          noun: "workflows",
          rows,
          rowKey: (r) => r.id,
          columns: [
            { key: "name", label: "Workflow", render: (r) => `<strong>${esc(r.name)}</strong>`, text: (r) => r.name },
            { key: "trigger", label: "Trigger", render: (r) => esc((TRIGGERS.find((t) => t[0] === r.trigger) || [r.trigger, r.trigger])[1]) },
            { key: "steps", label: "Steps", render: (r) => `${(r.steps || []).length} step(s)`, sort: (r) => (r.steps || []).length },
            { key: "active", label: "Status", render: (r) => S.pill(r.active ? "Enabled" : "Paused", r.active ? "ok" : "muted"), text: (r) => (r.active ? "Enabled" : "Paused") },
          ],
          rowActions: (r) => [
            { label: r.active ? "Pause" : "Enable", run: () => { r.active = !r.active; saveList("automations", rows); S.rerender(); } },
          ],
          onOpen: (r) => { dropWork("auto:" + r.id); S.go("automations", { edit: r.id }); },
          emptyText: "No workflows configured",
          exportName: "uphariq-automations",
        }),
      });
    },
  });

  /* ───────── 16. ANALYTICS (Real orders, no fabricated sessions) ───────── */
  S.register("analytics", {
    title: "Analytics",
    render: () => {
      const orders = salesOrders();
      const gross = r2(orders.reduce((s, o) => s + num(o.subtotal || o.total), 0));
      const refunds = r2(orders.reduce((s, o) => s + num(o.refunded), 0));
      const net = r2(orders.reduce((s, o) => s + netSales(o), 0));
      const aov = orders.length ? r2(net / orders.length) : 0;

      // 14-day bar chart
      const days = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(daysAgo(i));
        const k = dayKey(d);
        const sum = r2(orders.filter((o) => dayKey(o.createdAt) === k).reduce((s, o) => s + netSales(o), 0));
        days.push({ k, label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }), sum });
      }
      const maxVal = Math.max(1, ...days.map((d) => d.sum));
      const svgBars = `<svg viewBox="0 0 700 180" class="st-ops-bars" role="img" aria-label="14-day net sales chart">
        ${days
          .map((d, idx) => {
            const x = 14 + idx * 49;
            const h = Math.round((d.sum / maxVal) * 120);
            const y = 140 - h;
            return `<g><rect x="${x}" y="${y}" width="32" height="${Math.max(2, h)}" rx="4" fill="${d.sum > 0 ? "#176C78" : "#DEE4EA"}"><title>${esc(d.label)}: ${S.inr(d.sum)}</title></rect><text x="${x + 16}" y="160" text-anchor="middle" font-size="10" fill="#626E79">${esc(d.label.split(" ")[0])}</text></g>`;
          })
          .join("")}
      </svg>`;

      // Top products from actual order items
      const prodAgg = {};
      orders.forEach((o) =>
        (o.items || []).forEach((it) => {
          const k = it.title || "Item";
          prodAgg[k] = prodAgg[k] || { title: k, qty: 0, rev: 0 };
          prodAgg[k].qty += num(it.qty);
          prodAgg[k].rev = r2(prodAgg[k].rev + num(it.total || num(it.price) * num(it.qty)));
        })
      );
      const topProducts = Object.values(prodAgg).sort((a, b) => b.rev - a.rev).slice(0, 8);

      // By payment method
      const payAgg = {};
      orders.forEach((o) => {
        const k = o.paymentMethod || "Online";
        payAgg[k] = payAgg[k] || { method: k, count: 0, rev: 0 };
        payAgg[k].count += 1;
        payAgg[k].rev = r2(payAgg[k].rev + netSales(o));
      });
      const gaConnected = Boolean(S.get("apps", {})?.ga4?.values?.measurementId);

      return S.page({
        title: "Analytics overview",
        actions: `${S.btn("Open reports", S.on(() => S.go("reports")), "primary")}`,
        body: `
          ${gaConnected ? "" : `<div class="st-notice">Website sessions, conversion funnel and traffic source attribution require connecting <strong>Google Analytics 4</strong> in <button class="st-btn-plain" onclick="Studio.go('apps',{app:'ga4'})">Apps &amp; integrations → GA4</button>. Order figures below come directly from recorded orders (including 2 labelled sample seed orders).</div>`}
          <div class="sh-kpi-strip st-ops-kpis">
            ${kpi("Gross sales", S.inr(gross), `${orders.length} active order(s)`)}
            ${kpi("Net sales", S.inr(net), refunds ? `After ${S.inr(refunds)} refunded` : "No refunds")}
            ${kpi("Average order value", S.inr(aov), "Net sales / orders")}
            ${kpi("Sessions & conversion", gaConnected ? "GA4 tag enabled" : "Connect GA4", "No synthetic numbers")}
          </div>
          ${S.card("Net sales — last 14 days", svgBars)}
          <div class="st-grid-2">
            ${S.card("Top products by ordered revenue", topProducts.length ? `<table class="sh-table"><thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead><tbody>${topProducts.map((p) => `<tr><td>${esc(p.title)}</td><td>${p.qty}</td><td>${S.inr(p.rev)}</td></tr>`).join("")}</tbody></table>` : empty("No ordered products yet", "Place an order on the storefront or convert a draft order."))}
            ${S.card("Sales by payment method", Object.values(payAgg).length ? `<table class="sh-table"><thead><tr><th>Method</th><th>Orders</th><th>Net sales</th></tr></thead><tbody>${Object.values(payAgg).map((p) => `<tr><td>${esc(p.method)}</td><td>${p.count}</td><td>${S.inr(p.rev)}</td></tr>`).join("")}</tbody></table>` : empty("No payment records", ""))}
          </div>
        `,
      });
    },
  });

  /* ───────── 17. REPORTS (Computed tables + CSV export) ───────── */
  const REPORT_DEFS = [
    {
      key: "sales-product",
      title: "Sales by product",
      desc: "Units sold and revenue grouped by product title from recorded orders.",
      build: () => {
        const map = {};
        salesOrders().forEach((o) => (o.items || []).forEach((i) => {
          const k = i.title || "Unknown";
          map[k] = map[k] || { product: k, units: 0, revenue: 0 };
          map[k].units += num(i.qty);
          map[k].revenue = r2(map[k].revenue + num(i.total || num(i.price) * num(i.qty)));
        }));
        return {
          cols: [{ key: "product", label: "Product" }, { key: "units", label: "Units sold" }, { key: "revenue", label: "Gross sales", render: (r) => S.inr(r.revenue), text: (r) => r.revenue }],
          rows: Object.values(map).sort((a, b) => b.revenue - a.revenue),
        };
      },
    },
    {
      key: "sales-variant",
      title: "Sales by variant & SKU",
      desc: "Variant-level breakdown across size, material and frame options.",
      build: () => {
        const map = {};
        salesOrders().forEach((o) => (o.items || []).forEach((i) => {
          const k = (i.sku || "") + "|" + (i.variant || "Default");
          map[k] = map[k] || { sku: i.sku || "—", product: i.title || "Item", variant: i.variant || "Default", units: 0, revenue: 0 };
          map[k].units += num(i.qty);
          map[k].revenue = r2(map[k].revenue + num(i.total || num(i.price) * num(i.qty)));
        }));
        return {
          cols: [{ key: "sku", label: "SKU" }, { key: "product", label: "Product" }, { key: "variant", label: "Variant" }, { key: "units", label: "Units" }, { key: "revenue", label: "Revenue", render: (r) => S.inr(r.revenue), text: (r) => r.revenue }],
          rows: Object.values(map),
        };
      },
    },
    {
      key: "sales-customer",
      title: "Sales by customer",
      desc: "Order count and net spend per customer.",
      build: () => ({
        cols: [{ key: "name", label: "Customer" }, { key: "email", label: "Email" }, { key: "ordersCount", label: "Orders" }, { key: "totalSpent", label: "Total spent", render: (r) => S.inr(r.totalSpent), text: (r) => r.totalSpent }],
        rows: customersAll(),
      }),
    },
    {
      key: "gst-tax",
      title: "GST tax report (CGST / SGST / IGST & HSN summary)",
      desc: "12% GST inclusive breakdown: Rajasthan intra-state splits 6% CGST + 6% SGST; inter-state orders allocate 12% IGST (HSN 4911 / 9701).",
      build: () => {
        const rows = salesOrders().map((o) => {
          const st = (o.address && o.address.state) || "Rajasthan";
          const intra = lc(st).includes("rajasthan");
          const grossAmt = netSales(o);
          const taxable = r2(grossAmt / 1.12);
          const tax = r2(grossAmt - taxable);
          return {
            orderNumber: o.orderNumber,
            date: shortDate(o.createdAt),
            state: st,
            hsn: "4911",
            taxable,
            cgst: intra ? r2(tax / 2) : 0,
            sgst: intra ? r2(tax / 2) : 0,
            igst: intra ? 0 : tax,
            total: grossAmt,
          };
        });
        return {
          cols: [
            { key: "orderNumber", label: "Order #" },
            { key: "date", label: "Date" },
            { key: "state", label: "Place of supply" },
            { key: "hsn", label: "HSN" },
            { key: "taxable", label: "Taxable value", render: (r) => S.inr(r.taxable), text: (r) => r.taxable },
            { key: "cgst", label: "CGST (6%)", render: (r) => S.inr(r.cgst), text: (r) => r.cgst },
            { key: "sgst", label: "SGST (6%)", render: (r) => S.inr(r.sgst), text: (r) => r.sgst },
            { key: "igst", label: "IGST (12%)", render: (r) => S.inr(r.igst), text: (r) => r.igst },
            { key: "total", label: "Invoice total", render: (r) => S.inr(r.total), text: (r) => r.total },
          ],
          rows,
        };
      },
    },
    {
      key: "payouts",
      title: "Payments & settlements summary",
      desc: "Orders grouped by payment status and method.",
      build: () => {
        const rows = getOrders().map((o) => ({ orderNumber: o.orderNumber, method: o.paymentMethod || "Online", status: o.paymentStatus, gross: o.total, refunded: o.refunded, net: netSales(o) }));
        return {
          cols: [
            { key: "orderNumber", label: "Order #" },
            { key: "method", label: "Method" },
            { key: "status", label: "Payment status" },
            { key: "gross", label: "Gross", render: (r) => S.inr(r.gross), text: (r) => r.gross },
            { key: "refunded", label: "Refunded", render: (r) => S.inr(r.refunded), text: (r) => r.refunded },
            { key: "net", label: "Net", render: (r) => S.inr(r.net), text: (r) => r.net },
          ],
          rows,
        };
      },
    },
    {
      key: "inventory-valuation",
      title: "Inventory valuation",
      desc: "On-hand stock units and retail valuation across all catalog variants.",
      build: () => {
        const rows = allVariants().map(({ p, v }) => ({
          sku: v.sku || p.sku || "—",
          product: p.title,
          variant: v.title || "Default",
          stock: num(v.stockQuantity),
          price: num(v.price || p.salePrice || p.regularPrice),
          retailValue: r2(num(v.stockQuantity) * num(v.price || p.salePrice || p.regularPrice)),
        }));
        return {
          cols: [
            { key: "sku", label: "SKU" },
            { key: "product", label: "Product" },
            { key: "variant", label: "Variant" },
            { key: "stock", label: "Available units" },
            { key: "price", label: "Unit price", render: (r) => S.inr(r.price), text: (r) => r.price },
            { key: "retailValue", label: "Retail value", render: (r) => S.inr(r.retailValue), text: (r) => r.retailValue },
          ],
          rows,
        };
      },
    },
    {
      key: "returns-rto",
      title: "Returns & RTO report",
      desc: "All recorded return requests and courier RTO cases.",
      build: () => ({
        cols: [
          { key: "number", label: "Return #" },
          { key: "orderNumber", label: "Order #" },
          { key: "type", label: "Type" },
          { key: "reason", label: "Reason" },
          { key: "status", label: "Status" },
        ],
        rows: list("returns"),
      }),
    },
  ];

  S.register("reports", {
    title: "Reports",
    render: () => {
      const repKey = S.param("report");
      const rep = REPORT_DEFS.find((r) => r.key === repKey);
      if (rep) {
        const { cols, rows } = rep.build();
        return S.page({
          title: rep.title,
          subtitle: esc(rep.desc),
          back: "reports",
          actions: S.btn("Export CSV", S.on(() => S.csv(`uphariq-${rep.key}.csv`, rows, cols)), "primary"),
          body: S.table({
            id: "rep_" + rep.key,
            noun: "rows",
            rows,
            rowKey: (r, idx) => r.orderNumber || r.sku || r.email || r.product || r.number || JSON.stringify(r).slice(0, 40) + idx,
            columns: cols,
            emptyText: "No data rows for this report yet",
            exportName: "uphariq-" + rep.key,
          }),
        });
      }
      return S.page({
        title: "Reports",
        actions: S.btn("Analytics overview", S.on(() => S.go("analytics"))),
        body: `<div class="st-cards">${REPORT_DEFS.map((r) => `<div class="sh-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px"><div><strong style="font-size:14px">${esc(r.title)}</strong><p class="st-muted" style="margin-top:4px">${esc(r.desc)}</p></div><div>${S.btn("Open report →", S.on(() => S.go("reports", { report: r.key })), "primary")}</div></div>`).join("")}</div>`,
      });
    },
  });
})();
