(() => {
  const DATA_URL = "data/loadouts.json";
  const TABS = ["loadout", "gear", "extras"];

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
    goggles: '<path d="M18 22h84v20H72l-6-6h-12l-6 6H18z"/><path d="M18 30H8M102 30h10"/>',
    grenade: '<rect x="46" y="18" width="28" height="34" rx="6"/><path d="M52 18v-8h16v8M68 10l10-4"/>',
    radio:   '<rect x="44" y="18" width="32" height="38" rx="3"/><path d="M52 18V4M50 30h20M50 38h20M50 46h20"/>',
    medic:   '<rect x="30" y="14" width="60" height="36" rx="4"/><path d="M60 22v20M50 32h20"/>',
    tool:    '<path d="M30 46l30-30 8 8-30 30zM66 14l10-8 8 8-8 10"/>',
    default: '<rect x="34" y="12" width="52" height="40"/><path d="M34 12l52 40M86 12L34 52"/>'
  };
  const icon = (t) => `<svg viewBox="0 0 120 60">${ICONS[t] || ICONS.default}</svg>`;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const img = (src) => src ? `<img src="${esc(resolve(src))}" alt="" loading="lazy">` : null;
  const resolve = (src) => /^(https?:)?\/\//.test(src) || src.startsWith("/") ? src : `data/${src}`;
  const $ = (id) => document.getElementById(id);

  let data, state = { p: 0, tab: "loadout", i: 0 };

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
  function updateSoundBtn() {
    $("soundBtn").textContent = `SFX: ${soundOn ? "AAN" : "UIT"}`;
    $("soundBtn").classList.toggle("on", soundOn);
  }

  // ---------- render ----------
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

  function renderSlots() {
    const list = items();
    $("slotList").innerHTML = list.length ? list.map((it, i) => `
      <li class="slot ${i === state.i ? "active" : ""}" data-i="${i}" style="--i:${i}">
        <div class="slot-icon">${img(it.image) || icon(it.type)}</div>
        <div><div class="slot-label mono">${esc(it.slot || "")}</div><div class="slot-name">${esc(it.name)}</div></div>
      </li>`).join("") : `<li class="empty mono">Nog niks toegevoegd.</li>`;
  }

  function renderItem() {
    const it = items()[state.i];
    const stage = $("itemStage");
    if (!it) { stage.innerHTML = ""; return; }
    const stats = Object.entries(it.stats || {});
    const details = Object.entries(it.details || {});
    stage.innerHTML = `
      <div class="item-visual">${img(it.image) || icon(it.type)}</div>
      <div class="item-main">
        <div class="item-head"><span class="item-slot mono">${esc(it.slot || "")}</span><span class="item-name">${esc(it.name)}</span></div>
        ${it.notes ? `<div class="item-notes">${esc(it.notes)}</div>` : ""}
        <div class="item-stats">${stats.map(([k, v], i) => `
          <div class="stat" style="--i:${i}">
            <div class="stat-top mono"><span>${esc(k)}</span><span>${esc(v)}</span></div>
            <div class="stat-bar"><i style="--i:${i}" data-w="${Math.max(0, Math.min(100, +v || 0))}"></i></div>
          </div>`).join("")}</div>
      </div>
      <div class="details">${details.map(([k, v], i) => `<div class="kv" style="--i:${i}"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>`;
    stage.classList.remove("enter"); void stage.offsetWidth; stage.classList.add("enter");
    requestAnimationFrame(() => requestAnimationFrame(() =>
      stage.querySelectorAll(".stat-bar i").forEach((b) => (b.style.width = b.dataset.w + "%"))));
  }

  // ---------- operator figure + callouts ----------
  const FIG = window.OperatorFigure;
  let callouts = [], drawLines = false;

  function renderFigure() {
    const p = player();
    const fig = $("figure");
    fig.innerHTML = p.figure ? `<img src="${esc(resolve(p.figure))}" alt="">` : FIG.svg;
    fig.classList.remove("enter"); void fig.offsetWidth; fig.classList.add("enter");

    // every item of every tab gets a callout; the active tab is highlighted
    const used = new Set();
    callouts = [];
    TABS.forEach((tab) => (p[tab] || []).forEach((it, i) => {
      let a = it.anchor;
      if (!Array.isArray(a)) {
        const name = a && FIG.anchors[a] ? a : FIG.defaultAnchor(it.type, used);
        used.add(name);
        a = FIG.anchors[name];
      }
      callouts.push({ tab, i, it, ax: +a[0], ay: +a[1] });
    }));
    drawLines = true;

    $("callouts").innerHTML = callouts.map((c, n) => `
      <button class="callout" data-n="${n}" style="--i:${n}">
        <span class="callout-slot mono">${esc(c.it.slot || c.tab)}</span>
        <span class="callout-name">${esc(c.it.name)}</span>
      </button>`).join("");
    layoutCallouts();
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
    const gap = 50, colW = Math.min(230, Math.max(140, (S.width - fw) / 2 - 50));
    let lines = "";
    for (const side of ["left", "right"]) {
      const list = sides[side].sort((a, b) => pts[a].y - pts[b].y);
      const ys = list.map((n) => pts[n].y);
      for (let k = 1; k < ys.length; k++) ys[k] = Math.max(ys[k], ys[k - 1] + gap);
      const over = ys.length ? ys[ys.length - 1] - (S.height - 24) : 0;
      if (over > 0) for (let k = ys.length - 1; k >= 0; k--) ys[k] = Math.max(24, Math.min(ys[k] - over, k < ys.length - 1 ? ys[k + 1] - gap : Infinity));
      list.forEach((n, k) => {
        const el = els[n], y = ys[k], p = pts[n];
        el.dataset.side = side;
        el.style.width = colW + "px";
        const edge = side === "left" ? fx - 40 : fx + fw + 40;
        el.style.left = (side === "left" ? edge - colW : edge) + "px";
        el.style.top = y + "px";
        const cls = el.classList.contains("active") ? "on" : el.classList.contains("dim") ? "dim" : "";
        if (narrow) { lines += `<circle class="dot ${cls}" cx="${p.x}" cy="${p.y}" r="3.5"/>`; return; }
        const elbow = side === "left" ? edge + 14 : edge - 14;
        lines += `<polyline class="${cls}" style="--i:${n}" points="${edge},${y} ${elbow},${y} ${p.x},${p.y}"/>
                  <circle class="dot ${cls}" cx="${p.x}" cy="${p.y}" r="3.5"/>`;
      });
    }
    $("calloutLines").setAttribute("viewBox", `0 0 ${S.width} ${S.height}`);
    $("calloutLines").classList.toggle("draw", drawLines);
    drawLines = false;
    $("calloutLines").innerHTML = lines;
  }

  function markCallouts() {
    [...$("callouts").children].forEach((el, n) => {
      const c = callouts[n];
      el.classList.toggle("active", c.tab === state.tab && c.i === state.i);
      el.classList.toggle("dim", c.tab !== state.tab);
    });
    layoutCallouts();
  }

  // ---------- actions ----------
  function selectPlayer(i) {
    if (i < 0 || i >= data.players.length) return;
    state = { p: i, tab: state.tab, i: 0 };
    beep(520, 0.08);
    renderOperators(); renderOperatorInfo(); renderHeader(); renderSlots(); renderItem(); renderFigure(); markCallouts();
    location.hash = player().id || i;
  }
  function selectTab(t) {
    if (!TABS.includes(t)) return;
    state.tab = t; state.i = 0; beep(700);
    renderTabs(); renderSlots(); renderItem(); markCallouts();
  }
  function selectItem(i) {
    const n = items().length;
    if (!n) return;
    state.i = (i + n) % n; beep(1100, 0.03);
    renderSlots(); renderItem(); markCallouts();
  }

  $("operatorList").addEventListener("click", (e) => { const c = e.target.closest(".op-card"); if (c) selectPlayer(+c.dataset.i); });
  $("slotList").addEventListener("click", (e) => { const c = e.target.closest(".slot"); if (c) selectItem(+c.dataset.i); });
  $("callouts").addEventListener("click", (e) => {
    const b = e.target.closest(".callout"); if (!b) return;
    const c = callouts[+b.dataset.n];
    if (c.tab !== state.tab) { state.tab = c.tab; renderTabs(); }
    selectItem(c.i);
  });
  window.addEventListener("resize", () => requestAnimationFrame(layoutCallouts));
  $("tabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) selectTab(b.dataset.tab); });
  document.addEventListener("mouseover", (e) => { if (e.target.closest(".slot, .op-card, .tabs button, .callout")) beep(1600, 0.015, 0.015); });
  $("soundBtn").addEventListener("click", () => { soundOn = !soundOn; localStorage.setItem("sfx", soundOn ? "1" : "0"); updateSoundBtn(); beep(900); });
  document.addEventListener("keydown", (e) => {
    if (/^[1-9]$/.test(e.key)) selectPlayer(+e.key - 1);
    else if (e.key.toLowerCase() === "q") selectTab(TABS[(TABS.indexOf(state.tab) + 2) % 3]);
    else if (e.key.toLowerCase() === "e") selectTab(TABS[(TABS.indexOf(state.tab) + 1) % 3]);
    else if (e.key === "ArrowDown") { e.preventDefault(); selectItem(state.i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); selectItem(state.i - 1); }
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
      renderOperators(); renderOperatorInfo(); renderHeader(); renderSlots(); renderItem(); renderFigure(); markCallouts();
      document.fonts && document.fonts.ready.then(layoutCallouts);
    })
    .catch((err) => {
      $("squadName").textContent = "DATA FOUT";
      $("itemStage").innerHTML = `<p class="mono" style="color:#ff3d5a">Kon ${DATA_URL} niet laden (${esc(err.message)}). Check of het JSON-bestand geldig is.</p>`;
    });
})();
