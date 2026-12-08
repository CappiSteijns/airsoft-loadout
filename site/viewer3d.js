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

// --- attachments, built from simple shapes -------------------------------------------------
function suppressor() {
  const g = new T.Group();
  const body = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.78, 20), mat(0x26292c, 0.55, 0.4));
  body.rotation.z = Math.PI / 2; g.add(body);
  for (let i = 0; i < 6; i++) {           // grooves
    const ring = new T.Mesh(new T.TorusGeometry(0.096, 0.008, 6, 20), mat(0x111214, 0.7, 0.2));
    ring.rotation.y = Math.PI / 2; ring.position.x = -0.25 + i * 0.1; g.add(ring);
  }
  const cap = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.04, 20), mat(0x3a3e42, 0.4, 0.6));
  cap.rotation.z = Math.PI / 2; cap.position.x = 0.39; g.add(cap);
  g.position.set(M4.hider + 0.39, M4.bore, 0);
  return g;
}

function redDot() {
  const g = new T.Group(), m = mat(0x1c1e20, 0.6, 0.3);
  const base = new T.Mesh(new T.BoxGeometry(0.46, 0.06, 0.15), m); base.position.set(0.23, 0.03, 0); g.add(base);
  const body = new T.Mesh(new T.BoxGeometry(0.32, 0.1, 0.17), m); body.position.set(0.16, 0.11, 0); g.add(body);
  const hoodShape = new T.Shape();       // tall frame at the front
  hoodShape.moveTo(0, 0); hoodShape.lineTo(0.08, 0); hoodShape.lineTo(0.08, 0.26); hoodShape.lineTo(0.02, 0.26); hoodShape.lineTo(0, 0.2);
  const hood = new T.Mesh(new T.ExtrudeGeometry(hoodShape, { depth: 0.17, bevelEnabled: false }), m);
  hood.position.set(0.34, 0.06, -0.085); g.add(hood);
  const lens = new T.Mesh(new T.BoxGeometry(0.01, 0.15, 0.13),
    new T.MeshStandardMaterial({ color: 0x5a2a2a, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.75 }));
  lens.position.set(0.35, 0.2, 0); g.add(lens);
  const dial = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.04, 16), mat(0x2c2f32, 0.5, 0.5));
  dial.position.set(0.18, 0.18, 0); g.add(dial);
  g.position.set(M4.optic, M4.railTop, 0);
  return g;
}

function flashlight() {
  const g = new T.Group(), m = mat(0x17191b, 0.5, 0.4);
  const tube = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.42, 16), m); tube.rotation.z = Math.PI / 2; tube.position.x = 0.21; g.add(tube);
  const head = new T.Mesh(new T.CylinderGeometry(0.065, 0.05, 0.16, 16), m); head.rotation.z = Math.PI / 2; head.position.x = 0.48; g.add(head);
  const lens = new T.Mesh(new T.CircleGeometry(0.058, 20), new T.MeshBasicMaterial({ color: 0xfff6d8 }));
  lens.rotation.y = Math.PI / 2; lens.position.x = 0.561; g.add(lens);
  const mount = new T.Mesh(new T.BoxGeometry(0.14, 0.05, 0.05), m); mount.position.set(0.22, 0, -0.04); g.add(mount);
  // soft beam
  const beamGeo = new T.CylinderGeometry(0.05, 0.42, 1.8, 32, 1, true);
  beamGeo.translate(0, 0.9, 0);
  const beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({
    color: 0xfff3d0, transparent: true, opacity: 0.035, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending
  }));
  beam.rotation.z = -Math.PI / 2; beam.position.x = 0.56; g.add(beam);
  g.position.set(M4.light.x, M4.light.y, M4.light.z);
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
      root.add(gun); finish = null; res();
    }, undefined, rej));
    return loading;
  }

  // wanted = { finish: "half-bronze"|"black", optic: bool, muzzle: bool, light: bool }
  async function show(opts) {
    wanted = opts; await load();
    setFinish(opts.finish || "black");
    atts.clear();
    if (opts.optic) atts.add(redDot());
    if (opts.muzzle) atts.add(suppressor());
    if (opts.light) atts.add(flashlight());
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
    controls.update(); renderer.render(scene, camera);
  })();

  return { attach, show, resetView, canvas, ready: load };
}
