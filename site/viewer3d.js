// 3D weapon viewer: rotatable low-poly rifle with simple attachments.
// Loaded on demand (dynamic import) so the normal page stays light.
import * as T from "./vendor/three.min.js";

// The M4 model (native units, metres) is turned so the muzzle points to +x and scaled by S.
// world = (-S*z, S*y, S*x) for a native point (x, y, z).
const S = 6.2;
const NATIVE = {
  bore: 0.0397, muzzle: -0.498, railTop: 0.066, opticRear: -0.028,
  hider: -0.452, light: { z: -0.33, y: 0.037, x: 0.0426 },
  upperMinY: 0.006, upperRearZ: 0.05     // receiver faces above/in front of this are the upper
};
const M4 = {
  src: "models/m4.glb",
  bore: S * NATIVE.bore,
  muzzle: -S * NATIVE.muzzle,
  hider: -S * NATIVE.hider,
  railTop: S * NATIVE.railTop,
  optic: -S * NATIVE.opticRear,
  light: { x: -S * NATIVE.light.z, y: S * NATIVE.light.y, z: S * NATIVE.light.x },
  center: { x: 0.70, y: -0.15 },
  floorY: -1.2
};

const COL = { black: 0x141517, bronze: 0x6a5032, metal: 0x1d1f22 };

function mat(color, rough = 0.6, metal = 0.25) {
  return new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true });
}

// Split a mesh's faces into two material groups: bronze where test(centroid) is true, original elsewhere.
function bronzeWhere(mesh, test) {
  const g = mesh.geometry, pos = g.attributes.position;
  const idx = g.index ? g.index.array : [...Array(pos.count).keys()];
  const keep = [], bronze = [], v = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i < idx.length; i += 3) {
    c.set(0, 0, 0);
    for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(mesh.matrixWorld));
    c.multiplyScalar(1 / 3);
    (test(c) ? bronze : keep).push(idx[i], idx[i + 1], idx[i + 2]);
  }
  const ng = g.clone();
  const dark = mesh.material.clone(); dark.color.setScalar(0.35); dark.roughness = 1; dark.roughnessMap = null; dark.metalnessMap = null;   // matte black lower
  ng.setIndex([...keep, ...bronze]);
  ng.clearGroups(); ng.addGroup(0, keep.length, 0); ng.addGroup(keep.length, bronze.length, 1);
  const orig = dark;
  const br = orig.clone();
  br.map = null; br.metalnessMap = null; br.roughnessMap = null;
  br.color = new T.Color(COL.bronze); br.metalness = 0.45; br.roughness = 0.55;
  mesh.geometry = ng; mesh.material = [orig, br];
}

