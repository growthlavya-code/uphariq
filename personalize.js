/* Uphariq Commerce OS — Global Crisp SVG Icon System + Interactive Personalization Engine */
(function () {
  const SVG_PATHS = {
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c1.38 0 2.5-1.12 2.5-2.5 0-1.5-1-2.5-2-3.5-.5 1-1.5 1.5-2 2-.5.5-1 .8-1 1.5Z"/><path d="M12 2c.5 3.5-2 5.5-2 8.5 0 1.2.5 2 1 2.5 0-2 2-3.5 3-5 1.5 2 3 4 3 7a5 5 0 0 1-10 0c0-2.5 1.5-4.5 2.5-6C11 6.8 12 4.5 12 2Z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    heartFill: '<path fill="currentColor" d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" x2="21" y1="6" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    refresh: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M3 5h4"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    orders: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    percent: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    fileText: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    barChart: '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/>',
    layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    star: '<polygon fill="currentColor" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    starOutline: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  };

  window.ic = function (name, size = 15, extraStyle = "") {
    const p = SVG_PATHS[name] || SVG_PATHS.sparkles;
    return `<svg class="uph-ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-0.18em;flex-shrink:0;${extraStyle}">${p}</svg>`;
  };

  window.starsSvg = function (count = 5, size = 13, filled = true) {
    const n = Math.max(0, Math.min(5, Math.round(Number(count) || 0)));
    let out = "";
    for (let i = 0; i < 5; i++) {
      out += window.ic(filled && i < n ? "star" : "starOutline", size, "margin-right:1px;");
    }
    return `<span style="display:inline-flex;align-items:center;">${out}</span>`;
  };

  window.stripLeadEmoji = function (str) {
    return String(str == null ? "" : str).replace(/^[\u{1F1E6}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{23F0}-\u{23FA}\uFE0F\u200D]+\s*/gu, "");
  };

  /* Responsive Shopify CDN edge resizer — cuts card image bytes by ~90% */
  window.optImg = function (url, width = 560) {
    const s = String(url || "").trim();
    if (!s) return "./brand/hero-desktop.jpg";
    if (s.includes("cdn.shopify.com") && !/[?&]width=\d+/.test(s)) {
      return s + (s.includes("?") ? "&" : "?") + "width=" + width;
    }
    return s;
  };

  /* Unified Full-Width Edge-to-Edge Hero Banner used across every storefront page */
  window.renderPageHero = function (opts = {}) {
    const e = window.esc || ((v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
    const bg = e(window.optImg(opts.bgImage || "./brand/hero-desktop.jpg", 1400));
    const crumbs = Array.isArray(opts.breadcrumbs) && opts.breadcrumbs.length
      ? `<nav class="page-hero-crumb" aria-label="Breadcrumb">${opts.breadcrumbs.map(([lbl, href], idx) => (href && idx < opts.breadcrumbs.length - 1 ? `<a href="${e(href)}">${e(lbl)}</a>` : `<strong>${e(lbl)}</strong>`)).join('<span style="opacity:.45">/</span>')}</nav>`
      : "";
    return `
      <section class="page-hero-full ${opts.compact ? "is-compact" : ""}">
        <div class="page-hero-bg" style="background-image:url('${bg}')" aria-hidden="true"></div>
        <div class="container page-hero-inner">
          ${crumbs}
          ${opts.eyebrow ? `<span class="hero-eyebrow">${e(opts.eyebrow)}</span>` : ""}
          <h1>${e(opts.title || "Uphariq")}</h1>
          ${opts.subtitle ? `<p class="lead">${e(opts.subtitle)}</p>` : ""}
          ${opts.actionsHtml ? `<div class="page-hero-actions">${opts.actionsHtml}</div>` : ""}
        </div>
      </section>`;
  };

  const LS_JOBS = "uphariq_gh_prod_jobs_v1";
  const LS_TUNER = "uphariq_gh_tuner_v1";
  const LS_OPS = "uphariq_gh_ops_v1";

  window.cwState = {
    names: ["RAJESH", "SUNITA", "AARAV", "PRIYA", "MEERA"],
    familyTitle: "THE SHARMA FAMILY",
    frame: "#1f1d1b",
    bg: "#f4ede2",
    ink: "#2d241e",
    tile: "#f2dfb8",
    letter: "#2a1e14",
    radius: 6,
    heart: true,
    lightsOff: false,
    size: "12x18",
  };

  window.calState = {
    name: "Aarav Sharma",
    caption: "The Day Our Star Was Born",
    month: 1,
    year: 2024,
    day: 29,
    photo: "./brand/hero-desktop.jpg",
    zoom: 100,
    size: "12x18",
  };

  window.loveState = {
    photos: ["./brand/hero-desktop.jpg", "./brand/hero-desktop.jpg", "./brand/hero-desktop.jpg", "./brand/hero-desktop.jpg"],
    title: "ROHAN & PRIYA",
    quote: "Every love story is beautiful, but ours is my favourite.",
    size: "12x18",
  };

  window.generateGhCrossword = function (rawNames, maxNames = 20) {
    const words = rawNames
      .map((n) => String(n).toUpperCase().replace(/[^A-Z]/g, "").trim())
      .filter((n) => n.length >= 2)
      .slice(0, maxNames)
      .sort((a, b) => b.length - a.length);
    if (!words.length) return { tiles: [], rows: 0, cols: 0, unjoined: [] };
    const grid = new Map();
    const key = (r, c) => `${r},${c}`;
    const unjoined = [];
    for (let i = 0; i < words[0].length; i++) grid.set(key(0, i), words[0][i]);

    const canPlace = (w, r0, c0, dr, dc) => {
      let inter = 0;
      if (grid.has(key(r0 - dr, c0 - dc)) || grid.has(key(r0 + dr * w.length, c0 + dc * w.length))) return -1;
      for (let i = 0; i < w.length; i++) {
        const r = r0 + dr * i, c = c0 + dc * i;
        const ex = grid.get(key(r, c));
        if (ex) {
          if (ex !== w[i]) return -1;
          inter++;
        } else if (dr === 0 ? (grid.has(key(r - 1, c)) || grid.has(key(r + 1, c))) : (grid.has(key(r, c - 1)) || grid.has(key(r, c + 1)))) {
          return -1;
        }
      }
      return inter;
    };

    for (let wi = 1; wi < words.length; wi++) {
      const w = words[wi];
      let best = null;
      for (const [ck, ch] of grid.entries()) {
        const [er, ec] = ck.split(",").map(Number);
        for (let i = 0; i < w.length; i++) {
          if (w[i] !== ch) continue;
          for (const [dr, dc] of [[1, 0], [0, 1]]) {
            const r0 = er - dr * i, c0 = ec - dc * i;
            const inter = canPlace(w, r0, c0, dr, dc);
            if (inter > 0) {
              const score = inter * 100 - Math.abs(r0) - Math.abs(c0);
              if (!best || score > best.score) best = { r: r0, c: c0, dr, dc, score };
            }
          }
        }
      }
      if (best) {
        for (let i = 0; i < w.length; i++) grid.set(key(best.r + best.dr * i, best.c + best.dc * i), w[i]);
      } else {
        let maxR = 0;
        for (const k of grid.keys()) maxR = Math.max(maxR, Number(k.split(",")[0]));
        for (let i = 0; i < w.length; i++) grid.set(key(maxR + 2, i), w[i]);
        unjoined.push(w);
      }
    }

    let minR = 999, maxR = -999, minC = 999, maxC = -999;
    for (const k of grid.keys()) {
      const [r, c] = k.split(",").map(Number);
      minR = Math.min(minR, r); maxR = Math.max(maxR, r);
      minC = Math.min(minC, c); maxC = Math.max(maxC, c);
    }
    const tiles = [];
    for (const [k, letter] of grid.entries()) {
      const [r, c] = k.split(",").map(Number);
      tiles.push({ row: r - minR, col: c - minC, letter });
    }
    return { tiles, rows: maxR - minR + 1, cols: maxC - minC + 1, unjoined };
  };

  function getJobs() {
    return JSON.parse(localStorage.getItem(LS_JOBS) || "null") || [
      { id: "JOB-1001", orderNumber: "UPH-2026-1001", template: "Family Crossword Frame", size: "12×18 inch", customer: "Priya Shah", status: "READY_FOR_PRINTING", designer: "Jodhpur Studio", snapshot: { familyTitle: "THE SHAH FAMILY", names: ["PRIYA", "ROHAN", "AANYA", "VIKRAM"] } },
    ];
  }

  window.submitGhCustomOrder = function (templateName, sizeLabel, price, summaryText, snapshotObj) {
    const jobs = getJobs();
    const ref = "JOB-" + Date.now().toString().slice(-5);
    jobs.unshift({ id: ref, orderNumber: "CART-PENDING", template: templateName, size: sizeLabel, customer: "Live Customizer Shopper", status: "DESIGN_RECEIVED", designer: "Jodhpur Studio", snapshot: snapshotObj });
    localStorage.setItem(LS_JOBS, JSON.stringify(jobs));
    const firstProd = window.DATA?.products?.[0];
    if (firstProd && typeof window.addToCart === "function") {
      window.addToCart(firstProd.slug, firstProd.variants[0].sku, 1, `${templateName}: ${summaryText} (${ref})`, `Size: ${sizeLabel}`);
    } else if (typeof window.toast === "function") {
      window.toast(`Design snapshot ${ref} saved to Production Queue!`);
    }
  };

  window.renderGhCustomizeHub = function () {
    const items = [
      ["/pages/crossword", "Up to 20 Names · Auto-Intersecting", "Family Crossword Photo Frame", "Type family names and preview intersecting wooden-style letter tiles with Lights-On / Lights-Off room preview.", "From ₹898"],
      ["/pages/birthday-calendar", "Private Photo · Leap-Year Validated", "Birthday & Special Date Calendar", "Upload a cherished photo, pick any month & year, and highlight the special date with a heart.", "From ₹798"],
      ["/pages/love-collage", "4-Photo Mask · Couples Gift", "LOVE 4-Photo Collage Frame", "Upload 4 photos inside L · O · V · E letter frames with couple names & custom anniversary quote.", "From ₹848"],
    ];
    return `
      ${window.renderPageHero({
        breadcrumbs: [["Home", "#/"], ["Personalise Studio"]],
        eyebrow: "Uphariq Personalization Engine",
        title: "Design Custom Framed Keepsakes Live",
        subtitle: "Every customizer generates a live framed preview and queues a print-ready production snapshot for our Jodhpur studio. Customer photos remain private.",
      })}
      <div class="sec-band uph-reveal">
        <section class="sec-island sec-island-glass">
          <div class="grid-3">
            ${items.map(([href, tag, title, desc, price], idx) => `
              <a href="#${href}" class="card uph-stagger-item" style="--stagger-i:${idx};display:flex;flex-direction:column;justify-content:space-between;gap:18px;padding:26px;">
                <div>
                  <span class="badge-save" style="display:inline-block;margin-bottom:12px;">${tag}</span>
                  <h2 style="font-size:21px;margin-bottom:8px;">${title}</h2>
                  <p style="font-size:13.5px;color:#5b534b;">${desc}</p>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:14px;">
                  <strong>${price}</strong>
                  <span class="btn-primary" style="padding:7px 16px;font-size:12px;">Launch Builder ${window.ic("arrowRight", 13)}</span>
                </div>
              </a>`).join("")}
          </div>
        </section>
      </div>`;
  };

  window.renderGhCrosswordCustomizer = function () {
    const s = window.cwState;
    const layout = window.generateGhCrossword(s.names, 20);
    const maxD = Math.max(layout.rows, layout.cols, 6);
    const px = Math.max(18, Math.min(38, Math.floor(260 / maxD)));
    const price = s.size === "12x18" ? 1198 : 898;

    return `
      ${window.renderPageHero({
        breadcrumbs: [["Home", "#/"], ["Personalise", "#/pages/customize"], ["Family Crossword"]],
        eyebrow: "Personalization Studio · Up to 20 Names",
        title: "Family Crossword Photo Frame Customizer",
        subtitle: "Type family names and preview intersecting wooden-style letter tiles live.",
        actionsHtml: `<a href="#/pages/birthday-calendar" class="btn-glass" style="padding:9px 20px;font-size:12.5px;">Birthday Calendar</a><a href="#/pages/love-collage" class="btn-glass" style="padding:9px 20px;font-size:12.5px;">LOVE Collage</a>`,
        compact: true,
      })}
      <div class="container section">
        <div class="pdp-grid">
          <div style="background:${s.lightsOff ? "#121110" : "#f0eae1"};border-radius:24px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:14px;">
            <div style="align-self:flex-end;">
              <button class="pill-btn" onclick="cwState.lightsOff=!cwState.lightsOff;render();">${s.lightsOff ? `${window.ic("sun", 13)} Lights On` : `${window.ic("moon", 13)} Lights Off`}</button>
            </div>
            <div style="width:100%;max-width:380px;aspect-ratio:2/3;background:${s.bg};border:15px solid ${s.frame};border-radius:8px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:${s.lightsOff ? "0 0 55px rgba(212,176,140,.35)" : "0 20px 50px rgba(0,0,0,.2)"};">
              <div style="flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;">
                <div style="display:grid;grid-template-columns:repeat(${Math.max(1, layout.cols)},${px}px);gap:4px;">
                  ${Array.from({ length: layout.rows * layout.cols }).map((_, idx) => {
                    const r = Math.floor(idx / layout.cols), c = idx % layout.cols;
                    const t = layout.tiles.find((x) => x.row === r && x.col === c);
                    return t ? `<div style="width:${px}px;height:${px}px;background:${s.tile};color:${s.letter};border-radius:${s.radius}px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${Math.max(10, Math.floor(px * 0.56))}px;box-shadow:0 2px 4px rgba(0,0,0,.22);">${t.letter}</div>` : `<div></div>`;
                  }).join("")}
                </div>
              </div>
              <div style="text-align:center;color:${s.ink};padding-top:14px;">
                ${s.heart ? `<div style="color:#8c6239;font-size:14px;margin-bottom:4px;">— ${window.ic("heartFill", 13)} —</div>` : ""}
                <div class="editorial" style="letter-spacing:.2em;font-weight:700;font-size:16px;text-transform:uppercase;">${window.esc(s.familyTitle)}</div>
              </div>
            </div>
            <p style="font-size:11.5px;color:${s.lightsOff ? "#cfc5ba" : "#5b534b"};">${layout.tiles.length} letter tiles · 300 GSM archival matte print</p>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <label style="font-size:12px;font-weight:700;">1. Family Member Names (${s.names.length}/20)</label>
              <div style="display:flex;gap:8px;margin-top:6px;">
                <input id="cwNewName" class="input" placeholder="Type name (A-Z) & click Add" />
                <button class="btn-primary" style="padding:8px 18px;" onclick="const v=document.getElementById('cwNewName').value.toUpperCase().replace(/[^A-Z]/g,'');if(v.length>=2&&cwState.names.length<20){cwState.names.push(v);render();}">+ Add</button>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
                ${s.names.map((n, i) => `<span class="pill-btn" style="background:var(--linen);">${n} <button style="border:none;background:none;color:#b91c1c;margin-left:4px;" onclick="cwState.names.splice(${i},1);render();">×</button></span>`).join("")}
              </div>
            </div>
            <label style="font-size:12px;font-weight:700;">2. Family Surname / Bottom Title<input class="input" value="${window.esc(s.familyTitle)}" oninput="cwState.familyTitle=this.value;render();" /></label>
            <div class="grid-3" style="gap:8px;">
              <button class="variant-chip ${s.frame === "#1f1d1b" ? "active" : ""}" onclick="cwState.frame='#1f1d1b';render();">Matte Black</button>
              <button class="variant-chip ${s.frame === "#7a4e2a" ? "active" : ""}" onclick="cwState.frame='#7a4e2a';render();">Teak Wood</button>
              <button class="variant-chip ${s.bg === "#22201e" ? "active" : ""}" onclick="cwState.bg=cwState.bg==='#22201e'?'#f4ede2':'#22201e';cwState.ink=cwState.bg==='#22201e'?'#f3e5d0':'#2d241e';render();">Toggle Dark BG</button>
            </div>
            <div class="grid-2" style="gap:8px;">
              <button class="variant-chip ${s.size === "8x12" ? "active" : ""}" onclick="cwState.size='8x12';render();">8 × 12 inch · ₹898</button>
              <button class="variant-chip ${s.size === "12x18" ? "active" : ""}" onclick="cwState.size='12x18';render();">12 × 18 inch · ₹1,198</button>
            </div>
            <button class="btn-primary" onclick="submitGhCustomOrder('Family Crossword Frame',cwState.size+' inch',${price},cwState.familyTitle+' ('+cwState.names.join(', ')+')',{...cwState})">
              Approve Crossword &amp; Add to Bag · ₹${price}
            </button>
          </div>
        </div>
      </div>`;
  };

  window.renderGhCalendarCustomizer = function () {
    const s = window.calState;
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const daysInMonth = new Date(s.year, s.month + 1, 0).getDate();
    const startW = new Date(s.year, s.month, 1).getDay();
    const safeDay = Math.min(s.day, daysInMonth);
    const price = s.size === "12x18" ? 1098 : 798;
    return `
      ${window.renderPageHero({
        breadcrumbs: [["Home", "#/"], ["Personalise", "#/pages/customize"], ["Birthday Calendar"]],
        eyebrow: "Leap-Year Validated Calendar Frame",
        title: "Birthday & Special Date Calendar Customizer",
        subtitle: "Upload a cherished photo and highlight your special milestone date.",
        actionsHtml: `<a href="#/pages/crossword" class="btn-glass" style="padding:9px 20px;font-size:12.5px;">Family Crossword</a><a href="#/pages/love-collage" class="btn-glass" style="padding:9px 20px;font-size:12.5px;">LOVE Collage</a>`,
        compact: true,
      })}
      <div class="container section">
        <div class="pdp-grid">
          <div style="background:#f0eae1;border-radius:24px;padding:20px;display:flex;flex-direction:column;align-items:center;">
            <div style="width:100%;max-width:370px;aspect-ratio:2/3;background:#faf7f2;border:14px solid #1f1d1b;border-radius:8px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;">
              <div style="aspect-ratio:4/3;overflow:hidden;border-radius:6px;border:1px solid var(--border);"><img src="${window.esc(s.photo)}" style="width:100%;height:100%;object-fit:cover;transform:scale(${s.zoom / 100});" /></div>
              <div style="text-align:center;"><div class="editorial" style="font-size:20px;font-weight:700;">${window.esc(s.name)}</div><div style="font-size:11px;letter-spacing:.18em;color:var(--accent);font-weight:700;text-transform:uppercase;">${months[s.month]} ${s.year}</div></div>
              <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:11px;">
                ${["S", "M", "T", "W", "T", "F", "S"].map((w) => `<strong style="color:var(--accent);">${w}</strong>`).join("")}
                ${Array.from({ length: startW }).map(() => `<span></span>`).join("")}
                ${Array.from({ length: daysInMonth }).map((_, i) => `<span style="padding:3px;border-radius:999px;${i + 1 === safeDay ? "background:var(--accent);color:#fff;font-weight:700;" : ""}">${i + 1}</span>`).join("")}
              </div>
              <p style="text-align:center;font-size:11px;font-style:italic;color:#5b534b;">“${window.esc(s.caption)}”</p>
            </div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:12px;">
            <label style="font-size:12px;font-weight:700;">1. Upload Private Photo<input type="file" accept="image/*" class="input" onchange="const f=this.files[0];if(f){const r=new FileReader();r.onload=()=>{calState.photo=r.result;render();};r.readAsDataURL(f);}" /></label>
            <label style="font-size:12px;font-weight:700;">2. Name / Title<input class="input" value="${window.esc(s.name)}" oninput="calState.name=this.value;render();" /></label>
            <label style="font-size:12px;font-weight:700;">3. Caption<input class="input" value="${window.esc(s.caption)}" oninput="calState.caption=this.value;render();" /></label>
            <div class="grid-3" style="gap:8px;">
              <select class="select" onchange="calState.month=Number(this.value);render();">${months.map((m, i) => `<option value="${i}" ${i === s.month ? "selected" : ""}>${m}</option>`).join("")}</select>
              <input type="number" class="input" value="${s.year}" onchange="calState.year=Number(this.value)||2024;render();" />
              <input type="number" min="1" max="${daysInMonth}" class="input" value="${safeDay}" onchange="calState.day=Number(this.value)||1;render();" />
            </div>
            <button class="btn-primary" onclick="submitGhCustomOrder('Birthday Calendar Frame',calState.size+' inch',${price},calState.name+' · '+${safeDay}+' '+'${months[s.month]} '+calState.year,{name:calState.name,date:'${safeDay} ${months[s.month]} '+calState.year})">
              Approve Calendar Frame &amp; Add to Bag · ₹${price}
            </button>
          </div>
        </div>
      </div>`;
  };

  window.renderGhLoveCustomizer = function () {
    const s = window.loveState;
    const price = s.size === "12x18" ? 1148 : 848;
    const letters = ["L", "O", "V", "E"];
    return `
      ${window.renderPageHero({
        breadcrumbs: [["Home", "#/"], ["Personalise", "#/pages/customize"], ["LOVE Collage"]],
        eyebrow: "4-Photo Mask Collage",
        title: "LOVE 4-Photo Collage Frame Customizer",
        subtitle: "Upload 4 favourite photos inside L · O · V · E letter frames with couple names & quote.",
        actionsHtml: `<a href="#/pages/crossword" class="btn-glass" style="padding:9px 20px;font-size:12.5px;">Family Crossword</a><a href="#/pages/birthday-calendar" class="btn-glass" style="padding:9px 20px;font-size:12.5px;">Birthday Calendar</a>`,
        compact: true,
      })}
      <div class="container section">
        <div class="pdp-grid">
          <div style="background:#f0eae1;border-radius:24px;padding:20px;display:flex;justify-content:center;">
            <div style="width:100%;max-width:380px;aspect-ratio:2/3;background:#fffdf9;border:14px solid #1f1d1b;border-radius:8px;padding:20px;display:flex;flex-direction:column;justify-content:space-between;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                ${letters.map((l, i) => `<div style="position:relative;aspect-ratio:1/1;border-radius:14px;overflow:hidden;"><img src="${window.esc(s.photos[i])}" style="width:100%;height:100%;object-fit:cover;" /><div style="position:absolute;inset:0;background:rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;color:#fff;font-size:52px;font-weight:700;" class="editorial">${l}</div></div>`).join("")}
              </div>
              <div style="text-align:center;border-top:1px solid var(--border);padding-top:12px;">
                <div class="editorial" style="font-size:20px;font-weight:700;letter-spacing:.16em;">${window.esc(s.title)}</div>
                <p style="font-size:11px;font-style:italic;color:#5b534b;margin-top:4px;">${window.esc(s.quote)}</p>
              </div>
            </div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:12px;">
            <div class="grid-2" style="gap:8px;">
              ${letters.map((l, i) => `<label style="font-size:11.5px;font-weight:700;background:var(--linen);padding:10px;border-radius:10px;">Letter "${l}" Photo<input type="file" accept="image/*" style="margin-top:4px;width:100%;" onchange="const f=this.files[0];if(f){const r=new FileReader();r.onload=()=>{loveState.photos[${i}]=r.result;render();};r.readAsDataURL(f);}" /></label>`).join("")}
            </div>
            <label style="font-size:12px;font-weight:700;">Couple Title<input class="input" value="${window.esc(s.title)}" oninput="loveState.title=this.value;render();" /></label>
            <label style="font-size:12px;font-weight:700;">Anniversary Quote<textarea rows="2" class="textarea" oninput="loveState.quote=this.value;render();">${window.esc(s.quote)}</textarea></label>
            <button class="btn-primary" onclick="submitGhCustomOrder('LOVE 4-Photo Collage',loveState.size+' inch',${price},loveState.title,{title:loveState.title,quote:loveState.quote})">
              Approve LOVE Collage &amp; Add to Bag · ₹${price}
            </button>
          </div>
        </div>
      </div>`;
  };

  window.updateGhJobStatus = function (id, status) {
    const jobs = getJobs().map((j) => (j.id === id ? { ...j, status } : j));
    localStorage.setItem(LS_JOBS, JSON.stringify(jobs));
    if (typeof window.toast === "function") window.toast(`Production job ${id} moved to ${status}`);
    window.render();
  };

  window.renderGhAdminPersonalization = function () {
    const jobs = getJobs();
    const tuner = JSON.parse(localStorage.getItem(LS_TUNER) || "null") || { top: 10, bottom: 20, left: 10, right: 10, maxNames: 20 };
    const stages = ["DESIGN_RECEIVED", "ARTWORK_PREPARATION", "READY_FOR_PRINTING", "PRINTING", "FRAMING", "QUALITY_CHECK", "PACKED", "SHIPPED"];
    return `
      <div class="card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div><p class="eyebrow" style="margin-bottom:2px;">Personalization Production Queue</p><h3>Custom Framed Order Artwork Queue (${jobs.length})</h3></div>
          <a href="#/pages/customize" class="btn-primary" style="padding:8px 16px;font-size:12px;">Open Live Customizers ↗</a>
        </div>
        <table class="data-table"><thead><tr><th>Job / Order</th><th>Custom Product</th><th>Customer</th><th>Stage</th></tr></thead><tbody>
          ${jobs.map((j) => `<tr><td><strong>${window.esc(j.id)}</strong><div style="font-size:11px;color:#797068;">${window.esc(j.orderNumber)}</div></td><td>${window.esc(j.template)} (${window.esc(j.size)})</td><td>${window.esc(j.customer)}</td><td><select class="select" style="padding:4px 8px;font-size:11.5px;" onchange="updateGhJobStatus('${window.esc(j.id)}',this.value)">${stages.map((st) => `<option value="${st}" ${j.status === st ? "selected" : ""}>${st}</option>`).join("")}</select></td></tr>`).join("")}
        </tbody></table>
      </div>
      <div class="card">
        <p class="eyebrow" style="margin-bottom:2px;">Authorized Studio Tool</p>
        <h3 style="margin-bottom:10px;">Crossword Frame Print Calibration Tuner</h3>
        <div class="grid-4" style="gap:10px;margin-bottom:12px;">
          <label style="font-size:11.5px;">Top Inset %<input id="tnTop" type="number" class="input" value="${tuner.top}" /></label>
          <label style="font-size:11.5px;">Bottom Inset %<input id="tnBot" type="number" class="input" value="${tuner.bottom}" /></label>
          <label style="font-size:11.5px;">Side Inset %<input id="tnSide" type="number" class="input" value="${tuner.left}" /></label>
          <label style="font-size:11.5px;">Max Names (≤20)<input id="tnMax" type="number" max="20" class="input" value="${tuner.maxNames}" /></label>
        </div>
        <button class="btn-primary" onclick="localStorage.setItem('${LS_TUNER}',JSON.stringify({top:+document.getElementById('tnTop').value,bottom:+document.getElementById('tnBot').value,left:+document.getElementById('tnSide').value,right:+document.getElementById('tnSide').value,maxNames:+document.getElementById('tnMax').value}));toast('Crossword Frame Tuner calibration saved!');">Save Validated Calibration</button>
      </div>`;
  };

  window.renderGhAdminOperations = function () {
    const ops = JSON.parse(localStorage.getItem(LS_OPS) || "null") || {
      pos: [{ num: "PO-2026-4102", supplier: "Marwar Frame Mouldings (Jodhpur)", item: "8×12 Matte Black Moulding × 50", status: "ORDERED" }],
      drafts: [{ num: "DRF-2026-8812", channel: "WHATSAPP", customer: "Ananya Verma (Pune)", total: 1499, status: "DRAFT" }],
    };
    window.receiveGhPo = function (idx) {
      ops.pos[idx].status = "RECEIVED";
      localStorage.setItem(LS_OPS, JSON.stringify(ops));
      window.toast("PO received — incoming stock moved to Available warehouse inventory!");
      window.render();
    };
    window.convertGhDraft = function (idx) {
      ops.drafts[idx].status = "CONVERTED";
      localStorage.setItem(LS_OPS, JSON.stringify(ops));
      window.toast("Draft order converted to Confirmed Order!");
      window.render();
    };
    return `
      <div class="grid-2" style="gap:18px;">
        <div class="card">
          <p class="eyebrow" style="margin-bottom:2px;">Supply Chain</p>
          <h3 style="margin-bottom:12px;">Suppliers &amp; Purchase Orders</h3>
          <table class="data-table"><thead><tr><th>PO #</th><th>Supplier &amp; Item</th><th>Action</th></tr></thead><tbody>
            ${ops.pos.map((p, i) => `<tr><td><strong>${p.num}</strong></td><td>${p.supplier}<div style="font-size:11px;color:#797068;">${p.item}</div></td><td>${p.status === "ORDERED" ? `<button class="pill-btn" onclick="receiveGhPo(${i})">Receive Stock</button>` : `<span style="color:var(--green);font-weight:700;">${window.ic("check", 13)} Received</span>`}</td></tr>`).join("")}
          </tbody></table>
        </div>
        <div class="card">
          <p class="eyebrow" style="margin-bottom:2px;">WhatsApp / Phone / Corporate B2B</p>
          <h3 style="margin-bottom:12px;">Draft Orders &amp; Quotes</h3>
          <table class="data-table"><thead><tr><th>Draft #</th><th>Customer</th><th>Action</th></tr></thead><tbody>
            ${ops.drafts.map((d, i) => `<tr><td><strong>${d.num}</strong><div style="font-size:10px;color:var(--accent);">${d.channel}</div></td><td>${d.customer} · ₹${d.total}</td><td>${d.status === "DRAFT" ? `<button class="pill-btn" onclick="convertGhDraft(${i})">Convert to Order</button>` : `<span style="color:var(--green);font-weight:700;">${window.ic("check", 13)} Confirmed</span>`}</td></tr>`).join("")}
          </tbody></table>
        </div>
      </div>`;
  };
})();
