(() => {
  "use strict";

  const DATA_URL = "data/loadouts.json";
  const TABS = ["loadout", "gear", "extras"];
  const ATT_TYPES = ["optic", "muzzle", "grip", "laser", "mag", "stock"];
  const ATT_LABEL = { optic: "Optic", muzzle: "Muzzle", grip: "Grip", laser: "Light / Laser", mag: "Magazijn", stock: "Stock" };
  const LONG_GUNS = ["rifle", "smg", "sniper", "lmg", "shotgun"];
  const OFF_BODY = ["battery", "charger", "gas", "ammo", "case", "tool"];
  const META_KEYS = ["Gekocht", "Prijs", "Downgrade"];

  // ---------------------------------------------------------------------------
  // small helpers
  // ---------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const url = (src) => (/^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : `data/${src}`);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // line icons, used when an item has no photo (or the photo is missing)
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
  const state = { p: 0, tab: "loadout", i: 0, openAtt: null };
  const player = () => data.players[state.p];
  const list = (tab = state.tab) => player()[tab] || [];

  // equip state per browser; the JSON gives the defaults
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
  const heldGun = (p) => (p.loadout || []).findIndex((it, i) => LONG_GUNS.includes(it.type) && isOn(p, "loadout", i));
  const worn = (p, type) => TABS.flatMap((tab) => (p[tab] || []).map((it, i) => ({ it, tab, i })))
    .find(({ it, tab, i }) => it.type === type && isOn(p, tab, i));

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
  // the operator figure
  // Everything is placed in a 200 x 420 box. The gun is drawn in its own
  // coordinates (x along the barrel, y down = grip side) and rotated into the hands.
  // ---------------------------------------------------------------------------
  const GUN = { x: 98, y: 150, rot: 138 };
  const gunToFig = (lx, ly) => {
    const c = Math.cos(GUN.rot * Math.PI / 180), s = Math.sin(GUN.rot * Math.PI / 180);
    return [GUN.x + lx * c + ly * s, GUN.y + lx * s - ly * c];
  };
  // where photos go on the figure (figure coords), and attachment photos on the gun (gun coords)
  const PHOTO_BOX = {
    helmet: [77.5, 18.5, 45, 25],
    goggles: [84, 36.6, 32, 12.9],
    vest: [64, 68, 72, 104],
    holster: [116, 208, 22, 62]
  };
  const GUN_PHOTO = [-80, -13, 160, 55];
  const ATT_BOX = {
    optic: [-31, -21, 30, 16], muzzle: [71, -5.6, 36, 11], laser: [36, -14.5, 28, 11.6],
    grip: [18, 4, 20, 22], mag: [-18, 6, 26, 44], stock: [-86, -12, 34, 26]
  };
  // focus points for the selection ring
  const FOCUS = {
    helmet: [100, 27], goggles: [100, 43], vest: [100, 112], uniform: [62, 104], holster: [127, 238],
    pistol: [127, 222], radio: [72, 98], grenade: [74, 206], medic: [112, 246], boots: [100, 404],
    gun: gunToFig(-20, 0), back: [128, 78]
  };
  const ATT_FOCUS = { optic: [-16, -13], muzzle: [89, 0], laser: [50, -9], grip: [28, 15], mag: [-5, 28], stock: [-68, 0] };
  // where the hands hold the gun (gun coords): pistol grip and handguard
  const HAND_GRIP = [-33, 17], HAND_FORE = [20, 4];

  const box = (b, href, cls = "") => `<image class="photo ${cls}" href="${esc(url(href))}" x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" preserveAspectRatio="xMidYMid meet"/>`;

  function figureSVG(p) {
    const has = (type) => worn(p, type);
    const photoOf = (type) => { const w = has(type); return w && (w.it.figImage || w.it.image); };
    const gi = heldGun(p), gun = gi >= 0 ? p.loadout[gi] : null;
    const gunPhoto = gun && (gun.figImage || gun.image);
    const atts = gun ? attsOn(p, gi) : [];
    const isStd = (a) => /standaard|standard/i.test(a.name);
    const light = atts.some(({ a }) => a.type === "laser" && /light|lamp|flash/i.test(a.name));

    // drawn stand-ins for gear without a photo: dark, quiet, no neon
    const drawn = {
      helmet: '<path class="kit" d="M82 40 C80 24 89 15 100 15 C111 15 120 24 118 40 L115 41 L113 34 L87 34 L85 41 Z"/><rect class="kit" x="95" y="16" width="10" height="6" rx="1"/>',
      goggles: '<path class="kit-dark" d="M85 37 h30 v8 q-5 4 -11 0 l-4 -2.5 l-4 2.5 q-6 4 -11 0 Z"/>',
      vest: '<path class="kit" d="M78 64 L88 64 L90 76 L110 76 L112 64 L122 64 L128 80 L130 160 Q100 166 70 160 L72 80 Z"/><path class="kit-dark" d="M66 118 L72 116 L71 160 L66 158 Z M134 118 L128 116 L129 160 L134 158 Z"/><g class="kit-line"><path d="M74 100 h52"/></g><rect class="kit" x="76" y="128" width="14" height="26" rx="2"/><rect class="kit" x="93" y="128" width="14" height="26" rx="2"/><rect class="kit" x="110" y="128" width="14" height="26" rx="2"/>',
      holster: '<path class="kit-dark" d="M118 196 L132 196 L131 214 L119 214 Z"/><path class="kit" d="M116 212 L136 212 L134 268 L119 268 Z"/><path class="kit-line" d="M116 226 h20 M117 250 h18"/>',
      pistolHip: '<path class="kit" d="M120 198 L132 198 L131 228 L121 228 Z"/>',
      radio: '<rect class="kit" x="66" y="86" width="10" height="24" rx="2"/><path class="kit-line" d="M69 86 V72"/>',
      grenade: '<rect class="kit" x="66" y="198" width="12" height="18" rx="3"/>',
      medic: '<rect class="kit" x="104" y="234" width="16" height="22" rx="2"/>'
    };
    const gear = (type, extra = "") => {
      if (!has(type)) return "";
      const ph = photoOf(type);
      if (ph && PHOTO_BOX[type]) return `<g class="part" data-part="${type}">${box(PHOTO_BOX[type], ph)}<g class="fallback" hidden>${drawn[type] || ""}</g>${extra}</g>`;
      return `<g class="part" data-part="${type}">${drawn[type] || ""}${extra}</g>`;
    };

    // hands on the gun when one is held, otherwise relaxed at the sides
    const fore = gun ? gunToFig(...HAND_FORE) : [60, 192], grip = gun ? gunToFig(...HAND_GRIP) : [140, 192];
    const arm = (sx, sy, h, side) => {
      // elbow: pushed outwards from the line shoulder-hand
      const mx = (sx + h[0]) / 2, my = (sy + h[1]) / 2;
      const ex = mx + side * (gun ? Math.max(6, 22 - Math.abs(h[0] - sx) * .4) : 3), ey = my + 4;
      const d = `M${sx} ${sy} L${ex.toFixed(1)} ${ey.toFixed(1)} L${h[0].toFixed(1)} ${h[1].toFixed(1)}`;
      return `<g class="body arm-g"><path d="${d}" class="limb arm-o"/><path d="${d}" class="limb arm"/></g>`;
    };
    const gunSVG = !gun ? "" : `
      <g class="part gun" data-part="gun" transform="translate(${GUN.x} ${GUN.y}) rotate(${GUN.rot}) scale(1 -1)">
        ${gunPhoto ? box(GUN_PHOTO, gunPhoto, "gun-photo") : ""}
        <g class="gun-drawn ${gunPhoto ? "fallback" : ""}" ${gunPhoto ? "hidden" : ""}>
          <path d="M-78 -6 L-54 -8 L-54 6 L-74 10 Z"/><path d="M-54 -7 L2 -7 L2 7 L-54 7 Z"/>
          <path d="M-38 7 L-30 7 L-34 22 L-42 20 Z"/><path d="M-16 7 L-6 7 L-2 30 L-12 32 Z"/>
          <path d="M2 -6 L54 -6 L54 6 L2 6 Z"/><path d="M54 -2 L76 -2 L76 2 L54 2 Z"/>
        </g>
        ${light ? '<path class="light-cone" d="M64 -11 L150 -34 L150 14 L64 -6 Z"/>' : ""}
        ${atts.filter(({ a }) => !(gunPhoto && !a.image) && !isStd(a)).map(({ a }) => {
          const b = ATT_BOX[a.type]; if (!b) return "";
          const ph = a.figImage || a.image;
          return `<g class="part att" data-part="att-${a.type}">${ph ? box(b, ph) : `<rect class="kit" x="${b[0]}" y="${b[1] + b[3] / 4}" width="${b[2]}" height="${b[3] / 2}" rx="2"/>`}</g>`;
        }).join("")}
      </g>`;

    return `
<svg viewBox="0 0 200 420" class="op-svg" aria-hidden="true">
  <defs>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a332f"/><stop offset="1" stop-color="#151b18"/></linearGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbe6" stop-opacity=".5"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></linearGradient>
  </defs>
  <ellipse class="shadow" cx="100" cy="404" rx="54" ry="5"/>
  <g class="body">
    <path d="M69 198 C66 240 70 270 74 300 C75 322 76 352 78 382 L96 382 C96 352 96 322 96 300 C97 270 99 240 100 212 Z"/>
    <path d="M131 198 C134 240 130 270 126 300 C125 322 124 352 122 382 L104 382 C104 352 104 322 104 300 C103 270 101 240 100 212 Z"/>
    <path d="M77 376 L97 376 L98 397 Q98 401 94 401 L70 401 Q65 401 67 395 L75 386 Z"/>
    <path d="M123 376 L103 376 L102 397 Q102 401 106 401 L130 401 Q135 401 133 395 L125 386 Z"/>
    <path d="M90 60 C80 61 67 63 61 71 C57 77 57 88 60 100 L66 150 C67 166 66 182 68 204 L132 204 C134 182 133 166 134 150 L140 100 C143 88 143 77 139 71 C133 63 120 61 110 60 Z"/>
    <path d="M93 48 L107 48 L108 64 L92 64 Z"/>
    <ellipse cx="100" cy="37" rx="13.5" ry="17"/>
  </g>
  <path class="belt" d="M67 186 L133 186 L133 197 L67 197 Z"/><rect class="buckle" x="95" y="187.5" width="10" height="8" rx="1"/>
  ${gear("vest")}
  ${has("holster") ? gear("holster") : (has("pistol") ? `<g class="part" data-part="pistol">${drawn.pistolHip}</g>` : "")}
  ${gear("radio")}${gear("grenade")}${gear("medic")}
  ${arm(66, 78, fore, -1)}
  ${gear("helmet")}${gear("goggles")}
  ${gunSVG}
  ${arm(134, 78, grip, 1)}
  <g class="body hands"><ellipse cx="${fore[0].toFixed(1)}" cy="${fore[1].toFixed(1)}" rx="5.5" ry="5"/><ellipse cx="${grip[0].toFixed(1)}" cy="${grip[1].toFixed(1)}" rx="5.5" ry="5"/></g>
  <g id="focus"></g>
</svg>`;
  }

  // selection ring on the figure for the item that is selected or hovered
  function focusPoint(p, tab, i, att) {
    const it = p[tab][i];
    if (att != null) { const [lx, ly] = ATT_FOCUS[p.loadout[i].attachments[att].type] || [0, 0]; return heldGun(p) === i ? gunToFig(lx, ly) : null; }
    if (!isOn(p, tab, i)) return null;
    if (Array.isArray(it.anchor)) return [it.anchor[0] * 200, it.anchor[1] * 420];
    if (LONG_GUNS.includes(it.type)) return heldGun(p) === i ? FOCUS.gun : FOCUS.back;
    if (it.type === "pistol" && worn(p, "holster")) return FOCUS.holster;
    if (OFF_BODY.includes(it.type)) return null;
    return FOCUS[it.type] || null;
  }
  function drawFocus(pt, hover = false) {
    const g = document.querySelector("#figure #focus");
    if (!g) return;
    g.innerHTML = pt ? `<g class="focus ${hover ? "hover" : ""}" transform="translate(${pt[0].toFixed(1)} ${pt[1].toFixed(1)})">
      <circle r="13" class="focus-glow"/><circle r="7" class="focus-ring"/><circle r="1.8" class="focus-dot"/></g>` : "";
  }
  const focusSelected = () => drawFocus(list().length ? focusPoint(player(), state.tab, state.i) : null);

  function renderFigure(animate) {
    const fig = $("figure");
    const p = player();
    fig.innerHTML = p.figure ? `<img class="figure-photo" src="${esc(url(p.figure))}" alt=""><svg viewBox="0 0 200 420" class="op-svg overlay"><g id="focus"></g></svg>` : figureSVG(p);
    fig.querySelectorAll("image.photo").forEach((im) => im.addEventListener("error", () => {
      const fb = im.parentNode.querySelector(".fallback"); if (fb) fb.removeAttribute("hidden"); im.remove();
    }));
    if (animate) { fig.classList.remove("in"); void fig.offsetWidth; fig.classList.add("in"); }
    focusSelected();
  }

  // ---------------------------------------------------------------------------
  // render: top bar, operator header and stats
  // ---------------------------------------------------------------------------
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

  function renderOpHead() {
    const p = player();
    document.documentElement.style.setProperty("--accent", p.accent || "#c6ff3d");
    $("opHead").innerHTML = `
      <div class="op-role-line mono">${esc(p.role || "Operator")}</div>
      <h1 class="op-callsign">${esc(p.callsign)}</h1>
      ${p.name ? `<div class="op-name">${esc(p.name)}</div>` : ""}`;
    $("opHead").classList.remove("in"); void $("opHead").offsetWidth; $("opHead").classList.add("in");
    const stats = Object.entries(p.stats || {});
    $("opStats").innerHTML = stats.map(([k, v]) => `<div class="chip"><span class="mono">${esc(k)}</span><b>${esc(v)}</b></div>`).join("")
      + (p.bio ? `<p class="bio">${esc(p.bio)}</p>` : "");
  }

  // ---------------------------------------------------------------------------
  // render: slot list
  // ---------------------------------------------------------------------------
  function renderTabs() {
    document.querySelectorAll("#tabs button").forEach((b) => {
      const n = (player()[b.dataset.tab] || []).length;
      b.classList.toggle("on", b.dataset.tab === state.tab);
      b.dataset.count = n;
    });
  }

  function renderSlots(animate = true) {
    const p = player(), items = list();
    $("slotList").classList.toggle("still", !animate);
    $("slotList").innerHTML = items.length ? items.map((it, i) => {
      const on = isOn(p, state.tab, i);
      const total = (it.attachments || []).length;
      const n = state.tab === "loadout" && total ? attsOn(p, i).length : 0;
      return `
        <li class="slot ${i === state.i ? "sel" : ""} ${on ? "" : "off"}" data-i="${i}" style="--d:${i}">
          <div class="slot-pic">${pic(it)}</div>
          <div class="slot-txt">
            <div class="slot-kind mono">${esc(it.slot || "")}</div>
            <div class="slot-name">${esc(it.name)}</div>
            ${total ? `<div class="slot-sub mono">${n}/${total} attachments</div>` : ""}
          </div>
          <button class="toggle ${on ? "on" : ""}" data-equip="${i}" title="${on ? "Unequip" : "Equip"}" aria-label="${on ? "Unequip" : "Equip"}"><i></i></button>
        </li>`;
    }).join("") : `<li class="empty mono">Nog niks in deze categorie.</li>`;
  }

  // ---------------------------------------------------------------------------
  // render: detail panel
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
    const atts = state.tab === "loadout" ? (it.attachments || []) : [];
    const mods = {};
    if (atts.length) attsOn(p, state.i).forEach(({ a }) => Object.entries(a.mods || {}).forEach(([k, v]) => (mods[k] = (mods[k] || 0) + (+v || 0))));
    const details = Object.entries(it.details || {});
    const specs = details.filter(([k]) => !META_KEYS.includes(k));
    const meta = details.filter(([k]) => META_KEYS.includes(k));
    const types = [...ATT_TYPES, ...new Set(atts.map((a) => a.type).filter((t) => !ATT_TYPES.includes(t)))]
      .filter((t) => atts.some((a) => a.type === t));

    el.innerHTML = `
      <div class="d-head">
        <div>
          <div class="d-kind mono">${esc(it.slot || "")}</div>
          <h2 class="d-name">${esc(it.name)}</h2>
        </div>
        <button class="equip ${on ? "on" : ""}" data-equip="${state.i}">${on ? "EQUIPPED" : "EQUIP"}</button>
      </div>
      <div class="d-pic">${pic(it)}</div>
      ${it.notes ? `<p class="d-notes">${esc(it.notes)}</p>` : ""}
      ${Object.keys(it.stats || {}).length ? `<div class="d-stats">${statBars(it, mods)}</div>` : ""}
      ${types.length ? `
        <div class="gunsmith">
          <div class="sec-title mono">GUNSMITH</div>
          ${types.map((t) => {
            const opts = atts.map((a, j) => ({ a, j })).filter(({ a }) => a.type === t);
            const cur = opts.find(({ j }) => isAttOn(p, state.i, j));
            const open = state.openAtt === t;
            return `
              <div class="gs-row ${open ? "open" : ""} ${cur ? "set" : ""}">
                <button class="gs-head" data-gs="${t}">
                  <span class="gs-type mono">${esc(ATT_LABEL[t] || t)}</span>
                  <span class="gs-cur">${cur ? esc(cur.a.name) : "Geen"}</span>
                  <span class="gs-arrow">${open ? "−" : "+"}</span>
                </button>
                ${open ? `<div class="gs-opts">
                  <button class="gs-opt ${cur ? "" : "on"}" data-none="${t}"><span class="gs-pic"></span><span class="gs-name">Geen</span></button>
                  ${opts.map(({ a, j }) => {
                    const sel = isAttOn(p, state.i, j);
                    const m = Object.entries(a.mods || {}).map(([k, v]) => `<span class="${v > 0 ? "up" : "down"}">${v > 0 ? "+" : ""}${esc(v)} ${esc(k)}</span>`).join("");
                    return `<button class="gs-opt ${sel ? "on" : ""}" data-att="${j}">
                      <span class="gs-pic">${pic(a)}</span>
                      <span class="gs-name">${esc(a.name)}${m ? `<span class="gs-mods mono">${m}</span>` : ""}</span>
                    </button>`;
                  }).join("")}
                </div>` : ""}
              </div>`;
          }).join("")}
        </div>` : ""}
      ${specs.length ? `
        <div class="specs">
          <div class="sec-title mono">SPECS</div>
          <div class="spec-grid">${specs.map(([k, v], n) => `<div class="kv ${n >= 6 ? "more" : ""}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
          ${specs.length > 6 ? `<button class="more-btn mono" data-more>Alle specs (${specs.length})</button>` : ""}
        </div>` : ""}
      ${meta.length ? `<div class="d-meta mono">${meta.map(([k, v]) => `${esc(k)} <b>${esc(v)}</b>`).join("<i>·</i>")}</div>` : ""}`;
    el.classList.toggle("off", !on);
    if (animate) { el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
  }

  // ---------------------------------------------------------------------------
  // actions
  // ---------------------------------------------------------------------------
  function renderAll() {
    renderOperators(); renderOpHead(); renderTabs(); renderSlots(); renderDetail(); renderFigure(true);
  }
  function selectPlayer(i) {
    if (i < 0 || i >= data.players.length || i === state.p) return;
    Object.assign(state, { p: i, i: 0, openAtt: null });
    beep(520, 0.07);
    history.replaceState(null, "", `#${player().id || i}`);
    renderAll();
  }
  function selectTab(t) {
    if (!TABS.includes(t)) return;
    Object.assign(state, { tab: t, i: 0, openAtt: null }); beep(700);
    renderTabs(); renderSlots(); renderDetail(); focusSelected();
  }
  function selectItem(i) {
    const n = list().length; if (!n) return;
    i = (i + n) % n;
    if (i === state.i) return;
    Object.assign(state, { i, openAtt: null }); beep(1100, 0.03);
    renderSlots(false); renderDetail(); focusSelected();
  }
  function afterEquip() { renderSlots(false); renderDetail(false); renderFigure(false); }
  function toggleEquip(i) {
    const p = player(), on = !isOn(p, state.tab, i);
    equip[kItem(p, state.tab, i)] = on; saveEquip(); equipSfx(on);
    state.i = i; afterEquip();
  }

  // events
  $("operators").addEventListener("click", (e) => { const b = e.target.closest(".op-tab"); if (b) selectPlayer(+b.dataset.i); });
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) selectTab(b.dataset.tab); });
  $("slotList").addEventListener("click", (e) => {
    const t = e.target.closest("[data-equip]"); if (t) { toggleEquip(+t.dataset.equip); return; }
    const s = e.target.closest(".slot"); if (s) selectItem(+s.dataset.i);
  });
  $("slotList").addEventListener("mouseover", (e) => {
    const s = e.target.closest(".slot"); if (!s) return;
    drawFocus(focusPoint(player(), state.tab, +s.dataset.i), +s.dataset.i !== state.i);
  });
  $("slotList").addEventListener("mouseleave", focusSelected);
  $("detail").addEventListener("click", (e) => {
    const p = player();
    const eq = e.target.closest("[data-equip]"); if (eq) { toggleEquip(+eq.dataset.equip); return; }
    const gs = e.target.closest("[data-gs]");
    if (gs) { state.openAtt = state.openAtt === gs.dataset.gs ? null : gs.dataset.gs; beep(760, 0.03); renderDetail(false); return; }
    const a = e.target.closest("[data-att]");
    if (a) { const j = +a.dataset.att; const on = !isAttOn(p, state.i, j); setAtt(p, state.i, j, on); equipSfx(on); afterEquip(); return; }
    const none = e.target.closest("[data-none]");
    if (none) { (p.loadout[state.i].attachments || []).forEach((x, j) => { if (x.type === none.dataset.none) equip[kAtt(p, state.i, j)] = false; }); saveEquip(); equipSfx(false); afterEquip(); return; }
    const more = e.target.closest("[data-more]");
    if (more) { const sp = more.closest(".specs"); sp.classList.toggle("all"); more.textContent = sp.classList.contains("all") ? "Minder specs" : `Alle specs (${sp.querySelectorAll(".kv").length})`; }
  });
  $("detail").addEventListener("mouseover", (e) => {
    const a = e.target.closest("[data-att]"); if (!a) return;
    drawFocus(focusPoint(player(), "loadout", state.i, +a.dataset.att), true);
  });
  $("detail").addEventListener("mouseleave", focusSelected);
  $("resetBtn").addEventListener("click", () => {
    const pre = player().id + "/";
    Object.keys(equip).forEach((k) => { if (k.startsWith(pre)) delete equip[k]; });
    saveEquip(); equipSfx(true); afterEquip();
  });
  $("sfxBtn").addEventListener("click", () => {
    sfx = !sfx; localStorage.setItem("sfx", sfx ? "1" : "0");
    $("sfxBtn").textContent = sfx ? "SFX AAN" : "SFX UIT"; $("sfxBtn").classList.toggle("on", sfx); beep(900);
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-9]$/.test(e.key)) selectPlayer(+e.key - 1);
    else if (e.key.toLowerCase() === "q") selectTab(TABS[(TABS.indexOf(state.tab) + 2) % 3]);
    else if (e.key.toLowerCase() === "e") selectTab(TABS[(TABS.indexOf(state.tab) + 1) % 3]);
    else if (e.key === "ArrowDown") { e.preventDefault(); selectItem(state.i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selectItem(state.i - 1); }
    else if (e.key === " ") { e.preventDefault(); if (list().length) toggleEquip(state.i); }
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
