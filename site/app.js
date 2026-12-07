(() => {
  const DATA_URL = "data/loadouts.json";
  const TABS = ["loadout", "gear", "extras"];
  const ATT_TYPES = ["optic", "muzzle", "grip", "laser", "mag", "stock"];
  const ATT_LABEL = { optic: "Optic", muzzle: "Muzzle", grip: "Grip", laser: "Laser / Light", mag: "Magazine", stock: "Stock" };
  const FIG = window.OperatorFigure;

  // Simple line icons used when an item has no image
  const ICONS = {
    rifle:   '<path d="M4 26h70l4-4h30v8H96l-6 4v10h-8l-3-10H52l-6 14H34l4-14H18l-6 6H4z"/><path d="M60 22v-6h14v6"/>',
    smg:     '<path d="M14 24h62l4-4h20v8H84v6h-8l-4 14h-8l2-14H46l-6 10H30l4-10H14z"/><path d="M56 34v12h6"/>',
    sniper:  '<path d="M2 28h78l4-3h34v6H96l-8 4v8h-6l-2-8H54l-8 12H36l5-12H20l-8 6H2z"/><rect x="48" y="16" width="30" height="8"/><path d="M56 24v4M70 24v4"/>',
    lmg:     '<path d="M4 24h84l4-4h24v8h-18l-4 6v8h-8l-4-8H54l-4 6H36l4-6H16l-8 6H4z"/><rect x="50" y="34" width="20" height="16"/><path d="M90 34l6 14M96 34l-6 14"/>',
    shotgun: '<path d="M4 26h80l4-3h28v7H90l-6 4v8h-8l-2-8H50l-8 12H32l5-12H4z"/><path d="M40 30h40"/>',
    pistol:  '<path d="M30 16h64v12H62l-4 4-6 20H38l8-24H30z"/><path d="M52 32h10l-2 6"/>',
    vest:    '<path d="M38 6l10 8h24l10-8 12 10v40H26V16z"/><path d="M40 26h40M40 36h40M48 26v24M60 26v24M72 26v24"/>',
    helmet:  '<path d="M24 40c0-18 16-30 36-30s36 12 36 30v8H24z"/><path d="M24 40h72M40 24h12M80 30h10v10"/>',
    optic:   '<rect x="30" y="18" width="60" height="22" rx="4"/><circle cx="60" cy="29" r="6"/><path d="M36 40v8h48v-8"/>',
    muzzle:  '<rect x="16" y="22" width="88" height="16" rx="4"/><path d="M34 22v16M52 22v16M70 22v16M88 22v16"/>',
    grip:    '<path d="M30 14h60v8H30z"/><path d="M48 22l6 30h12l-4-30"/>',
    laser:   '<rect x="20" y="20" width="40" height="20" rx="3"/><circle cx="52" cy="30" r="5"/><path d="M60 30h50" stroke-dasharray="4 4"/>',
    mag:     '<path d="M44 6h26l12 48H54z"/><path d="M50 18h22M54 30h22"/>',
    stock:   '<path d="M20 20h60v20H30l-10 10z"/><path d="M80 26h24v8H80"/>',
    goggles: '<path d="M18 22h84v20H72l-6-6h-12l-6 6H18z"/><path d="M18 30H8M102 30h10"/>',
    grenade: '<rect x="46" y="18" width="28" height="34" rx="6"/><path d="M52 18v-8h16v8M68 10l10-4"/>',
    radio:   '<rect x="44" y="18" width="32" height="38" rx="3"/><path d="M52 18V4M50 30h20M50 38h20M50 46h20"/>',
    medic:   '<rect x="30" y="14" width="60" height="36" rx="4"/><path d="M60 22v20M50 32h20"/>',
    tool:    '<path d="M30 46l30-30 8 8-30 30zM66 14l10-8 8 8-8 10"/>',
    battery: '<rect x="20" y="20" width="72" height="22" rx="3"/><path d="M92 26h8v10h-8M34 31h10M39 26v10M64 31h10"/>',
    charger: '<rect x="30" y="12" width="56" height="38" rx="4"/><rect x="38" y="18" width="26" height="12"/><path d="M86 30h14l6 10M44 40h6M58 40h6"/>',
    gas:     '<path d="M46 16h28v38H46z"/><path d="M52 16v-6h16v6M60 10V4h10"/><path d="M50 30h20"/>',
    ammo:    '<path d="M36 14h48l4 8v32H32V22z"/><circle cx="52" cy="38" r="4"/><circle cx="64" cy="38" r="4"/><circle cx="58" cy="30" r="4"/>',
    case:    '<rect x="8" y="18" width="104" height="30" rx="4"/><path d="M48 18v-6h24v6M8 33h104"/>',
    uniform: '<path d="M40 8l20 8 20-8 22 14-8 14-10-6v26H36V30l-10 6-8-14z"/><path d="M60 16v38"/>',
    holster: '<path d="M44 8h30l-4 38H48z"/><path d="M40 20h40M40 34h40"/><path d="M52 8V2h14v6"/>',
    default: '<rect x="34" y="12" width="52" height="40"/><path d="M34 12l52 40M86 12L34 52"/>'
  };
  const icon = (t) => `<svg viewBox="0 0 120 60">${ICONS[t] || ICONS.default}</svg>`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const resolve = (src) => /^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : `data/${src}`;
  // a photo with the type icon as fallback, so a missing file just shows the icon
  const img = (src, type) => src
    ? `<img src="${esc(resolve(src))}" alt="" loading="lazy" onerror="this.nextElementSibling.style.display='';this.remove()">${icon(type).replace("<svg ", '<svg style="display:none" ')}`
    : null;
  const visual = (it) => img(it.image, it.type) || icon(it.type);
  const $ = (id) => document.getElementById(id);

  let data, state = { p: 0, tab: "loadout", i: 0 };

  // ---------- equip state (kept per browser, JSON gives the defaults) ----------
  const EQUIP_KEY = "equip:v1";
  let equipOverrides = {};
  try { equipOverrides = JSON.parse(localStorage.getItem(EQUIP_KEY)) || {}; } catch { equipOverrides = {}; }
  const saveEquip = () => localStorage.setItem(EQUIP_KEY, JSON.stringify(equipOverrides));
  const itemKey = (p, tab, i) => `${p.id}/${tab}/${i}`;
  const attKey = (p, i, j) => `${p.id}/loadout/${i}/a${j}`;

  function isEquipped(p, tab, i) {
    const k = itemKey(p, tab, i);
    return k in equipOverrides ? equipOverrides[k] : p[tab][i].equipped !== false;
  }
  function isAttEquipped(p, i, j) {
    const k = attKey(p, i, j);
    return k in equipOverrides ? equipOverrides[k] : p.loadout[i].attachments[j].equipped === true;
  }
  function setEquipped(p, tab, i, on) { equipOverrides[itemKey(p, tab, i)] = on; saveEquip(); }
  function setAttEquipped(p, i, j, on) {
    const atts = p.loadout[i].attachments;
    // one attachment per type: equipping one swaps out the others of that type
    if (on) atts.forEach((a, k) => { if (k !== j && a.type === atts[j].type) equipOverrides[attKey(p, i, k)] = false; });
    equipOverrides[attKey(p, i, j)] = on;
    saveEquip();
  }
  const equippedAtts = (p, i) => (p.loadout[i].attachments || []).map((a, j) => ({ a, j })).filter(({ j }) => isAttEquipped(p, i, j));

  // the weapon drawn in the figure's hands: first equipped long gun
  function drawnGun(p) {
    return (p.loadout || []).findIndex((it, i) => FIG.longGuns.includes(it.type) && isEquipped(p, "loadout", i));
  }

  // ---------- sound (WebAudio beeps, off by default) ----------
  let audio = null, soundOn = localStorage.getItem("sfx") === "1";
  function beep(freq = 880, dur = 0.05, vol = 0.04) {
    if (!soundOn) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "square"; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  }
  const equipSound = (on) => { beep(on ? 660 : 440, 0.06); setTimeout(() => beep(on ? 990 : 300, 0.08), 70); };
  function updateSoundBtn() {
    $("soundBtn").textContent = `SFX: ${soundOn ? "AAN" : "UIT"}`;
    $("soundBtn").classList.toggle("on", soundOn);
  }

  // ---------- render: squad, operators, header, tabs ----------
  const player = () => data.players[state.p];
  const items = () => player()[state.tab] || [];

  function renderSquad() {
    const s = data.squad || {};
    $("squadName").textContent = s.name || "SQUAD";
    $("squadTag").textContent = s.tagline || "";
    document.title = `${s.name || "Squad"} // Loadout`;
    const logo = $("squadLogo");
    if (s.logo) { logo.style.backgroundImage = `url("${resolve(s.logo)}")`; logo.textContent = ""; }
    else logo.textContent = (s.name || "S").trim()[0];
  }

  function renderOperators() {
    $("operatorList").innerHTML = data.players.map((p, i) => `
      <li class="op-card ${i === state.p ? "active" : ""}" data-i="${i}" style="--i:${i};--c:${esc(p.accent || "var(--accent)")}">
        <span class="num mono">0${i + 1}</span>
        <div class="op-avatar" style="${p.photo ? `background-image:url('${esc(resolve(p.photo))}')` : ""}">${p.photo ? "" : esc((p.callsign || "?")[0])}</div>
        <div><div class="op-callsign">${esc(p.callsign)}</div><div class="op-role mono">${esc(p.role)}</div></div>
      </li>`).join("");
  }

  function renderOperatorInfo() {
    const p = player();
    const stats = Object.entries(p.stats || {});
    $("operatorInfo").innerHTML =
      (p.bio ? `<p class="bio">${esc(p.bio)}</p>` : "") +
      stats.map(([k, v], i) => `<div class="kv" style="--i:${i}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
  }

  function renderHeader() {
    const p = player();
    document.documentElement.style.setProperty("--accent", p.accent || "#c6ff3d");
    const wrap = document.querySelector(".callsign-wrap");
    $("opRole").textContent = `// ${p.role || "OPERATOR"}`;
    $("opCallsign").textContent = p.callsign;
    $("opCallsign").dataset.text = p.callsign;
    $("opName").textContent = p.name || "";
    wrap.classList.remove("enter"); void wrap.offsetWidth; wrap.classList.add("enter");
  }

  function renderTabs() {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === state.tab));
  }

  // ---------- render: slot list ----------
  function renderSlots(animate = true) {
    const p = player(), list = items();
    const ul = $("slotList");
    ul.classList.toggle("no-anim", !animate);
    ul.innerHTML = list.length ? list.map((it, i) => {
      const on = isEquipped(p, state.tab, i);
      const atts = state.tab === "loadout" ? equippedAtts(p, i) : [];
      const total = (it.attachments || []).length;
      return `
      <li class="slot ${i === state.i ? "active" : ""} ${on ? "" : "off"}" data-i="${i}" style="--i:${i}">
        <div class="slot-icon">${visual(it)}</div>
        <div class="slot-text">
          <div class="slot-label mono">${esc(it.slot || "")}</div>
          <div class="slot-name">${esc(it.name)}</div>
          ${total ? `<div class="slot-atts mono">${atts.length}/${total} attachments</div>` : ""}
        </div>
        <button class="equip-btn mono ${on ? "on" : ""}" data-equip="${i}" title="${on ? "Unequip" : "Equip"}">${on ? "✓" : "+"}</button>
      </li>`;
    }).join("") : `<li class="empty mono">Nog niks toegevoegd.</li>`;
  }

  // ---------- render: selected item ----------
  function statRows(it, mods) {
    return Object.entries(it.stats || {}).map(([k, v], i) => {
      const base = Math.max(0, Math.min(100, +v || 0));
      const delta = mods[k] || 0;
      const total = Math.max(0, Math.min(100, base + delta));
      const lo = Math.min(base, total), hi = Math.max(base, total);
      return `
        <div class="stat" style="--i:${i}">
          <div class="stat-top mono"><span>${esc(k)}</span><span>${total}${delta ? `<em class="${delta > 0 ? "up" : "down"}">${delta > 0 ? "+" : ""}${delta}</em>` : ""}</span></div>
          <div class="stat-bar">
            <i style="--i:${i}" data-w="${lo}"></i>
            ${delta ? `<b class="${delta > 0 ? "up" : "down"}" style="left:${lo}%;width:${hi - lo}%"></b>` : ""}
          </div>
        </div>`;
    }).join("");
  }

  function renderItem(animate = true, flashAtt = -1) {
    const p = player(), it = items()[state.i];
    const stage = $("itemStage");
    if (!it) { stage.innerHTML = ""; $("attPanel").innerHTML = ""; return; }
    const on = isEquipped(p, state.tab, state.i);
    const atts = state.tab === "loadout" ? (it.attachments || []) : [];
    const mods = {};
    if (atts.length) equippedAtts(p, state.i).forEach(({ a }) => Object.entries(a.mods || {}).forEach(([k, v]) => (mods[k] = (mods[k] || 0) + (+v || 0))));
    const details = Object.entries(it.details || {});

    const groups = ATT_TYPES.concat([...new Set(atts.map((a) => a.type))].filter((t) => !ATT_TYPES.includes(t)))
      .map((t) => ({ t, list: atts.map((a, j) => ({ a, j })).filter(({ a }) => a.type === t) }))
      .filter((g) => g.list.length);

    stage.innerHTML = `
      <div class="item-top">
        <div class="item-visual">${visual(it)}</div>
        <div class="item-main">
          <div class="item-head">
            <span class="item-slot mono">${esc(it.slot || "")}</span><span class="item-name">${esc(it.name)}</span>
            <button class="equip-big mono ${on ? "on" : ""}" data-equip="${state.i}">${on ? "✓ EQUIPPED" : "+ EQUIP"}</button>
          </div>
          ${it.notes ? `<div class="item-notes">${esc(it.notes)}</div>` : ""}
          <div class="item-stats">${statRows(it, mods)}</div>
        </div>
        <div class="details">${details.map(([k, v], i) => `<div class="kv" style="--i:${i}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
      </div>
      `;
    $("attPanel").innerHTML = groups.length ? `
      <div class="att-panel">
        <div class="att-title mono">ATTACHMENTS <span>klik om te equippen</span></div>
        <div class="att-groups">${groups.map((g) => `
          <div class="att-group">
            <div class="att-type mono">${esc(ATT_LABEL[g.t] || g.t)}</div>
            ${g.list.map(({ a, j }) => {
              const eq = isAttEquipped(p, state.i, j);
              const modTxt = Object.entries(a.mods || {}).map(([k, v]) => `<span class="${v > 0 ? "up" : "down"}">${v > 0 ? "+" : ""}${esc(v)} ${esc(k)}</span>`).join("");
              return `<button class="att-chip ${eq ? "on" : ""} ${j === flashAtt ? "flash" : ""}" data-att="${j}" title="${esc(Object.entries(a.details || {}).map(([k, v]) => `${k}: ${v}`).join("\n"))}">
                <span class="att-icon">${visual(a)}</span>
                <span class="att-text"><span class="att-name">${esc(a.name)}</span>${modTxt ? `<span class="att-mods mono">${modTxt}</span>` : ""}</span>
                <span class="att-check">${eq ? "✓" : "+"}</span>
              </button>`;
            }).join("")}
          </div>`).join("")}
        </div>
      </div>` : "";
    const ap = $("attPanel");
    if (animate) { ap.classList.remove("enter"); void ap.offsetWidth; ap.classList.add("enter"); }
    stage.classList.toggle("off", !on);
    if (animate) { stage.classList.remove("enter"); void stage.offsetWidth; stage.classList.add("enter"); }
    else stage.classList.remove("enter");
    const bars = stage.querySelectorAll(".stat-bar i");
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => bars.forEach((b) => (b.style.width = b.dataset.w + "%"))));
    else bars.forEach((b) => { b.style.transition = "none"; b.style.width = b.dataset.w + "%"; });
  }

  // ---------- operator figure + callouts ----------
  let callouts = [], drawLines = false;

  function renderFigure(animate = true) {
    const p = player();
    const fig = $("figure");
    if (animate || !fig.firstChild) {
      fig.innerHTML = p.figure ? `<img src="${esc(resolve(p.figure))}" alt="">` : FIG.svg;
      fig.classList.remove("enter"); void fig.offsetWidth; fig.classList.add("enter");
    }
    const gunIdx = drawnGun(p);
    const svg = fig.querySelector("svg");

    if (svg) {
      // show only the gear the operator has equipped
      const have = new Set();
      TABS.forEach((tab) => (p[tab] || []).forEach((it, i) => { if (isEquipped(p, tab, i)) have.add(it.type); }));
      svg.querySelectorAll("[data-gear]").forEach((g) => {
        const t = g.dataset.gear;
        const show = t === "gun" ? gunIdx >= 0
          : t === "pistol" ? have.has("pistol") && !have.has("holster")
          : t === "holster-pistol" ? have.has("pistol") && have.has("holster")
          : have.has(t);
        g.classList.toggle("hidden", !show);
      });
      // gun photo and attachments on the figure
      const photo = svg.querySelector(".fig-gun-photo");
      const gun = gunIdx >= 0 ? p.loadout[gunIdx] : null;
      const src = gun && gun.image ? resolve(gun.image) : "";
      photo.style.display = src ? "" : "none";
      if (src && photo.getAttribute("href") !== src) {
        photo.onerror = () => { photo.style.display = "none"; svg.querySelector(".fig-gun-base").classList.remove("hidden"); };
        photo.setAttribute("href", src);
      }
      svg.querySelector(".fig-gun-base").classList.toggle("hidden", !!src);
      const onTypes = new Set(gun ? equippedAtts(p, gunIdx).map(({ a }) => a.type) : []);

      // product photos on the figure: equipped gear and the drawn gun's attachments
      const photos = {};
      TABS.forEach((tab) => (p[tab] || []).forEach((it, i) => {
        if (it.image && isEquipped(p, tab, i) && !photos["gear:" + it.type]) photos["gear:" + it.type] = it.image;
      }));
      if (gun) equippedAtts(p, gunIdx).forEach(({ a }) => { if (a.image) photos["att:" + a.type] = a.image; });
      svg.querySelectorAll("[data-gear], [data-att]").forEach((g) => {
        const ph = [...g.children].find((c) => c.classList.contains("ph"));
        if (!ph) return;
        const key = g.dataset.att ? "att:" + g.dataset.att : "gear:" + g.dataset.gear;
        const src = photos[key] ? resolve(photos[key]) : "";
        g.classList.toggle("has-photo", !!src);
        if (src && ph.getAttribute("href") !== src) {
          ph.onerror = () => g.classList.remove("has-photo");
          ph.setAttribute("href", src);
        }
      });
      // with a gun photo, attachments without a photo are already part of that photo
      const drawTypes = new Set(gun ? equippedAtts(p, gunIdx).filter(({ a }) => !src || a.image).map(({ a }) => a.type) : []);
      const light = gun && equippedAtts(p, gunIdx).some(({ a }) => a.type === "laser" && /light|lamp|zaklamp|flash/i.test(a.name));
      svg.querySelector('[data-att="laser"]').classList.toggle("is-light", !!light);
      svg.querySelectorAll("[data-att]").forEach((g) => {
        const was = g.classList.contains("on"), now = drawTypes.has(g.dataset.att);
        g.classList.toggle("on", now);
        if (now && !was && !animate) { g.classList.remove("pop"); void g.getBoundingClientRect(); g.classList.add("pop"); }
      });
    }

    // callouts: every equipped item, plus the attachments on the drawn gun
    const used = new Set();
    const holsterOn = TABS.some((tab) => (p[tab] || []).some((it, i) => it.type === "holster" && isEquipped(p, tab, i)));
    callouts = [];
    TABS.forEach((tab) => (p[tab] || []).forEach((it, i) => {
      if (!isEquipped(p, tab, i)) return;
      if (!it.anchor && FIG.offBody.includes(it.type)) return;
      let a = it.anchor;
      if (!Array.isArray(a)) {
        let name = a && FIG.anchors[a] ? a : FIG.defaultAnchor(it.type, used);
        if (tab === "loadout" && FIG.longGuns.includes(it.type)) name = i === gunIdx ? "primary" : "back";
        if (it.type === "pistol" && holsterOn && !it.anchor) name = "holsterTop";
        used.add(name);
        a = FIG.anchors[name];
      }
      callouts.push({ tab, i, it, ax: +a[0], ay: +a[1] });
    }));
    if (gunIdx >= 0 && !p.figure) equippedAtts(p, gunIdx).forEach(({ a, j }) => {
      const [ax, ay] = Array.isArray(a.anchor) ? a.anchor : FIG.gunPoint(a.type);
      callouts.push({ tab: "loadout", i: gunIdx, att: j, it: a, ax, ay });
    });

    drawLines = animate;
    $("callouts").innerHTML = callouts.map((c, n) => `
      <button class="callout ${c.att != null ? "att" : ""}" data-n="${n}" style="--i:${n}">
        ${c.it.image ? `<span class="callout-img">${img(c.it.image, c.it.type)}</span>` : ""}
        <span class="callout-txt">
          <span class="callout-slot mono">${c.att != null ? "ATT · " : ""}${esc(c.it.slot || ATT_LABEL[c.it.type] || c.tab)}</span>
          <span class="callout-name">${esc(c.it.name)}</span>
        </span>
      </button>`).join("");
    $("callouts").classList.toggle("no-anim", !animate);
    markCallouts();
  }

  function layoutCallouts() {
    const stage = $("stage"), fig = $("figure");
    if (!stage || !callouts.length) { $("calloutLines").innerHTML = ""; return; }
    const S = stage.getBoundingClientRect(), F = fig.getBoundingClientRect();
    const fx = F.left - S.left, fy = F.top - S.top, fw = F.width, fh = F.height;
    const narrow = S.width < 640;
    const els = [...$("callouts").children];
    const pts = callouts.map((c) => ({ x: fx + c.ax * fw, y: fy + c.ay * fh }));

    // split over left and right, keep each side sorted top to bottom, then push apart
    const sides = { left: [], right: [] };
    callouts.forEach((c, n) => {
      const side = c.ax < 0.5 ? "left" : c.ax > 0.5 ? "right" : (sides.left.length <= sides.right.length ? "left" : "right");
      sides[side].push(n);
    });
    // balance when one side is crowded
    while (Math.abs(sides.left.length - sides.right.length) > 2) {
      const [from, to] = sides.left.length > sides.right.length ? ["left", "right"] : ["right", "left"];
      from === "left" ? sides[from].sort((a, b) => callouts[b].ax - callouts[a].ax) : sides[from].sort((a, b) => callouts[a].ax - callouts[b].ax);
      sides[to].push(sides[from].shift());
    }
    const gap = Math.min(50, Math.max(36, (S.height - 30) / Math.max(1, sides.left.length, sides.right.length)));
    const colW = Math.min(230, Math.max(140, (S.width - fw) / 2 - 50));
    let lines = "";
    for (const side of ["left", "right"]) {
      const list = sides[side].sort((a, b) => pts[a].y - pts[b].y);
      const ys = list.map((n) => pts[n].y);
      for (let k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + gap);
      const over = ys.length ? ys[ys.length - 1] - (S.height - 20) : 0;
      if (over > 0) for (let k = ys.length - 1; k >= 0; k--) ys[k] = Math.max(20, Math.min(ys[k] - over, k < ys.length - 1 ? ys[k + 1] - gap : Infinity));
      list.forEach((n, k) => {
        const el = els[n], y = ys[k], p = pts[n];
        el.dataset.side = side;
        el.style.width = colW + "px";
        const edge = side === "left" ? fx - 40 : fx + fw + 40;
        el.style.left = (side === "left" ? edge - colW : edge) + "px";
        el.style.top = y + "px";
        const cls = (el.classList.contains("active") ? "on" : el.classList.contains("dim") ? "dim" : "") + (callouts[n].att != null ? " att" : "");
        if (narrow) { lines += `<circle class="dot ${cls}" cx="${p.x}" cy="${p.y}" r="3.5"/>`; return; }
        const elbow = side === "left" ? edge + 14 : edge - 14;
        lines += `<polyline class="${cls}" style="--i:${n}" points="${edge},${y} ${elbow},${y} ${p.x},${p.y}"/>
                  <circle class="dot ${cls}" cx="${p.x}" cy="${p.y}" r="${callouts[n].att != null ? 2.8 : 3.5}"/>`;
      });
    }
    const svg = $("calloutLines");
    svg.setAttribute("viewBox", `0 0 ${S.width} ${S.height}`);
    svg.classList.toggle("draw", drawLines);
    drawLines = false;
    svg.innerHTML = lines;
  }

  function markCallouts() {
    [...$("callouts").children].forEach((el, n) => {
      const c = callouts[n];
      const sel = c.tab === state.tab && c.i === state.i;
      el.classList.toggle("active", sel);
      el.classList.toggle("dim", c.tab !== state.tab);
    });
    layoutCallouts();
  }

  // ---------- actions ----------
  function selectPlayer(i) {
    if (i < 0 || i >= data.players.length) return;
    state = { p: i, tab: state.tab, i: 0 };
    beep(520, 0.08);
    renderOperators(); renderOperatorInfo(); renderHeader(); renderSlots(); renderItem(); renderFigure(true);
    location.hash = player().id || i;
  }
  function selectTab(t) {
    if (!TABS.includes(t)) return;
    state.tab = t; state.i = 0; beep(700);
    renderTabs(); renderSlots(); renderItem(); markCallouts();
  }
  function selectItem(i, flashAtt = -1) {
    const n = items().length;
    if (!n) return;
    const same = state.i === (i + n) % n;
    state.i = (i + n) % n; beep(1100, 0.03);
    renderSlots(false); renderItem(!same, flashAtt); markCallouts();
  }
  function toggleEquip(i) {
    const p = player(), on = !isEquipped(p, state.tab, i);
    setEquipped(p, state.tab, i, on); equipSound(on);
    state.i = i;
    renderSlots(false); renderItem(false); renderFigure(false);
  }
  function toggleAtt(j) {
    const p = player(), on = !isAttEquipped(p, state.i, j);
    setAttEquipped(p, state.i, j, on); equipSound(on);
    renderSlots(false); renderItem(false); renderFigure(false);
  }
  function resetLoadout() {
    const id = player().id + "/";
    Object.keys(equipOverrides).forEach((k) => { if (k.startsWith(id)) delete equipOverrides[k]; });
    saveEquip(); equipSound(true);
    renderSlots(false); renderItem(false); renderFigure(false);
  }

  $("operatorList").addEventListener("click", (e) => { const c = e.target.closest(".op-card"); if (c) selectPlayer(+c.dataset.i); });
  $("slotList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-equip]"); if (b) { e.stopPropagation(); toggleEquip(+b.dataset.equip); return; }
    const c = e.target.closest(".slot"); if (c) selectItem(+c.dataset.i);
  });
  $("itemStage").addEventListener("click", (e) => {
    const b = e.target.closest("[data-equip]"); if (b) toggleEquip(+b.dataset.equip);
  });
  $("attPanel").addEventListener("click", (e) => { const a = e.target.closest("[data-att]"); if (a) toggleAtt(+a.dataset.att); });
  $("callouts").addEventListener("click", (e) => {
    const b = e.target.closest(".callout"); if (!b) return;
    const c = callouts[+b.dataset.n];
    if (c.tab !== state.tab) { state.tab = c.tab; renderTabs(); state.i = -1; }
    selectItem(c.i, c.att ?? -1);
  });
  $("resetBtn").addEventListener("click", resetLoadout);
  window.addEventListener("resize", () => requestAnimationFrame(layoutCallouts));
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) selectTab(b.dataset.tab); });
  document.addEventListener("mouseover", (e) => { if (e.target.closest(".slot, .op-card, .tabs button, .callout, .att-chip")) beep(1600, 0.015, 0.015); });
  $("soundBtn").addEventListener("click", () => { soundOn = !soundOn; localStorage.setItem("sfx", soundOn ? "1" : "0"); updateSoundBtn(); beep(900); });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    if (/^[1-9]$/.test(e.key)) selectPlayer(+e.key - 1);
    else if (e.key.toLowerCase() === "q") selectTab(TABS[(TABS.indexOf(state.tab) + 2) % 3]);
    else if (e.key.toLowerCase() === "e") selectTab(TABS[(TABS.indexOf(state.tab) + 1) % 3]);
    else if (e.key === "ArrowDown") { e.preventDefault(); selectItem(state.i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selectItem(state.i - 1); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (items().length) toggleEquip(state.i); }
  });

  setInterval(() => ($("clock").textContent = new Date().toLocaleTimeString("nl-NL")), 1000);

  // ---------- boot ----------
  fetch(DATA_URL, { cache: "no-store" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      data = d;
      const fromHash = data.players.findIndex((p) => p.id === location.hash.slice(1));
      state.p = fromHash >= 0 ? fromHash : 0;
      updateSoundBtn(); renderSquad(); renderTabs();
      $("maxKey").textContent = Math.min(9, data.players.length);
      renderOperators(); renderOperatorInfo(); renderHeader(); renderSlots(); renderItem(); renderFigure(true);
      document.fonts && document.fonts.ready.then(layoutCallouts);
    })
    .catch((err) => {
      console.error(err);
      $("squadName").textContent = "DATA FOUT";
      $("itemStage").innerHTML = `<p class="mono" style="color:#ff3d5a">Kon ${DATA_URL} niet laden (${esc(err.message)}). Check of het JSON-bestand geldig is.</p>`;
    });
})();
