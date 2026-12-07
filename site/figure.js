// Stylised operator figure (original line art), its anchor points, and where attachments sit on the gun.
// Coordinates are fractions of a 200x400 box, so they also work for a custom 1:2 cut-out photo.
window.OperatorFigure = {
  svg: `
<svg viewBox="0 0 200 400" class="figure-svg" aria-hidden="true">
  <defs>
    <linearGradient id="figFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2320"/><stop offset="1" stop-color="#0d110f"/>
    </linearGradient>
    <linearGradient id="lightCone" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fffbe0" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <ellipse class="fig-shadow" cx="100" cy="394" rx="62" ry="7"/>
  <g class="fig-body">
    <path d="M70 206 L99 206 L97 300 L94 372 L74 372 L72 300 Z"/>
    <path d="M101 206 L130 206 L128 300 L126 372 L106 372 L103 300 Z"/>
    <path d="M70 72 L130 72 L142 84 L132 196 L68 196 L58 84 Z"/>
    <path d="M93 64 h14 v10 h-14 Z"/>
    <path d="M86 30 C86 22 92 18 100 18 C108 18 114 22 114 30 L114 56 L86 56 Z"/>
    <path d="M88 56 L112 56 L108 68 L92 68 Z"/>
    <path d="M58 84 L70 88 L68 136 L56 134 Z"/>
    <path d="M56 133 L68 136 L80 168 L68 173 Z"/>
    <path d="M130 78 L142 86 L146 132 L134 134 Z"/>
    <path d="M134 126 L146 132 L126 142 L118 132 Z"/>
  </g>
  <g class="fig-armor">
    <g data-gear="helmet">
      <path d="M80 47 C78 27 88 13 100 13 C112 13 122 27 120 47 L117 47 L115 39 L85 39 L83 47 Z"/>
      <rect x="79" y="31" width="6" height="11" rx="1"/><rect x="115" y="31" width="6" height="11" rx="1"/>
      <rect x="95" y="15" width="10" height="7" rx="1"/>
      <path d="M86 24 Q100 18 114 24 M80.5 34 h3 M80.5 38 h3 M116.5 34 h3 M116.5 38 h3" class="fig-line"/>
      <image class="ph" x="79" y="14.7" width="42" height="23.4" preserveAspectRatio="xMidYMax meet"/>
    </g>
    <g data-gear="goggles">
      <path d="M84 41 h32 v10 q-6 4 -12 0 l-4 -3 l-4 3 q-6 4 -12 0 Z"/>
      <path d="M87 43.5 h26 M84 45 L80 44 M116 45 L120 44" class="fig-line"/>
      <image class="ph" x="85" y="32.5" width="30" height="17.3" preserveAspectRatio="xMidYMid meet"/>
    </g>
    <g data-gear="vest">
      <path d="M72 82 L128 82 L126 168 L74 168 Z"/>
      <path d="M76 72 L84 82 M124 72 L116 82 M78 100 h44 M78 112 h44" class="fig-line"/>
      <rect x="77" y="140" width="13" height="24"/><rect x="93.5" y="140" width="13" height="24"/><rect x="110" y="140" width="13" height="24"/>
      <image class="ph" x="64" y="72" width="72" height="100" preserveAspectRatio="xMidYMid meet"/>
    </g>
    <g data-gear="radio"><rect x="61" y="92" width="10" height="26"/><path d="M64 92 V76" class="fig-line"/></g>
    <path d="M68 192 L132 192 L133 206 L67 206 Z"/>
    <g data-gear="pistol"><path d="M130 200 L142 200 L140 238 L128 238 Z"/></g>
    <g data-gear="grenade"><rect x="57" y="200" width="12" height="22"/></g>
    <g data-gear="holster"><path d="M128 206 L131 222 M139 206 L137 222" class="fig-line"/><path d="M125 222 L141 222 L139 266 L127 266 Z"/><path d="M124 236 h18 M125 252 h16" class="fig-line"/><image class="ph" x="118" y="208" width="30" height="62" preserveAspectRatio="xMidYMid meet"/></g>
    <g data-gear="holster-pistol"><path d="M127 214 L139 214 L139 224 L127 224 Z"/></g>
    <g data-gear="medic"><rect x="104" y="230" width="12" height="20"/><path d="M110 236 v8 M106 240 h8" class="fig-line"/></g>
    <rect x="74" y="288" width="20" height="18" rx="3"/><rect x="106" y="288" width="20" height="18" rx="3"/>
    <path d="M72 370 L96 370 L98 392 L64 392 L64 382 Z"/>
    <path d="M104 370 L128 370 L136 382 L136 392 L102 392 Z"/>
  </g>
  <g class="fig-gun" data-gear="gun" transform="translate(94 146) rotate(138) scale(1 -1)">
    <g class="fig-gun-base">
      <path d="M-75 -6 L-52 -8 L-52 6 L-72 10 Z"/>
      <path d="M-52 -7 L2 -7 L2 7 L-52 7 Z"/>
      <path d="M-36 7 L-28 7 L-32 22 L-40 20 Z"/>
      <path d="M-14 7 L-4 7 L0 30 L-10 32 Z"/>
      <path d="M2 -6 L52 -6 L52 6 L2 6 Z"/>
      <path d="M52 -2 L74 -2 L74 2 L52 2 Z"/>
      <rect x="74" y="-3" width="7" height="6"/>
      <path d="M-40 -7 v-4 h52 v4" class="fig-line"/>
      <path d="M8 -2 h40 M8 2 h40" class="fig-line"/>
    </g>
    <image class="fig-gun-photo" x="-78" y="-13" width="160" height="55" preserveAspectRatio="xMidYMid meet" style="display:none"/>
    <g class="fig-att" data-att="mag"><path d="M-14 7 L-4 7 L4 46 L-8 48 Z"/><image class="ph" x="-18" y="6" width="26" height="44" preserveAspectRatio="xMidYMid meet"/></g>
    <g class="fig-att" data-att="optic"><path d="M-36 -8 L-36 -12 L-12 -12 L-12 -8 Z"/><path d="M-20 -12 L-20 -22 L-12 -22 L-12 -12 Z"/><circle cx="-16" cy="-17" r="1.6"/><image class="ph" x="-40" y="-20" width="32" height="15" preserveAspectRatio="xMidYMid meet"/></g>
    <g class="fig-att" data-att="muzzle"><rect x="81" y="-4.5" width="28" height="9" rx="2"/><path d="M88 -4.5 v9 M95 -4.5 v9 M102 -4.5 v9" class="fig-line"/><image class="ph" x="72" y="-6" width="36" height="11" preserveAspectRatio="xMidYMid meet"/></g>
    <g class="fig-att" data-att="grip"><path d="M22 6 L30 6 L34 21 L26 22 Z"/><image class="ph" x="18" y="4" width="20" height="22" preserveAspectRatio="xMidYMid meet"/></g>
    <g class="fig-att" data-att="laser"><rect x="32" y="-13" width="16" height="6" rx="1"/><rect x="47" y="-14" width="5" height="8" rx="1"/><path d="M47 -10 H150" class="fig-beam keep"/><path d="M60 -1 L150 -18 L150 22 L60 5 Z" class="fig-cone keep"/><image class="ph" x="16" y="-9" width="44" height="14" preserveAspectRatio="xMidYMid meet"/></g>
    <g class="fig-att" data-att="stock"><path d="M-80 -8 L-52 -10 L-52 8 L-78 13 Z"/><image class="ph" x="-84" y="-12" width="34" height="26" preserveAspectRatio="xMidYMid meet"/></g>
  </g>
  <g class="fig-body">
    <circle cx="121" cy="134" r="6"/><circle cx="74" cy="170" r="6"/>
  </g>
</svg>`,

  anchors: {
    head:     [0.40, 0.045],
    face:     [0.60, 0.12],
    chest:    [0.50, 0.30],
    shoulder: [0.33, 0.24],
    primary:  [0.57, 0.33],
    back:     [0.66, 0.19],
    hip:      [0.68, 0.55],
    belt:     [0.32, 0.53],
    arm:      [0.30, 0.28],
    dropleg:  [0.67, 0.62],
    holsterTop: [0.66, 0.545],
    thigh:    [0.55, 0.60],
    knee:     [0.42, 0.74],
    feet:     [0.42, 0.95]
  },

  // attachment positions along the gun, in the gun's own coordinates
  gunPoints: { optic: [-23, -14], muzzle: [95, 0], grip: [28, 16], laser: [40, -10], mag: [-4, 38], stock: [-68, 0] },
  gunPoint(type) {
    const [lx, ly] = this.gunPoints[type] || [0, 0];
    const c = Math.cos(138 * Math.PI / 180), s = Math.sin(138 * Math.PI / 180);
    return [(94 + lx * c + ly * s) / 200, (146 + lx * s - ly * c) / 400];
  },

  longGuns: ["rifle", "smg", "sniper", "lmg", "shotgun"],

  // items that are not worn: listed, but no line to the figure (unless they have an "anchor")
  offBody: ["battery", "charger", "gas", "ammo", "case", "tool"],

  // Where an item sits on the figure when it has no "anchor" of its own
  defaultAnchor(type, used) {
    if (this.longGuns.includes(type)) return used.has("primary") ? "back" : "primary";
    return ({
      pistol: "hip", holster: "dropleg", uniform: "arm", helmet: "head", goggles: "face", vest: "chest", optic: "chest",
      radio: "shoulder", grenade: "belt", medic: "thigh", tool: "knee", boots: "feet"
    })[type] || "chest";
  }
};
