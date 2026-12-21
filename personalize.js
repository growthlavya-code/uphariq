/* Uphariq Commerce OS — Interactive Personalization Engine & Operations Modules (GitHub Pages Live) */
(function () {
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
      ["/customize/crossword", "Up to 20 Names · Auto-Intersecting", "Family Crossword Photo Frame", "Type family names and preview intersecting wooden-style letter tiles with Lights-On / Lights-Off room preview.", "From ₹898"],
      ["/customize/birthday-calendar", "Private Photo · Leap-Year Validated", "Birthday & Special Date Calendar", "Upload a cherished photo, pick any month & year, and highlight the special date with a heart.", "From ₹798"],
      ["/customize/love-collage", "4-Photo Mask · Couples Gift", "LOVE 4-Photo Collage Frame", "Upload 4 photos inside L · O · V · E letter frames with couple names & custom anniversary quote.", "From ₹848"],
    ];
    return `
      <div class="container section">
        <p class="eyebrow">Uphariq Personalization Engine</p>
        <h1 class="editorial" style="font-size:42px;margin-bottom:10px;">Design Custom Framed Keepsakes Live</h1>
        <p style="color:#5b534b;max-width:680px;margin-bottom:30px;">Every customizer generates a live framed preview and queues a print-ready production snapshot for our Jodhpur studio. Customer photos remain private.</p>
        <div class="grid-3">
          ${items.map(([href, tag, title, desc, price]) => `
            <a href="#${href}" class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:18px;padding:24px;">
              <div>
                <span class="badge-save" style="display:inline-block;margin-bottom:10px;">${tag}</span>
                <h2 style="font-size:21px;margin-bottom:8px;">${title}</h2>
                <p style="font-size:13.5px;color:#5b534b;">${desc}</p>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:12px;">
                <strong>${price}</strong>
                <span style="font-size:12px;font-weight:700;color:var(--accent);">Launch Builder →</span>
              </div>
            </a>`).join("")}
        </div>
      </div>`;
  };

  window.renderGhCrosswordCustomizer = function () {
    const s = window.cwState;
    const layout = window.generateGhCrossword(s.names, 20);
    const maxD = Math.max(layout.rows, layout.cols, 6);
    const px = Math.max(18, Math.min(38, Math.floor(260 / maxD)));
    const price = s.size === "12x18" ? 1198 : 898;

    return `
      <div class="container section">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:22px;">
          <div>
            <p class="eyebrow">Personalization Studio · Up to 20 Names</p>
            <h1 class="editorial" style="font-size:38px;">Family Crossword Photo Frame Customizer</h1>
          </div>
          <div style="display:flex;gap:8px;">
            <a href="#/customize/birthday-calendar" class="pill-btn">Birthday Calendar →</a>
            <a href="#/customize/love-collage" class="pill-btn">LOVE Collage →</a>
          </div>
        </div>
        <div class="pdp-grid">
          <div style="background:${s.lightsOff ? "#121110" : "#f0eae1"};border-radius:24px;padding:28px;display:flex;flex-direction:column;align-items:center;gap:14px;">
            <div style="align-self:flex-end;">
              <button class="pill-btn" onclick="cwState.lightsOff=!cwState.lightsOff;render();">${s.lightsOff ? "☀ Lights On" : "🌙 Lights Off"}</button>
            </div>
            <div style="width:100%;max-width:380px;aspect-ratio:2/3;background:${s.bg};border:15px solid ${s.frame};border-radius:8px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:${s.lightsOff ? "0 0 55px rgba(212,176,140,.35)" : "0 20px 50px rgba(0,0,0,.2)"};">
              <div style="flex:1;display:flex;align-items:center;justify-content:center;">
                <div style="display:grid;grid-template-columns:repeat(${Math.max(1, layout.cols)},${px}px);gap:4px;">
                  ${Array.from({ length: layout.rows * layout.cols }).map((_, idx) => {
                    const r = Math.floor(idx / layout.cols), c = idx % layout.cols;
                    const t = layout.tiles.find((x) => x.row === r && x.col === c);
                    return t ? `<div style="width:${px}px;height:${px}px;background:${s.tile};color:${s.letter};border-radius:${s.radius}px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${Math.max(10, Math.floor(px * 0.56))}px;box-shadow:0 2px 4px rgba(0,0,0,.22);">${t.letter}</div>` : `<div></div>`;
                  }).join("")}
                </div>
              </div>
              <div style="text-align:center;color:${s.ink};padding-top:14px;">
                ${s.heart ? `<div style="color:#8c6239;font-size:14px;margin-bottom:4px;">— ♥ —</div>` : ""}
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
                <button class="btn-primary" style="padding:8px 16px;" onclick="const v=document.getElementById('cwNewName').value.toUpperCase().replace(/[^A-Z]/g,'');if(v.length>=2&&cwState.names.length<20){cwState.names.push(v);render();}">+ Add</button>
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
      <div class="container section">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:22px;">
          <div>
            <p class="eyebrow">Leap-Year Validated Calendar Frame</p>
            <h1 class="editorial" style="font-size:38px;">Birthday &amp; Special Date Calendar Customizer</h1>
          </div>
          <a href="#/customize/crossword" class="pill-btn">← Family Crossword</a>
        </div>
        <div class="pdp-grid">
          <div style="background:#f0eae1;border-radius:24px;padding:28px;display:flex;flex-direction:column;align-items:center;">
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
      <div class="container section">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:22px;">
          <div>
            <p class="eyebrow">4-Photo Mask Collage</p>
            <h1 class="editorial" style="font-size:38px;">LOVE 4-Photo Collage Frame Customizer</h1>
          </div>
          <a href="#/customize/crossword" class="pill-btn">← Family Crossword</a>
        </div>
        <div class="pdp-grid">
          <div style="background:#f0eae1;border-radius:24px;padding:28px;display:flex;justify-content:center;">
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
          <a href="#/customize" class="btn-primary" style="padding:8px 16px;font-size:12px;">Open Live Customizers ↗</a>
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
            ${ops.pos.map((p, i) => `<tr><td><strong>${p.num}</strong></td><td>${p.supplier}<div style="font-size:11px;color:#797068;">${p.item}</div></td><td>${p.status === "ORDERED" ? `<button class="pill-btn" onclick="receiveGhPo(${i})">Receive Stock</button>` : `<span style="color:var(--green);font-weight:700;">✓ Received</span>`}</td></tr>`).join("")}
          </tbody></table>
        </div>
        <div class="card">
          <p class="eyebrow" style="margin-bottom:2px;">WhatsApp / Phone / Corporate B2B</p>
          <h3 style="margin-bottom:12px;">Draft Orders &amp; Quotes</h3>
          <table class="data-table"><thead><tr><th>Draft #</th><th>Customer</th><th>Action</th></tr></thead><tbody>
            ${ops.drafts.map((d, i) => `<tr><td><strong>${d.num}</strong><div style="font-size:10px;color:var(--accent);">${d.channel}</div></td><td>${d.customer} · ₹${d.total}</td><td>${d.status === "DRAFT" ? `<button class="pill-btn" onclick="convertGhDraft(${i})">Convert to Order</button>` : `<span style="color:var(--green);font-weight:700;">✓ Confirmed</span>`}</td></tr>`).join("")}
          </tbody></table>
        </div>
      </div>`;
  };
})();
