// Stylised operator figure (original line art) and the anchor points the callouts point at.
// Coordinates are fractions of a 200x400 box, so they also work for a custom 1:2 cut-out photo.
window.OperatorFigure = {
  svg: `
<svg viewBox="0 0 200 400" class="figure-svg" aria-hidden="true">
  <defs>
    <linearGradient id="figFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b2320"/><stop offset="1" stop-color="#0d110f"/>
    </linearGradient>
  </defs>
  <ellipse class="fig-shadow" cx="100" cy="394" rx="62" ry="7"/>
  <g class="fig-body">
    <!-- legs -->
    <path d="M70 206 L99 206 L97 300 L94 372 L74 372 L72 300 Z"/>
    <path d="M101 206 L130 206 L128 300 L126 372 L106 372 L103 300 Z"/>
    <!-- torso, neck, lower face -->
    <path d="M70 72 L130 72 L142 84 L132 196 L68 196 L58 84 Z"/>
    <path d="M93 64 h14 v10 h-14 Z"/>
    <path d="M88 56 L112 56 L108 68 L92 68 Z"/>
    <!-- arms -->
    <path d="M58 84 L70 88 L68 136 L56 134 Z"/>
    <path d="M56 133 L68 136 L80 168 L68 173 Z"/>
    <path d="M130 78 L142 86 L146 132 L134 134 Z"/>
    <path d="M134 126 L146 132 L126 142 L118 132 Z"/>
  </g>
  <g class="fig-armor">
    <path d="M80 52 C78 30 88 16 100 16 C112 16 122 30 120 52 L116 54 L84 54 Z"/>
    <path d="M86 26 h28 M82 40 h6 M112 40 h6" class="fig-line"/>
    <rect x="86" y="45" width="28" height="10" rx="2"/>
    <path d="M72 82 L128 82 L126 168 L74 168 Z"/>
    <path d="M76 72 L84 82 M124 72 L116 82 M78 100 h44 M78 112 h44" class="fig-line"/>
    <rect x="77" y="140" width="13" height="24"/><rect x="93.5" y="140" width="13" height="24"/><rect x="110" y="140" width="13" height="24"/>
    <rect x="61" y="92" width="10" height="26"/>
    <path d="M68 192 L132 192 L133 206 L67 206 Z"/>
    <path d="M130 200 L142 200 L140 238 L128 238 Z"/>
    <rect x="57" y="200" width="12" height="22"/>
    <rect x="104" y="230" width="12" height="20"/>
    <rect x="74" y="288" width="20" height="18" rx="3"/><rect x="106" y="288" width="20" height="18" rx="3"/>
    <path d="M72 370 L96 370 L98 392 L64 392 L64 382 Z"/>
    <path d="M104 370 L128 370 L136 382 L136 392 L102 392 Z"/>
  </g>
  <g class="fig-gun" transform="translate(94 146) rotate(138) scale(1 -1)">
    <path d="M-75 -6 L-52 -8 L-52 6 L-72 10 Z"/>
    <path d="M-52 -7 L2 -7 L2 7 L-52 7 Z"/>
    <path d="M-36 7 L-28 7 L-32 22 L-40 20 Z"/>
    <path d="M-14 7 L-4 7 L0 30 L-10 32 Z"/>
    <path d="M2 -6 L52 -6 L52 6 L2 6 Z"/>
    <path d="M52 -2 L74 -2 L74 2 L52 2 Z"/>
    <rect x="74" y="-3" width="7" height="6"/>
    <path d="M-34 -7 L-34 -15 L-12 -15 L-12 -7 Z"/>
    <path d="M8 -2 h40 M8 2 h40" class="fig-line"/>
  </g>
  <g class="fig-body">
    <circle cx="121" cy="134" r="6"/><circle cx="74" cy="170" r="6"/>
  </g>
</svg>`,

  anchors: {
    head:     [0.50, 0.07],
    face:     [0.50, 0.125],
    chest:    [0.50, 0.30],
    shoulder: [0.33, 0.26],
    primary:  [0.57, 0.33],
    optic:    [0.50, 0.30],
    back:     [0.66, 0.19],
    hip:      [0.68, 0.55],
    belt:     [0.32, 0.53],
    thigh:    [0.55, 0.60],
    knee:     [0.42, 0.74],
    feet:     [0.42, 0.95]
  },

  // Where an item sits on the figure when it has no "anchor" of its own
  defaultAnchor(type, used) {
    const longGun = ["rifle", "smg", "sniper", "lmg", "shotgun"];
    if (longGun.includes(type)) return used.has("primary") ? "back" : "primary";
    return ({
      pistol: "hip", helmet: "head", goggles: "face", vest: "chest", optic: "optic",
      radio: "shoulder", grenade: "belt", medic: "thigh", tool: "knee", boots: "feet"
    })[type] || "chest";
  }
};