// --- attachments: real GLB models ----------------------------------------------------------
// Each model is turned so its long axis runs along +x (front = +x), scaled to a real-world
// length and snapped to a spot on the rifle (see place()). Rotations were checked by eye.
const ATT = {
  reddot:     { src: "models/att-reddot.glb",     rot: [0, -Math.PI / 2, 0], len: 0.6 },
  acog:       { src: "models/att-acog.glb",       rot: [0, Math.PI, 0],      len: 0.95 },
  suppressor: { src: "models/att-suppressor.glb", rot: [0, Math.PI / 2, 0],  len: 1.05 },
  m600:       { src: "models/att-m600.glb",       rot: [-Math.PI / 2, 0, 0], len: 0.84, lift: 1.3 },
  afg:        { src: "models/att-afg.glb",        rot: [0, Math.PI / 2, 0],  len: 0.55, keep: (z) => z > -0.08 },  // file holds two copies
  foregrip:   { src: "models/att-foregrip.glb",   rot: [0, 0, 0],            height: 0.58 }
};
const attCache = new Map();
function loadAtt(key) {
  if (!attCache.has(key)) attCache.set(key, new Promise((res, rej) => new T.GLTFLoader().load(ATT[key].src, (g) => {
    const cfg = ATT[key], inner = g.scene;
    if (cfg.keep) inner.traverse((o) => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index ? o.geometry.index.array : [...Array(pos.count).keys()], out = [];
      for (let i = 0; i < idx.length; i += 3) if (cfg.keep((pos.getZ(idx[i]) + pos.getZ(idx[i + 1]) + pos.getZ(idx[i + 2])) / 3)) out.push(idx[i], idx[i + 1], idx[i + 2]);
      const g2 = o.geometry.clone(); g2.setIndex(out); o.geometry = g2.toNonIndexed();   // drops the unused copy, so the bounds are right
    });
    inner.rotation.set(...cfg.rot);
    const holder = new T.Group(); holder.add(inner); holder.updateMatrixWorld(true);
    let box = new T.Box3().setFromObject(holder), size = box.getSize(new T.Vector3());
    holder.scale.setScalar(cfg.height ? cfg.height / size.y : cfg.len / size.x);
    holder.updateMatrixWorld(true);
    box = new T.Box3().setFromObject(holder);
    // re-centre: origin at bottom-centre of the bounding box
    const c = box.getCenter(new T.Vector3());
    inner.position.sub(new T.Vector3(c.x, box.min.y, c.z).divideScalar(holder.scale.x));
    holder.updateMatrixWorld(true);
    holder.userData.box = new T.Box3().setFromObject(holder);
    holder.traverse((o) => { if (o.isMesh && o.material && cfg.lift) { o.material = o.material.clone(); o.material.color.multiplyScalar(cfg.lift); o.material.metalness = Math.min(o.material.metalness, 0.35); o.material.metalnessMap = null; } });   // fully metallic + dark room = pitch black
    holder.traverse((o) => { if (o.isMesh && o.material && o.material.transmission) { o.material.transmission = 0; o.material.transparent = true; o.material.opacity = 0.55; } });
    res(holder);
  }, undefined, rej)));
  return attCache.get(key).then((h) => { const c = h.clone(); c.userData.box = h.userData.box; return c; });
}

// --- gear wall: the rest of the loadout on a shelf behind the rifle ------------------------
// Items are photo cut-outs (PNG with alpha) on planes. The whole wall turns with the camera so it
// always stays behind the gun, and it is softened and dimmed so the rifle keeps the focus.
const WALL = { z: -7, shelfY: 1.5, width: 8.6 };
const REAL_W = { helm: 0.25, vest: 0.4, kleding: 0.45, holster: 0.2, bescherming: 0.19, accu: 0.13,
  lader: 0.12, gas: 0.09, "bb's": 0.1, tool: 0.1, opslag: 0.6 };

function wallTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(512, 230, 40, 512, 256, 520);
  g.addColorStop(0, "rgba(40,43,47,.8)"); g.addColorStop(0.6, "rgba(28,30,33,.5)"); g.addColorStop(1, "rgba(20,21,23,0)");
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  x.globalCompositeOperation = "destination-in";       // fade out top and bottom, no hard edges
  const v = x.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(0.25, "rgba(0,0,0,1)"); v.addColorStop(0.7, "rgba(0,0,0,1)"); v.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = v; x.fillRect(0, 0, 1024, 512);
  x.globalCompositeOperation = "source-atop";          // faint panel seams
  x.strokeStyle = "rgba(255,255,255,.035)"; x.lineWidth = 2;
  for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

function cutout(url, blur) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const pad = 8, c = document.createElement("canvas");
      const k = Math.min(1, 512 / Math.max(img.width, img.height));
      c.width = Math.round(img.width * k) + pad * 2; c.height = Math.round(img.height * k) + pad * 2;
      const x = c.getContext("2d"); x.filter = `blur(${blur}px)`;
      x.drawImage(img, pad, pad, c.width - pad * 2, c.height - pad * 2);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; res({ t, w: c.width, h: c.height });
    };
    img.onerror = () => res(null);
    img.src = url;
  });
}

