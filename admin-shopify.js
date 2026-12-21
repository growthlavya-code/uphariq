/* Complete Shopify-Style Admin UI & Visual WYSIWYG Editors (ZERO raw HTML textareas) */
(function () {
  window.shRteExec = function (editorId, cmd, arg) {
    const el = document.getElementById(editorId);
    if (!el) return;
    el.focus();
    document.execCommand(cmd, false, arg || null);
  };

  window.shRteLink = function (editorId) {
    const url = window.prompt("Enter link URL (https://... or #/shop):");
    if (url && url.trim()) window.shRteExec(editorId, "createLink", url.trim());
  };

  window.shRteImg = function (editorId) {
    const url = window.prompt("Enter image URL (https://...):");
    if (url && url.trim()) window.shRteExec(editorId, "insertImage", url.trim());
  };

  window.shVisualEditorHtml = function (editorId, contentHtml, placeholder, minH) {
    const ic = window.ic || (() => "");
    return `
      <div class="sh-rte">
        <div class="sh-rte-bar">
          <select class="sh-rte-select" onchange="shRteExec('${editorId}','formatBlock',this.value);this.value='p';">
            <option value="p">Paragraph</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
            <option value="h4">Heading 4</option>
          </select>
          <span class="sh-rte-sep"></span>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','bold')" title="Bold"><strong>B</strong></button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','italic')" title="Italic"><em>I</em></button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','underline')" title="Underline"><u>U</u></button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','strikeThrough')" title="Strike"><s>S</s></button>
          <span class="sh-rte-sep"></span>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','justifyLeft')" title="Align Left">≡</button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','justifyCenter')" title="Center">≣</button>
          <span class="sh-rte-sep"></span>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','insertUnorderedList')" title="Bullet List">• List</button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','insertOrderedList')" title="Numbered List">1. List</button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','formatBlock','blockquote')" title="Quote">${ic("quote", 13)}</button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','insertHorizontalRule')" title="Divider">—</button>
          <span class="sh-rte-sep"></span>
          <button type="button" class="sh-rte-btn" onclick="shRteLink('${editorId}')" title="Insert Link">${ic("link", 14)}</button>
          <button type="button" class="sh-rte-btn" onclick="shRteImg('${editorId}')" title="Insert Image">${ic("image", 14)}</button>
          <span class="sh-rte-sep"></span>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','undo')" title="Undo">${ic("undo", 14)}</button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','redo')" title="Redo">${ic("redo", 14)}</button>
          <button type="button" class="sh-rte-btn" onclick="shRteExec('${editorId}','removeFormat')" title="Clear Formatting">Tx</button>
        </div>
        <div id="${editorId}" class="sh-rte-body" contenteditable="true" data-placeholder="${window.esc(placeholder || "Start writing here...")}" style="min-height:${minH || 200}px;">${contentHtml || ""}</div>
      </div>`;
  };

  window.shAdminSearchQuery = "";
  window.shProductEditorOpen = false;
  window.shBlogEditorOpen = false;

  const LS_CUSTOM = "uphariq_gh_admin_edits_v1";
  const LS_CMS = "uphariq_gh_cms_v1";
  const LS_INTG = "uphariq_gh_integrations_v1";
  const LS_OPS = "uphariq_gh_ops_v1";

  window.saveShProduct = function (e) {
    e.preventDefault();
    const DATA = window.DATA;
    const state = window.state;
    const title = document.getElementById("shProdTitle").value.trim();
    const slug = (document.getElementById("shProdSlug").value.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
    const existingIdx = DATA.products.findIndex((p) => p.slug === (state.editingProdSlug || slug));
    const price = Number(document.getElementById("shProdPrice").value || 599);
    const mrp = Number(document.getElementById("shProdMrp").value || Math.round(price * 1.25));
    const stock = Number(document.getElementById("shProdStock").value || 100);
    const sku = document.getElementById("shProdSku").value.trim() || "UPH-" + slug.slice(0, 6).toUpperCase();
    const status = document.getElementById("shProdStatus").value;
    const catSlug = document.getElementById("shProdCat").value;
    const catObj = DATA.categories.find((c) => c.slug === catSlug) || { name: "Prints", slug: catSlug || "prints" };
    const imgUrl = document.getElementById("shProdImg").value.trim() || state.prodImgUpload || "./brand/hero-desktop.jpg";
    const descHtml = document.getElementById("shProdRte")?.innerHTML || "";
    const prodType = document.getElementById("shProdType").value.trim() || "Wall Art Frame";
    const tags = (document.getElementById("shProdTags").value || "Uphariq").split(",").map((s) => s.trim()).filter(Boolean);
    const variantsRaw = document.getElementById("shProdVariants").value.trim();
    const variants = variantsRaw
      ? variantsRaw.split(",").map((chunk, i) => {
          const [vT, vP] = chunk.split(":").map((s) => s.trim());
          return { id: `v_${Date.now()}_${i}`, sku: `${sku}-${i + 1}`, title: vT || "Standard", price: Number(vP) || price, compareAtPrice: mrp, stockQuantity: stock };
        })
      : [{ id: `v_${Date.now()}`, sku, title: "8×12 inch", price, compareAtPrice: mrp, stockQuantity: stock }];

    const prodObj = {
      id: existingIdx >= 0 ? DATA.products[existingIdx].id : "prod_" + Date.now(),
      slug,
      title,
      shortDescription: descHtml.replace(/<[^>]+>/g, " ").trim().slice(0, 140),
      descriptionHtml: descHtml || "<p>300 GSM archival matte laminated frame handcrafted in Jodhpur.</p>",
      brand: "Uphariq",
      productType: prodType,
      status,
      sku,
      regularPrice: Math.max(mrp, price),
      salePrice: price,
      isBestSeller: Boolean(document.getElementById("shProdBest")?.checked),
      tags,
      category: { name: catObj.name, slug: catObj.slug },
      media: [{ url: imgUrl, alt: title }],
      variants,
      faqs: existingIdx >= 0 ? DATA.products[existingIdx].faqs : [],
      reviews: existingIdx >= 0 ? DATA.products[existingIdx].reviews : [],
    };
    if (existingIdx >= 0) DATA.products[existingIdx] = prodObj;
    else DATA.products.unshift(prodObj);

    const edits = JSON.parse(localStorage.getItem(LS_CUSTOM) || "{}");
    edits.products = DATA.products;
    localStorage.setItem(LS_CUSTOM, JSON.stringify(edits));
    state.editingProdSlug = null;
    state.prodImgUpload = "";
    window.shProductEditorOpen = false;
    window.toast(`Saved "${title}"!`);
    window.render();
  };

  window.saveShBlog = function (e) {
    e.preventDefault();
    const DATA = window.DATA;
    const state = window.state;
    const title = document.getElementById("shBlogTitle").value.trim();
    const slug = (document.getElementById("shBlogSlug").value.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^-|-$/g, "");
    const contentHtml = document.getElementById("shBlogRte")?.innerHTML || "";
    const idx = DATA.blogs.findIndex((b) => b.slug === (state.editingBlogSlug || slug));
    const blogObj = {
      slug,
      title,
      category: document.getElementById("shBlogCat").value.trim() || "News",
      status: document.getElementById("shBlogStatus").value,
      excerpt: document.getElementById("shBlogExcerpt").value.trim() || contentHtml.replace(/<[^>]+>/g, " ").trim().slice(0, 140),
      contentHtml,
      featuredImage: document.getElementById("shBlogImg").value.trim() || (idx >= 0 ? DATA.blogs[idx].featuredImage : ""),
      readingTimeMin: Math.max(1, Math.round(contentHtml.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200)),
      authorName: "Uphariq Editorial",
      publishedAt: new Date().toISOString(),
    };
    if (idx >= 0) DATA.blogs[idx] = blogObj;
    else DATA.blogs.unshift(blogObj);
    const edits = JSON.parse(localStorage.getItem(LS_CUSTOM) || "{}");
    edits.blogs = DATA.blogs;
    localStorage.setItem(LS_CUSTOM, JSON.stringify(edits));
    state.editingBlogSlug = null;
    window.shBlogEditorOpen = false;
    window.toast(`Published "${title}"!`);
    window.render();
  };

  window.renderShopifyAdmin = function () {
    const DATA = window.DATA;
    const state = window.state;
    const esc = window.esc;
    const tab = state.adminTab || "overview";
    if (window.Studio && typeof window.Studio.shell === "function") {
      const studioHtml = window.Studio.shell(tab);
      if (studioHtml) return studioHtml;
    }
    const allOrders = [...(state.orders || []), ...(DATA.seedOrders || [])];
    const savedIntg = JSON.parse(localStorage.getItem(LS_INTG) || "{}");
    const cms = JSON.parse(localStorage.getItem(LS_CMS) || "{}");
    const q = (window.shAdminSearchQuery || "").toLowerCase();

    const navBtn = (id, icon, label, isSub) =>
      `<button class="sh-nav-item ${isSub ? "sh-nav-sub" : ""} ${tab === id ? "active" : ""}" onclick="state.adminTab='${id}';shProductEditorOpen=false;shBlogEditorOpen=false;shAdminSearchQuery='';render();"><span>${isSub ? "" : icon}</span><span>${label}</span></button>`;

    let mainHtml = "";

    // ─── 1. HOME OVERVIEW (Exact Screenshot Layout) ───
    if (tab === "overview") {
      const totalRev = allOrders.reduce((s, o) => s + Number(o.grandTotal || 0), 0);
      mainHtml = `
        <div class="sh-kpi-strip">
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Last 30 days · Sessions</div><div class="sh-kpi-val">208 <span style="font-size:11.5px;color:#017a5c;font-weight:600;">+494%</span></div></div>
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Total sales</div><div class="sh-kpi-val">₹${totalRev.toLocaleString("en-IN")}</div></div>
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Orders</div><div class="sh-kpi-val">${allOrders.length}</div></div>
          <div class="sh-kpi-cell"><div class="sh-kpi-label">Active products</div><div class="sh-kpi-val">${DATA.products.length}</div></div>
        </div>
        <div class="sh-card" style="text-align:center;padding:38px 24px;margin-bottom:16px;">
          <div style="max-width:340px;margin:0 auto 18px;border-radius:14px;overflow:hidden;border:1px solid #d4d4d4;position:relative;box-shadow:0 8px 24px rgba(0,0,0,0.08);">
            <img src="./brand/hero-desktop.jpg" alt="Uphariq live storefront" style="width:100%;height:185px;object-fit:cover;filter:brightness(.7);" />
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;padding:12px;">
              <strong style="font-size:18px;margin-bottom:6px;">Personalised Gifts Online</strong>
              <span style="background:#d4b08c;color:#1a1a1a;font-size:10px;font-weight:700;padding:4px 10px;border-radius:4px;">Shop Personalised Gifts</span>
            </div>
            <span style="position:absolute;bottom:8px;left:8px;background:rgba(0,0,0,.75);color:#fff;font-size:10px;padding:2px 8px;border-radius:999px;">◉ Public</span>
          </div>
          <h1 style="font-size:24px;font-weight:700;color:#1a1a1a;margin-bottom:6px;">Uphariq is open for business!</h1>
          <p style="font-size:18px;color:#303030;margin-bottom:20px;">What do you want to work on next?</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;">
            <button class="sh-btn sh-btn-dark" onclick="state.adminTab='products';state.editingProdSlug=null;shProductEditorOpen=true;render();">+ Add product</button>
            <button class="sh-btn" onclick="state.adminTab='blogs';state.editingBlogSlug=null;shBlogEditorOpen=true;render();">Write blog post</button>
            <button class="sh-btn" onclick="state.adminTab='collections';render();">Manage collections</button>
            <button class="sh-btn" onclick="state.adminTab='integrations';render();">Connect apps</button>
            <a href="#/customize" class="sh-btn">Personalisation Studio ↗</a>
          </div>
        </div>
        <div class="sh-kpi-strip" style="grid-template-columns:repeat(3,1fr);">
          <div class="sh-kpi-cell"><strong>Review shipping rates</strong><p style="font-size:12px;color:#616161;margin-top:4px;">Free pan-India delivery above ₹499 from Jodhpur.</p></div>
          <div class="sh-kpi-cell"><strong>Connect Razorpay &amp; Shiprocket</strong><p style="font-size:12px;color:#616161;margin-top:4px;">${Object.values(savedIntg).filter((x) => x.connected).length} of ${DATA.integrations.length} apps connected.</p></div>
          <div class="sh-kpi-cell"><strong>Personalisation Queue</strong><p style="font-size:12px;color:#616161;margin-top:4px;">Crossword, Birthday Calendar &amp; LOVE Collage live.</p></div>
        </div>`;
    }

    // ─── 2. PRODUCTS LIST + VISUAL SHOPIFY PRODUCT EDITOR (NO HTML TEXTAREA!) ───
    else if (tab === "products") {
      if (window.shProductEditorOpen) {
        const ep = state.editingProdSlug ? DATA.products.find((p) => p.slug === state.editingProdSlug) : null;
        const vStr = ep?.variants?.length ? ep.variants.map((v) => `${v.title}:${v.price}`).join(", ") : "8×12:599, 12×18:899";
        const preview = state.prodImgUpload || ep?.media?.[0]?.url || "./brand/hero-desktop.jpg";
        mainHtml = `
          <form onsubmit="saveShProduct(event)">
            <div class="sh-topbar">
              <div class="sh-page-title">
                <button type="button" class="sh-btn" onclick="shProductEditorOpen=false;state.editingProdSlug=null;render();">←</button>
                <span>${ep ? esc(ep.title.slice(0, 48)) : "Add product"}</span>
                <span class="sh-pill ${ep?.status === "DRAFT" ? "sh-pill-draft" : "sh-pill-active"}">${ep?.status || "Active"}</span>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="sh-btn" onclick="shProductEditorOpen=false;state.editingProdSlug=null;render();">Discard</button>
                <button type="submit" class="sh-btn sh-btn-dark">Save product</button>
              </div>
            </div>
            <div class="sh-editor-grid">
              <div style="display:flex;flex-direction:column;gap:14px;">
                <div class="sh-card" style="display:flex;flex-direction:column;gap:12px;">
                  <div>
                    <label class="sh-label">Title</label>
                    <input required id="shProdTitle" class="sh-input" placeholder="e.g. Neem Karoli Baba Photo Wall Frame" value="${esc(ep?.title || "")}" oninput="if(!state.editingProdSlug){document.getElementById('shProdSlug').value=this.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}" />
                  </div>
                  <div>
                    <label class="sh-label">Description (Visual Editor — No HTML needed)</label>
                    ${window.shVisualEditorHtml("shProdRte", ep?.descriptionHtml || "<p>Crafted with 300 GSM archival matte laminated print and moisture-sealed engineered wood frame.</p>", "Write your product description, dimensions, ideal room placement, and gifting story...", 210)}
                  </div>
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:10px;">
                  <label class="sh-label">Media</label>
                  <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
                    <img id="shProdImgPrev" src="${esc(preview)}" style="width:92px;height:92px;border-radius:10px;object-fit:cover;border:1px solid #e3e3e3;" />
                    <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px;">
                      <input type="file" accept="image/*" class="sh-input" onchange="const f=this.files[0];if(f){const r=new FileReader();r.onload=()=>{state.prodImgUpload=r.result;document.getElementById('shProdImg').value=r.result;document.getElementById('shProdImgPrev').src=r.result;};r.readAsDataURL(f);}" />
                      <input id="shProdImg" class="sh-input" placeholder="Or paste image URL (https://...)" value="${esc(state.prodImgUpload || ep?.media?.[0]?.url || "")}" />
                    </div>
                  </div>
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:10px;">
                  <label class="sh-label">Pricing &amp; Inventory</label>
                  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
                    <div><label class="sh-label">Price (₹)</label><input required id="shProdPrice" type="number" class="sh-input" value="${ep ? (ep.variants?.[0]?.price || ep.regularPrice) : 599}" /></div>
                    <div><label class="sh-label">Compare-at MRP</label><input id="shProdMrp" type="number" class="sh-input" value="${ep?.regularPrice || 799}" /></div>
                    <div><label class="sh-label">SKU</label><input id="shProdSku" class="sh-input" value="${esc(ep?.sku || "")}" placeholder="UPH-001" /></div>
                    <div><label class="sh-label">Stock Qty</label><input id="shProdStock" type="number" class="sh-input" value="${ep?.variants?.[0]?.stockQuantity ?? 100}" /></div>
                  </div>
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:8px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <label class="sh-label" style="margin:0;">Variants (Size:Price, comma separated)</label>
                    <button type="button" class="sh-btn" style="padding:3px 9px;font-size:11px;" onclick="document.getElementById('shProdVariants').value='8×12 Black:599, 8×12 Teak:649, 12×18 Black:849, 12×18 Teak:899';toast('4 Size × Finish variants generated!');">${window.ic ? window.ic("zap", 12) : ""} Generate Matrix</button>
                  </div>
                  <input id="shProdVariants" class="sh-input" value="${esc(vStr)}" />
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:8px;">
                  <label class="sh-label">Search engine listing</label>
                  <input id="shProdSlug" class="sh-input" value="${esc(ep?.slug || "")}" placeholder="url-handle" />
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:14px;">
                <div class="sh-card">
                  <label class="sh-label">Status</label>
                  <select id="shProdStatus" class="sh-select">
                    <option value="Active" ${ep?.status !== "Draft" ? "selected" : ""}>Active</option>
                    <option value="Draft" ${ep?.status === "Draft" ? "selected" : ""}>Draft</option>
                  </select>
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:10px;">
                  <label class="sh-label">Product organization</label>
                  <div><label class="sh-label" style="font-weight:500;">Category</label><select id="shProdCat" class="sh-select">${DATA.categories.map((c) => `<option value="${esc(c.slug)}" ${ep?.category?.slug === c.slug ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
                  <div><label class="sh-label" style="font-weight:500;">Product type</label><input id="shProdType" class="sh-input" value="${esc(ep?.productType || "Devotional Wall Art Frame")}" /></div>
                  <div><label class="sh-label" style="font-weight:500;">Vendor</label><input class="sh-input" value="Uphariq" readonly /></div>
                  <div><label class="sh-label" style="font-weight:500;">Tags</label><input id="shProdTags" class="sh-input" value="${esc((ep?.tags || ["Uphariq"]).join(", "))}" /></div>
                  <label style="font-size:12.5px;display:flex;gap:7px;align-items:center;"><input type="checkbox" id="shProdBest" ${ep?.isBestSeller ? "checked" : ""} /> Best seller badge</label>
                </div>
                <div class="sh-card">
                  <label class="sh-label">Theme template</label>
                  <select class="sh-select">
                    <option>Default product</option>
                    <option>Religious &amp; Devotional Wall Art</option>
                    <option>Gaming Poster &amp; Wall Art</option>
                    <option>Family Crossword Frame</option>
                    <option>Birthday Calendar Frame</option>
                    <option>LOVE Photo Collage</option>
                  </select>
                </div>
              </div>
            </div>
          </form>`;
      } else {
        const list = DATA.products.filter((p) => !q || p.title.toLowerCase().includes(q) || (p.sku || "").toLowerCase().includes(q));
        mainHtml = `
          <div class="sh-topbar">
            <h1 class="sh-page-title">Products</h1>
            <div style="display:flex;gap:8px;">
              <button class="sh-btn" onclick="exportCatalogCsv()">Export</button>
              <button class="sh-btn sh-btn-dark" onclick="state.editingProdSlug=null;state.prodImgUpload='';shProductEditorOpen=true;render();">+ Add product</button>
            </div>
          </div>
          <div class="sh-kpi-strip" style="grid-template-columns:repeat(3,1fr);">
            <div class="sh-kpi-cell"><div class="sh-kpi-label">30 days · Average sell-through rate</div><div class="sh-kpi-val">0%</div></div>
            <div class="sh-kpi-cell"><div class="sh-kpi-label">Products tracked</div><div class="sh-kpi-val">${DATA.products.length} products</div></div>
            <div class="sh-kpi-cell"><div class="sh-kpi-label">Total inventory units</div><div class="sh-kpi-val">${DATA.products.reduce((s, p) => s + p.variants.reduce((vs, v) => vs + Number(v.stockQuantity || 0), 0), 0)}</div></div>
          </div>
          <div class="sh-card sh-card-flush">
            <div class="sh-filter-bar">
              <span class="sh-pill sh-pill-neutral">All (${DATA.products.length})</span>
              <input class="sh-filter-input" placeholder="Search and filter products..." value="${esc(window.shAdminSearchQuery)}" oninput="window.shAdminSearchQuery=this.value;render();" />
            </div>
            <div style="overflow-x:auto;">
              <table class="sh-table">
                <thead><tr><th>Product</th><th>Status</th><th>Inventory</th><th>Category</th><th>Product type</th><th>Vendor</th><th>Actions</th></tr></thead>
                <tbody>
                  ${list.map((p) => {
                    const tot = p.variants.reduce((s, v) => s + Number(v.stockQuantity || 0), 0);
                    const isDraft = String(p.status || "").toLowerCase() === "draft";
                    return `<tr>
                      <td><div style="display:flex;align-items:center;gap:10px;"><img class="sh-thumb" src="${esc(p.media?.[0]?.url || "./brand/hero-desktop.jpg")}" /><a href="javascript:void(0)" onclick="state.editingProdSlug='${esc(p.slug)}';shProductEditorOpen=true;render();" style="font-weight:600;color:#1a1a1a;">${esc(p.title.slice(0, 48))}</a></div></td>
                      <td><span class="sh-pill ${isDraft ? "sh-pill-draft" : "sh-pill-active"}">${isDraft ? "Draft" : "Active"}</span></td>
                      <td style="color:${tot === 0 ? "#c5280c" : "#303030"};">${tot} in stock for ${p.variants.length} variant${p.variants.length > 1 ? "s" : ""}</td>
                      <td>${esc(p.category?.name || "Prints")}</td>
                      <td>${esc(p.productType || "Wall Art Frame")}</td>
                      <td>Uphariq</td>
                      <td style="white-space:nowrap;"><button class="sh-btn" style="padding:3px 9px;font-size:11.5px;" onclick="state.editingProdSlug='${esc(p.slug)}';shProductEditorOpen=true;render();">Edit</button></td>
                    </tr>`;
                  }).join("")}
                </tbody>
              </table>
            </div>
          </div>`;
      }
    }

    // ─── 3. BLOG CMS WITH VISUAL WYSIWYG EDITOR (NO HTML TEXTAREA!) ───
    else if (tab === "blogs") {
      if (window.shBlogEditorOpen) {
        const eb = state.editingBlogSlug ? DATA.blogs.find((b) => b.slug === state.editingBlogSlug) : null;
        mainHtml = `
          <form onsubmit="saveShBlog(event)">
            <div class="sh-topbar">
              <div class="sh-page-title">
                <button type="button" class="sh-btn" onclick="shBlogEditorOpen=false;state.editingBlogSlug=null;render();">←</button>
                <span>${eb ? "Edit blog post" : "Add blog post"}</span>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="sh-btn" onclick="shBlogEditorOpen=false;state.editingBlogSlug=null;render();">Cancel</button>
                <button type="submit" class="sh-btn sh-btn-dark">Save post</button>
              </div>
            </div>
            <div class="sh-editor-grid">
              <div style="display:flex;flex-direction:column;gap:14px;">
                <div class="sh-card" style="display:flex;flex-direction:column;gap:12px;">
                  <div><label class="sh-label">Title</label><input required id="shBlogTitle" class="sh-input" placeholder="e.g. Best Vastu Wall Frames for Home Mandir" value="${esc(eb?.title || "")}" oninput="if(!state.editingBlogSlug){document.getElementById('shBlogSlug').value=this.value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}" /></div>
                  <div>
                    <label class="sh-label">Content (Visual Rich Text Editor — Zero HTML code)</label>
                    ${window.shVisualEditorHtml("shBlogRte", eb?.contentHtml || "<p>Write your article visually using headings, bold text, bullet points, quotes, and images...</p>", "Write your Uphariq Journal article here...", 320)}
                  </div>
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:8px;">
                  <label class="sh-label">Excerpt</label>
                  <input id="shBlogExcerpt" class="sh-input" placeholder="Short summary shown on the blog listing page" value="${esc(eb?.excerpt || "")}" />
                  <label class="sh-label">URL handle</label>
                  <input id="shBlogSlug" class="sh-input" value="${esc(eb?.slug || "")}" placeholder="article-url-handle" />
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:14px;">
                <div class="sh-card">
                  <label class="sh-label">Visibility</label>
                  <select id="shBlogStatus" class="sh-select">
                    <option value="Published" ${eb?.status !== "Draft" ? "selected" : ""}>Visible (Published)</option>
                    <option value="Draft" ${eb?.status === "Draft" ? "selected" : ""}>Hidden (Draft)</option>
                  </select>
                </div>
                <div class="sh-card" style="display:flex;flex-direction:column;gap:10px;">
                  <label class="sh-label">Featured image URL</label>
                  <input id="shBlogImg" class="sh-input" value="${esc(eb?.featuredImage || "")}" placeholder="https://..." />
                  <label class="sh-label">Category / Blog</label>
                  <input id="shBlogCat" class="sh-input" value="${esc(eb?.category || "News")}" />
                  <label class="sh-label">Theme template</label>
                  <select class="sh-select">
                    <option>SEO Buying Guide</option>
                    <option>Short News Article</option>
                    <option>Religious Wall Art Guide</option>
                  </select>
                </div>
              </div>
            </div>
          </form>`;
      } else {
        mainHtml = `
          <div class="sh-topbar">
            <h1 class="sh-page-title">Blog posts</h1>
            <button class="sh-btn sh-btn-dark" onclick="state.editingBlogSlug=null;shBlogEditorOpen=true;render();">+ Add blog post</button>
          </div>
          <div class="sh-card sh-card-flush">
            <table class="sh-table">
              <thead><tr><th>Title</th><th>Status</th><th>Blog</th><th>Reading time</th><th>Actions</th></tr></thead>
              <tbody>
                ${DATA.blogs.map((b) => `<tr>
                  <td><strong>${esc(b.title)}</strong></td>
                  <td><span class="sh-pill ${b.status === "Draft" ? "sh-pill-draft" : "sh-pill-active"}">${b.status === "Draft" ? "Draft" : "Visible"}</span></td>
                  <td>${esc(b.category)}</td>
                  <td>${b.readingTimeMin || 3} min read</td>
                  <td><button class="sh-btn" style="padding:3px 9px;font-size:11.5px;" onclick="state.editingBlogSlug='${esc(b.slug)}';shBlogEditorOpen=true;render();">Edit visually</button></td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>`;
      }
    }

    // ─── 4. COLLECTIONS (Exact Screenshot Table) ───
    else if (tab === "collections") {
      mainHtml = `
        <div class="sh-topbar">
          <h1 class="sh-page-title">Collections</h1>
          <button class="sh-btn sh-btn-dark" onclick="state.adminTab='products';shProductEditorOpen=true;render();">+ Add product</button>
        </div>
        <div class="sh-card sh-card-flush">
          <table class="sh-table">
            <thead><tr><th>Title</th><th>Products</th><th>Conditions</th><th>View</th></tr></thead>
            <tbody>
              ${DATA.collections.map((c) => `<tr>
                <td><div style="display:flex;align-items:center;gap:10px;"><img class="sh-thumb" src="${esc(c.heroImage || "./brand/hero-desktop.jpg")}" /><strong>${esc(c.title)}</strong></div></td>
                <td>${c.productSlugs.length}</td>
                <td style="color:#616161;">${c.slug === "all" ? "Price is greater than ₹0.00" : (c.collectionType || "Manual")}</td>
                <td><a href="#/collection/${esc(c.slug)}" class="sh-btn" style="padding:3px 9px;font-size:11.5px;">View ↗</a></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    }

    // ─── 5. INVENTORY (Exact Screenshot Columns) ───
    else if (tab === "inventory") {
      const rows = DATA.products.flatMap((p) => p.variants.map((v) => ({ p, v })));
      mainHtml = `
        <div class="sh-topbar">
          <h1 class="sh-page-title">Inventory</h1>
          <div style="display:flex;gap:8px;"><button class="sh-btn" onclick="exportCatalogCsv()">Export</button></div>
        </div>
        <div class="sh-card sh-card-flush">
          <table class="sh-table">
            <thead><tr><th>Product</th><th>SKU</th><th>Unavailable</th><th>Committed</th><th>Available</th><th>On hand</th><th>Incoming</th></tr></thead>
            <tbody>
              ${rows.slice(0, 40).map(({ p, v }) => `<tr>
                <td><div style="display:flex;align-items:center;gap:10px;"><img class="sh-thumb" src="${esc(p.media?.[0]?.url || "./brand/hero-desktop.jpg")}" /><div><strong>${esc(p.title.slice(0, 40))}</strong><div style="font-size:11px;color:#616161;">${esc(v.title)}</div></div></div></td>
                <td style="color:#616161;">${esc(v.sku || "No SKU")}</td>
                <td>0</td><td>0</td>
                <td><strong>${v.stockQuantity}</strong></td>
                <td>${v.stockQuantity}</td>
                <td>0</td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>`;
    }

    // ─── 6. ORDERS, DRAFTS, ABANDONED CHECKOUTS, PURCHASE ORDERS (Exact Empty States & Tables) ───
    else if (tab === "orders") {
      mainHtml = `
        <div class="sh-topbar"><h1 class="sh-page-title">Orders</h1><button class="sh-btn sh-btn-dark" onclick="state.adminTab='drafts';render();">Create order</button></div>
        <div class="sh-card">${allOrders.length ? `<table class="sh-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead><tbody>${allOrders.map((o) => `<tr><td><a href="#/order/${esc(o.orderNumber)}" style="font-weight:600;text-decoration:underline;">${esc(o.orderNumber)}</a></td><td>${esc(o.guestEmail)}</td><td><span class="sh-pill sh-pill-active">${esc(o.status)}</span></td><td><strong>₹${Number(o.grandTotal).toLocaleString("en-IN")}</strong></td></tr>`).join("")}</tbody></table>` : `<div class="sh-empty"><div class="sh-empty-icon">${window.ic ? window.ic("box", 28) : ""}</div><strong>Your orders will show here</strong><p style="font-size:13px;color:#616161;">This is where you'll fulfill orders, collect payments, and track order progress.</p><button class="sh-btn sh-btn-dark" onclick="state.adminTab='drafts';render();">Create order</button></div>`}</div>`;
    } else if (tab === "drafts") {
      mainHtml = `<div class="sh-topbar"><h1 class="sh-page-title">Drafts</h1></div><div class="sh-card"><div class="sh-empty"><div class="sh-empty-icon">${window.ic ? window.ic("orders", 28) : ""}</div><strong>Manually create orders and invoices</strong><p style="font-size:13px;color:#616161;">Use draft orders to take orders over WhatsApp or phone, email invoices, and collect payments.</p><button class="sh-btn sh-btn-dark" onclick="toast('Draft order creator ready in full PostgreSQL mode!')">Create draft order</button></div></div>`;
    } else if (tab === "abandoned") {
      const sample = [
        ["#47224775672033", "Oct 29 at 12:10 pm", "Sample Checkout 1", "India", "₹870.91"],
        ["#46756169777377", "Sep 28 at 1:11 pm", "Sample Checkout 2", "India", "₹870.91"],
        ["#46721225457889", "Sep 25 at 3:39 pm", "Sample Checkout 3", "India", "₹0.00"],
      ];
      mainHtml = `<div class="sh-topbar"><h1 class="sh-page-title">Abandoned checkouts</h1><span class="sh-pill sh-pill-neutral">Incomplete</span></div><div class="sh-card sh-card-flush"><table class="sh-table"><thead><tr><th>Checkout</th><th>Created</th><th>Customer</th><th>Region</th><th>Recovery status</th><th>Total</th></tr></thead><tbody>${sample.map(([c, d, n, r, t]) => `<tr><td><strong>${c}</strong></td><td>${d}</td><td>${n}</td><td>${r}</td><td><span class="sh-pill sh-pill-warn">Not recovered</span></td><td>${t}</td></tr>`).join("")}</tbody></table></div>`;
    } else if (tab === "po") {
      const ops = JSON.parse(localStorage.getItem(LS_OPS) || "null");
      mainHtml = `<div class="sh-topbar"><h1 class="sh-page-title">Purchase orders</h1><button class="sh-btn sh-btn-dark" onclick="toast('Purchase order workflow ready!')">Create purchase order</button></div><div class="sh-card">${ops?.pos?.length ? `<table class="sh-table"><thead><tr><th>PO #</th><th>Supplier</th><th>Status</th></tr></thead><tbody>${ops.pos.map((p) => `<tr><td>${p.num}</td><td>${p.supplier}</td><td><span class="sh-pill sh-pill-active">${p.status}</span></td></tr>`).join("")}</tbody></table>` : `<div class="sh-empty"><div class="sh-empty-icon">${window.ic ? window.ic("truck", 28) : ""}</div><strong>Manage your purchase orders</strong><p style="font-size:13px;color:#616161;">Track and receive inventory ordered from suppliers.</p><button class="sh-btn sh-btn-dark">Create purchase order</button></div>`}</div>`;
    } else if (tab === "customers") {
      mainHtml = `<div class="sh-topbar"><h1 class="sh-page-title">Customers</h1></div><div class="sh-card sh-card-flush"><table class="sh-table"><thead><tr><th>Customer</th><th>Segment</th><th>Orders</th><th>Amount spent</th></tr></thead><tbody>${(DATA.seedCustomers || []).map((c) => `<tr><td><strong>${esc(c.firstName)} ${esc(c.lastName || "")}</strong><div style="font-size:11px;color:#616161;">${esc(c.email)}</div></td><td><span class="sh-pill sh-pill-active">${esc(c.segment)}</span></td><td>${c.ordersCount}</td><td>₹${Number(c.totalSpent || 0).toLocaleString("en-IN")}</td></tr>`).join("")}</tbody></table></div>`;
    } else if (tab === "personalization") {
      mainHtml = `<div class="sh-topbar"><h1 class="sh-page-title">Personalisation Studio</h1><a href="#/customize" class="sh-btn sh-btn-dark">Open Live Builders</a></div>${typeof window.renderGhAdminPersonalization === "function" ? window.renderGhAdminPersonalization() : ""}`;
    } else if (tab === "homepage") {
      mainHtml = `
        <div class="sh-topbar"><h1 class="sh-page-title">Online Store · Theme Editor</h1><a href="#/" class="sh-btn">View live store</a></div>
        <div class="sh-editor-grid">
          <div class="sh-card" style="display:flex;flex-direction:column;gap:12px;">
            <div><label class="sh-label">Announcement bar</label><input id="shCmsAnn" class="sh-input" value="${esc(cms.announcement || DATA.sections?.[0]?.title || "")}" /></div>
            <div><label class="sh-label">Hero heading</label><input id="shCmsHero" class="sh-input" value="${esc(cms.heroTitle || DATA.sections?.[1]?.title || "")}" /></div>
            <div><label class="sh-label">Hero subtitle</label><textarea id="shCmsSub" rows="3" class="sh-input">${esc(cms.heroSubtitle || DATA.sections?.[1]?.subtitle || "")}</textarea></div>
            <button class="sh-btn sh-btn-dark" style="align-self:flex-start;" onclick="localStorage.setItem('${LS_CMS}',JSON.stringify({announcement:document.getElementById('shCmsAnn').value,heroTitle:document.getElementById('shCmsHero').value,heroSubtitle:document.getElementById('shCmsSub').value}));toast('Theme published live!');render();">Publish theme</button>
          </div>
          <div class="sh-card" style="padding:10px;"><iframe src="./#/" style="width:100%;height:460px;border:1px solid #e3e3e3;border-radius:8px;"></iframe></div>
        </div>`;
    } else if (tab === "integrations") {
      mainHtml = `
        <div class="sh-topbar"><h1 class="sh-page-title">Apps &amp; Sales Channels</h1></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px;">
          ${DATA.integrations.map((it) => {
            const conn = Boolean(savedIntg[it.key]?.connected);
            return `<div class="sh-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
              <div><div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:6px;"><strong style="font-size:13.5px;">${esc(it.name)}</strong><span class="sh-pill ${conn ? "sh-pill-active" : "sh-pill-neutral"}">${conn ? "Connected" : it.category}</span></div><p style="font-size:12px;color:#616161;">${esc(it.description)}</p></div>
              <button class="sh-btn ${conn ? "" : "sh-btn-dark"}" onclick="const st=JSON.parse(localStorage.getItem('${LS_INTG}')||'{}');st['${esc(it.key)}']={connected:!${conn},mode:'TEST'};localStorage.setItem('${LS_INTG}',JSON.stringify(st));toast('${esc(it.name)} updated');render();">${conn ? "Disconnect" : "Connect app"}</button>
            </div>`;
          }).join("")}
        </div>`;
    } else {
      mainHtml = `<div class="sh-topbar"><h1 class="sh-page-title">${esc(tab)}</h1></div><div class="sh-card"><p style="font-size:13px;color:#616161;">This module is connected to the live full-stack PostgreSQL backend in the Uphariq Commerce OS repository.</p></div>`;
    }

    if (window.Studio && window.Studio.sidebar) {
      return `<div class="sh-admin-shell">${window.Studio.sidebar(tab)}<div class="sh-main">${mainHtml}</div></div>`;
    }
    const ic = window.ic || (() => "");
    return `
      <div class="sh-admin-shell">
        <aside class="sh-sidebar">
          <div>
            <div class="sh-brand">
              <div style="display:flex;align-items:center;gap:8px;"><span class="sh-brand-mark">U</span><strong style="color:#fff;font-size:14px;">Uphariq</strong></div>
              <a href="#/" style="color:#b5b5b5;font-size:12px;" title="Open Online Store">${ic("external", 14)}</a>
            </div>
            <button class="sh-search-pill" onclick="state.adminTab='products';shProductEditorOpen=false;render();"><span>Search</span><kbd>Ctrl+K</kbd></button>
            <div class="sh-nav-group">
              ${navBtn("overview", ic("home", 15), "Home")}
              ${navBtn("orders", ic("orders", 15), "Orders")}
              ${tab === "orders" || tab === "drafts" || tab === "abandoned" ? `${navBtn("drafts", "", "Drafts", true)}${navBtn("abandoned", "", "Abandoned checkouts", true)}` : ""}
              ${navBtn("products", ic("tag", 15), "Products")}
              ${tab === "products" || tab === "collections" || tab === "inventory" || tab === "po" ? `${navBtn("collections", "", "Collections", true)}${navBtn("inventory", "", "Inventory", true)}${navBtn("po", "", "Purchase orders", true)}` : ""}
              ${navBtn("customers", ic("users", 15), "Customers")}
              ${navBtn("blogs", ic("fileText", 15), "Content (Blogs)")}
              ${navBtn("personalization", ic("gift", 15), "Personalisation")}
            </div>
            <div class="sh-nav-label">Sales channels</div>
            <div class="sh-nav-group">
              ${navBtn("homepage", ic("layout", 15), "Online Store")}
              ${navBtn("integrations", ic("grid", 15), "Apps &amp; Channels")}
            </div>
          </div>
          <div class="sh-store-foot">
            <span class="sh-avatar">UPH</span>
            <div style="min-width:0;"><div style="font-size:12.5px;font-weight:600;color:#fff;">Uphariq</div><div style="font-size:10.5px;color:#8c8c8c;">Commerce OS</div></div>
          </div>
        </aside>
        <div class="sh-main">${mainHtml}</div>
      </div>
      <div class="sh-sidekick-bar">
        <span class="sh-sidekick-dot">${ic("sparkles", 13)}</span>
        <span>Work with Uphariq AI</span>
        <button class="sh-btn" style="padding:3px 10px;border-radius:999px;font-size:11.5px;" onclick="state.aiOpen=true;render();">Ask</button>
      </div>`;
  };
})();
