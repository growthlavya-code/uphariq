/* Uphariq Studio — Content & SEO module
 * Tabs: blogs, blog-manage, comments, pages, files, menus, seo, redirects, sitemap,
 *       structured-data, knowledge-base, data-health
 * Static edition: persists in this browser (Studio.get/set + Studio.persistCatalog).
 */
(function () {
  const S = window.Studio;
  if (!S) return;
  const esc = S.esc;

  /* ───────── CSS ───────── */
  if (!document.getElementById("st-css-content")) {
    const s = document.createElement("style");
    s.id = "st-css-content";
    s.textContent = `
.st-content-mono{width:100%;min-height:320px;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.5;border:1px solid var(--st-border);border-radius:12px;padding:12px;background:#161b22;color:#e6edf3;box-sizing:border-box}
.st-content-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.st-content-between{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.st-content-sugg{display:flex;flex-direction:column;gap:6px;margin-top:8px;padding:12px;border:1px dashed rgba(150,96,44,0.35);border-radius:14px;background:#faf7f2}
.st-content-sugg button{text-align:left;background:#fff;border:1px solid var(--st-border);border-radius:9999px;padding:7px 14px;cursor:pointer;font-size:13px}
.st-content-sugg button:hover{border-color:var(--st-primary)}
.st-content-thumb{width:44px;height:44px;object-fit:cover;border-radius:10px;border:1px solid var(--st-border);background:#f4f1ec;display:block}
.st-content-fimg{width:100%;max-height:180px;object-fit:cover;border-radius:14px;border:1px solid var(--st-border);margin-bottom:8px}
.st-content-pick{display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(28,34,40,0.08);font-size:13px}
.st-content-pick:last-child{border-bottom:0}
.st-content-pick span.t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-content-results{overflow:visible;border:1px solid var(--st-border);border-radius:14px;padding:4px 12px;margin-top:8px;background:#fff}
.st-content-mi{display:grid;grid-template-columns:1.3fr 0.9fr 1.4fr 0.8fr auto;gap:6px;align-items:center;padding:8px 10px;border:1px solid var(--st-border);border-radius:14px;background:#fff;margin-bottom:6px}
.st-content-mi .sh-input,.st-content-mi .sh-select{padding:5px 10px;font-size:12.5px}
.st-content-mi-tools{display:flex;gap:4px}
.st-content-mi-tools button{border:1px solid var(--st-border);background:#fff;border-radius:9999px;padding:3px 9px;cursor:pointer;font-size:12px}
.st-content-mi-tools button:disabled{opacity:.35;cursor:default}
.st-content-score{font-size:34px;font-weight:700;line-height:1}
.st-content-check{display:flex;gap:8px;align-items:flex-start;font-size:13px;padding:4px 0}
.st-content-ok{color:var(--st-ok);font-weight:700}
.st-content-bad{color:var(--st-err);font-weight:700}
.st-content-warnc{color:var(--st-warn);font-weight:700}
.st-content-bar{height:8px;border-radius:99px;background:#ebe6de;overflow:hidden;margin-top:8px}
.st-content-bar>i{display:block;height:100%;background:linear-gradient(90deg,#a66d35,#d4af37)}
.st-content-urls{max-height:320px;overflow:auto}
.st-content-small{font-size:12px}
`;
    document.head.appendChild(s);
  }

  /* ───────── shared helpers ───────── */
  const D = () => S.data();
  const now = () => new Date();
  const nowIso = () => new Date().toISOString();
  const words = (html) => (S.strip(html).match(/[\p{L}\p{N}’']+/gu) || []).length;
  const readMins = (html) => Math.max(1, Math.ceil(words(html) / 200));
  const noHandlers = () => S.editor(null); // non-editor pages: stop modal inputs from triggering the save bar
  const safeSet = (key, val) => {
    try { S.set(key, val); return true; } catch (e) {
      S.toast("Browser storage is full — remove large uploaded files and try again.");
      return false;
    }
  };
  const safePersist = () => {
    try { S.persistCatalog(); return true; } catch (e) { S.toast("Could not save: browser storage is full."); return false; }
  };
  /** Attach extra onchange behaviour to a Studio form helper output. */
  const withChange = (html, fn) => html.replace('onchange="Studio.markDirty()"', `onchange="Studio.markDirty();${S.on(fn)}"`);
  const titleCase = (s) => String(s || "").replace(/\b([a-z])/g, (m) => m.toUpperCase());
  const fmtDay = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—");
  const toLocalInput = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return "";
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const download = (filename, text, type) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
    a.download = filename;
    a.click();
  };
  const kpis = (cells) =>
    `<div class="sh-card sh-kpi-strip" style="margin-bottom:14px;">${cells
      .map((c) => `<div class="sh-kpi-cell"><div class="sh-kpi-label">${esc(c[0])}</div><div class="sh-kpi-val">${c[1]}</div>${c[2] ? `<div class="st-muted st-content-small">${c[2]}</div>` : ""}</div>`)
      .join("")}</div>`;

  /** Detects what the sanitizer would remove so we can tell the owner. */
  const scanUnsafe = (html) => {
    const tpl = document.createElement("template");
    tpl.innerHTML = String(html || "");
    const found = {};
    const add = (k) => (found[k] = (found[k] || 0) + 1);
    tpl.content.querySelectorAll("script,iframe,object,embed,style,link,meta,form").forEach((n) => add("<" + n.tagName.toLowerCase() + ">"));
    tpl.content.querySelectorAll("*").forEach((el) =>
      [...el.attributes].forEach((a) => {
        if (/^on/i.test(a.name)) add(a.name.toLowerCase() + " handler");
        else if (/^(href|src|xlink:href)$/i.test(a.name) && /^\s*javascript:/i.test(a.value)) add("javascript: URL");
      })
    );
    return Object.entries(found).map(([k, n]) => `${n} × ${k}`);
  };
  const cleanHtml = (html) => {
    const removed = scanUnsafe(html);
    return { html: removed.length ? S.sanitize(html) : String(html || ""), removed };
  };

  /* ───────── editor draft engine ─────────
   * Drafts are keyed by the params object identity: every Studio.go() creates a new params object,
   * so opening an editor always loads fresh data, while in-editor re-renders keep the draft. */
  const ED = { ref: null, d: null, ui: {}, capture: null };
  const draftFor = (load) => {
    if (ED.ref !== S.ui.params || !ED.d) {
      ED.ref = S.ui.params;
      ED.d = load();
      ED.ui = {};
    }
    return ED.d;
  };
  const dropDraft = () => { ED.ref = null; ED.d = null; ED.ui = {}; };
  const capture = () => { if (ED.capture) ED.capture(); };
  /** Inline handler that captures form state, runs fn and re-renders. */
  const act = (fn, dirty) => S.on((e) => { capture(); fn(e); if (dirty) S.markDirty(); S.rerender(); });
  let FLASH = null; // one-shot notice shown after save
  const takeFlash = () => { const f = FLASH; FLASH = null; return f || ""; };

  /* live hooks (word count, SERP preview) via delegated input listener */
  const LIVE = {};
  document.addEventListener("input", (e) => {
    const id = e.target && e.target.id;
    if (id && LIVE[id]) { try { LIVE[id](e.target); } catch {} }
  });

  /* ═════════════════════════ BLOG CONTAINERS ═════════════════════════ */
  const blogOf = (p) => p.blogHandle || S.slugify(p.category || "news") || "news";
  const containers = () => {
    let list = S.get("blogContainers", null);
    if (!Array.isArray(list)) {
      list = [{ id: S.uid("blog"), name: "News", handle: "news", description: "Store news, launches and announcements from Uphariq.", comments: "moderated", template: "default-blog", seoTitle: "", seoDescription: "", status: "active", createdAt: nowIso() }];
      const seen = new Set(["news"]);
      (D().blogs || []).forEach((b) => {
        const h = S.slugify(b.category || "");
        if (h && !seen.has(h)) {
          seen.add(h);
          list.push({ id: S.uid("blog"), name: b.category, handle: h, description: "", comments: "moderated", template: "default-blog", seoTitle: "", seoDescription: "", status: "active", createdAt: nowIso() });
        }
      });
      S.set("blogContainers", list);
    }
    return list;
  };
  const containerByHandle = (h) => containers().find((c) => c.handle === h);
  const COMMENT_OPTS = [["disabled", "Comments disabled"], ["moderated", "Enabled — held for moderation"], ["auto", "Enabled — published automatically"]];

  const createContainer = (name) => {
    const list = containers();
    let handle = S.slugify(name) || "blog";
    let n = 2;
    while (list.some((c) => c.handle === handle)) handle = S.slugify(name) + "-" + n++;
    const c = { id: S.uid("blog"), name, handle, description: "", comments: "moderated", template: "default-blog", seoTitle: "", seoDescription: "", status: "active", createdAt: nowIso() };
    list.push(c);
    S.set("blogContainers", list);
    S.log("Blog created", name);
    return c;
  };

  function renderBlogManage() {
    const edit = S.param("edit");
    if (edit) return blogContainerEditor(edit);
    noHandlers();
    dropDraft();
    const posts = D().blogs || [];
    const list = containers();
    return S.page({
      title: "Manage blogs",
      subtitle: "Blogs group your articles (e.g. News, Devotional guides). Each blog has its own URL, comment rules and template.",
      actions: S.btn("Blog posts", S.on(() => S.go("blogs"))) + S.btn("Add blog", S.on(() => S.go("blog-manage", { edit: "new" })), "primary"),
      body: S.table({
        id: "content-blogs",
        noun: "blogs",
        rows: list,
        rowKey: (r) => r.handle,
        columns: [
          { key: "name", label: "Blog", render: (r) => `<strong>${esc(r.name)}</strong><div class="st-muted st-content-small">/blogs/${esc(r.handle)}</div>` , text: (r) => r.name },
          { key: "posts", label: "Posts", render: (r) => String(posts.filter((p) => blogOf(p) === r.handle).length), sort: (r) => posts.filter((p) => blogOf(p) === r.handle).length },
          { key: "comments", label: "Comments", text: (r) => (COMMENT_OPTS.find((o) => o[0] === r.comments) || ["", r.comments])[1] },
          { key: "template", label: "Template", text: (r) => r.template },
          { key: "status", label: "Status", render: (r) => S.pill(r.status === "hidden" ? "Hidden" : "Active"), text: (r) => r.status },
        ],
        filters: [{ key: "status", label: "Status", options: [["active", "Active"], ["hidden", "Hidden"]], test: (r, v) => (r.status || "active") === v }],
        search: (r) => r.name + " " + r.handle + " " + r.description,
        bulkActions: [
          { label: "Hide", run: (rows) => { S.set("blogContainers", containers().map((c) => (rows.some((r) => r.handle === c.handle) ? { ...c, status: "hidden" } : c))); S.t.clearSel("content-blogs"); } },
          { label: "Show", run: (rows) => { S.set("blogContainers", containers().map((c) => (rows.some((r) => r.handle === c.handle) ? { ...c, status: "active" } : c))); S.t.clearSel("content-blogs"); } },
        ],
        rowActions: (r) => [
          { label: "View posts", run: () => { S.go("blogs"); S.t.setFilter("content-posts", "blog", r.handle); } },
          { label: "Delete blog", danger: true, run: () => deleteContainer(r.handle) },
        ],
        onOpen: (r) => S.go("blog-manage", { edit: r.handle }),
        exportName: "uphariq-blogs",
      }),
    });
  }

  function deleteContainer(handle) {
    const posts = (D().blogs || []).filter((p) => blogOf(p) === handle);
    if (handle === "news") return S.toast("The News blog is the default blog and can't be deleted.");
    S.confirm(
      `Delete this blog?${posts.length ? ` Its ${posts.length} post(s) will be moved to <b>News</b> (not deleted).` : ""}`,
      () => {
        posts.forEach((p) => { p.blogHandle = "news"; p.category = "News"; });
        if (posts.length) safePersist();
        S.set("blogContainers", containers().filter((c) => c.handle !== handle));
        S.log("Blog deleted", handle);
        S.toast("Blog deleted");
        S.go("blog-manage");
      },
      "Delete blog"
    );
  }

  function blogContainerEditor(handle) {
    const isNew = handle === "new";
    const d = draftFor(() => (isNew ? { name: "", handle: "", description: "", comments: "moderated", template: "default-blog", seoTitle: "", seoDescription: "", status: "active" } : S.clone(containerByHandle(handle))));
    if (!d) return S.page({ title: "Blog not found", back: "blog-manage", body: `<div class="sh-card sh-empty">This blog no longer exists.</div>` });
    const F = { "stc-bc-name": "name", "stc-bc-handle": "handle", "stc-bc-desc": "description", "stc-bc-comments": "comments", "stc-bc-template": "template", "stc-bc-seot": "seoTitle", "stc-bc-seod": "seoDescription", "stc-bc-status": "status" };
    ED.capture = () => Object.entries(F).forEach(([id, k]) => { if (document.getElementById(id)) d[k] = S.val(id); });
    S.editor({
      save: () => {
        capture();
        if (!d.name.trim()) { S.toast("Blog name is required"); return false; }
        const list = containers();
        const h = S.slugify(d.handle || d.name);
        if (list.some((c) => c.handle === h && (isNew || c.handle !== handle))) { S.toast("Another blog already uses this handle"); return false; }
        const rec = { ...d, handle: h, name: d.name.trim(), updatedAt: nowIso() };
        if (isNew) list.push({ id: S.uid("blog"), createdAt: nowIso(), ...rec });
        else {
          const i = list.findIndex((c) => c.handle === handle);
          list[i] = { ...list[i], ...rec };
          // keep posts in sync with renamed blog
          (D().blogs || []).forEach((p) => { if (blogOf(p) === handle) { p.blogHandle = h; p.category = rec.name; } });
          safePersist();
        }
        S.set("blogContainers", list);
        S.log(isNew ? "Blog created" : "Blog updated", rec.name);
        S.toast("Blog saved");
        S.clearDirty();
        S.go("blog-manage", { edit: h });
        return true;
      },
      discard: () => { dropDraft(); S.rerender(); },
    });
    const postsIn = (D().blogs || []).filter((p) => blogOf(p) === handle);
    return S.page({
      title: isNew ? "Add blog" : d.name || "Blog",
      back: "blog-manage",
      badges: isNew ? "" : S.pill(d.status === "hidden" ? "Hidden" : "Active"),
      actions: isNew ? "" : S.more([{ label: "View posts in this blog", run: () => { S.go("blogs"); S.t.setFilter("content-posts", "blog", handle); } }, { label: "Delete blog", danger: true, run: () => deleteContainer(handle) }]),
      body: `<div class="st-layout"><div>
        ${S.card("Blog details", `
          ${S.input({ id: "stc-bc-name", label: "Name", value: d.name, required: true, placeholder: "e.g. Devotional Guides" })}
          ${S.input({ id: "stc-bc-handle", label: "Handle", value: d.handle, placeholder: "auto from name", help: `URL: ${esc(S.SITE)}/blogs/${esc(S.slugify(d.handle || d.name) || "…")}` })}
          ${S.textarea({ id: "stc-bc-desc", label: "Description", value: d.description, rows: 3 })}
        `)}
        ${S.card("Search engine listing", `
          ${S.input({ id: "stc-bc-seot", label: "SEO title", value: d.seoTitle })}
          ${S.textarea({ id: "stc-bc-seod", label: "Meta description", value: d.seoDescription, rows: 2 })}
          ${S.seoPreview(d.seoTitle || d.name, d.seoDescription || d.description, "blogs/" + (S.slugify(d.handle || d.name) || ""))}
        `)}
      </div><div>
        ${S.card("Status", S.select({ id: "stc-bc-status", label: "Visibility", value: d.status, options: [["active", "Active"], ["hidden", "Hidden"]] }))}
        ${S.card("Comments", S.select({ id: "stc-bc-comments", label: "Comment setting", value: d.comments, options: COMMENT_OPTS }) + `<p class="st-help">Moderated comments appear in Content › Comments until approved.</p>`)}
        ${S.card("Template", S.select({ id: "stc-bc-template", label: "Blog template", value: d.template, options: [["default-blog", "default-blog"], ["resanskrit", "resanskrit (premium editorial)"]] }))}
        ${isNew ? "" : S.card("Posts", `<div class="st-muted">${postsIn.length} post(s)</div>${postsIn.slice(0, 6).map((p) => `<div class="st-list-row"><a href="javascript:void 0" onclick="${S.on(() => S.go("blogs", { edit: p.slug }))}">${esc(p.title)}</a>${S.pill(postStatus(p))}</div>`).join("")}`)}
      </div></div>`,
    });
  }

  /* ═════════════════════════ BLOG POSTS ═════════════════════════ */
  const postStatus = (p) => {
    const s = p.status || "published";
    if (s === "scheduled" && p.publishedAt && new Date(p.publishedAt) <= now()) return "published";
    return s;
  };
  const comments = () => {
    let list = S.get("blogComments", null);
    if (!Array.isArray(list)) {
      const posts = D().blogs || [];
      const samples = [
        ["Sample: Priya (sample)", "priya.sample@example.com", "Sample comment — Loved the tips on placing the Hanuman frame in the pooja room. Which size works for a small mandir?"],
        ["Sample: Arjun (sample)", "arjun.sample@example.com", "Sample comment — Does the 12x18 inch print come with a hanging hook?"],
        ["Sample: Meera (sample)", "meera.sample@example.com", "Sample comment — Great article! Bookmarking this for Diwali gifting ideas."],
      ];
      list = samples.map((s, i) => ({ id: S.uid("cmt"), postSlug: (posts[i] || posts[0] || {}).slug || "", author: s[0], email: s[1], body: s[2], status: "pending", createdAt: new Date(Date.now() - (i + 1) * 3600e3).toISOString(), sample: true, replies: [] }));
      S.set("blogComments", list);
    }
    return list;
  };
  const commentCount = (slug) => comments().filter((c) => c.postSlug === slug && c.status !== "spam").length;
  const hasSeo = (p) => !!(p.seoTitle && p.seoDescription);
  const articleTemplates = () => [["default-article", "default-article"], ["resanskrit", "resanskrit (premium article)"]].concat(
    (S.get("themeTemplates", []) || []).filter((t) => t && (t.type === "article")).map((t) => { const h = t.handle || t.name || t.id; return [h, (t.name || h) + " (theme module)"]; })
  );

  function renderBlogs() {
    const edit = S.param("edit");
    if (edit) return postEditor(edit);
    noHandlers();
    dropDraft();
    const posts = D().blogs || [];
    const authors = [...new Set(posts.map((p) => p.authorName).filter(Boolean))];
    const conts = containers();
    const nm = (h) => (conts.find((c) => c.handle === h) || { name: h }).name;
    const setStatus = (rows, st) => {
      rows.forEach((r) => {
        const p = posts.find((x) => x.slug === r.slug);
        if (!p) return;
        p.status = st;
        if (st === "published" && (!p.publishedAt || new Date(p.publishedAt) > now())) p.publishedAt = nowIso();
        p.updatedAt = nowIso();
      });
      safePersist();
      S.log(st === "published" ? "Posts published" : "Posts unpublished", rows.length + " post(s)");
      S.toast(`${rows.length} post(s) ${st === "published" ? "published" : "set to draft"}`);
      S.t.clearSel("content-posts");
    };
    return S.page({
      title: "Blog posts",
      actions: S.btn("Manage blogs", S.on(() => S.go("blog-manage"))) + S.btn("Add blog post", S.on(() => S.go("blogs", { edit: "new" })), "primary"),
      body: S.table({
        id: "content-posts",
        noun: "blog posts",
        rows: posts,
        rowKey: (r) => r.slug,
        columns: [
          { key: "title", label: "Title", render: (r) => `<div style="display:flex;gap:10px;align-items:center">${r.featuredImage ? `<img class="st-content-thumb" src="${esc(r.featuredImage)}" alt="" loading="lazy"/>` : `<span class="st-content-thumb"></span>`}<strong>${esc(r.title)}</strong></div>`, text: (r) => r.title },
          { key: "blog", label: "Blog", text: (r) => nm(blogOf(r)) },
          { key: "status", label: "Status", render: (r) => S.pill(titleCase(postStatus(r))), text: (r) => postStatus(r) },
          { key: "author", label: "Author", text: (r) => r.authorName || "—" },
          { key: "date", label: "Published", text: (r) => fmtDay(r.publishedAt), sort: (r) => (r.publishedAt ? new Date(r.publishedAt).getTime() : 0) },
          { key: "tags", label: "Tags", text: (r) => (r.tags || []).join(", ") || "—", hidden: false },
          { key: "comments", label: "Comments", text: (r) => String(commentCount(r.slug)), sort: (r) => commentCount(r.slug) },
        ],
        filters: [
          { key: "status", label: "Status", options: [["published", "Published"], ["draft", "Draft"], ["scheduled", "Scheduled"], ["hidden", "Hidden"]], test: (r, v) => postStatus(r) === v },
          { key: "blog", label: "Blog", options: conts.map((c) => [c.handle, c.name]), test: (r, v) => blogOf(r) === v },
          { key: "author", label: "Author", options: authors.map((a) => [a, a]), test: (r, v) => r.authorName === v },
          { key: "image", label: "Featured image", options: [["missing", "Missing"], ["has", "Present"]], test: (r, v) => (v === "missing" ? !r.featuredImage : !!r.featuredImage) },
          { key: "seo", label: "SEO", options: [["missing", "Missing"], ["complete", "Complete"]], test: (r, v) => (v === "missing" ? !hasSeo(r) : hasSeo(r)) },
        ],
        presetViews: [
          { name: "Drafts", filters: { status: "draft" } },
          { name: "Scheduled", filters: { status: "scheduled" } },
          { name: "Missing featured image", filters: { image: "missing" } },
          { name: "Missing SEO", filters: { seo: "missing" } },
        ],
        search: (r) => [r.title, r.excerpt, r.authorName, r.category, (r.tags || []).join(" ")].join(" "),
        bulkActions: [
          { label: "Publish", run: (rows) => setStatus(rows, "published") },
          { label: "Unpublish", run: (rows) => setStatus(rows, "draft") },
          {
            label: "Add tag",
            run: (rows) => S.ask("Add tag", `Tag to add to ${rows.length} post(s)`, "", (tag) => {
              rows.forEach((r) => { const p = posts.find((x) => x.slug === r.slug); if (p) { p.tags = [...new Set([...(p.tags || []), tag])]; } });
              safePersist(); S.toast("Tag added"); S.t.clearSel("content-posts");
            }),
          },
          {
            label: "Assign template",
            run: (rows) => S.modal({
              title: "Assign article template",
              body: S.select({ id: "stc-bulk-tpl", label: `Template for ${rows.length} post(s)`, value: "default-article", options: articleTemplates(), dirty: false }),
              actions: [{ label: "Cancel" }, { label: "Assign", kind: "primary", run: () => { const v = S.val("stc-bulk-tpl"); rows.forEach((r) => { const p = posts.find((x) => x.slug === r.slug); if (p) p.template = v; }); safePersist(); S.toast("Template assigned"); S.t.clearSel("content-posts"); } }],
            }),
          },
          {
            label: "Delete",
            danger: true,
            run: (rows) => S.confirm(`Delete ${rows.length} post(s)? This cannot be undone.`, () => {
              const keys = new Set(rows.map((r) => r.slug));
              D().blogs = posts.filter((p) => !keys.has(p.slug));
              safePersist(); S.log("Posts deleted", rows.length + " post(s)"); S.t.clearSel("content-posts"); S.toast("Deleted");
            }, "Delete posts"),
          },
        ],
        rowActions: (r) => [
          { label: "Preview on store", run: () => window.open("#/blogs/" + encodeURIComponent(blogOf(r)) + "/" + encodeURIComponent(r.slug), "_blank") },
          { label: "Duplicate", run: () => duplicatePost(r.slug) },
          { label: "Delete", danger: true, run: () => deletePost(r.slug) },
        ],
        onOpen: (r) => S.go("blogs", { edit: r.slug }),
        emptyText: "No blog posts match",
        exportName: "uphariq-blog-posts",
      }),
    });
  }

  const uniqueSlug = (base, list) => {
    let s = S.slugify(base) || "post";
    const root = s;
    let n = 2;
    while (list.some((x) => x.slug === s)) s = root + "-" + n++;
    return s;
  };
  function duplicatePost(slug) {
    const posts = D().blogs || [];
    const p = posts.find((x) => x.slug === slug);
    if (!p) return;
    const copy = { ...S.clone(p), title: p.title + " (copy)", status: "draft", publishedAt: null, updatedAt: nowIso() };
    copy.slug = uniqueSlug(p.slug + "-copy", posts);
    posts.push(copy);
    safePersist();
    S.log("Post duplicated", p.title);
    S.toast("Duplicated as draft");
    S.go("blogs", { edit: copy.slug });
  }
  function deletePost(slug) {
    S.confirm("Delete this blog post? This cannot be undone.", () => {
      D().blogs = (D().blogs || []).filter((x) => x.slug !== slug);
      safePersist();
      S.log("Post deleted", slug);
      S.toast("Post deleted");
      S.clearDirty();
      S.go("blogs");
    }, "Delete post");
  }

  /* local "AI title assist" — keyword-driven suggestions, no network */
  const STOP = new Set("a an the and or but of for to in on at by with from is are was were be been it its this that these those you your our we they their as can will how what why which who when where into about more most best than then also very just only one two three not no yes have has do does if so up out all any each other some such use using get may per new top make made".split(" "));
  function titleSuggestions(d) {
    const text = (d.title + " " + S.strip(d.contentHtml) + " " + S.strip(d.excerpt)).toLowerCase();
    const toks = (text.match(/[a-z][a-z0-9-]{2,}/g) || []).filter((w) => !STOP.has(w));
    const freq = {};
    toks.forEach((w) => (freq[w] = (freq[w] || 0) + 1));
    const bi = {};
    for (let i = 0; i < toks.length - 1; i++) { const k = toks[i] + " " + toks[i + 1]; if (toks[i] !== toks[i + 1]) bi[k] = (bi[k] || 0) + 1; }
    const topW = Object.entries(freq).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    const topB = Object.entries(bi).filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    if (!topW.length) return [];
    const k1 = titleCase(topB[0] || topW[0] + (topW[1] ? " " + topW[1] : ""));
    const k2 = titleCase(topW.find((w) => !k1.toLowerCase().includes(w)) || topW[0]);
    const year = new Date().getFullYear();
    return [
      `${k1}: A Complete Guide for Indian Homes`,
      `How to Choose the Right ${k1} (${year} Guide)`,
      `${k1} Ideas with ${k2} — Tips from Uphariq`,
    ];
  }

  function postEditor(slug) {
    const isNew = slug === "new";
    const posts = D().blogs || [];
    const src = posts.find((p) => p.slug === slug);
    if (!isNew && !src) { noHandlers(); return S.page({ title: "Post not found", back: "blogs", body: `<div class="sh-card sh-empty"><strong>This blog post no longer exists.</strong></div>` }); }
    const d = draftFor(() => {
      const base = isNew
        ? { slug: "", title: "", excerpt: "", contentHtml: "", featuredImage: "", featuredImageAlt: "", category: "News", blogHandle: "news", status: "draft", authorName: "Uphariq Editorial", publishedAt: "", tags: [], template: "default-article", templateSettings: {}, seoTitle: "", seoDescription: "", recommendedSlugs: [] }
        : S.clone(src);
      ["title", "featuredImage", "featuredImageAlt", "authorName", "seoTitle", "seoDescription", "template"].forEach((k) => (base[k] = base[k] || ""));
      base.template = base.template || "default-article";
      base.blogHandle = blogOf(base);
      base.contentHtml = S.sanitize(base.contentHtml || "");
      base.excerptHtml = base.excerptHtml || (base.excerpt ? `<p>${esc(base.excerpt)}</p>` : "");
      base.visibility = postStatus(base) === "hidden" ? "hidden" : postStatus(base) === "draft" ? "draft" : "visible";
      base.tagsText = (base.tags || []).join(", ");
      base.dateLocal = toLocalInput(base.publishedAt);
      base.templateSettings = { heroStyle: "full-bleed", toc: true, readingTime: true, related: true, accent: "#176C78", ...(base.templateSettings || {}) };
      base.recommendedSlugs = base.recommendedSlugs || [];
      return base;
    });
    const ui = ED.ui;
    const F = { "stc-post-title": "title", "stc-post-fimg": "featuredImage", "stc-post-falt": "featuredImageAlt", "stc-post-author": "authorName", "stc-post-blog": "blogHandle", "stc-post-tags": "tagsText", "stc-post-template": "template", "stc-post-vis": "visibility", "stc-post-date": "dateLocal", "stc-post-seot": "seoTitle", "stc-post-seod": "seoDescription" };
    const TS = { "stc-ts-hero": "heroStyle", "stc-ts-toc": "toc", "stc-ts-rt": "readingTime", "stc-ts-rel": "related", "stc-ts-accent": "accent" };
    ED.capture = () => {
      Object.entries(F).forEach(([id, k]) => { if (document.getElementById(id)) d[k] = S.val(id); });
      Object.entries(TS).forEach(([id, k]) => { if (document.getElementById(id)) d.templateSettings[k] = S.val(id); });
      if (document.getElementById("stc-post-html")) d.contentHtml = S.val("stc-post-html");
      else if (document.getElementById("stc-post-body")) d.contentHtml = S.val("stc-post-body");
      if (document.getElementById("stc-post-excerpt")) d.excerptHtml = S.val("stc-post-excerpt");
    };
    const effectiveStatus = () => {
      if (d.visibility === "hidden") return "hidden";
      if (d.visibility === "draft") return "draft";
      if (d.dateLocal && new Date(d.dateLocal) > now()) return "scheduled";
      return "published";
    };
    const save = () => {
      capture();
      if (!String(d.title).trim()) { S.toast("Title is required"); return false; }
      const { html, removed } = cleanHtml(d.contentHtml);
      const ex = cleanHtml(d.excerptHtml);
      const st = effectiveStatus();
      const rec = isNew ? {} : posts.find((p) => p.slug === slug);
      const cont = containerByHandle(d.blogHandle) || containerByHandle("news") || { name: "News", handle: "news" };
      Object.assign(rec, {
        title: d.title.trim(),
        contentHtml: html,
        excerptHtml: ex.html,
        excerpt: S.strip(ex.html),
        featuredImage: d.featuredImage.trim(),
        featuredImageAlt: d.featuredImageAlt.trim(),
        authorName: d.authorName.trim(),
        blogHandle: cont.handle,
        category: cont.name,
        tags: d.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
        template: d.template,
        templateSettings: S.clone(d.templateSettings),
        seoTitle: d.seoTitle.trim(),
        seoDescription: d.seoDescription.trim(),
        recommendedSlugs: d.recommendedSlugs.slice(),
        status: st,
        publishedAt: d.dateLocal ? new Date(d.dateLocal).toISOString() : st === "published" ? nowIso() : rec.publishedAt || null,
        readingTimeMin: readMins(html),
        updatedAt: nowIso(),
      });
      if (isNew) {
        rec.slug = uniqueSlug(d.slug || d.title, posts);
        rec.authorBio = "Curators of meaningful Indian wall art, devotional photo frames, and thoughtful personalised gifts at Uphariq, Jodhpur.";
        posts.unshift(rec);
        D().blogs = posts;
      }
      if (!safePersist()) return false;
      S.log(isNew ? "Post created" : "Post saved", rec.title);
      const removedAll = removed.concat(ex.removed);
      const ic0 = window.ic || (() => "");
      FLASH = removedAll.length
        ? `<div class="st-notice st-notice-warn">${ic0("alert", 14)} Saved. Unsafe code was removed from the HTML: ${esc(removedAll.join(", "))}. Scripts, iframes and inline event handlers are not allowed.</div>`
        : `<div class="st-notice st-notice-info">${ic0("check", 14)} Saved${st === "scheduled" ? ` — scheduled for ${esc(S.date(rec.publishedAt))}` : ""}.</div>`;
      S.toast(st === "scheduled" ? "Post scheduled" : "Post saved");
      S.clearDirty();
      S.ui.params = { edit: rec.slug }; // new params object → fresh draft from saved data
      S.rerender();
      return true;
    };
    S.editor({ save, discard: () => { dropDraft(); S.rerender(); } });

    const st = effectiveStatus();
    const keys = posts.map((p) => p.slug);
    const conts = containers();
    const wc = words(d.contentHtml);
    LIVE["stc-post-body"] = LIVE["stc-post-html"] = (el) => {
      const n = words(el.isContentEditable ? el.innerHTML : el.value);
      const w = document.getElementById("stc-wc");
      if (w) w.textContent = `${n} words · ${Math.max(1, Math.ceil(n / 200))} min read`;
    };
    const serp = () => S.seoPreview(S.val("stc-post-seot") || S.val("stc-post-title"), S.val("stc-post-seod") || S.strip(S.val("stc-post-excerpt")), "blogs/" + (S.val("stc-post-blog") || "news") + "/" + (d.slug || S.slugify(S.val("stc-post-title"))));
    LIVE["stc-post-seot"] = LIVE["stc-post-seod"] = LIVE["stc-post-title"] = () => { const el = document.getElementById("stc-post-serp"); if (el) el.innerHTML = serp(); };

    // HTML source toggle
    const toggleHtml = S.on(() => {
      capture();
      if (ui.htmlMode) {
        const { html, removed } = cleanHtml(d.contentHtml);
        d.contentHtml = html;
        ui.htmlNotice = removed.length ? `Removed for safety: ${removed.join(", ")}.` : "";
        ui.htmlMode = false;
      } else {
        ui.htmlMode = true;
        ui.htmlNotice = "";
      }
      S.rerender();
    });

    const ic = window.ic || (() => "");
    const sugg = ui.sugg;
    const articleMainCard = S.card(
      "Post details & content",
      `
      ${S.input({ id: "stc-post-title", label: "Title", value: d.title, required: true, placeholder: "e.g. Best Hanuman Ji Photo Frame for Your Pooja Room" })}
      <div class="st-content-row" style="margin-bottom:12px"><button type="button" class="sh-btn" onclick="${act(() => { ui.sugg = titleSuggestions(d); if (!ui.sugg.length) S.toast("Write some content first — suggestions use your content keywords."); })}">${ic("sparkles", 13)} AI title assist</button><span class="st-muted st-content-small">Generates 3 suggestions locally from your content keywords.</span></div>
      ${sugg && sugg.length ? `<div class="st-content-sugg" style="margin-bottom:12px"><div class="st-content-between"><strong class="st-content-small">Suggestions — generated locally from keywords; review before using. Click to apply.</strong><button type="button" class="st-btn-plain" onclick="${act(() => { ui.sugg = null; })}">Dismiss</button></div>${sugg.map((s) => `<button type="button" onclick="${act(() => { d.title = s; ui.sugg = null; }, true)}">${esc(s)}</button>`).join("")}</div>` : ""}
      <div class="sh-label" style="margin-bottom:6px">Content</div>
      ${ui.htmlNotice ? `<div class="st-notice st-notice-warn" style="margin-bottom:8px">${ic("alert", 14)} ${esc(ui.htmlNotice)}</div>` : ""}
      ${ui.htmlMode
        ? `<div class="st-notice st-notice-info" style="margin-bottom:8px">Owner HTML source mode — scripts, iframes and on* handlers are stripped when you switch back or save.</div><textarea id="stc-post-html" class="st-content-mono" spellcheck="false" oninput="Studio.markDirty()" aria-label="HTML source">${esc(d.contentHtml)}</textarea>`
        : S.rte("stc-post-body", d.contentHtml, "Write your article — tips, buying guidance, devotional stories…", 340)}
      <div class="st-content-between" style="margin-top:8px"><span class="st-muted" id="stc-wc">${wc} words · ${Math.max(1, Math.ceil(wc / 200))} min read</span></div>
    `,
      `<button type="button" class="sh-btn" id="stc-html-toggle" onclick="${toggleHtml}">${ui.htmlMode ? `${ic("eye", 13)} Visual editor` : `${ic("code", 13)} HTML source`}</button>`
    );

    const excerptCard = S.card(
      "Excerpt",
      `<p class="st-help" style="margin-top:0;margin-bottom:8px">Add a summary of the post to appear on your home page or blog.</p>` +
        S.rte("stc-post-excerpt", S.sanitize(d.excerptHtml), "Short summary shown on the blog listing and in search results.", 110)
    );

    // Relevant products picker
    const prods = D().products || [];
    const q = (ui.pq || "").toLowerCase().trim();
    const results = q ? prods.filter((p) => !d.recommendedSlugs.includes(p.slug) && (p.title + " " + p.sku).toLowerCase().includes(q)).slice(0, 8) : [];
    const pickCard = S.card("Shop this story — relevant products", `
      <p class="st-help" style="margin-top:0">Shown below the article as “Shop this story”.</p>
      ${d.recommendedSlugs.length ? d.recommendedSlugs.map((sl, i) => {
        const p = prods.find((x) => x.slug === sl);
        return `<div class="st-content-pick">${p && p.media && p.media[0] ? `<img class="st-content-thumb" src="${esc(p.media[0].url)}" alt=""/>` : `<span class="st-content-thumb"></span>`}<span class="t">${esc(p ? p.title : sl + " (missing product)")}</span>
          <span class="st-content-mi-tools"><button type="button" ${i === 0 ? "disabled" : ""} title="Move up" onclick="${act(() => { const a = d.recommendedSlugs; [a[i - 1], a[i]] = [a[i], a[i - 1]]; }, true)}">${ic("arrowUp", 12)}</button><button type="button" ${i === d.recommendedSlugs.length - 1 ? "disabled" : ""} title="Move down" onclick="${act(() => { const a = d.recommendedSlugs; [a[i + 1], a[i]] = [a[i], a[i + 1]]; }, true)}">${ic("arrowDown", 12)}</button><button type="button" title="Remove" onclick="${act(() => { d.recommendedSlugs.splice(i, 1); }, true)}">${ic("close", 12)}</button></span></div>`;
      }).join("") : `<div class="st-muted">No products linked yet.</div>`}
      <input class="sh-input" id="stc-post-pq" style="margin-top:8px" placeholder="Search products to add…" value="${esc(ui.pq || "")}" oninput="${S.on((e) => { capture(); ui.pq = e.target.value; S.rerender(); })}"/>
      ${q ? `<div class="st-content-results">${results.length ? results.map((p) => `<div class="st-content-pick"><span class="t">${esc(p.title)}</span><button type="button" class="sh-btn" onclick="${act(() => { d.recommendedSlugs.push(p.slug); ui.pq = ""; }, true)}">Add</button></div>`).join("") : `<div class="st-muted" style="padding:8px 0">No matching products.</div>`}</div>` : ""}
    `);

    const seoCard = S.card("Search engine listing", `
      ${S.input({ id: "stc-post-seot", label: "SEO title", value: d.seoTitle, placeholder: "Defaults to the post title" })}
      ${S.textarea({ id: "stc-post-seod", label: "Meta description", value: d.seoDescription, rows: 2, placeholder: "Defaults to the excerpt" })}
      <div id="stc-post-serp">${S.seoPreview(d.seoTitle || d.title, d.seoDescription || S.strip(d.excerptHtml), "blogs/" + (d.blogHandle || "news") + "/" + (d.slug || S.slugify(d.title)))}</div>
    `);

    const rerenderOnChange = (html) => withChange(html, () => { capture(); S.rerender(); });
    const visCard = S.card("Visibility", `
      ${rerenderOnChange(S.select({ id: "stc-post-vis", label: "Status", value: d.visibility, options: [["visible", "Visible (published / scheduled)"], ["draft", "Draft"], ["hidden", "Hidden"]] }))}
      ${rerenderOnChange(S.input({ id: "stc-post-date", type: "datetime-local", label: "Publish date & time", value: d.dateLocal, help: "Pick a future time to schedule the post." }))}
      <div style="margin-top:8px">Result: ${S.pill(titleCase(st))}${st === "scheduled" ? ` <span class="st-muted st-content-small">goes live ${esc(S.date(d.dateLocal))}</span>` : ""}</div>
    `);

    const fimgCard = S.card("Featured image", `
      ${d.featuredImage ? `<img class="st-content-fimg" src="${esc(d.featuredImage)}" alt="${esc(d.featuredImageAlt)}"/>` : `<div class="sh-empty" style="padding:14px">No featured image</div>`}
      ${S.input({ id: "stc-post-fimg", label: "Image URL", value: d.featuredImage.startsWith("data:") ? d.featuredImage : d.featuredImage, placeholder: "https://…" })}
      <label class="st-field"><span class="sh-label">Or upload</span><input type="file" accept="image/*" class="sh-input" onchange="${S.on((e) => {
        const f = e.target.files[0];
        if (!f) return;
        if (f.size > 1024 * 1024) S.toast("Large image (>1 MB) — browser storage is limited in the static demo.");
        const r = new FileReader();
        r.onload = () => { capture(); d.featuredImage = r.result; S.markDirty(); S.rerender(); };
        r.readAsDataURL(f);
      })}"/></label>
      ${S.input({ id: "stc-post-falt", label: "Alt text", value: d.featuredImageAlt, placeholder: "Describe the image for accessibility and SEO" })}
    `);

    const orgCard = S.card("Organisation", `
      ${S.input({ id: "stc-post-author", label: "Author", value: d.authorName })}
      ${S.select({ id: "stc-post-blog", label: "Blog", value: d.blogHandle, options: conts.map((c) => [c.handle, c.name]) })}
      <button type="button" class="st-btn-plain" onclick="${S.on(() => { capture(); S.ask("Create new blog", "Blog name", "", (name) => { const c = createContainer(name); d.blogHandle = c.handle; S.markDirty(); S.rerender(); S.toast(`Blog “${name}” created`); }); })}">+ Create new blog</button>
      ${S.input({ id: "stc-post-tags", label: "Tags", value: d.tagsText, placeholder: "comma separated, e.g. pooja room, vastu" })}
    `);

    const tplOpts = articleTemplates();
    const ts = d.templateSettings;
    const tplCard = S.card("Theme template", `
      ${rerenderOnChange(S.select({ id: "stc-post-template", label: "Template", value: d.template, options: tplOpts.some((o) => o[0] === d.template) ? tplOpts : tplOpts.concat([[d.template, d.template + " (missing)"]]) }))}
      ${d.template === "resanskrit" ? `<div class="st-notice st-notice-info" style="margin:8px 0">Premium article template settings</div>
        ${S.select({ id: "stc-ts-hero", label: "Hero style", value: ts.heroStyle, options: [["full-bleed", "Full-bleed image"], ["split", "Split image + title"], ["minimal", "Minimal title only"]] })}
        ${S.check({ id: "stc-ts-toc", label: "Show table of contents", checked: ts.toc })}<br/>
        ${S.check({ id: "stc-ts-rt", label: "Show reading time", checked: ts.readingTime })}<br/>
        ${S.check({ id: "stc-ts-rel", label: "Show related products", checked: ts.related })}
        ${S.input({ id: "stc-ts-accent", type: "color", label: "Accent colour", value: ts.accent })}` : ""}
    `);

    const shareUrl = `${S.DEMO_SITE}/#/blogs/${blogOf(src)}/${d.slug}`;
    const actions = isNew ? "" :
      S.prevNext("blogs", keys, slug, "edit") +
      S.btn("Duplicate", S.on(() => duplicatePost(slug))) +
      S.btn("Preview", S.on(() => window.open("#/blogs/" + encodeURIComponent(blogOf(src)) + "/" + encodeURIComponent(slug), "_blank"))) +
      S.btn("Share link", S.on(() => S.modal({ title: "Share link", body: S.copyBox(shareUrl, "Live demo URL") + S.copyBox(`${S.SITE}/blogs/${blogOf(src)}/${slug}`, "Production URL") + (postStatus(src) !== "published" ? `<div class="st-notice st-notice-warn">This post isn't published yet — visitors may not see it.</div>` : "") }))) +
      S.more([
        { label: postStatus(src) === "hidden" ? "Make visible" : "Hide post", run: () => { src.status = postStatus(src) === "hidden" ? "published" : "hidden"; safePersist(); S.toast("Visibility updated"); S.clearDirty(); S.ui.params = { edit: slug }; S.rerender(); } },
        { label: "Delete post", danger: true, run: () => deletePost(slug) },
      ]);

    return S.page({
      title: isNew ? "Add blog post" : d.title || "Untitled post",
      back: "blogs",
      badges: S.pill(titleCase(st)),
      actions,
      body: `${takeFlash()}${S.liveNotice(st)}<div class="st-layout"><div class="st-stack">${articleMainCard}${excerptCard}${pickCard}${seoCard}</div><div class="st-stack">${visCard}${fimgCard}${orgCard}${tplCard}</div></div>`,
    });
  }

  /* ═════════════════════════ COMMENTS ═════════════════════════ */
  function renderComments() {
    noHandlers();
    dropDraft();
    const list = comments();
    const posts = D().blogs || [];
    const title = (slug) => (posts.find((p) => p.slug === slug) || { title: slug || "—" }).title;
    const setSt = (rows, st) => {
      const keys = new Set(rows.map((r) => r.id));
      S.set("blogComments", comments().map((c) => (keys.has(c.id) ? { ...c, status: st, moderatedAt: nowIso() } : c)));
      S.log("Comments " + st, rows.length + " comment(s)");
      S.toast(`${rows.length} comment(s) ${st}`);
      S.t.clearSel("content-comments");
    };
    const del = (rows) => S.confirm(`Delete ${rows.length} comment(s)?`, () => { const k = new Set(rows.map((r) => r.id)); S.set("blogComments", comments().filter((c) => !k.has(c.id))); S.t.clearSel("content-comments"); S.toast("Deleted"); S.rerender(); }, "Delete");
    const reply = (r) => S.modal({
      title: "Reply to " + r.author,
      body: `<blockquote class="st-muted" style="margin:0 0 10px;border-left:3px solid #DEE4EA;padding-left:10px">${esc(r.body)}</blockquote>${S.textarea({ id: "stc-reply", label: "Your reply (posted as Uphariq)", rows: 4, dirty: false })}${(r.replies || []).length ? `<div class="sh-label" style="margin-top:8px">Earlier replies</div>${r.replies.map((x) => `<div class="st-list-row"><span>${esc(x.body)}</span><span class="st-muted">${esc(fmtDay(x.at))}</span></div>`).join("")}` : ""}`,
      actions: [{ label: "Cancel" }, { label: "Post reply & approve", kind: "primary", run: () => {
        const body = S.val("stc-reply").trim();
        if (!body) return false;
        S.set("blogComments", comments().map((c) => (c.id === r.id ? { ...c, status: "approved", replies: [...(c.replies || []), { body, at: nowIso(), by: "Uphariq" }] } : c)));
        S.toast("Reply posted"); S.rerender();
      } }],
    });
    const counts = (st) => list.filter((c) => c.status === st).length;
    return S.page({
      title: "Comments",
      subtitle: "Moderate reader comments on blog posts. Comment rules are set per blog in Manage blogs.",
      body: kpis([["Pending", counts("pending")], ["Approved", counts("approved")], ["Rejected", counts("rejected")], ["Spam", counts("spam")]]) +
        (list.some((c) => c.sample) ? `<div class="st-notice st-notice-info" style="margin-bottom:12px">Comments marked “Sample” are demo data so you can try moderation. Real comments arrive from the storefront in the production build.</div>` : "") +
        S.table({
          id: "content-comments",
          noun: "comments",
          rows: list,
          rowKey: (r) => r.id,
          columns: [
            { key: "author", label: "Author", render: (r) => `<strong>${esc(r.author)}</strong>${r.sample ? " " + S.pill("Sample", "info") : ""}<div class="st-muted st-content-small">${esc(r.email || "")}</div>`, text: (r) => r.author },
            { key: "body", label: "Comment", render: (r) => `${esc(r.body.slice(0, 140))}${r.body.length > 140 ? "…" : ""}${(r.replies || []).length ? `<div class="st-muted st-content-small">↳ ${r.replies.length} reply</div>` : ""}`, text: (r) => r.body },
            { key: "post", label: "Article", render: (r) => `<a href="javascript:void 0" onclick="${S.on(() => S.go("blogs", { edit: r.postSlug }))}">${esc(title(r.postSlug))}</a>`, text: (r) => title(r.postSlug) },
            { key: "status", label: "Status", render: (r) => S.pill(titleCase(r.status)), text: (r) => r.status },
            { key: "date", label: "Received", text: (r) => S.date(r.createdAt), sort: (r) => new Date(r.createdAt).getTime() },
          ],
          filters: [
            { key: "status", label: "Status", options: [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["spam", "Spam"]], test: (r, v) => r.status === v },
            { key: "post", label: "Article", options: posts.filter((p) => list.some((c) => c.postSlug === p.slug)).map((p) => [p.slug, p.title.slice(0, 40)]), test: (r, v) => r.postSlug === v },
          ],
          presetViews: [{ name: "Pending", filters: { status: "pending" } }, { name: "Spam", filters: { status: "spam" } }],
          search: (r) => r.author + " " + r.email + " " + r.body + " " + title(r.postSlug),
          bulkActions: [
            { label: "Approve", run: (rows) => setSt(rows, "approved") },
            { label: "Reject", run: (rows) => setSt(rows, "rejected") },
            { label: "Mark spam", run: (rows) => setSt(rows, "spam") },
            { label: "Delete", danger: true, run: del },
          ],
          rowActions: (r) => [
            { label: "Approve", run: () => setSt([r], "approved") },
            { label: "Reject", run: () => setSt([r], "rejected") },
            { label: "Mark as spam", run: () => setSt([r], "spam") },
            { label: "Reply", run: () => reply(r) },
            { label: "Open article", run: () => S.go("blogs", { edit: r.postSlug }) },
            { label: "Delete", danger: true, run: () => del([r]) },
          ],
          onOpen: (r) => reply(r),
          emptyText: "No comments yet",
          exportName: "uphariq-comments",
        }),
    });
  }

  /* ═════════════════════════ PAGES ═════════════════════════ */
  const PAGE_TEMPLATES = ["default", "about-us", "bulk-order", "contact", "crossword-tuner", "crossword", "home-page-2", "home1", "privacy-policy", "refund-policy", "terms-conditions"];
  const pageTpl = (p) => p.template || "default";

  function renderPages() {
    const edit = S.param("edit");
    if (edit) return pageEditor(edit);
    noHandlers();
    dropDraft();
    const pages = D().pages || [];
    const setVis = (rows, v) => { rows.forEach((r) => { const p = pages.find((x) => x.slug === r.slug); if (p) p.visibility = v; }); safePersist(); S.t.clearSel("content-pages"); S.toast("Visibility updated"); };
    return S.page({
      title: "Pages",
      actions: S.btn("Add page", S.on(() => S.go("pages", { edit: "new" })), "primary"),
      body: S.table({
        id: "content-pages",
        noun: "pages",
        rows: pages,
        rowKey: (r) => r.slug,
        columns: [
          { key: "title", label: "Title", render: (r) => `<strong>${esc(r.title)}</strong><div class="st-muted st-content-small">/pages/${esc(r.slug)}</div>`, text: (r) => r.title },
          { key: "visibility", label: "Visibility", render: (r) => S.pill(r.visibility === "hidden" ? "Hidden" : "Visible", r.visibility === "hidden" ? "muted" : "ok"), text: (r) => r.visibility || "visible" },
          { key: "template", label: "Template", text: pageTpl },
          { key: "words", label: "Words", text: (r) => String(words(r.contentHtml)), sort: (r) => words(r.contentHtml) },
          { key: "seo", label: "SEO", render: (r) => (hasSeo(r) ? S.pill("Complete", "ok") : S.pill("Missing", "warn")), text: (r) => (hasSeo(r) ? "complete" : "missing") },
          { key: "updated", label: "Updated", text: (r) => fmtDay(r.updatedAt), sort: (r) => (r.updatedAt ? new Date(r.updatedAt).getTime() : 0) },
        ],
        filters: [
          { key: "visibility", label: "Visibility", options: [["visible", "Visible"], ["hidden", "Hidden"]], test: (r, v) => (r.visibility || "visible") === v },
          { key: "template", label: "Template", options: PAGE_TEMPLATES.map((t) => [t, t]), test: (r, v) => pageTpl(r) === v },
          { key: "seo", label: "SEO", options: [["missing", "Missing"], ["complete", "Complete"]], test: (r, v) => (v === "missing" ? !hasSeo(r) : hasSeo(r)) },
        ],
        presetViews: [{ name: "Missing SEO", filters: { seo: "missing" } }, { name: "Hidden", filters: { visibility: "hidden" } }],
        search: (r) => r.title + " " + r.slug + " " + S.strip(r.contentHtml).slice(0, 400),
        bulkActions: [
          { label: "Make visible", run: (rows) => setVis(rows, "visible") },
          { label: "Hide", run: (rows) => setVis(rows, "hidden") },
          { label: "Delete", danger: true, run: (rows) => S.confirm(`Delete ${rows.length} page(s)?`, () => { const k = new Set(rows.map((r) => r.slug)); D().pages = pages.filter((p) => !k.has(p.slug)); safePersist(); S.t.clearSel("content-pages"); S.toast("Deleted"); S.rerender(); }, "Delete pages") },
        ],
        rowActions: (r) => [
          { label: "View on store", run: () => window.open("#/pages/" + encodeURIComponent(r.slug), "_blank") },
          { label: "Delete", danger: true, run: () => deletePage(r.slug) },
        ],
        onOpen: (r) => S.go("pages", { edit: r.slug }),
        exportName: "uphariq-pages",
      }),
    });
  }
  function deletePage(slug) {
    S.confirm("Delete this page? Menu links pointing to it will break.", () => { D().pages = (D().pages || []).filter((p) => p.slug !== slug); safePersist(); S.log("Page deleted", slug); S.clearDirty(); S.go("pages"); }, "Delete page");
  }
  function pageEditor(slug) {
    const isNew = slug === "new";
    const pages = D().pages || (D().pages = []);
    const src = pages.find((p) => p.slug === slug);
    if (!isNew && !src) { noHandlers(); return S.page({ title: "Page not found", back: "pages", body: `<div class="sh-card sh-empty">This page no longer exists.</div>` }); }
    const d = draftFor(() => {
      const b = isNew ? { slug: "", title: "", contentHtml: "", seoTitle: "", seoDescription: "", visibility: "visible", template: "default" } : S.clone(src);
      b.contentHtml = S.sanitize(b.contentHtml || "");
      b.visibility = b.visibility || "visible";
      b.template = b.template || "default";
      return b;
    });
    const F = { "stc-pg-title": "title", "stc-pg-handle": "slug", "stc-pg-seot": "seoTitle", "stc-pg-seod": "seoDescription", "stc-pg-vis": "visibility", "stc-pg-tpl": "template" };
    ED.capture = () => { Object.entries(F).forEach(([id, k]) => { if (document.getElementById(id)) d[k] = S.val(id); }); if (document.getElementById("stc-pg-body")) d.contentHtml = S.val("stc-pg-body"); };
    S.editor({
      save: () => {
        capture();
        if (!d.title.trim()) { S.toast("Title is required"); return false; }
        const { html, removed } = cleanHtml(d.contentHtml);
        const empty = !S.strip(html);
        let newSlug = isNew ? uniqueSlug(d.slug || d.title, pages) : S.slugify(d.slug) || slug;
        if (!isNew && newSlug !== slug && pages.some((p) => p.slug === newSlug)) { S.toast("Another page uses this handle"); return false; }
        const rec = isNew ? {} : src;
        Object.assign(rec, { slug: newSlug, title: d.title.trim(), contentHtml: empty ? "" : html, seoTitle: d.seoTitle.trim(), seoDescription: d.seoDescription.trim(), visibility: d.visibility, template: d.template, updatedAt: nowIso() });
        if (isNew) pages.push(rec);
        if (!safePersist()) return false;
        if (!isNew && newSlug !== slug) addRedirect(`/pages/${slug}`, `/pages/${newSlug}`, 301, true);
        S.log(isNew ? "Page created" : "Page saved", rec.title);
        const ic0 = window.ic || (() => "");
        FLASH = removed.length ? `<div class="st-notice st-notice-warn">${ic0("alert", 14)} Saved. Removed unsafe code: ${esc(removed.join(", "))}.</div>` : `<div class="st-notice st-notice-info">${ic0("check", 14)} Page saved${!isNew && newSlug !== slug ? " — a 301 redirect from the old URL was added" : ""}.</div>`;
        S.clearDirty();
        S.ui.params = { edit: newSlug };
        S.rerender();
        return true;
      },
      discard: () => { dropDraft(); S.rerender(); },
    });
    LIVE["stc-pg-seot"] = LIVE["stc-pg-seod"] = LIVE["stc-pg-title"] = () => { const el = document.getElementById("stc-pg-serp"); if (el) el.innerHTML = S.seoPreview(S.val("stc-pg-seot") || S.val("stc-pg-title"), S.val("stc-pg-seod"), "pages/" + (S.val("stc-pg-handle") || S.slugify(S.val("stc-pg-title")))); };
    const empty = !S.strip(d.contentHtml);
    return S.page({
      title: isNew ? "Add page" : d.title || "Page",
      back: "pages",
      badges: S.pill(d.visibility === "hidden" ? "Hidden" : "Visible", d.visibility === "hidden" ? "muted" : "ok"),
      actions: isNew ? "" : S.prevNext("pages", pages.map((p) => p.slug), slug, "edit") + S.btn("View", S.on(() => window.open("#/pages/" + encodeURIComponent(slug), "_blank"))) + S.more([{ label: "Delete page", danger: true, run: () => deletePage(slug) }]),
      body: `${takeFlash()}<div class="st-layout"><div class="st-stack">
        ${S.card("Page details & content", `${S.input({ id: "stc-pg-title", label: "Title", value: d.title, required: true })}
          <div class="sh-label" style="margin-top:10px;margin-bottom:6px">Content</div>
          ${S.rte("stc-pg-body", d.contentHtml, "Page content (optional)", 260)}
          <p class="st-help">Content can stay empty when the template provides sections.</p>
          ${empty && d.template === "default" ? `<div class="st-notice st-notice-warn">This page is empty and uses the default template — visitors will see a blank page. Add content or choose a section-based template.</div>` : ""}`)}
        ${S.card("Search engine listing", `${S.input({ id: "stc-pg-seot", label: "SEO title", value: d.seoTitle })}${S.textarea({ id: "stc-pg-seod", label: "Meta description", value: d.seoDescription, rows: 2 })}${S.input({ id: "stc-pg-handle", label: "URL handle", value: d.slug, placeholder: "auto from title", help: isNew ? "" : "Changing the handle adds a 301 redirect automatically." })}<div id="stc-pg-serp">${S.seoPreview(d.seoTitle || d.title, d.seoDescription, "pages/" + (d.slug || S.slugify(d.title)))}</div>`)}
      </div><div class="st-stack">
        ${S.card("Visibility", withChange(S.select({ id: "stc-pg-vis", label: "Visibility", value: d.visibility, options: [["visible", "Visible"], ["hidden", "Hidden"]] }), () => { capture(); S.rerender(); }))}
        ${S.card("Template", withChange(S.select({ id: "stc-pg-tpl", label: "Theme template", value: d.template, options: PAGE_TEMPLATES.map((t) => [t, t]) }), () => { capture(); S.rerender(); }))}
      </div></div>`,
    });
  }

  /* ═════════════════════════ FILES ═════════════════════════ */
  const files = () => {
    let list = S.get("files", null);
    if (!Array.isArray(list)) {
      const seen = new Map();
      const add = (url, alt, source) => {
        if (!url || seen.has(url)) return;
        const name = decodeURIComponent(String(url).split("?")[0].split("/").pop() || "file");
        seen.set(url, { id: S.uid("file"), url, alt: alt || "", name, source, createdAt: nowIso() });
      };
      (D().products || []).forEach((p) => { (p.media || []).forEach((m) => add(m.url, m.alt, "Product media")); (p.variants || []).forEach((v) => add(v.imageUrl, "", "Variant image")); });
      (D().blogs || []).forEach((b) => add(b.featuredImage, b.featuredImageAlt || b.title, "Blog image"));
      (D().collections || []).forEach((c) => add(c.heroImage, c.title, "Collection image"));
      list = [...seen.values()];
      S.set("files", list);
    }
    return list;
  };
  const whereUsed = (url) => {
    const out = [];
    (D().products || []).forEach((p) => { if ((p.media || []).some((m) => m.url === url) || (p.variants || []).some((v) => v.imageUrl === url) || String(p.descriptionHtml || "").includes(url)) out.push(["Product", p.title, () => S.go("products", { edit: p.slug })]); });
    (D().blogs || []).forEach((b) => { if (b.featuredImage === url || String(b.contentHtml || "").includes(url)) out.push(["Blog post", b.title, () => S.go("blogs", { edit: b.slug })]); });
    (D().collections || []).forEach((c) => { if (c.heroImage === url) out.push(["Collection", c.title, () => S.go("collections", { edit: c.slug })]); });
    (D().pages || []).forEach((p) => { if (String(p.contentHtml || "").includes(url)) out.push(["Page", p.title, () => S.go("pages", { edit: p.slug })]); });
    return out;
  };
  const fmtSize = (n) => (n == null ? "—" : n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB");

  function renderFiles() {
    noHandlers();
    dropDraft();
    const list = files();
    const usage = {};
    list.forEach((f) => (usage[f.id] = whereUsed(f.url).length));
    const upload = S.on((e) => {
      const fl = [...(e.target.files || [])];
      fl.forEach((f) => {
        const big = f.size > 1024 * 1024;
        const r = new FileReader();
        r.onload = () => {
          const cur = files();
          cur.unshift({ id: S.uid("file"), url: r.result, alt: "", name: f.name, size: f.size, type: f.type, source: "Uploaded", createdAt: nowIso() });
          if (safeSet("files", cur)) {
            S.log("File uploaded", f.name);
            S.toast(big ? `Uploaded ${f.name} — over 1 MB; browser storage in the static demo is limited (~5 MB total).` : `Uploaded ${f.name}`);
          }
          S.rerender();
        };
        r.readAsDataURL(f);
      });
      e.target.value = "";
    });
    const editAlt = (r) => S.ask("Alt text", "Describe the image (for accessibility & SEO)", r.alt, (alt) => { S.set("files", files().map((f) => (f.id === r.id ? { ...f, alt } : f))); S.toast("Alt text saved"); S.rerender(); });
    const showUsage = (r) => {
      const u = whereUsed(r.url);
      S.modal({ title: "Where this file is used", body: u.length ? `<div class="st-list">${u.map((x) => `<div class="st-list-row"><span>${S.pill(x[0], "info")} ${esc(x[1])}</span><button class="sh-btn" onclick="${S.on(() => { S.closeModal(); x[2](); })}">Open</button></div>`).join("")}</div>` : `<div class="sh-empty">Not referenced by any product, collection, post or page.</div>` });
    };
    const del = (rows) => {
      const used = rows.filter((r) => usage[r.id]);
      S.confirm(`Delete ${rows.length} file(s) from the library?${used.length ? ` <b>${used.length} are still used</b> — those references will keep the URL but the file leaves the library.` : ""}`, () => {
        const k = new Set(rows.map((r) => r.id));
        S.set("files", files().filter((f) => !k.has(f.id)));
        S.t.clearSel("content-files"); S.toast("Deleted"); S.rerender();
      }, "Delete");
    };
    const missingAlt = list.filter((f) => !f.alt).length;
    const uploadedBytes = list.reduce((a, f) => a + (f.url && f.url.startsWith("data:") ? f.url.length : 0), 0);
    return S.page({
      title: "Files",
      actions: `<label class="sh-btn sh-btn-dark" style="cursor:pointer">${(window.ic || (() => ""))("upload", 13)} Upload files<input type="file" multiple accept="image/*,application/pdf,video/mp4" style="display:none" id="stc-file-up" onchange="${upload}"/></label>`,
      body: kpis([["Files", list.length], ["Missing alt text", missingAlt], ["Unused", list.filter((f) => !usage[f.id]).length], ["Browser storage used by uploads", fmtSize(uploadedBytes)]]) +
        `<div class="st-notice st-notice-info" style="margin-bottom:12px">Static demo: uploads are stored as data URLs in this browser (keep each under 1 MB). Production uploads go to the media CDN.</div>` +
        S.table({
          id: "content-files",
          noun: "files",
          rows: list,
          rowKey: (r) => r.id,
          columns: [
            { key: "name", label: "File", render: (r) => `<div style="display:flex;gap:10px;align-items:center"><img class="st-content-thumb" src="${esc(r.url)}" alt="${esc(r.alt)}" loading="lazy"/><span style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block">${esc(r.name)}</span></div>`, text: (r) => r.name },
            { key: "alt", label: "Alt text", render: (r) => (r.alt ? esc(r.alt.slice(0, 70)) : `<span class="st-danger-text">Missing</span>`), text: (r) => r.alt },
            { key: "source", label: "Source", text: (r) => r.source || "—" },
            { key: "used", label: "Used in", text: (r) => String(usage[r.id] || 0), sort: (r) => usage[r.id] || 0 },
            { key: "size", label: "Size", text: (r) => fmtSize(r.size), sort: (r) => r.size || 0 },
          ],
          filters: [
            { key: "alt", label: "Alt text", options: [["missing", "Missing"], ["has", "Present"]], test: (r, v) => (v === "missing" ? !r.alt : !!r.alt) },
            { key: "used", label: "Usage", options: [["unused", "Unused"], ["used", "Used"]], test: (r, v) => (v === "unused" ? !usage[r.id] : !!usage[r.id]) },
            { key: "source", label: "Source", options: [...new Set(list.map((f) => f.source || ""))].filter(Boolean).map((s) => [s, s]), test: (r, v) => r.source === v },
          ],
          presetViews: [{ name: "Missing alt text", filters: { alt: "missing" } }, { name: "Unused", filters: { used: "unused" } }],
          search: (r) => r.name + " " + r.alt + " " + (r.url.startsWith("data:") ? "" : r.url),
          bulkActions: [{ label: "Delete", danger: true, run: del }],
          rowActions: (r) => [
            { label: "Edit alt text", run: () => editAlt(r) },
            { label: "Copy URL", run: () => S.copy(r.url) },
            { label: "Where used", run: () => showUsage(r) },
            { label: "Delete", danger: true, run: () => del([r]) },
          ],
          preview: (r) => S.modal({ title: r.name, wide: true, body: `<img src="${esc(r.url)}" alt="${esc(r.alt)}" style="max-width:100%;max-height:420px;display:block;margin:0 auto 10px;border-radius:8px"/>${r.url.startsWith("data:") ? `<p class="st-muted">Uploaded file (stored in this browser).</p>` : S.copyBox(r.url, "URL")}<p><b>Alt:</b> ${esc(r.alt || "—")}</p>`, actions: [{ label: "Close" }, { label: "Edit alt text", run: () => { setTimeout(() => editAlt(r), 0); } }, { label: "Where used", run: () => { setTimeout(() => showUsage(r), 0); } }] }),
          onOpen: (r) => editAlt(r),
          exportName: "uphariq-files",
        }),
    });
  }

  /* ═════════════════════════ MENUS ═════════════════════════ */
  const mi = (title, type, ref, children) => ({ id: S.uid("mi"), title, type, ref: ref || "", url: type === "url" ? ref : "", target: "_self", children: children || [] });
  const menus = () => {
    let m = S.get("menus", null);
    if (!Array.isArray(m)) {
      const cats = D().categories || [];
      const cols = (D().collections || []).filter((c) => c.isFeatured).slice(0, 6);
      const pg = (slug) => (D().pages || []).some((p) => p.slug === slug);
      m = [
        { handle: "main-menu", title: "Main menu", items: [
          mi("Home", "url", "/"),
          mi("Shop by category", "url", "/collections", cats.map((c) => mi(c.name, "collection", c.slug))),
          ...(cols.length ? [mi("Featured", "url", "/collections", cols.map((c) => mi(c.title, "collection", c.slug)))] : []),
          mi("Personalise", "url", "/customize"),
          mi("Journal", "blog", ""),
          ...(pg("about-us") ? [mi("About us", "page", "about-us")] : []),
        ] },
        { handle: "footer", title: "Footer menu", items: (D().pages || []).filter((p) => p.slug !== "about-us").map((p) => mi(p.title, "page", p.slug)) },
      ];
      S.set("menus", m);
    }
    return m;
  };
  const linkOf = (it) => {
    if (it.type === "collection") return "/collections/" + it.ref;
    if (it.type === "product") return "/products/" + it.ref;
    if (it.type === "page") return "/pages/" + it.ref;
    if (it.type === "blog") return it.ref ? "/blogs/" + it.ref : "/blogs";
    return it.url || it.ref || "/";
  };
  const depthOf = (it) => 1 + Math.max(0, ...(it.children || []).map(depthOf));

  function renderMenus() {
    const list = menus();
    const handle = S.param("menu") || list[0]?.handle;
    const d = draftFor(() => ({ menus: S.clone(list), handle }));
    const menu = d.menus.find((m) => m.handle === d.handle) || d.menus[0];
    const MAXD = 3;
    // capture all item inputs
    const walk = (items, fn, depth = 1, parent = null) => items.forEach((it, i) => { fn(it, items, i, depth, parent); walk(it.children || [], fn, depth + 1, it); });
    ED.capture = () => {
      d.menus.forEach((m) => walk(m.items, (it) => {
        const g = (k) => document.getElementById(`stc-mi-${k}-${it.id}`);
        if (g("title")) it.title = g("title").value;
        if (g("type")) it.type = g("type").value;
        if (g("ref")) { if (it.type === "url") it.url = g("ref").value; else it.ref = g("ref").value; }
        if (g("target")) it.target = g("target").value;
      }));
      const t = document.getElementById("stc-menu-title");
      if (t && menu) menu.title = t.value;
    };
    S.editor({
      save: () => {
        capture();
        const bad = [];
        d.menus.forEach((m) => walk(m.items, (it) => { if (!String(it.title).trim()) bad.push(m.title); }));
        if (bad.length) { S.toast("Every menu item needs a title"); return false; }
        S.set("menus", S.clone(d.menus));
        S.log("Menus saved", d.menus.map((m) => m.title).join(", "));
        S.toast("Menus saved");
        S.clearDirty();
        S.ui.params = { menu: d.handle };
        S.rerender();
        return true;
      },
      discard: () => { dropDraft(); S.rerender(); },
    });
    if (!menu) return S.page({ title: "Menus", body: `<div class="sh-card sh-empty">No menus</div>` });

    const find = (id, items = menu.items, parent = null) => {
      for (let i = 0; i < items.length; i++) {
        if (items[i].id === id) return { arr: items, i, parent };
        const r = find(id, items[i].children || [], items[i]);
        if (r) return r;
      }
      return null;
    };
    const depthAt = (id) => { let n = 0; walk(menu.items, (it, a, i, dep) => { if (it.id === id) n = dep; }); return n; };
    const ops = {
      up: (id) => { const f = find(id); if (f.i > 0) [f.arr[f.i - 1], f.arr[f.i]] = [f.arr[f.i], f.arr[f.i - 1]]; },
      down: (id) => { const f = find(id); if (f.i < f.arr.length - 1) [f.arr[f.i + 1], f.arr[f.i]] = [f.arr[f.i], f.arr[f.i + 1]]; },
      indent: (id) => {
        const f = find(id);
        if (f.i === 0) return;
        const it = f.arr[f.i];
        if (depthAt(id) + depthOf(it) > MAXD) return S.toast(`Menus can nest up to ${MAXD} levels`);
        f.arr.splice(f.i, 1);
        const prev = f.arr[f.i - 1];
        prev.children = prev.children || [];
        prev.children.push(it);
      },
      outdent: (id) => {
        const f = find(id);
        if (!f.parent) return;
        const it = f.arr.splice(f.i, 1)[0];
        const pf = find(f.parent.id);
        pf.arr.splice(pf.i + 1, 0, it);
      },
      remove: (id) => { const f = find(id); f.arr.splice(f.i, 1); },
      child: (id) => { const f = find(id); if (depthAt(id) >= MAXD) return S.toast(`Menus can nest up to ${MAXD} levels`); const it = f.arr[f.i]; it.children = it.children || []; it.children.push(mi("New item", "url", "/")); },
    };
    const cols = D().collections || [], prods = D().products || [], pages = D().pages || [], posts = D().blogs || [];
    const refField = (it) => {
      const id = `stc-mi-ref-${it.id}`;
      const sel = (opts) => `<select class="sh-select" id="${id}" onchange="Studio.markDirty()">${opts.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(it.ref) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`;
      if (it.type === "collection") return sel([["", "Choose collection…"], ...cols.map((c) => [c.slug, c.title])]);
      if (it.type === "product") return sel([["", "Choose product…"], ...prods.map((p) => [p.slug, p.title.slice(0, 60)])]);
      if (it.type === "page") return sel([["", "Choose page…"], ...pages.map((p) => [p.slug, p.title])]);
      if (it.type === "blog") return sel([["", "All blog posts (journal)"], ...containers().map((c) => [c.handle, "Blog: " + c.name]), ...posts.map((p) => [blogOf(p) + "/" + p.slug, "Post: " + p.title.slice(0, 50)])]);
      return `<input class="sh-input" id="${id}" value="${esc(it.url || it.ref)}" placeholder="/path or https://…" oninput="Studio.markDirty()"/>`;
    };
    const row = (it, items, i, depth, parent) => `<div class="st-content-mi" style="margin-left:${(depth - 1) * 28}px">
      <input class="sh-input" id="stc-mi-title-${it.id}" value="${esc(it.title)}" aria-label="Item title" oninput="Studio.markDirty()"/>
      <select class="sh-select" id="stc-mi-type-${it.id}" aria-label="Link type" onchange="Studio.markDirty();${S.on(() => { capture(); it.ref = ""; S.rerender(); })}">${[["collection", "Collection"], ["product", "Product"], ["page", "Page"], ["blog", "Blog"], ["url", "URL"]].map(([v, l]) => `<option value="${v}" ${it.type === v ? "selected" : ""}>${l}</option>`).join("")}</select>
      ${refField(it)}
      <select class="sh-select" id="stc-mi-target-${it.id}" aria-label="Target" onchange="Studio.markDirty()"><option value="_self" ${it.target !== "_blank" ? "selected" : ""}>Same tab</option><option value="_blank" ${it.target === "_blank" ? "selected" : ""}>New tab</option></select>
      <span class="st-content-mi-tools">
        <button type="button" title="Move up" ${i === 0 ? "disabled" : ""} onclick="${act(() => ops.up(it.id), true)}">${(window.ic || (() => ""))("arrowUp", 12)}</button>
        <button type="button" title="Move down" ${i === items.length - 1 ? "disabled" : ""} onclick="${act(() => ops.down(it.id), true)}">${(window.ic || (() => ""))("arrowDown", 12)}</button>
        <button type="button" title="Outdent" ${parent ? "" : "disabled"} onclick="${act(() => ops.outdent(it.id), true)}">${(window.ic || (() => ""))("arrowLeft", 12)}</button>
        <button type="button" title="Indent (nest under previous)" ${i === 0 ? "disabled" : ""} onclick="${act(() => ops.indent(it.id), true)}">${(window.ic || (() => ""))("arrowRight", 12)}</button>
        <button type="button" title="Add child" ${depth >= MAXD ? "disabled" : ""} onclick="${act(() => ops.child(it.id), true)}">+</button>
        <button type="button" title="Remove" onclick="${act(() => ops.remove(it.id), true)}">${(window.ic || (() => ""))("close", 12)}</button>
      </span></div>`;
    let rows = "";
    walk(menu.items, (it, items, i, depth, parent) => (rows += row(it, items, i, depth, parent)));
    const preview = (items, depth = 1) => `<ul style="margin:4px 0 4px ${depth > 1 ? 16 : 0}px;padding-left:14px">${items.map((it) => `<li><span>${esc(it.title)}</span> <span class="st-muted st-content-small">${esc(linkOf(it))}${it.target === "_blank" ? " ↗" : ""}</span>${(it.children || []).length ? preview(it.children, depth + 1) : ""}</li>`).join("")}</ul>`;

    return S.page({
      title: "Menus",
      subtitle: "Navigation shown in the storefront header and footer. Up to 3 levels.",
      actions: S.btn("Add menu", S.on(() => S.ask("Add menu", "Menu name", "", (name) => { capture(); const h = S.slugify(name); if (d.menus.some((m) => m.handle === h)) return S.toast("A menu with this handle exists"); d.menus.push({ handle: h, title: name, items: [] }); d.handle = h; S.markDirty(); S.rerender(); }))),
      body: `<div class="st-tabs">${d.menus.map((m) => `<button class="st-tab ${m.handle === menu.handle ? "active" : ""}" onclick="${act(() => { d.handle = m.handle; })}">${esc(m.title)}</button>`).join("")}</div>
        <div class="st-layout"><div>
          ${S.card("Menu items", `<div style="display:grid;grid-template-columns:1.3fr 0.9fr 1.4fr 0.8fr auto;gap:6px;padding:0 8px 4px" class="st-muted st-content-small"><span>Title</span><span>Link type</span><span>Links to</span><span>Opens in</span><span></span></div>
            ${rows || `<div class="sh-empty">No items yet.</div>`}
            <button type="button" class="sh-btn" style="margin-top:6px" onclick="${act(() => menu.items.push(mi("New item", "url", "/")), true)}">＋ Add menu item</button>`)}
        </div><div>
          ${S.card("Menu", `${S.input({ id: "stc-menu-title", label: "Title", value: menu.title })}<div class="st-muted st-content-small">Handle: <code>${esc(menu.handle)}</code></div>
            ${["main-menu", "footer"].includes(menu.handle) ? "" : `<button type="button" class="st-btn-plain st-danger-text" style="margin-top:8px" onclick="${S.on(() => S.confirm("Delete this menu?", () => { d.menus = d.menus.filter((m) => m.handle !== menu.handle); d.handle = d.menus[0].handle; S.markDirty(); S.rerender(); }, "Delete menu"))}">Delete menu</button>`}`)}
          ${S.card("Preview", preview(menu.items))}
        </div></div>`,
    });
  }

  /* ═════════════════════════ SEO OVERVIEW ═════════════════════════ */
  const fixGo = (type, slug) => {
    const tab = { product: "products", collection: "collections", post: "blogs", page: "pages" }[type];
    S.go(tab, { edit: slug });
  };
  function seoIssues() {
    const out = [];
    const add = (type, slug, name, issue, sev) => out.push({ id: type + ":" + slug + ":" + issue, type, slug, name, issue, sev });
    const titles = {};
    const reg = (t, type, slug) => { const k = String(t || "").trim().toLowerCase(); if (k) (titles[k] = titles[k] || []).push([type, slug]); };
    (D().products || []).forEach((p) => {
      if (!p.seoTitle) add("product", p.slug, p.title, "Missing SEO title", "medium");
      if (!p.seoDescription) add("product", p.slug, p.title, "Missing meta description", "high");
      const noAlt = (p.media || []).filter((m) => !String(m.alt || "").trim()).length;
      if (noAlt) add("product", p.slug, p.title, `${noAlt} image(s) missing alt text`, "medium");
      if (words(p.descriptionHtml) < 50) add("product", p.slug, p.title, "Thin description (<50 words)", "medium");
      reg(p.seoTitle || p.title, "product", p.slug);
    });
    (D().collections || []).forEach((c) => {
      if (!c.seoTitle) add("collection", c.slug, c.title, "Missing SEO title", "low");
      if (!c.seoDescription && !c.description) add("collection", c.slug, c.title, "Missing meta description", "high");
      else if (!c.seoDescription) add("collection", c.slug, c.title, "Meta description falls back to description", "low");
      if (words(c.description) < 50) add("collection", c.slug, c.title, "Thin description (<50 words)", "low");
      reg(c.seoTitle || c.title, "collection", c.slug);
    });
    (D().blogs || []).forEach((b) => {
      if (!b.seoTitle) add("post", b.slug, b.title, "Missing SEO title", "low");
      if (!b.seoDescription && !b.excerpt) add("post", b.slug, b.title, "Missing meta description", "high");
      else if (!b.seoDescription) add("post", b.slug, b.title, "Meta description falls back to excerpt", "low");
      if (b.featuredImage && !b.featuredImageAlt) add("post", b.slug, b.title, "Featured image missing alt text", "medium");
      if (words(b.contentHtml) < 50) add("post", b.slug, b.title, "Thin content (<50 words)", "medium");
      reg(b.seoTitle || b.title, "post", b.slug);
    });
    (D().pages || []).forEach((p) => {
      if (!p.seoTitle) add("page", p.slug, p.title, "Missing SEO title", "low");
      if (!p.seoDescription) add("page", p.slug, p.title, "Missing meta description", "medium");
      if (pageTpl(p) === "default" && words(p.contentHtml) < 50) add("page", p.slug, p.title, "Thin content (<50 words)", "low");
      reg(p.seoTitle || p.title, "page", p.slug);
    });
    Object.entries(titles).forEach(([t, refs]) => { if (refs.length > 1) refs.forEach(([type, slug]) => add(type, slug, t, `Duplicate title (${refs.length} resources)`, "high")); });
    return out;
  }
  const SEO_DEFAULTS = { homeTitle: "Uphariq — Personalised Photo Frames, Divine Wall Art & Gifts Online India", homeDescription: "Shop personalised photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings, and meaningful Indian gifts crafted with care in Jodhpur.", titleTemplate: "{title} | Uphariq", socialImage: "https://growthlavya-code.github.io/uphariq/brand/hero-desktop.jpg" };

  function renderSeo() {
    noHandlers();
    dropDraft();
    const issues = seoIssues();
    const cfg = { ...SEO_DEFAULTS, ...S.get("seoSettings", {}) };
    const cnt = (type, re) => new Set(issues.filter((i) => i.type === type && re.test(i.issue)).map((i) => i.slug)).size;
    const types = [["product", "Products", (D().products || []).length], ["collection", "Collections", (D().collections || []).length], ["post", "Blog posts", (D().blogs || []).length], ["page", "Pages", (D().pages || []).length]];
    const editSettings = () => S.modal({
      title: "Global SEO settings",
      wide: true,
      body: `${S.input({ id: "stc-seo-ht", label: "Homepage title", value: cfg.homeTitle, dirty: false })}${S.textarea({ id: "stc-seo-hd", label: "Homepage meta description", value: cfg.homeDescription, rows: 3, dirty: false })}${S.input({ id: "stc-seo-tt", label: "Title template", value: cfg.titleTemplate, dirty: false, help: "Use {title} for the page title, e.g. “{title} | Uphariq”." })}${S.input({ id: "stc-seo-si", label: "Default social share image URL", value: cfg.socialImage, dirty: false })}`,
      actions: [{ label: "Cancel" }, { label: "Reset to defaults", run: () => { S.set("seoSettings", {}); S.toast("Reset"); S.rerender(); } }, { label: "Save", kind: "primary", run: () => {
        const v = { homeTitle: S.val("stc-seo-ht").trim(), homeDescription: S.val("stc-seo-hd").trim(), titleTemplate: S.val("stc-seo-tt").trim() || "{title}", socialImage: S.val("stc-seo-si").trim() };
        if (!v.titleTemplate.includes("{title}")) { S.toast("Title template must contain {title}"); return false; }
        S.set("seoSettings", v); S.log("SEO settings saved", ""); S.toast("SEO settings saved"); S.rerender();
      } }],
    });
    const sevRank = { high: 3, medium: 2, low: 1 };
    return S.page({
      title: "SEO overview",
      subtitle: "Computed live from your catalog, posts and pages in this browser.",
      actions: S.btn("Global SEO settings", S.on(editSettings)) + S.btn("Data health", S.on(() => S.go("data-health"))),
      body: kpis([["Open issues", issues.length], ["High severity", issues.filter((i) => i.sev === "high").length], ["Missing meta descriptions", issues.filter((i) => /Missing meta/.test(i.issue)).length], ["Duplicate titles", issues.filter((i) => /Duplicate/.test(i.issue)).length]]) +
        `<div class="st-grid-2" style="margin-bottom:14px">
          ${S.card("Coverage by resource", `<table class="sh-table"><thead><tr><th>Resource</th><th>Total</th><th>No SEO title</th><th>No meta desc.</th><th>Alt text gaps</th><th>Thin</th></tr></thead><tbody>${types.map(([t, l, n]) => `<tr><td>${l}</td><td>${n}</td><td>${cnt(t, /Missing SEO title/)}</td><td>${cnt(t, /Missing meta/)}</td><td>${cnt(t, /alt text/)}</td><td>${cnt(t, /Thin/)}</td></tr>`).join("")}</tbody></table>`)}
          ${S.card("Homepage listing", `${S.seoPreview(cfg.homeTitle, cfg.homeDescription, "")}<dl class="st-kv" style="margin-top:10px"><dt>Title template</dt><dd><code>${esc(cfg.titleTemplate)}</code></dd><dt>Social image</dt><dd style="word-break:break-all">${esc(cfg.socialImage || "—")}</dd></dl>`, S.btn("Edit", S.on(editSettings)))}
        </div>` +
        S.table({
          id: "content-seo-issues",
          noun: "issues",
          rows: issues,
          rowKey: (r) => r.id,
          columns: [
            { key: "name", label: "Resource", render: (r) => `<strong>${esc(r.name)}</strong>`, text: (r) => r.name },
            { key: "type", label: "Type", text: (r) => titleCase(r.type) },
            { key: "issue", label: "Issue", text: (r) => r.issue },
            { key: "sev", label: "Severity", render: (r) => S.pill(titleCase(r.sev), r.sev === "high" ? "err" : r.sev === "medium" ? "warn" : "neutral"), text: (r) => r.sev, sort: (r) => sevRank[r.sev] },
            { key: "fix", label: "Fix", render: (r) => `<button class="sh-btn" onclick="${S.on(() => fixGo(r.type, r.slug))}">Fix</button>`, text: () => "" },
          ],
          filters: [
            { key: "type", label: "Type", options: [["product", "Products"], ["collection", "Collections"], ["post", "Blog posts"], ["page", "Pages"]], test: (r, v) => r.type === v },
            { key: "sev", label: "Severity", options: [["high", "High"], ["medium", "Medium"], ["low", "Low"]], test: (r, v) => r.sev === v },
            { key: "kind", label: "Issue", options: [["title", "Missing SEO title"], ["meta", "Meta description"], ["alt", "Alt text"], ["dup", "Duplicate title"], ["thin", "Thin content"]], test: (r, v) => ({ title: /SEO title/, meta: /meta description/i, alt: /alt text/, dup: /Duplicate/, thin: /Thin/ })[v].test(r.issue) },
          ],
          presetViews: [{ name: "High severity", filters: { sev: "high" } }, { name: "Products", filters: { type: "product" } }],
          search: (r) => r.name + " " + r.issue,
          onOpen: (r) => fixGo(r.type, r.slug),
          emptyText: "No SEO issues found",
          exportName: "uphariq-seo-issues",
        }),
    });
  }

  /* ═════════════════════════ REDIRECTS ═════════════════════════ */
  const normPath = (p) => {
    let s = String(p || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) {
      try { const u = new URL(s); if (/uphariq\.com$/i.test(u.hostname)) s = u.pathname + u.search; else return s; } catch { return s; }
    }
    if (!s.startsWith("/")) s = "/" + s;
    if (s.length > 1) s = s.replace(/\/+$/, "");
    return s;
  };
  const redirects = () => S.get("redirects", []);
  function addRedirect(from, to, type, silent) {
    const list = redirects();
    const f = normPath(from), t = normPath(to);
    if (!f || !t) return "Both paths are required";
    if (f === t) return "From and to are the same path";
    if (list.some((r) => r.from === f)) return `A redirect from ${f} already exists`;
    list.unshift({ id: S.uid("rd"), from: f, to: t, type: Number(type) === 302 ? 302 : 301, createdAt: nowIso() });
    S.set("redirects", list);
    if (!silent) S.log("Redirect added", `${f} → ${t}`);
    return null;
  }
  function analyseRedirects(list) {
    const byFrom = {};
    list.forEach((r) => (byFrom[r.from] = (byFrom[r.from] || []).concat(r)));
    const res = {};
    list.forEach((r) => {
      const probs = [];
      if (byFrom[r.from].length > 1) probs.push("conflict");
      if (r.from === r.to) probs.push("loop");
      else {
        const seen = new Set([r.from]);
        let cur = r.to, hops = 0;
        while (byFrom[cur] && hops < 20) {
          if (seen.has(cur)) { probs.push("loop"); break; }
          seen.add(cur);
          cur = byFrom[cur][0].to;
          hops++;
        }
        if (!probs.includes("loop") && hops > 0) probs.push("chain");
      }
      res[r.id] = probs;
    });
    return res;
  }
  function redirectModal(r) {
    S.modal({
      title: r ? "Edit redirect" : "Add redirect",
      body: `${S.input({ id: "stc-rd-from", label: "Redirect from", value: r ? r.from : "", placeholder: "/old-path", dirty: false })}${S.input({ id: "stc-rd-to", label: "Redirect to", value: r ? r.to : "", placeholder: "/products/new-handle or https://…", dirty: false })}${S.select({ id: "stc-rd-type", label: "Type", value: r ? r.type : 301, options: [[301, "301 — Permanent"], [302, "302 — Temporary"]], dirty: false })}`,
      actions: [{ label: "Cancel" }, { label: "Save redirect", kind: "primary", run: () => {
        if (r) S.set("redirects", redirects().filter((x) => x.id !== r.id));
        const err = addRedirect(S.val("stc-rd-from"), S.val("stc-rd-to"), S.val("stc-rd-type"));
        if (err) { if (r) S.set("redirects", [r, ...redirects()]); S.toast(err); return false; }
        S.toast("Redirect saved"); S.rerender();
      } }],
    });
  }
  function renderRedirects() {
    noHandlers();
    dropDraft();
    const list = redirects();
    const probs = analyseRedirects(list);
    const importModal = () => S.modal({
      title: "Import redirects",
      wide: true,
      body: `<p class="st-muted" style="margin-top:0">One per line: <code>from,to[,301|302]</code>. A header row is ignored.</p><textarea class="st-content-mono" style="min-height:180px" id="stc-rd-import" placeholder="/old-hanuman-frame,/products/hanuman-photo-frame-chalisa-print-pooja-room,301"></textarea>`,
      actions: [{ label: "Cancel" }, { label: "Import", kind: "primary", run: () => {
        const lines = S.val("stc-rd-import").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        let ok = 0; const errs = [];
        lines.forEach((l, i) => {
          const parts = l.split(",").map((x) => x.trim().replace(/^"|"$/g, ""));
          if (i === 0 && /^from$/i.test(parts[0])) return;
          const e = addRedirect(parts[0], parts[1], parts[2] || 301, true);
          if (e) errs.push(`Line ${i + 1}: ${e}`); else ok++;
        });
        S.log("Redirects imported", ok + " added");
        S.rerender();
        if (errs.length) { S.modal({ title: "Import finished with warnings", body: `<p>${ok} imported, ${errs.length} skipped.</p><pre class="st-code">${esc(errs.join("\n"))}</pre>` }); return false; }
        S.toast(`${ok} redirect(s) imported`);
      } }],
    });
    const del = (rows) => S.confirm(`Delete ${rows.length} redirect(s)?`, () => { const k = new Set(rows.map((r) => r.id)); S.set("redirects", redirects().filter((r) => !k.has(r.id))); S.t.clearSel("content-redirects"); S.toast("Deleted"); S.rerender(); }, "Delete");
    const probCount = (p) => list.filter((r) => probs[r.id].includes(p)).length;
    return S.page({
      title: "Redirects",
      subtitle: "Send visitors and search engines from old URLs to the right page.",
      actions: S.btn("Import", S.on(importModal)) + S.btn("Export CSV", S.on(() => S.csv("uphariq-redirects.csv", redirects(), [{ label: "from", key: "from" }, { label: "to", key: "to" }, { label: "type", key: "type" }]))) + S.btn("Add redirect", S.on(() => redirectModal(null)), "primary"),
      body: kpis([["Redirects", list.length], ["Conflicts", probCount("conflict")], ["Loops", probCount("loop")], ["Chains", probCount("chain"), "chains add extra hops"]]) +
        S.table({
          id: "content-redirects",
          noun: "redirects",
          rows: list,
          rowKey: (r) => r.id,
          columns: [
            { key: "from", label: "From", render: (r) => `<code>${esc(r.from)}</code>`, text: (r) => r.from },
            { key: "to", label: "To", render: (r) => `<code>${esc(r.to)}</code>`, text: (r) => r.to },
            { key: "type", label: "Type", text: (r) => String(r.type) },
            { key: "health", label: "Health", render: (r) => (probs[r.id].length ? probs[r.id].map((p) => S.pill(titleCase(p), p === "chain" ? "warn" : "err")).join(" ") : S.pill("OK", "ok")), text: (r) => probs[r.id].join(" ") || "ok" },
            { key: "created", label: "Created", text: (r) => fmtDay(r.createdAt), sort: (r) => new Date(r.createdAt).getTime() },
          ],
          filters: [
            { key: "type", label: "Type", options: [["301", "301"], ["302", "302"]], test: (r, v) => String(r.type) === v },
            { key: "health", label: "Health", options: [["ok", "OK"], ["conflict", "Conflict"], ["loop", "Loop"], ["chain", "Chain"]], test: (r, v) => (v === "ok" ? !probs[r.id].length : probs[r.id].includes(v)) },
          ],
          presetViews: [{ name: "Problems", filters: { health: "loop" } }],
          search: (r) => r.from + " " + r.to,
          bulkActions: [
            { label: "Set 301", run: (rows) => { const k = new Set(rows.map((r) => r.id)); S.set("redirects", redirects().map((r) => (k.has(r.id) ? { ...r, type: 301 } : r))); S.t.clearSel("content-redirects"); } },
            { label: "Set 302", run: (rows) => { const k = new Set(rows.map((r) => r.id)); S.set("redirects", redirects().map((r) => (k.has(r.id) ? { ...r, type: 302 } : r))); S.t.clearSel("content-redirects"); } },
            { label: "Delete", danger: true, run: del },
          ],
          rowActions: (r) => [{ label: "Edit", run: () => redirectModal(r) }, { label: "Delete", danger: true, run: () => del([r]) }],
          onOpen: (r) => redirectModal(r),
          emptyText: "No redirects yet — add one or import a CSV",
          exportName: "uphariq-redirects",
        }),
    });
  }

  /* ═════════════════════════ SITEMAP & ROBOTS ═════════════════════════ */
  const ROBOTS_DEFAULT = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /cart\nDisallow: /checkout\nDisallow: /account\nDisallow: /search\n\nSitemap: ${S.SITE}/sitemap.xml\n`;
  const sitemapEntries = () => {
    const out = [{ key: "home:", type: "home", title: "Home", loc: S.SITE + "/", auto: "" }];
    (D().products || []).forEach((p) => out.push({ key: "product:" + p.slug, type: "product", title: p.title, loc: `${S.SITE}/products/${p.slug}`, auto: p.status && p.status !== "active" ? `Product ${p.status}` : "" }));
    (D().collections || []).forEach((c) => out.push({ key: "collection:" + c.slug, type: "collection", title: c.title, loc: `${S.SITE}/collections/${c.slug}`, auto: "" }));
    containers().forEach((c) => out.push({ key: "blog:" + c.handle, type: "blog", title: "Blog: " + c.name, loc: `${S.SITE}/blogs/${c.handle}`, auto: c.status === "hidden" ? "Blog hidden" : "" }));
    (D().blogs || []).forEach((b) => out.push({ key: "post:" + b.slug, type: "post", title: b.title, loc: `${S.SITE}/blogs/${blogOf(b)}/${b.slug}`, lastmod: b.updatedAt || b.publishedAt, auto: postStatus(b) !== "published" ? "Post " + postStatus(b) : "" }));
    (D().pages || []).forEach((p) => out.push({ key: "page:" + p.slug, type: "page", title: p.title, loc: `${S.SITE}/pages/${p.slug}`, lastmod: p.updatedAt, auto: p.visibility === "hidden" ? "Page hidden" : "" }));
    return out;
  };
  const buildLlms = () => {
    const D0 = D();
    const kb = kbEntries().filter((e) => e.status === "verified");
    return [
      "# Uphariq",
      "",
      "> Uphariq (Uphariq Enterprises, Jodhpur, Rajasthan, India) sells personalised photo frames, Hindu devotional wall art, pooja room decor, botanical framed paintings and meaningful Indian gifts.",
      "",
      "## Collections",
      ...(D0.collections || []).slice(0, 30).map((c) => `- [${c.title}](${S.SITE}/collections/${c.slug})`),
      "",
      "## Products",
      ...(D0.products || []).map((p) => `- [${p.title}](${S.SITE}/products/${p.slug}): from ${S.inr(p.salePrice || p.regularPrice)}`),
      "",
      "## Guides",
      ...(D0.blogs || []).filter((b) => postStatus(b) === "published").map((b) => `- [${b.title}](${S.SITE}/blogs/${blogOf(b)}/${b.slug})`),
      "",
      "## Policies",
      ...(D0.pages || []).filter((p) => p.visibility !== "hidden").map((p) => `- [${p.title}](${S.SITE}/pages/${p.slug})`),
      ...(kb.length ? ["", "## Verified facts", ...kb.map((e) => `- ${e.question} ${e.answer}`)] : []),
      "",
    ].join("\n");
  };
  let robotsDraft = null;
  function renderSitemap() {
    noHandlers();
    dropDraft();
    const excl = S.get("sitemapExclude", {});
    const typeOff = S.get("sitemapTypeOff", {});
    const all = sitemapEntries();
    const isIn = (e) => !e.auto && !excl[e.key] && !typeOff[e.type];
    const included = all.filter(isIn);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${included.map((e) => `  <url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${String(e.lastmod).slice(0, 10)}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`;
    const robots = robotsDraft ?? S.get("robotsTxt", ROBOTS_DEFAULT);
    const TYPES = [["home", "Home"], ["product", "Products"], ["collection", "Collections"], ["blog", "Blogs"], ["post", "Blog posts"], ["page", "Pages"]];
    const setEx = (rows, v) => { const ex = S.get("sitemapExclude", {}); rows.forEach((r) => { if (v) ex[r.key] = true; else delete ex[r.key]; }); S.set("sitemapExclude", ex); S.t.clearSel("content-sitemap"); S.rerender(); };
    return S.page({
      title: "Sitemap & robots",
      subtitle: `Generated for ${esc(S.SITE)}. The live static demo serves a pre-built sitemap.xml; the production build serves this generated one.`,
      actions: S.btn("Download sitemap.xml", S.on(() => download("sitemap.xml", xml, "application/xml"))) + S.btn("Download llms.txt", S.on(() => download("llms.txt", buildLlms()))),
      body: kpis([["URLs in sitemap", included.length], ["Excluded (noindex)", all.filter((e) => !e.auto && (excl[e.key] || typeOff[e.type])).length], ["Auto-excluded", all.filter((e) => e.auto).length, "drafts, hidden, scheduled"], ["Total resources", all.length]]) +
        S.card("Resource types", `<div class="st-content-row">${TYPES.map(([t, l]) => `<label class="st-check" style="margin-right:14px"><input type="checkbox" ${typeOff[t] ? "" : "checked"} onchange="${S.on((e) => { const o = S.get("sitemapTypeOff", {}); if (e.target.checked) delete o[t]; else o[t] = true; S.set("sitemapTypeOff", o); S.rerender(); })}"/> ${l} (${all.filter((e) => e.type === t && isIn(e)).length})</label>`).join("")}</div><p class="st-help">Unchecking a type removes all of its URLs from the sitemap (use for noindex sections).</p>`) +
        S.table({
          id: "content-sitemap",
          noun: "URLs",
          rows: all,
          rowKey: (r) => r.key,
          columns: [
            { key: "include", label: "Include", render: (r) => (r.auto ? S.pill("Auto-excluded", "muted") : `<label class="st-switch"><input type="checkbox" aria-label="Include in sitemap" ${excl[r.key] ? "" : "checked"} onchange="${S.on((e) => setEx([r], !e.target.checked))}"/><span></span></label>`), text: (r) => (isIn(r) ? "yes" : "no") },
            { key: "title", label: "Resource", text: (r) => r.title },
            { key: "type", label: "Type", text: (r) => titleCase(r.type) },
            { key: "loc", label: "URL", render: (r) => `<code class="st-content-small">${esc(r.loc.replace(S.SITE, ""))}</code>`, text: (r) => r.loc },
            { key: "reason", label: "Note", text: (r) => r.auto || (typeOff[r.type] ? "Type excluded" : excl[r.key] ? "noindex" : "") },
          ],
          filters: [
            { key: "type", label: "Type", options: TYPES, test: (r, v) => r.type === v },
            { key: "in", label: "Included", options: [["yes", "Included"], ["no", "Excluded"]], test: (r, v) => (v === "yes" ? isIn(r) : !isIn(r)) },
          ],
          presetViews: [{ name: "Excluded", filters: { in: "no" } }],
          search: (r) => r.title + " " + r.loc,
          bulkActions: [{ label: "Exclude (noindex)", run: (rows) => setEx(rows, true) }, { label: "Include", run: (rows) => setEx(rows, false) }],
          exportName: "uphariq-sitemap-urls",
        }) +
        `<div class="st-grid-2">
          ${S.card("robots.txt", `<textarea id="stc-robots" class="st-content-mono" style="min-height:220px" spellcheck="false" oninput="${S.on((e) => { robotsDraft = e.target.value; })}">${esc(robots)}</textarea>
            <div class="st-content-row" style="margin-top:8px">${S.btn("Save robots.txt", S.on(() => { const v = S.val("stc-robots"); if (!/sitemap:/i.test(v) && !window.confirm("robots.txt has no Sitemap: line. Save anyway?")) return; S.set("robotsTxt", v); robotsDraft = null; S.log("robots.txt saved", ""); S.toast("robots.txt saved"); S.rerender(); }), "primary")}${S.btn("Reset to defaults", S.on(() => { robotsDraft = ROBOTS_DEFAULT; S.rerender(); }))}${/Disallow:\s*\/\s*$/m.test(robots) ? `<span class="st-danger-text">${(window.ic || (() => ""))("alert", 13)} “Disallow: /” blocks the whole store from search engines.</span>` : ""}</div>`)}
          ${S.card("sitemap.xml preview", `<pre class="st-code st-content-urls">${esc(xml.split("\n").slice(0, 60).join("\n"))}${included.length > 57 ? "\n  …" : ""}</pre>`)}
        </div>` +
        S.card("llms.txt preview", `<p class="st-help" style="margin-top:0">A plain-text guide for AI assistants. Verified facts from the AI knowledge base are appended automatically.</p><pre class="st-code st-content-urls">${esc(buildLlms())}</pre>`),
    });
  }

  /* ═════════════════════════ STRUCTURED DATA ═════════════════════════ */
  const ORG_DEFAULT = { name: "Uphariq", legalName: "Uphariq Enterprises", streetAddress: "", locality: "Jodhpur", region: "Rajasthan", postalCode: "342005", country: "IN", email: "Uphariq@gmail.com", phone: "+91-9166279396", logo: "", social: "", openingHours: "" };
  const org = () => ({ ...ORG_DEFAULT, ...S.get("orgDetails", {}) });
  const SD_TYPES = ["Organization", "WebSite", "Product", "BreadcrumbList", "FAQPage", "Article", "LocalBusiness"];
  function buildSd(type, key) {
    const o = org();
    const socials = String(o.social || "").split(/\s*[\n,]\s*/).filter(Boolean);
    const address = { "@type": "PostalAddress", ...(o.streetAddress ? { streetAddress: o.streetAddress } : {}), addressLocality: o.locality, addressRegion: o.region, postalCode: o.postalCode, addressCountry: o.country };
    const prods = D().products || [];
    if (type === "Organization") return { "@context": "https://schema.org", "@type": "Organization", name: o.name, legalName: o.legalName, url: S.SITE + "/", ...(o.logo ? { logo: o.logo } : {}), email: o.email, telephone: o.phone, address, ...(socials.length ? { sameAs: socials } : {}) };
    if (type === "LocalBusiness") return { "@context": "https://schema.org", "@type": "LocalBusiness", name: o.name, url: S.SITE + "/", ...(o.logo ? { image: o.logo } : {}), email: o.email, telephone: o.phone, address, ...(o.openingHours ? { openingHours: o.openingHours } : {}), ...(socials.length ? { sameAs: socials } : {}) };
    if (type === "WebSite") return { "@context": "https://schema.org", "@type": "WebSite", name: o.name, url: S.SITE + "/", potentialAction: { "@type": "SearchAction", target: `${S.SITE}/search?q={search_term_string}`, "query-input": "required name=search_term_string" } };
    if (type === "Product") {
      const p = prods.find((x) => x.slug === key) || prods[0];
      if (!p) return null;
      const vs = p.variants || [];
      const prices = vs.map((v) => Number(v.price)).filter((n) => n > 0);
      const price = prices.length ? Math.min(...prices) : Number(p.salePrice || p.regularPrice || 0);
      const stock = vs.length ? vs.reduce((a, v) => a + Number(v.stockQuantity || 0), 0) : null;
      const reviews = (p.reviews || []).filter((r) => r && Number(r.rating) > 0);
      const out = { "@context": "https://schema.org", "@type": "Product", name: p.title, image: (p.media || []).map((m) => m.url).slice(0, 5), description: S.strip(p.shortDescription || p.descriptionHtml).slice(0, 500), sku: p.sku || undefined, brand: { "@type": "Brand", name: p.brand || "Uphariq" },
        offers: { "@type": prices.length > 1 ? "AggregateOffer" : "Offer", ...(prices.length > 1 ? { lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length } : {}), price: price || undefined, priceCurrency: "INR", availability: stock === null ? undefined : stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${S.SITE}/products/${p.slug}` } };
      if (reviews.length) {
        out.aggregateRating = { "@type": "AggregateRating", ratingValue: +(reviews.reduce((a, r) => a + Number(r.rating), 0) / reviews.length).toFixed(1), reviewCount: reviews.length };
        out.review = reviews.slice(0, 3).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.authorName || "Customer" }, reviewRating: { "@type": "Rating", ratingValue: Number(r.rating) }, ...(r.body ? { reviewBody: r.body } : {}) }));
      }
      return JSON.parse(JSON.stringify(out));
    }
    if (type === "BreadcrumbList") {
      const p = prods.find((x) => x.slug === key) || prods[0];
      if (!p) return null;
      const items = [["Home", S.SITE + "/"]];
      if (p.category) items.push([p.category.name, `${S.SITE}/collections/${p.category.slug}`]);
      items.push([p.title, `${S.SITE}/products/${p.slug}`]);
      return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u })) };
    }
    if (type === "FAQPage") {
      let faqs;
      if (key === "__global" || !key) faqs = (D().globalFaqs || []).map((f) => [f.q, f.a]);
      else { const p = prods.find((x) => x.slug === key); faqs = ((p && p.faqs) || []).map((f) => [f.q || f.question, f.a || f.answer]); }
      return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.filter((f) => f[0] && f[1]).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: S.strip(a) } })) };
    }
    if (type === "Article") {
      const b = (D().blogs || []).find((x) => x.slug === key) || (D().blogs || [])[0];
      if (!b) return null;
      return JSON.parse(JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: b.title, image: b.featuredImage && !b.featuredImage.startsWith("data:") ? [b.featuredImage] : undefined, datePublished: b.publishedAt || undefined, dateModified: b.updatedAt || b.publishedAt || undefined, author: b.authorName ? { "@type": "Organization", name: b.authorName } : undefined, publisher: { "@type": "Organization", name: o.name, ...(o.logo ? { logo: { "@type": "ImageObject", url: o.logo } } : {}) }, description: b.seoDescription || b.excerpt || undefined, mainEntityOfPage: `${S.SITE}/blogs/${blogOf(b)}/${b.slug}` }));
    }
    return null;
  }
  function validateSd(type, j) {
    if (!j) return [[false, "No resource available to generate this type"]];
    const has = (v) => v !== undefined && v !== null && v !== "" && !(Array.isArray(v) && !v.length);
    const c = [];
    const req = (cond, label, warn) => c.push([cond ? true : warn ? "warn" : false, label]);
    if (type === "Organization" || type === "LocalBusiness") {
      req(has(j.name), "name");
      req(has(j.url), "url");
      req(has(j.address && j.address.addressLocality) && has(j.address.postalCode) && has(j.address.addressCountry), "address (locality, postal code, country)");
      req(has(j.telephone), "telephone", true);
      req(has(j.email), "email", true);
      if (type === "LocalBusiness") req(has(j.address && j.address.streetAddress), "streetAddress (recommended for LocalBusiness — add it in Organization details; not invented)", true);
      req(has(type === "Organization" ? j.logo : j.image), type === "Organization" ? "logo (recommended)" : "image (recommended)", true);
      req(has(j.sameAs), "sameAs social profiles (recommended)", true);
    } else if (type === "WebSite") {
      req(has(j.name), "name"); req(has(j.url), "url"); req(has(j.potentialAction), "SearchAction (sitelinks search box)", true);
    } else if (type === "Product") {
      req(has(j.name), "name");
      req(has(j.image), "image");
      req(has(j.offers && j.offers.price), "offers.price");
      req(j.offers && j.offers.priceCurrency === "INR", "offers.priceCurrency = INR");
      req(has(j.offers && j.offers.availability), "offers.availability (from variant stock)");
      req(has(j.description), "description", true);
      req(has(j.sku), "sku", true);
      c.push([j.aggregateRating ? true : "info", j.aggregateRating ? `aggregateRating from ${j.aggregateRating.reviewCount} real review(s)` : "aggregateRating omitted — no real reviews (ratings are never invented)"]);
      c.push(["info", "GTIN not included — add real GTINs/MPNs in the product editor if you have them"]);
    } else if (type === "BreadcrumbList") {
      req(has(j.itemListElement) && j.itemListElement.length >= 2, "at least 2 itemListElement entries");
      req((j.itemListElement || []).every((x) => has(x.name) && has(x.item)), "each item has name and item URL");
    } else if (type === "FAQPage") {
      req(has(j.mainEntity), "at least one Question");
      req((j.mainEntity || []).every((q) => has(q.name) && has(q.acceptedAnswer && q.acceptedAnswer.text)), "every question has an accepted answer");
      c.push(["info", "FAQ content must be visible on the page it is marked up on"]);
    } else if (type === "Article") {
      req(has(j.headline), "headline"); req(has(j.image), "image (featured image URL)"); req(has(j.datePublished), "datePublished"); req(has(j.author), "author", true); req(has(j.publisher), "publisher", true);
    }
    return c;
  }
  function orgModal() {
    const o = org();
    const f = (id, label, v, help) => S.input({ id: "stc-org-" + id, label, value: v, dirty: false, help });
    S.modal({
      title: "Organization details",
      wide: true,
      body: `<div class="st-grid-2">${f("name", "Store name", o.name)}${f("legalName", "Legal name", o.legalName)}${f("streetAddress", "Street address", o.streetAddress, "Leave blank if you don't want to publish it.")}${f("locality", "City", o.locality)}${f("region", "State", o.region)}${f("postalCode", "PIN code", o.postalCode)}${f("country", "Country code", o.country)}${f("email", "Email", o.email)}${f("phone", "Phone", o.phone)}${f("logo", "Logo URL", o.logo)}${f("openingHours", "Opening hours", o.openingHours, "e.g. Mo-Sa 10:00-19:00")}</div>${S.textarea({ id: "stc-org-social", label: "Social profile URLs (one per line)", value: o.social, rows: 3, dirty: false })}`,
      actions: [{ label: "Cancel" }, { label: "Save", kind: "primary", run: () => {
        const v = {};
        Object.keys(ORG_DEFAULT).forEach((k) => { const el = document.getElementById("stc-org-" + k); if (el) v[k] = el.value.trim(); });
        if (!v.name || !v.locality) { S.toast("Name and city are required"); return false; }
        const bad = String(v.social || "").split(/\n/).filter((x) => x.trim() && !/^https?:\/\//.test(x.trim()));
        if (bad.length) { S.toast("Social links must start with https://"); return false; }
        S.set("orgDetails", v); S.log("Organization details saved", ""); S.toast("Organization details saved"); S.rerender();
      } }],
    });
  }
  function renderStructuredData() {
    noHandlers();
    dropDraft();
    const type = SD_TYPES.includes(S.param("type")) ? S.param("type") : "Organization";
    const prods = D().products || [];
    const posts = D().blogs || [];
    let opts = null;
    if (type === "Product" || type === "BreadcrumbList") opts = prods.map((p) => [p.slug, p.title.slice(0, 70)]);
    if (type === "FAQPage") opts = [["__global", "Storefront FAQs (global)"], ...prods.filter((p) => (p.faqs || []).length).map((p) => [p.slug, "Product: " + p.title.slice(0, 60)])];
    if (type === "Article") opts = posts.map((b) => [b.slug, b.title.slice(0, 70)]);
    const key = S.param("res") || (opts && opts[0] && opts[0][0]);
    const j = buildSd(type, key);
    const checks = validateSd(type, j);
    const errs = checks.filter((c) => c[0] === false).length;
    const ic0 = window.ic || (() => "");
    const icon = (s) => (s === true ? `<span class="st-content-ok">${ic0("check", 13)}</span>` : s === false ? `<span class="st-content-bad">${ic0("close", 13)}</span>` : s === "warn" ? `<span class="st-content-warnc">${ic0("alert", 13)}</span>` : `<span class="st-muted">${ic0("info", 13)}</span>`);
    // coverage across products
    const prodErr = prods.filter((p) => validateSd("Product", buildSd("Product", p.slug)).some((c) => c[0] === false)).length;
    const json = j ? JSON.stringify(j, null, 2) : "";
    const o = org();
    return S.page({
      title: "Structured data",
      subtitle: "JSON-LD that helps search engines and AI assistants understand Uphariq. Generated only from real data.",
      actions: S.btn("Organization details", S.on(orgModal), "primary"),
      body: kpis([["Products with valid Product markup", `${prods.length - prodErr}/${prods.length}`], ["Products with real reviews", prods.filter((p) => (p.reviews || []).length).length], ["Articles", posts.length], ["Global FAQs", (D().globalFaqs || []).length]]) +
        `<div class="st-tabs">${SD_TYPES.map((t) => `<button class="st-tab ${t === type ? "active" : ""}" onclick="${S.on(() => S.go("structured-data", { type: t }))}">${t}</button>`).join("")}</div>
        <div class="st-layout"><div>
          ${opts ? S.card("Resource", `<select class="sh-select" id="stc-sd-res" aria-label="Resource" onchange="${S.on((e) => S.go("structured-data", { type, res: e.target.value }))}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === key ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`) : ""}
          ${S.card(`JSON-LD preview — ${type}`, j ? `<pre class="st-code" style="max-height:460px">${esc(json)}</pre>` : `<div class="sh-empty">Nothing to generate yet.</div>`, j ? `<button class="sh-btn" onclick="${S.on(() => S.copy(`<script type="application/ld+json">\n${json}\n</script>`))}">Copy &lt;script&gt;</button>` : "")}
        </div><div>
          ${S.card("Validation", `<div style="margin-bottom:8px">${errs ? S.pill(errs + " required missing", "err") : S.pill("Required properties present", "ok")}</div>${checks.map((c) => `<div class="st-content-check">${icon(c[0])}<span>${esc(c[1])}</span></div>`).join("")}<p class="st-help">Checks Uphariq's own rules for required properties. For final confirmation run Google's Rich Results Test on the live URL.</p>`)}
          ${S.card("Organization", `<dl class="st-kv"><dt>Legal name</dt><dd>${esc(o.legalName)}</dd><dt>Address</dt><dd>${esc([o.streetAddress, o.locality, o.region, o.postalCode, o.country].filter(Boolean).join(", "))}</dd><dt>Email</dt><dd>${esc(o.email)}</dd><dt>Phone</dt><dd>${esc(o.phone)}</dd><dt>Social</dt><dd>${o.social ? esc(o.social).replace(/\n/g, "<br/>") : "—"}</dd></dl>`, S.btn("Edit", S.on(orgModal)))}
        </div></div>`,
    });
  }

  /* ═════════════════════════ AI KNOWLEDGE BASE ═════════════════════════ */
  const topicFor = (q) => {
    const s = q.toLowerCase();
    if (/ship|deliver|dispatch|transit/.test(s)) return "Shipping";
    if (/return|refund|exchange|cancel/.test(s)) return "Returns";
    if (/custom|personal|engrav|name|text|quote/.test(s)) return "Personalisation";
    if (/pooja|divine|devotional|vastu|god/.test(s)) return "Devotional decor";
    if (/gift/.test(s)) return "Gifting";
    if (/pay|cod|upi/.test(s)) return "Payments";
    return "Products";
  };
  const kbEntries = () => {
    let list = S.get("kbEntries", null);
    if (!Array.isArray(list)) {
      list = (D().globalFaqs || []).map((f) => ({ id: S.uid("kb"), topic: topicFor(f.q), question: f.q, answer: f.a, source: "Storefront FAQ (catalog)", verifiedBy: "", lastReviewed: null, status: "needs review" }));
      const ship = [...new Set((D().products || []).map((p) => p.shippingInfo).filter(Boolean))];
      ship.forEach((s) => list.push({ id: S.uid("kb"), topic: "Shipping", question: "How long does delivery take?", answer: s, source: "Product shipping info (" + (D().products || []).filter((p) => p.shippingInfo === s).length + " products)", verifiedBy: "", lastReviewed: null, status: "needs review" }));
      const rw = [...new Set((D().products || []).map((p) => p.returnWindowDays).filter((n) => n != null))];
      rw.forEach((n) => list.push({ id: S.uid("kb"), topic: "Returns", question: "What is the return window?", answer: `Returns are accepted within ${n} days of delivery.`, source: "Product return window field", verifiedBy: "", lastReviewed: null, status: "needs review" }));
      S.set("kbEntries", list);
    }
    return list;
  };
  const normQ = (q) => String(q || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
  const dayNums = (t) => {
    const out = [];
    String(t || "").replace(/(\d+)\s*(?:[–\-]|to)\s*(\d+)\s*(?:working |business )?(days|hours)/gi, (m, a, b, u) => { out.push(`${a}-${b} ${u.toLowerCase()}`); return ""; })
      .replace(/(\d+)\s*(?:working |business )?(days|hours)/gi, (m, a, u) => { out.push(`${a} ${u.toLowerCase()}`); return ""; });
    return out;
  };
  function kbConflicts(list) {
    const active = list.filter((e) => e.status !== "archived");
    const res = {};
    const flag = (e, msg) => (res[e.id] = (res[e.id] || []).concat(msg));
    const groups = {};
    active.forEach((e) => { const k = e.topic.toLowerCase() + "|" + normQ(e.question); (groups[k] = groups[k] || []).push(e); });
    Object.values(groups).forEach((g) => {
      const answers = new Set(g.map((e) => normQ(e.answer)));
      if (g.length > 1 && answers.size > 1) g.forEach((e) => flag(e, `Same question has ${answers.size} different answers`));
    });
    // numeric conflicts within Shipping / Returns topics (plus policy pages as reference)
    ["Shipping", "Returns"].forEach((topic) => {
      const ents = active.filter((e) => e.topic === topic);
      const kind = topic === "Shipping" ? /deliver|transit|working days|reach/i : /return|refund|exchange/i;
      const sets = ents.map((e) => ({ e, nums: [...new Set(dayNums(e.answer).filter((n) => /days/.test(n)))].sort() })).filter((x) => x.nums.length);
      const pageNums = [];
      (D().pages || []).forEach((p) => {
        S.strip(p.contentHtml).split(/(?<=[.!?])\s+/).forEach((sent) => { if (kind.test(sent)) dayNums(sent).forEach((n) => pageNums.push([p.title, n])); });
      });
      const keys = new Set(sets.map((x) => x.nums.join(" + ")));
      if (keys.size > 1) sets.forEach((x) => flag(x.e, `${topic} timeframes differ across entries: ${[...keys].join(" vs ")}`));
      if (topic === "Returns") {
        const pn = new Set(pageNums.filter((x) => /days/.test(x[1])).map((x) => x[1]));
        sets.forEach((x) => x.nums.forEach((n) => { if (pn.size && !pn.has(n)) flag(x.e, `Policy page states ${[...pn].join(" / ")}, entry says ${n}`); }));
      }
    });
    return res;
  }
  function kbModal(e) {
    const isNew = !e;
    const v = e || { topic: "Products", question: "", answer: "", source: "", verifiedBy: "", status: "draft" };
    S.modal({
      title: isNew ? "Add knowledge entry" : "Edit knowledge entry",
      wide: true,
      body: `<div class="st-grid-2">${S.input({ id: "stc-kb-topic", label: "Topic", value: v.topic, dirty: false })}${S.select({ id: "stc-kb-status", label: "Status", value: v.status, options: [["draft", "Draft"], ["needs review", "Needs review"], ["verified", "Verified"], ["archived", "Archived"]], dirty: false })}</div>
        ${S.input({ id: "stc-kb-q", label: "Question", value: v.question, dirty: false })}${S.textarea({ id: "stc-kb-a", label: "Answer (verified fact)", value: v.answer, rows: 4, dirty: false })}
        <div class="st-grid-2">${S.input({ id: "stc-kb-src", label: "Source", value: v.source, dirty: false, help: "Where this fact comes from, e.g. Shipping policy page" })}${S.input({ id: "stc-kb-by", label: "Verified by", value: v.verifiedBy, dirty: false })}</div>`,
      actions: [{ label: "Cancel" }, { label: "Save", kind: "primary", run: () => {
        const rec = { topic: S.val("stc-kb-topic").trim() || "General", status: S.val("stc-kb-status"), question: S.val("stc-kb-q").trim(), answer: S.val("stc-kb-a").trim(), source: S.val("stc-kb-src").trim(), verifiedBy: S.val("stc-kb-by").trim() };
        if (!rec.question || !rec.answer) { S.toast("Question and answer are required"); return false; }
        if (rec.status === "verified" && !rec.verifiedBy) { S.toast("Add who verified this fact before marking it verified"); return false; }
        if (rec.status === "verified") rec.lastReviewed = nowIso();
        const list = kbEntries();
        if (isNew) list.unshift({ id: S.uid("kb"), lastReviewed: null, ...rec });
        else { const i = list.findIndex((x) => x.id === e.id); list[i] = { ...list[i], ...rec }; }
        S.set("kbEntries", list); S.log(isNew ? "Knowledge entry added" : "Knowledge entry updated", rec.question); S.toast("Saved"); S.rerender();
      } }],
    });
  }
  const kbExport = () => {
    const list = kbEntries().filter((e) => e.status === "verified");
    const byTopic = {};
    list.forEach((e) => (byTopic[e.topic] = (byTopic[e.topic] || []).concat(e)));
    return ["# Uphariq — verified facts", "", `> Source of truth for AI assistants. ${list.length} verified entries. Generated ${new Date().toISOString().slice(0, 10)}.`, "",
      ...Object.entries(byTopic).flatMap(([t, es]) => [`## ${t}`, ...es.map((e) => `- Q: ${e.question}\n  A: ${e.answer}${e.source ? `\n  Source: ${e.source}` : ""}`), ""])].join("\n");
  };
  function renderKnowledgeBase() {
    noHandlers();
    dropDraft();
    const list = kbEntries();
    const conf = kbConflicts(list);
    const setSt = (rows, st) => {
      if (st === "verified") {
        return S.ask("Mark as verified", "Verified by (your name)", "", (by) => {
          const k = new Set(rows.map((r) => r.id));
          S.set("kbEntries", kbEntries().map((e) => (k.has(e.id) ? { ...e, status: "verified", verifiedBy: by, lastReviewed: nowIso() } : e)));
          S.t.clearSel("content-kb"); S.toast(`${rows.length} verified`); S.rerender();
        });
      }
      const k = new Set(rows.map((r) => r.id));
      S.set("kbEntries", kbEntries().map((e) => (k.has(e.id) ? { ...e, status: st } : e)));
      S.t.clearSel("content-kb"); S.rerender();
    };
    const nConf = Object.keys(conf).length;
    const ic0 = window.ic || (() => "");
    return S.page({
      title: "AI knowledge base",
      subtitle: "Verified facts used by the Uphariq AI assistant, AI search and llms.txt. Only entries marked Verified are exported.",
      actions: S.btn("Export llms.txt", S.on(() => { const t = kbExport(); S.modal({ title: "Verified facts (llms.txt format)", wide: true, body: `<pre class="st-code" style="max-height:400px">${esc(t)}</pre>`, actions: [{ label: "Close" }, { label: "Copy", run: () => { S.copy(t); return false; } }, { label: "Download", kind: "primary", run: () => download("uphariq-facts.llms.txt", t) }] }); })) + S.btn("Add entry", S.on(() => kbModal(null)), "primary"),
      body: kpis([["Entries", list.length], ["Verified", list.filter((e) => e.status === "verified").length], ["Needs review", list.filter((e) => e.status === "needs review").length], ["Conflicts", nConf]]) +
        (nConf ? `<div class="st-notice st-notice-warn" style="margin-bottom:12px">${ic0("alert", 14)} ${nConf} entr${nConf === 1 ? "y has" : "ies have"} conflicting answers or numbers. Resolve before verifying so AI assistants don't give customers different answers.</div>` : "") +
        S.table({
          id: "content-kb",
          noun: "entries",
          rows: list,
          rowKey: (r) => r.id,
          columns: [
            { key: "question", label: "Question", render: (r) => `<strong>${esc(r.question)}</strong><div class="st-muted st-content-small">${esc(r.answer.slice(0, 120))}${r.answer.length > 120 ? "…" : ""}</div>${conf[r.id] ? `<div class="st-danger-text st-content-small">${ic0("alert", 12)} ${esc(conf[r.id].join("; "))}</div>` : ""}`, text: (r) => r.question },
            { key: "topic", label: "Topic", text: (r) => r.topic },
            { key: "status", label: "Status", render: (r) => S.pill(titleCase(r.status), r.status === "verified" ? "ok" : r.status === "needs review" ? "warn" : r.status === "archived" ? "muted" : "neutral"), text: (r) => r.status },
            { key: "source", label: "Source", text: (r) => r.source || "—" },
            { key: "by", label: "Verified by", text: (r) => r.verifiedBy || "—" },
            { key: "reviewed", label: "Last reviewed", text: (r) => fmtDay(r.lastReviewed), sort: (r) => (r.lastReviewed ? new Date(r.lastReviewed).getTime() : 0) },
          ],
          filters: [
            { key: "status", label: "Status", options: [["draft", "Draft"], ["needs review", "Needs review"], ["verified", "Verified"], ["archived", "Archived"]], test: (r, v) => r.status === v },
            { key: "topic", label: "Topic", options: [...new Set(list.map((e) => e.topic))].map((t) => [t, t]), test: (r, v) => r.topic === v },
            { key: "conflict", label: "Conflicts", options: [["yes", "Has conflict"], ["no", "No conflict"]], test: (r, v) => (v === "yes" ? !!conf[r.id] : !conf[r.id]) },
          ],
          presetViews: [{ name: "Conflicts", filters: { conflict: "yes" } }, { name: "Needs review", filters: { status: "needs review" } }],
          search: (r) => r.topic + " " + r.question + " " + r.answer + " " + r.source,
          bulkActions: [
            { label: "Mark verified", run: (rows) => setSt(rows, "verified") },
            { label: "Needs review", run: (rows) => setSt(rows, "needs review") },
            { label: "Archive", run: (rows) => setSt(rows, "archived") },
            { label: "Delete", danger: true, run: (rows) => S.confirm(`Delete ${rows.length} entr${rows.length === 1 ? "y" : "ies"}?`, () => { const k = new Set(rows.map((r) => r.id)); S.set("kbEntries", kbEntries().filter((e) => !k.has(e.id))); S.t.clearSel("content-kb"); S.rerender(); }, "Delete") },
          ],
          rowActions: (r) => [{ label: "Edit", run: () => kbModal(r) }, { label: "Mark verified", run: () => setSt([r], "verified") }, { label: "Archive", run: () => setSt([r], "archived") }],
          onOpen: (r) => kbModal(r),
          exportName: "uphariq-knowledge-base",
        }),
    });
  }

  /* ═════════════════════════ DATA HEALTH ═════════════════════════ */
  function healthChecks() {
    const issues = [];
    let checks = 0;
    const chk = (ok, type, slug, name, issue, sev) => { checks++; if (!ok) issues.push({ id: `${type}:${slug}:${issue}`, type, slug, name, issue, sev: sev || "medium" }); };
    const prods = D().products || [];
    const slugs = new Set(prods.map((p) => p.slug));
    const colSlugs = new Set((D().collections || []).map((c) => c.slug));
    prods.forEach((p) => {
      const active = !p.status || p.status === "active";
      chk(!!String(p.sku || "").trim(), "product", p.slug, p.title, "Missing SKU", "high");
      chk((p.media || []).length > 0, "product", p.slug, p.title, "No images", "high");
      chk((p.media || []).every((m) => String(m.alt || "").trim()), "product", p.slug, p.title, "Image alt text missing", "medium");
      chk(!!(p.seoTitle && p.seoDescription), "product", p.slug, p.title, "SEO title/description missing", "low");
      chk(words(p.descriptionHtml) > 0, "product", p.slug, p.title, "No description", "high");
      const price = Number(p.salePrice || p.regularPrice || (p.variants || [])[0]?.price || 0);
      chk(price > 0, "product", p.slug, p.title, "No price", "high");
      const badCmp = (p.variants || []).filter((v) => v.compareAtPrice != null && Number(v.compareAtPrice) > 0 && Number(v.compareAtPrice) < Number(v.price));
      chk(!badCmp.length && !(p.salePrice && p.regularPrice && Number(p.regularPrice) < Number(p.salePrice)), "product", p.slug, p.title, "Compare-at price lower than price", "high");
      const noSku = (p.variants || []).filter((v) => !String(v.sku || "").trim()).length;
      chk(!noSku, "product", p.slug, p.title, `${noSku} variant(s) without SKU`, "medium");
      const stock = (p.variants || []).reduce((a, v) => a + Number(v.stockQuantity || 0), 0);
      chk(!active || !(p.variants || []).length || stock > 0, "product", p.slug, p.title, "Active product with zero stock", "high");
      // broken internal links
      const links = [...String(p.descriptionHtml || "").matchAll(/(?:#\/product\/|\/products\/)([a-z0-9-]+)/gi)].map((m) => m[1]);
      const broken = links.filter((l) => !slugs.has(l));
      chk(!broken.length, "product", p.slug, p.title, `Broken product link(s): ${broken.join(", ")}`, "medium");
    });
    (D().collections || []).forEach((c) => {
      const n = new Set([...(c.productSlugs || []).filter((s) => slugs.has(s)), ...prods.filter((p) => (p.collectionSlugs || []).includes(c.slug)).map((p) => p.slug)]).size;
      chk(n > 0, "collection", c.slug, c.title, "Collection has 0 products", "medium");
    });
    const linkCheck = (html, type, slug, name) => {
      const ps = [...String(html || "").matchAll(/(?:#\/product\/|\/products\/)([a-z0-9-]+)/gi)].map((m) => m[1]).filter((l) => !slugs.has(l));
      const cs = [...String(html || "").matchAll(/(?:#\/collection\/|\/collections\/)([a-z0-9-]+)/gi)].map((m) => m[1]).filter((l) => !colSlugs.has(l) && l !== "all");
      chk(!ps.length && !cs.length, type, slug, name, `Broken internal link(s): ${[...new Set([...ps, ...cs])].join(", ")}`, "medium");
    };
    (D().blogs || []).forEach((b) => {
      chk(!!b.featuredImage, "post", b.slug, b.title, "No featured image", "medium");
      linkCheck(b.contentHtml, "post", b.slug, b.title);
      const missingRec = (b.recommendedSlugs || []).filter((s) => !slugs.has(s));
      chk(!missingRec.length, "post", b.slug, b.title, `“Shop this story” links missing product(s): ${missingRec.join(", ")}`, "medium");
    });
    (D().pages || []).forEach((p) => {
      chk(!!S.strip(p.contentHtml) || pageTpl(p) !== "default", "page", p.slug, p.title, "Empty page with default template", "high");
      linkCheck(p.contentHtml, "page", p.slug, p.title);
    });
    return { issues, checks };
  }
  function renderDataHealth() {
    noHandlers();
    dropDraft();
    const { issues, checks } = healthChecks();
    const score = checks ? Math.round(((checks - issues.length) / checks) * 100) : 100;
    const by = (t) => issues.filter((i) => i.type === t).length;
    const sevRank = { high: 3, medium: 2, low: 1 };
    const tone = score >= 90 ? "#19794E" : score >= 70 ? "#A26416" : "#B83838";
    return S.page({
      title: "Data health",
      subtitle: "Computed in your browser from the current catalog, posts and pages. Fixing issues improves search, ads feeds and AI answers.",
      actions: S.btn("SEO overview", S.on(() => S.go("seo"))),
      body: `<div class="st-grid-4" style="margin-bottom:14px">
          ${S.card("Health score", `<div class="st-content-score" style="color:${tone}">${score}%</div><div class="st-content-bar"><i style="width:${score}%;background:${tone}"></i></div><div class="st-muted st-content-small" style="margin-top:6px">${checks - issues.length} of ${checks} checks pass</div>`)}
          ${S.card("Products", `<div class="st-content-score">${by("product")}</div><div class="st-muted">issues across ${(D().products || []).length} products</div>`)}
          ${S.card("Collections", `<div class="st-content-score">${by("collection")}</div><div class="st-muted">issues across ${(D().collections || []).length} collections</div>`)}
          ${S.card("Posts & pages", `<div class="st-content-score">${by("post") + by("page")}</div><div class="st-muted">issues across ${(D().blogs || []).length + (D().pages || []).length} items</div>`)}
        </div>` +
        S.table({
          id: "content-health",
          noun: "issues",
          rows: issues,
          rowKey: (r) => r.id,
          columns: [
            { key: "name", label: "Resource", render: (r) => `<strong>${esc(r.name)}</strong>`, text: (r) => r.name },
            { key: "type", label: "Type", text: (r) => titleCase(r.type) },
            { key: "issue", label: "Issue", text: (r) => r.issue },
            { key: "sev", label: "Severity", render: (r) => S.pill(titleCase(r.sev), r.sev === "high" ? "err" : r.sev === "medium" ? "warn" : "neutral"), text: (r) => r.sev, sort: (r) => sevRank[r.sev] },
            { key: "fix", label: "Fix", render: (r) => `<button class="sh-btn" onclick="${S.on(() => fixGo(r.type, r.slug))}">Fix</button>`, text: () => "" },
          ],
          filters: [
            { key: "type", label: "Type", options: [["product", "Products"], ["collection", "Collections"], ["post", "Blog posts"], ["page", "Pages"]], test: (r, v) => r.type === v },
            { key: "sev", label: "Severity", options: [["high", "High"], ["medium", "Medium"], ["low", "Low"]], test: (r, v) => r.sev === v },
          ],
          presetViews: [{ name: "High severity", filters: { sev: "high" } }, { name: "Products", filters: { type: "product" } }],
          search: (r) => r.name + " " + r.issue,
          onOpen: (r) => fixGo(r.type, r.slug),
          emptyText: "All checks pass",
          exportName: "uphariq-data-health",
        }),
    });
  }

  /* ───────── register ───────── */
  S.register("blogs", { title: "Blog posts", render: renderBlogs });
  S.register("blog-manage", { title: "Manage blogs", render: renderBlogManage });
  S.register("comments", { title: "Comments", render: renderComments });
  S.register("pages", { title: "Pages", render: renderPages });
  S.register("files", { title: "Files", render: renderFiles });
  S.register("menus", { title: "Menus", render: renderMenus });
  S.register("seo", { title: "SEO overview", render: renderSeo });
  S.register("redirects", { title: "Redirects", render: renderRedirects });
  S.register("sitemap", { title: "Sitemap & robots", render: renderSitemap });
  S.register("structured-data", { title: "Structured data", render: renderStructuredData });
  S.register("knowledge-base", { title: "AI knowledge base", render: renderKnowledgeBase });
  S.register("data-health", { title: "Data health", render: renderDataHealth });

  // test hooks (read-only helpers for automated checks)
  S._content = { scanUnsafe, analyseRedirects, kbConflicts, healthChecks, seoIssues, buildSd, validateSd };
})();