async function buildWall(items) {
  const g = new T.Group();
  const wall = new T.Mesh(new T.PlaneGeometry(WALL.width * 1.5, WALL.width * 0.75),
    new T.MeshBasicMaterial({ map: wallTexture(), transparent: true, depthWrite: false }));
  wall.position.set(0, 0.4, WALL.z - 0.5); g.add(wall);
  const shelf = new T.Mesh(new T.BoxGeometry(WALL.width, 0.06, 0.7), new T.MeshStandardMaterial({ color: 0x24272a, roughness: 0.8, metalness: 0.3 }));
  shelf.position.set(0, WALL.shelfY - 0.03, WALL.z + 0.05); g.add(shelf);
  const lip = new T.Mesh(new T.BoxGeometry(WALL.width, 0.012, 0.012), new T.MeshBasicMaterial({ color: 0x45484c }));
  lip.position.set(0, WALL.shelfY, WALL.z + 0.4); g.add(lip);

  const loaded = (await Promise.all(items.map((it) => cutout(it.image, 1.6).then((c) => c && { ...it, ...c })))).filter(Boolean);
  // real width in world units, capped in height so nothing towers over the shelf
  const sized = loaded.map((it) => {
    let w = S * (REAL_W[(it.slot || "").toLowerCase()] || 0.12), h = w * it.h / it.w;
    if (h > 1.5) { w *= 1.5 / h; h = 1.5; }
    return { ...it, w, h };
  }).sort((a, b) => b.h - a.h);
  // biggest at the ends, smaller ones towards the middle (the middle sits behind the optic)
  const gap = 0.22, left = [], right = [];
  sized.forEach((it, n) => (n % 2 ? right : left).push(it));
  const place = (list, dir) => {
    let x = dir * (WALL.width / 2 - 0.3);
    list.forEach((it) => {
      const m = new T.Mesh(new T.PlaneGeometry(it.w, it.h), new T.MeshBasicMaterial({ map: it.t, transparent: true, alphaTest: 0.04, color: 0x7c7c7c, depthWrite: false }));
      m.position.set(x - dir * it.w / 2, WALL.shelfY + it.h / 2 - 0.02, WALL.z + 0.1);
      g.add(m); x -= dir * (it.w + gap);
    });
  };
  place(left, -1); place(right, 1);
  return g;
}

