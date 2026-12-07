(() => {
  "use strict";

  const DATA_URL = "data/loadouts.json";
  const TABS = ["loadout", "gear", "extras"];
  const TAB_LABEL = { loadout: "Wapens", gear: "Gear", extras: "Extra's" };
  const ATT_TYPES = ["optic", "muzzle", "laser", "grip", "mag", "stock"];
  const ATT_LABEL = { optic: "Optic", muzzle: "Muzzle", grip: "Grip", laser: "Light / Laser", mag: "Magazijn", stock: "Stock" };
  const META_KEYS = ["Gekocht", "Prijs", "Downgrade"];
  // where attachments go on a gun photo, as fractions of the photo (x, y, w, h).
  // A gun can override this in the JSON with "mounts" in photo pixels.
  const DEFAULT_MOUNTS = {
    optic: [0.36, -0.1, 0.14, 0.27], muzzle: [0.94, 0.165, 0.18, 0.16], laser: [0.725, 0.19, 0.16, 0.13],
    grip: [0.65, 0.32, 0.09, 0.19], mag: [0.44, 0.47, 0.08, 0.47], stock: [0, 0.19, 0.22, 0.38]
  };

  // ---------------------------------------------------------------------------
  // helpers
  // ---------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = (src) => (/^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : `data/${src}`);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const isStd = (a) => /standaard|standard/i.test(a.name || "");

  const ICONS = {
    rifle: '<path d="M4 26h70l4-4h30v8H96l-6 4v10h-8l-3-10H52l-6 14H34l4-14H18l-6 6H4z"/>',
    smg: '<path d="M14 24h62l4-4h20v8H84v6h-8l-4 14h-8l2-14H46l-6 10H30l4-10H14z"/>',
    sniper: '<path d="M2 28h78l4-3h34v6H96l-8 4v8h-6l-2-8H54l-8 12H36l5-12H20l-8 6H2z"/><rect x="48" y="16" width="30" height="8"/>',
    lmg: '<path d="M4 24h84l4-4h24v8h-18l-4 6v8h-8l-4-8H54l-4 6H36l4-6H16l-8 6H4z"/><rect x="50" y="34" width="20" height="16"/>',
    shotgun: '<path d="M4 26h80l4-3h28v7H90l-6 4v8h-8l-2-8H50l-8 12H32l5-12H4z"/>',
    pistol: '<path d="M30 16h64v12H62l-4 4-6 20H38l8-24H30z"/>',
    vest: '<path d="M38 6l10 8h24l10-8 12 10v40H26V16z"/><path d="M40 30h40M48 30v24M60 30v24M72 30v24"/>',
    helmet: '<path d="M24 42c0-18 16-30 36-30s36 12 36 30v6H24z"/><path d="M50 14h20v8H50z"/>',
    goggles: '<path d="M22 22h76v18c-10 6-20 6-28 0l-10-6-10 6c-8 6-18 6-28 0z"/>',
    mask: '<path d="M30 14h60v20c0 12-14 20-30 20S30 46 30 34z"/>',
    uniform: '<path d="M40 8l20 8 20-8 22 14-8 14-10-6v26H36V30l-10 6-8-14z"/>',
    holster: '<path d="M44 8h30l-4 38H48z"/><path d="M40 20h40M40 34h40"/>',
    optic: '<rect x="30" y="30" width="56" height="10" rx="2"/><path d="M62 30V14h22v16"/>',
    muzzle: '<rect x="16" y="22" width="88" height="16" rx="4"/><path d="M34 22v16M52 22v16M70 22v16M88 22v16"/>',
    grip: '<path d="M30 14h60v8H30z"/><path d="M48 22l6 30h12l-4-30"/>',
    laser: '<rect x="20" y="22" width="44" height="16" rx="3"/><path d="M64 30h46" stroke-dasharray="4 4"/>',
    mag: '<path d="M44 6h26l12 48H54z"/>',
    stock: '<path d="M20 20h60v20H30l-10 10z"/>',
    radio: '<rect x="44" y="18" width="32" height="38" rx="3"/><path d="M52 18V4"/>',
    grenade: '<rect x="46" y="18" width="28" height="34" rx="6"/><path d="M52 18v-8h16v8"/>',
    medic: '<rect x="30" y="14" width="60" height="36" rx="4"/><path d="M60 22v20M50 32h20"/>',
    battery: '<rect x="20" y="20" width="72" height="22" rx="3"/><path d="M92 26h8v10h-8"/>',
    charger: '<rect x="30" y="12" width="56" height="38" rx="4"/><path d="M86 30h14l6 10"/>',
    gas: '<path d="M46 16h28v38H46z"/><path d="M52 16v-6h16v6"/>',
    ammo: '<path d="M36 14h48l4 8v32H32V22z"/><circle cx="52" cy="38" r="4"/><circle cx="64" cy="38" r="4"/>',
    case: '<rect x="8" y="18" width="104" height="30" rx="4"/><path d="M48 18v-6h24v6"/>',
    tool: '<path d="M30 46l30-30 8 8-30 30zM66 14l10-8 8 8-8 10"/>',
    default: '<rect x="34" y="12" width="52" height="40"/>'
  };
  const icon = (type) => `<svg class="ico" viewBox="0 0 120 60">${ICONS[type] || ICONS.default}</svg>`;
  // photo with the icon as fallback, so a missing file shows the icon instead of a broken image
  const pic = (it) => it.image
    ? `<img src="${esc(url(it.image))}" alt="" loading="lazy" onerror="this.nextElementSibling.removeAttribute('hidden');this.remove()">${icon(it.type).replace("<svg ", "<svg hidden ")}`
    : icon(it.type);

  // ---------------------------------------------------------------------------
  // state
  // ---------------------------------------------------------------------------
  let data;
  const state = { p: 0, tab: "loadout", i: 0, slot: null, hover: null };
  const player = () => data.players[state.p];
  const list = (tab = state.tab) => player()[tab] || [];

  const EQUIP_KEY = "equip:v2";
  let equip = {};
  try { equip = JSON.parse(localStorage.getItem(EQUIP_KEY)) || {}; } catch { equip = {}; }
  const saveEquip = () => localStorage.setItem(EQUIP_KEY, JSON.stringify(equip));
  const kItem = (p, tab, i) => `${p.id}/${tab}/${i}`;
  const kAtt = (p, i, j) => `${p.id}/loadout/${i}/${j}`;
  const isOn = (p, tab, i) => { const k = kItem(p, tab, i); return k in equip ? equip[k] : p[tab][i].equipped !== false; };
  const isAttOn = (p, i, j) => { const k = kAtt(p, i, j); return k in equip ? equip[k] : p.loadout[i].attachments[j].equipped === true; };
  const attsOn = (p, i) => (p.loadout[i].attachments || []).map((a, j) => ({ a, j })).filter(({ j }) => isAttOn(p, i, j));
  function setAtt(p, i, j, on) {
    const atts = p.loadout[i].attachments;
    if (on) atts.forEach((a, k) => { if (k !== j && a.type === atts[j].type) equip[kAtt(p, i, k)] = false; });
    equip[kAtt(p, i, j)] = on;
    saveEquip();
  }
  const attTypes = (it) => {
    const atts = it.attachments || [];
    return [...ATT_TYPES, ...new Set(atts.map((a) => a.type).filter((t) => !ATT_TYPES.includes(t)))].filter((t) => atts.some((a) => a.type === t));
  };

  // ---------------------------------------------------------------------------
  // sound
  // ---------------------------------------------------------------------------
  let ac = null, sfx = localStorage.getItem("sfx") === "1";
  function beep(f = 880, d = 0.05, v = 0.035) {
    if (!sfx) return;
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(v, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  }
  const equipSfx = (on) => { beep(on ? 520 : 380, 0.06); setTimeout(() => beep(on ? 880 : 260, 0.08), 60); };

  // ---------------------------------------------------------------------------
  // profile (left)
  // ---------------------------------------------------------------------------
  function renderProfile() {
    const p = player();
    document.documentElement.style.setProperty("--accent", p.accent || "#c6ff3d");
    const counts = TABS.map((t) => {
      const items = p[t] || [];
      return { t, on: items.filter((_, i) => isOn(p, t, i)).length, n: items.length };
    });
    const stats = Object.entries(p.stats || {});
    const initials = (p.callsign || "?").trim().slice(0, 2);
    $("profile").innerHTML = `
      <div class="pf-top">
        <div class="pf-badge">${p.photo ? `<img src="${esc(url(p.photo))}" alt="" onerror="this.remove()">` : ""}<span>${esc(initials)}</span></div>
        <div class="pf-id">
          <div class="pf-role mono">${esc(p.role || "Operator")}</div>
          ${p.name ? `<div class="pf-name">${esc(p.name)}</div>` : ""}
        </div>
        <h1 class="pf-callsign">${esc(p.callsign)}</h1>
      </div>
      ${stats.length ? `<div class="pf-stats">${stats.map(([k, v]) => `<div class="pf-stat"><span class="mono">${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>` : ""}
      ${p.bio ? `<p class="pf-bio">${esc(p.bio)}</p>` : ""}
      <div class="pf-sum">
        <div class="sec-title mono">LOADOUT</div>
        ${counts.map((c) => `
          <button class="pf-row ${c.t === state.tab ? "on" : ""}" data-tab="${c.t}">
            <span>${TAB_LABEL[c.t]}</span>
            <span class="pf-meter"><i style="width:${c.n ? (c.on / c.n) * 100 : 0}%"></i></span>
            <span class="mono">${c.on}/${c.n}</span>
          </button>`).join("")}
      </div>
      <button class="reset mono" id="resetBtn">↺ Standaard loadout</button>`;
    $("profile").classList.remove("in"); void $("profile").offsetWidth; $("profile").classList.add("in");
  }

  function renderSquad() {
    const s = data.squad || {};
    $("squadName").textContent = s.name || "SQUAD";
    $("squadTag").textContent = s.tagline || "";
    document.title = `${s.name || "Squad"} · Loadout`;
    const logo = $("squadLogo");
    if (s.logo) logo.style.backgroundImage = `url("${url(s.logo)}")`;
    else logo.textContent = (s.name || "S").trim()[0];
    $("maxKey").textContent = Math.min(9, data.players.length);
  }

  function renderOperators() {
    $("operators").innerHTML = data.players.map((p, i) => `
      <button class="op-tab ${i === state.p ? "on" : ""}" data-i="${i}" style="--c:${esc(p.accent || "#c6ff3d")}">
        <span class="op-num mono">${i + 1}</span>
        <span class="op-call">${esc(p.callsign)}</span>
        <span class="op-role mono">${esc(p.role || "")}</span>
      </button>`).join("");
  }

  function renderTabs() {
    document.querySelectorAll("#tabs button").forEach((b) => {
      b.classList.toggle("on", b.dataset.tab === state.tab);
      b.dataset.count = (player()[b.dataset.tab] || []).length;
    });
  }

  // ---------------------------------------------------------------------------
  // gunsmith (centre, weapons tab)
  // ---------------------------------------------------------------------------
  const sizes = {};
  function photoSize(src, cb) {
    if (sizes[src] !== undefined) return sizes[src];
    sizes[src] = null;
    const im = new Image();
    im.onload = () => { sizes[src] = [im.naturalWidth, im.naturalHeight]; cb(); };
    im.onerror = () => { sizes[src] = false; cb(); };
    im.src = url(src);
    return null;
  }
  function mountsOf(gun, W, H) {
    const m = {};
    for (const t of Object.keys(DEFAULT_MOUNTS)) {
      const own = gun.mounts && gun.mounts[t];
      const d = DEFAULT_MOUNTS[t];
      m[t] = own || [d[0] * W, d[1] * H, d[2] * W, d[3] * H];
    }
    return m;
  }

  function stageSVG(p, i) {
    const gun = p.loadout[i];
    const src = gun.image;
    const size = src ? photoSize(src, () => { if (state.tab === "loadout" && state.i === i) renderStage(); }) : false;
    if (size === null) return `<div class="stage-wait"></div>`;
    if (!size) return `<div class="stage-empty">${icon(gun.type)}<span class="mono">Nog geen foto van dit wapen</span></div>`;
    const [W, H] = size, M = mountsOf(gun, W, H), u = W / 922;
    const on = attsOn(p, i), types = attTypes(gun);
    const light = on.find(({ a }) => a.type === "laser" && /light|lamp|flash/i.test(a.name));
    const vb = [-0.03 * W, -0.13 * W, 1.28 * W, H + 0.19 * W];

    const parts = on.filter(({ a }) => (a.figImage || a.image) && !isStd(a) && M[a.type])
      .sort((x, y) => (x.a.type === "laser") - (y.a.type === "laser"))
      .map(({ a }) => {
        const [x, y, w, h] = M[a.type];
        return `<image class="att-img" data-t="${a.type}" href="${esc(url(a.figImage || a.image))}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
      }).join("");
    let beam = "";
    if (light) {
      const [x, y, w, h] = M.laser, cy = y + h * 0.4, x0 = x + w * 0.97, x1 = vb[0] + vb[2], s = 0.085 * W;
      beam = `<path class="beam" d="M${x0} ${cy - h * 0.28} L${x1} ${cy - s} L${x1} ${cy + s} L${x0} ${cy + h * 0.28} Z"/>`;
    }
    const pins = types.filter((t) => M[t]).map((t) => {
      const [x, y, w, h] = M[t];
      const cur = on.find(({ a }) => a.type === t);
      const cls = [cur && !isStd(cur.a) ? "set" : "", state.slot === t ? "open" : "", state.hover === t ? "hover" : ""].join(" ");
      return `<g class="pin ${cls}" data-slot="${t}" transform="translate(${x + w / 2} ${y + h / 2}) scale(${u})">
        <circle r="26" class="pin-hit"/><circle r="15" class="pin-glow"/><circle r="8" class="pin-ring"/><circle r="3" class="pin-dot"/>
      </g>`;
    }).join("");
    return `
      <svg class="stage-svg" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid meet">
        <defs><linearGradient id="beamG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff8e0" stop-opacity=".45"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/></linearGradient></defs>
        ${beam}
        <image class="gun-img" href="${esc(url(src))}" x="0" y="0" width="${W}" height="${H}"/>
        ${parts}
        ${pins}
      </svg>`;
  }

  function renderStage() {
    const st = document.querySelector("#mainBody .stage");
    if (!st) return;
    const p = player(), it = list()[state.i];
    st.classList.toggle("off", !!it && !isOn(p, "loadout", state.i));
    st.innerHTML = it ? stageSVG(p, state.i) : "";
  }

  function slotBar(p, i) {
    const gun = p.loadout[i], types = attTypes(gun);
    if (!types.length) return `<div class="slots-empty mono">Geen attachments voor dit wapen.</div>`;
    const atts = gun.attachments;
    const bar = types.map((t) => {
      const cur = attsOn(p, i).find(({ a }) => a.type === t);
      return `<button class="gs-slot ${state.slot === t ? "open" : ""} ${cur ? "set" : ""}" data-slot="${t}">
        <span class="gs-type mono">${esc(ATT_LABEL[t] || t)}</span>
        <span class="gs-pic">${cur ? pic(cur.a) : ""}</span>
        <span class="gs-cur">${cur ? esc(cur.a.name) : "Geen"}</span>
      </button>`;
    }).join("");
    let opts = "";
    if (state.slot && types.includes(state.slot)) {
      const t = state.slot;
      const list_ = atts.map((a, j) => ({ a, j })).filter(({ a }) => a.type === t);
      const anyOn = list_.some(({ j }) => isAttOn(p, i, j));
      opts = `<div class="gs-opts">
        <div class="gs-opts-title mono">${esc(ATT_LABEL[t] || t)} kiezen</div>
        <div class="gs-opts-row">
          <button class="gs-opt ${anyOn ? "" : "on"}" data-none="${t}"><span class="gs-pic"><svg class="ico none" viewBox="0 0 120 60"><circle cx="60" cy="30" r="18"/><path d="M47 43l26-26"/></svg></span><span class="gs-name">Geen</span></button>
          ${list_.map(({ a, j }) => {
            const m = Object.entries(a.mods || {}).map(([k, v]) => `<span class="${v > 0 ? "up" : "down"}">${v > 0 ? "+" : ""}${esc(v)} ${esc(k)}</span>`).join("");
            return `<button class="gs-opt ${isAttOn(p, i, j) ? "on" : ""}" data-att="${j}">
              <span class="gs-pic">${pic(a)}</span>
              <span class="gs-name">${esc(a.name)}</span>
              ${m ? `<span class="gs-mods mono">${m}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
      </div>`;
    }
    return `<div class="gs-bar">${bar}</div>${opts}`;
  }

  // ---------------------------------------------------------------------------
  // centre
  // ---------------------------------------------------------------------------
  function renderMain(animate = true) {
    const p = player(), items = list(), el = $("mainBody");
    if (!items.length) { el.innerHTML = `<div class="empty mono">Nog niks in deze categorie.</div>`; return; }
    if (state.tab === "loadout") {
      el.innerHTML = `
        <div class="wstrip">${items.map((it, i) => `
          <div class="wcard ${i === state.i ? "sel" : ""} ${isOn(p, "loadout", i) ? "" : "off"}" data-i="${i}" style="--d:${i}">
            <div class="wcard-pic">${pic(it)}</div>
            <div class="wcard-txt"><span class="mono">${esc(it.slot || "")}</span><b>${esc(it.name)}</b></div>
            <button class="toggle ${isOn(p, "loadout", i) ? "on" : ""}" data-equip="${i}" aria-label="Equip"><i></i></button>
          </div>`).join("")}
        </div>
        <div class="stage"></div>
        <div class="gunsmith">${slotBar(p, state.i)}</div>`;
      renderStage();
    } else {
      el.innerHTML = `<div class="inv">${items.map((it, i) => {
        const on = isOn(p, state.tab, i);
        const price = it.details && it.details.Prijs;
        return `
          <div class="card ${i === state.i ? "sel" : ""} ${on ? "" : "off"}" data-i="${i}" style="--d:${i}">
            <div class="card-pic">${pic(it)}</div>
            <div class="card-txt">
              <span class="card-kind mono">${esc(it.slot || "")}</span>
              <b class="card-name">${esc(it.name)}</b>
              ${price ? `<span class="card-price mono">${esc(price)}</span>` : ""}
            </div>
            <button class="toggle ${on ? "on" : ""}" data-equip="${i}" aria-label="Equip"><i></i></button>
          </div>`;
      }).join("")}</div>`;
    }
    el.classList.toggle("still", !animate);
  }

  // ---------------------------------------------------------------------------
  // detail (right)
  // ---------------------------------------------------------------------------
  function statBars(it, mods) {
    return Object.entries(it.stats || {}).map(([k, v], n) => {
      const base = clamp(+v || 0, 0, 100), d = mods[k] || 0, tot = clamp(base + d, 0, 100);
      const lo = Math.min(base, tot), hi = Math.max(base, tot);
      return `<div class="stat" style="--d:${n}">
        <div class="stat-top"><span>${esc(k)}</span><span class="mono">${tot}${d ? ` <em class="${d > 0 ? "up" : "down"}">${d > 0 ? "+" : ""}${d}</em>` : ""}</span></div>
        <div class="bar"><i style="width:${lo}%"></i>${d ? `<b class="${d > 0 ? "up" : "down"}" style="left:${lo}%;width:${hi - lo}%"></b>` : ""}</div>
      </div>`;
    }).join("");
  }

  function renderDetail(animate = true) {
    const p = player(), it = list()[state.i], el = $("detail");
    if (!it) { el.innerHTML = `<div class="empty mono">Selecteer een item.</div>`; return; }
    const on = isOn(p, state.tab, state.i);
    const isGun = state.tab === "loadout";
    const mods = {};
    if (isGun && it.attachments) attsOn(p, state.i).forEach(({ a }) => Object.entries(a.mods || {}).forEach(([k, v]) => (mods[k] = (mods[k] || 0) + (+v || 0))));
    const details = Object.entries(it.details || {});
    const specs = details.filter(([k]) => !META_KEYS.includes(k));
    const meta = details.filter(([k]) => META_KEYS.includes(k));
    const fitted = isGun ? attsOn(p, state.i).filter(({ a }) => !isStd(a)) : [];
    el.innerHTML = `
      <div class="d-head">
        <div>
          <div class="d-kind mono">${esc(it.slot || "")}</div>
          <h2 class="d-name">${esc(it.name)}</h2>
          ${it.notes ? `<p class="d-notes">${esc(it.notes)}</p>` : ""}
        </div>
      </div>
      <button class="equip ${on ? "on" : ""}" data-equip="${state.i}">${on ? "✓ EQUIPPED" : "EQUIP"}</button>
      ${isGun ? "" : `<div class="d-pic">${pic(it)}</div>`}
      ${Object.keys(it.stats || {}).length ? `<div class="d-stats"><div class="sec-title mono">STATS</div>${statBars(it, mods)}</div>` : ""}
      ${fitted.length ? `<div class="d-fitted"><div class="sec-title mono">ATTACHMENTS</div>${fitted.map(({ a }) => `<div class="fit"><span class="mono">${esc(ATT_LABEL[a.type] || a.type)}</span><b>${esc(a.name)}</b></div>`).join("")}</div>` : ""}
      ${specs.length ? `
        <div class="specs">
          <div class="sec-title mono">SPECS</div>
          <div class="spec-list">${specs.map(([k, v], n) => `<div class="kv ${n >= 6 ? "more" : ""}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
          ${specs.length > 6 ? `<button class="more-btn mono" data-more>Alle specs (${specs.length})</button>` : ""}
        </div>` : ""}
      ${meta.length ? `<div class="d-meta">${meta.map(([k, v]) => `<div><span class="mono">${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>` : ""}`;
    el.classList.toggle("off", !on);
    if (animate) { el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
  }

  // ---------------------------------------------------------------------------
  // actions
  // ---------------------------------------------------------------------------
  function renderAll() { renderOperators(); renderProfile(); renderTabs(); renderMain(); renderDetail(); }
  function selectPlayer(i) {
    if (i < 0 || i >= data.players.length || i === state.p) return;
    Object.assign(state, { p: i, i: 0, slot: null, hover: null });
    beep(520, 0.07);
    history.replaceState(null, "", `#${player().id || i}`);
    renderAll();
  }
  function selectTab(t) {
    if (!TABS.includes(t) || t === state.tab) return;
    Object.assign(state, { tab: t, i: 0, slot: null, hover: null }); beep(700);
    renderTabs(); renderProfile(); renderMain(); renderDetail();
  }
  function selectItem(i) {
    const n = list().length; if (!n) return;
    i = (i + n) % n;
    if (i === state.i) return;
    Object.assign(state, { i, slot: null, hover: null }); beep(1100, 0.03);
    renderMain(false); renderDetail();
  }
  function refresh() { renderMain(false); renderDetail(false); renderProfile(); }
  function toggleEquip(i) {
    const p = player(), on = !isOn(p, state.tab, i);
    equip[kItem(p, state.tab, i)] = on; saveEquip(); equipSfx(on);
    state.i = i; refresh();
  }
  function openSlot(t) { state.slot = state.slot === t ? null : t; beep(760, 0.03); renderMain(false); }

  // events
  $("operators").addEventListener("click", (e) => { const b = e.target.closest(".op-tab"); if (b) selectPlayer(+b.dataset.i); });
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) selectTab(b.dataset.tab); });
  $("profile").addEventListener("click", (e) => {
    const r = e.target.closest("[data-tab]"); if (r) { selectTab(r.dataset.tab); return; }
    if (e.target.closest("#resetBtn")) {
      const pre = player().id + "/";
      Object.keys(equip).forEach((k) => { if (k.startsWith(pre)) delete equip[k]; });
      saveEquip(); equipSfx(true); refresh();
    }
  });
  $("mainBody").addEventListener("click", (e) => {
    const p = player();
    const t = e.target.closest("[data-equip]"); if (t) { toggleEquip(+t.dataset.equip); return; }
    const s = e.target.closest("[data-slot]"); if (s) { openSlot(s.dataset.slot); return; }
    const a = e.target.closest("[data-att]");
    if (a) { const j = +a.dataset.att; const on = !isAttOn(p, state.i, j); setAtt(p, state.i, j, on); equipSfx(on); refresh(); return; }
    const none = e.target.closest("[data-none]");
    if (none) { (p.loadout[state.i].attachments || []).forEach((x, j) => { if (x.type === none.dataset.none) equip[kAtt(p, state.i, j)] = false; }); saveEquip(); equipSfx(false); refresh(); return; }
    const c = e.target.closest("[data-i]"); if (c) selectItem(+c.dataset.i);
  });
  // hovering a slot card lights up its pin on the gun
  $("mainBody").addEventListener("mouseover", (e) => {
    const s = e.target.closest(".gs-slot"), t = s ? s.dataset.slot : null;
    if (t === state.hover) return;
    state.hover = t;
    document.querySelectorAll("#mainBody .pin").forEach((g) => g.classList.toggle("hover", g.dataset.slot === t));
  });
  $("detail").addEventListener("click", (e) => {
    const eq = e.target.closest("[data-equip]"); if (eq) { toggleEquip(+eq.dataset.equip); return; }
    const more = e.target.closest("[data-more]");
    if (more) { const sp = more.closest(".specs"); sp.classList.toggle("all"); more.textContent = sp.classList.contains("all") ? "Minder specs" : `Alle specs (${sp.querySelectorAll(".kv").length})`; }
  });
  $("sfxBtn").addEventListener("click", () => {
    sfx = !sfx; localStorage.setItem("sfx", sfx ? "1" : "0");
    $("sfxBtn").textContent = sfx ? "SFX AAN" : "SFX UIT"; $("sfxBtn").classList.toggle("on", sfx); beep(900);
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !data) return;
    const k = e.key.toLowerCase();
    if (/^[1-9]$/.test(e.key)) selectPlayer(+e.key - 1);
    else if (k === "q") selectTab(TABS[(TABS.indexOf(state.tab) + 2) % 3]);
    else if (k === "e") selectTab(TABS[(TABS.indexOf(state.tab) + 1) % 3]);
    else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); selectItem(state.i + 1); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); selectItem(state.i - 1); }
    else if (e.key === " ") { e.preventDefault(); if (list().length) toggleEquip(state.i); }
    else if (e.key === "Escape" && state.slot) openSlot(state.slot);
  });

  // ---------------------------------------------------------------------------
  // boot
  // ---------------------------------------------------------------------------
  fetch(DATA_URL, { cache: "no-store" })
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then((d) => {
      data = d;
      const h = data.players.findIndex((p) => p.id === location.hash.slice(1));
      state.p = h >= 0 ? h : 0;
      $("sfxBtn").textContent = sfx ? "SFX AAN" : "SFX UIT"; $("sfxBtn").classList.toggle("on", sfx);
      renderSquad(); renderAll();
    })
    .catch((err) => {
      console.error(err);
      $("squadName").textContent = "DATA FOUT";
      $("detail").innerHTML = `<p class="error mono">Kon ${DATA_URL} niet laden (${esc(err.message)}). Check of het JSON-bestand geldig is.</p>`;
    });
})();