// soft contact shadow under the gun
function shadowDisc() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const m = new T.Mesh(new T.PlaneGeometry(6, 1.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(M4.center.x, M4.floorY, 0);
  return m;
}

export function createViewer() {
  const canvas = document.createElement("canvas");
  canvas.className = "v3d";
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.outputColorSpace = T.SRGBColorSpace;

  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 4, 5); scene.add(key);
  const rim = new T.DirectionalLight(0xdfe8ff, 2.2); rim.position.set(3, 3, -5); scene.add(rim);
  const fill = new T.DirectionalLight(0xffffff, 0.6); fill.position.set(4, -1, 4); scene.add(fill);
  scene.add(new T.AmbientLight(0xffffff, 0.15));

  const camera = new T.PerspectiveCamera(28, 16 / 9, 0.1, 100);
  const target = new T.Vector3(M4.center.x, M4.center.y, 0);
  camera.position.set(M4.center.x, M4.center.y + 0.3, 9.5);
  const controls = new T.OrbitControls(camera, canvas);
  controls.target.copy(target);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.enablePan = false; controls.minDistance = 4.5; controls.maxDistance = 13;
  controls.autoRotate = true; controls.autoRotateSpeed = 0.9;
  controls.minPolarAngle = Math.PI * 0.18; controls.maxPolarAngle = Math.PI * 0.78;
  controls.addEventListener("start", () => { controls.autoRotate = false; });

  const root = new T.Group(); scene.add(root);
  const backdrop = new T.Group(); backdrop.position.set(M4.center.x, 0, 0); scene.add(backdrop);
  let wallKey = null;
  function setWall(items) {
    const key = JSON.stringify(items || []);
    if (key === wallKey) return; wallKey = key; backdrop.clear();
    if (items && items.length) buildWall(items).then((w) => { if (wallKey === key) backdrop.add(w); });
  }
  root.add(shadowDisc());
  const atts = new T.Group(); root.add(atts);
  let gun = null, loading = null, finish = "black", wanted = {};

  const originals = new Map();
  function setFinish(f) {
    if (!gun || f === finish) return; finish = f;
    gun.traverse((o) => {
      if (!o.isMesh) return;
      if (!originals.has(o)) originals.set(o, { g: o.geometry, m: o.material });
      const { g, m } = originals.get(o);
      o.geometry = g; o.material = m;
      if (/StockGrip/.test(o.name)) { o.material = m.clone(); o.material.color.setScalar(0.3); o.material.roughness = 1; o.material.roughnessMap = null; o.material.metalnessMap = null; }   // olive stock -> near black
      if (f !== "half-bronze") return;
      if (/Receiver/.test(o.name)) bronzeWhere(o, (c) => c.y > S * NATIVE.upperMinY && c.x > -S * NATIVE.upperRearZ);
      if (/Handguard/.test(o.name)) bronzeWhere(o, (c) => c.x < M4.hider - 0.02);
    });
  }

  function load() {
    if (!loading) loading = new Promise((res, rej) => new T.GLTFLoader().load(M4.src, (g) => {
      gun = new T.Group();
      g.scene.scale.setScalar(S); g.scene.rotation.y = -Math.PI / 2;
      gun.add(g.scene); gun.updateMatrixWorld(true);
      root.add(gun); finish = null; measure(); res();
    }, undefined, rej));
    return loading;
  }

  // where the rail and handguard are, measured from the model once it has loaded
  let hg = null;
  function measure() {
    const b = new T.Box3();
    gun.traverse((o) => { if (o.isMesh && /Handguard/.test(o.name)) b.expandByObject(o); });
    hg = b.isEmpty() ? new T.Box3(new T.Vector3(1.4, 0, -0.17), new T.Vector3(2.8, 0.45, 0.17)) : b;
  }

  function place(slot, obj) {
    const b = obj.userData.box, len = b.max.x - b.min.x, h = b.max.y - b.min.y, d = b.max.z - b.min.z;
    if (slot === "optic") obj.position.set(M4.optic + len / 2 + (len > 0.7 ? 0.05 : 0.2), M4.railTop, 0);
    if (slot === "muzzle") obj.position.set(M4.hider + len / 2 - 0.06, M4.bore - h / 2, 0);
    if (slot === "light") obj.position.set(M4.hider - len / 2, M4.light.y - h / 2, hg.max.z + d / 2 - 0.06);
    if (slot === "grip") obj.position.set(hg.min.x + (hg.max.x - hg.min.x) * 0.62, hg.min.y - h + 0.03, 0);
  }

  // opts = { finish: "half-bronze"|"black", optic: "reddot"|"acog", muzzle: "suppressor", light: "m600", grip: "afg"|"foregrip" }
  let token = 0;
  async function show(opts) {
    wanted = opts; await load();
    const my = ++token;
    setFinish(opts.finish || "black");
    const want = ["optic", "muzzle", "light", "grip"].filter((k) => ATT[opts[k]]);
    const objs = await Promise.all(want.map((k) => loadAtt(opts[k]).catch((e) => { console.error(e); return null; })));
    if (my !== token) return;
    atts.clear();
    objs.forEach((o, n) => { if (o) { place(want[n], o); atts.add(o); } });
  }

  function resize() {
    const p = canvas.parentElement; if (!p) return;
    const w = p.clientWidth, h = p.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // distance at which the whole gun (about 5.8 units incl. suppressor) fits the width
    const fit = 1.2 * 3.1 / (Math.tan((camera.fov * Math.PI / 180) / 2) * Math.min(camera.aspect, 1.9));
    controls.maxDistance = Math.max(13, fit * 1.4); controls.minDistance = fit * 0.45;
    const dir = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).add(dir.multiplyScalar(fit));
  }
  const ro = new ResizeObserver(resize);
  function attach(el) { el.appendChild(canvas); ro.disconnect(); ro.observe(el); resize(); }

  function resetView() { camera.position.set(M4.center.x, M4.center.y + 0.3, 9.5); controls.target.copy(target); controls.autoRotate = true; }

  let running = true;
  (function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    if (!canvas.isConnected) return;
    controls.update();
    backdrop.rotation.y = Math.atan2(camera.position.x - backdrop.position.x, camera.position.z);   // wall stays behind the gun
    renderer.render(scene, camera);
  })();

  return { attach, show, setWall, resetView, canvas, camera, controls, ready: load };
}
