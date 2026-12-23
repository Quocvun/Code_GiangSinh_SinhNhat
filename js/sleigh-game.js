// Game 1: Xe tuần lộc giao quà — hạt phát sáng xanh biển / vàng kim trên nền đêm cực quang (Canvas 2D, không cần thư viện)
// Chạm vào vòng sáng trên mặt tuyết để thả quà. Combo liên tiếp nhân điểm, vòng vàng = 2 quà, vòng hết giờ mà chưa chạm = mất tim.
const TAU = Math.PI * 2;
const R = Math.random;
const rand = (a, b) => a + R() * (b - a);
let GOAL = 18; // đổi theo chế độ trong reset()
let TIME = 75;

const CSS = `
.sl-root{position:fixed;inset:0;z-index:9000;background:#050b26;touch-action:none;user-select:none;-webkit-user-select:none;font-family:'Be Vietnam Pro',system-ui,sans-serif;color:#fff}
.sl-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.sl-hud{position:absolute;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));height:54px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;border-radius:18px;background:rgba(14,26,58,.62);border:1px solid rgba(170,210,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 0 24px rgba(80,150,255,.25);pointer-events:none}
.sl-gifts{font:700 24px/1 'Be Vietnam Pro',system-ui,sans-serif;color:#ffe08a;display:flex;gap:8px;align-items:baseline}
.sl-gifts span{color:#fff;opacity:.9}
.sl-combo{position:absolute;left:50%;top:-8px;transform:translateX(-50%);min-width:88px;padding:7px 12px 8px;text-align:center;border-radius:16px;background:linear-gradient(180deg,rgba(86,62,14,.92),rgba(40,28,8,.92));border:2px solid #f2c566;box-shadow:0 0 22px rgba(255,205,100,.55);font:600 11px/1 'Be Vietnam Pro',system-ui,sans-serif;letter-spacing:.04em;color:#ffe9a8;transition:transform .15s}
.sl-combo.pop{transform:translateX(-50%) scale(1.14)}
.sl-combo b{display:block;font:800 26px/1.05 'Be Vietnam Pro',system-ui,sans-serif;color:#ffd452}
.sl-time{text-align:right;font:700 24px/1 inherit}
.sl-hearts{color:#ff4d6d;font-size:13px;margin-top:5px;letter-spacing:2px}
.sl-hearts i{opacity:.25;font-style:normal}
.sl-skip{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(80px + env(safe-area-inset-top));padding:9px 16px;border-radius:999px;background:rgba(14,26,58,.6);border:1px solid rgba(170,210,255,.25);color:#e8f2ff;font:600 15px 'Be Vietnam Pro',system-ui,sans-serif;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);cursor:pointer}
.sl-end{position:absolute;inset:0;display:grid;place-items:center;padding:20px;background:rgba(5,10,32,.74);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.sl-end.hidden{display:none}
.sl-card{max-width:340px;width:100%;text-align:center;padding:24px 20px;border-radius:22px;background:rgba(14,26,58,.85);border:1px solid rgba(255,214,120,.45);box-shadow:0 0 40px rgba(80,150,255,.3)}
.sl-card h3{margin:0 0 8px;font-size:22px;color:#ffe08a}
.sl-card p{margin:0 0 16px;opacity:.88;line-height:1.5}
.sl-card button{margin:4px;padding:11px 22px;border-radius:999px;border:1px solid rgba(255,233,168,.8);font:700 16px 'Be Vietnam Pro',system-ui,sans-serif;cursor:pointer;color:#4a3200;background:linear-gradient(180deg,#ffe9a8,#f2b84b 60%,#d9962a)}
.sl-card button.g{color:#e8f2ff;background:rgba(255,255,255,.12);border-color:rgba(170,210,255,.35)}
`;

// ---------- Hình khối bằng hạt: xe trượt Santa + 4 tuần lộc ----------
const BLUE = ['#bfefff', '#7fe3ff', '#4aa8ff', '#2a6bff', '#ffffff'];
const GOLD = ['#ffe9a8', '#ffd452', '#fff1b8'];
const pick = (a) => a[(R() * a.length) | 0];
function makeStrip(c) {
  const cv = document.createElement('canvas'); cv.width = 2; cv.height = 64;
  const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.7, `rgba(${c},.45)`); g.addColorStop(0.93, `rgba(${c},.95)`); g.addColorStop(1, `rgba(${c},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 2, 64); return cv;
}
function buildShapes() {
  const sl = [];
  const dr = [];
  const add = (arr, x, y, gold, extra) => arr.push({ x, y, c: gold ? pick(GOLD) : pick(BLUE), s: 0.8 + R() * 1.6, ph: R() * TAU, ...extra });
  const fillEll = (a, cx, cy, rx, ry, n, g = 0.08) => { for (let i = 0; i < n; i++) { const t = R() * TAU; const r = Math.sqrt(R()); add(a, cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r, R() < g); } };
  const ring = (a, cx, cy, rx, ry, n, a0 = 0, a1 = TAU, g = 0.7) => { for (let i = 0; i < n; i++) { const t = a0 + ((a1 - a0) * i) / n; add(a, cx + Math.cos(t) * rx + rand(-1, 1), cy + Math.sin(t) * ry + rand(-1, 1), R() < g); } };
  const line = (a, x1, y1, x2, y2, n, g = 0.6) => { for (let i = 0; i < n; i++) { const t = i / n; add(a, x1 + (x2 - x1) * t + rand(-1, 1), y1 + (y2 - y1) * t + rand(-1, 1), R() < g); } };
  const quad = (a, p0, c, p1, n, g = 0.8) => { for (let i = 0; i < n; i++) { const t = i / n; const u = 1 - t; add(a, u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0] + rand(-1, 1), u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1] + rand(-1, 1), R() < g); } };

  // Xe trượt
  fillEll(sl, -5, -4, 100, 26, 320, 0.05);
  ring(sl, -5, -4, 100, 26, 170, 0, TAU, 0.8);
  ring(sl, 100, -32, 20, 22, 60, Math.PI * 0.6, Math.PI * 2.2, 0.9);
  ring(sl, -104, -34, 16, 18, 40, -Math.PI * 0.2, Math.PI * 1.3, 0.9);
  quad(sl, [-115, 52], [0, 70], [125, 38], 120, 0.9);
  line(sl, -70, 22, -74, 56, 14); line(sl, 0, 28, 0, 64, 14); line(sl, 70, 24, 74, 50, 14);
  // Santa
  fillEll(sl, -28, -34, 22, 26, 150, 0);
  fillEll(sl, -22, -66, 13, 13, 90, 0);
  for (let i = 0; i < 80; i++) { let u = R(); let v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } add(sl, -34 + 24 * u + 32 * v, -72 - 4 * u - 32 * v, 0); }
  fillEll(sl, -2, -104, 5, 5, 24, 0.9);
  fillEll(sl, -14, -56, 9, 8, 30, 0);
  line(sl, -10, -36, 30, -28, 26, 0);
  // Quà trên xe
  [[-86, -46, 26], [-62, -58, 20]].forEach(([cx, cy, s]) => {
    line(sl, cx - s / 2, cy - s / 2, cx + s / 2, cy - s / 2, 14, 1); line(sl, cx - s / 2, cy + s / 2, cx + s / 2, cy + s / 2, 14, 1);
    line(sl, cx - s / 2, cy - s / 2, cx - s / 2, cy + s / 2, 14, 1); line(sl, cx + s / 2, cy - s / 2, cx + s / 2, cy + s / 2, 14, 1);
    line(sl, cx, cy - s / 2, cx, cy + s / 2, 12, 1); fillEll(sl, cx, cy, s / 2, s / 2, 40, 0.1);
  });

  // Tuần lộc (hướng sang phải), chân có tham số để chạy
  fillEll(dr, 0, 0, 34, 13, 170, 0.05);
  ring(dr, 0, 0, 34, 13, 80, 0, TAU, 0.3);
  quad(dr, [26, -4], [38, -14], [44, -28], 26, 0.1);
  fillEll(dr, 50, -30, 11, 7, 60, 0);
  ring(dr, 50, -30, 11, 7, 30, 0, TAU, 0.2);
  line(dr, 52, -36, 48, -58, 16, 1); line(dr, 48, -58, 36, -70, 12, 1); line(dr, 48, -58, 56, -74, 12, 1);
  line(dr, 44, -36, 38, -56, 14, 1); line(dr, 38, -56, 28, -64, 10, 1); line(dr, 38, -56, 44, -72, 10, 1);
  fillEll(dr, -36, -4, 6, 4, 20, 0.2);
  for (let l = 0; l < 4; l++) for (let i = 0; i < 16; i++) add(dr, 0, 0, R() < 0.2, { leg: l, t: i / 16 });
  return { sl, dr };
}
const DEER = [[150, -25, 0.8], [215, -62, 0.75], [280, -30, 0.7], [340, -64, 0.65]];
const LEG_X = [-24, -14, 16, 26];

// ---------- Xe tuần lộc 3D (Three.js), vẽ ra canvas trong suốt rồi ghép vào game ----------
let ride3D;
function makeRide3D(weak) {
  const THREE = window.THREE;
  if (!THREE) return null;
  try {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(weak ? 900 : 1400, weak ? 576 : 896, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });
    const basic = (color) => new THREE.MeshBasicMaterial({ color });
    const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, clearcoat: 0.8, clearcoatRoughness: 0.2, ...o });
    const furMat = (c) => mat(c, { roughness: 1, emissive: 0x333344, emissiveIntensity: 0.35 });
    const mk = (gn, ga, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE[`${gn}Geometry`](...ga), m); o.position.set(x, y, z); return o; };
    const taper = (p1, p2, r1, r2, m, seg = 16) => {
      const a = new THREE.Vector3(...p1); const d = new THREE.Vector3(...p2).sub(a); const len = d.length();
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, seg), m);
      o.position.copy(a).addScaledVector(d, 0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      for (const [r, y] of [[r1, -len / 2], [r2, len / 2]]) o.add(mk('Sphere', [r, seg, 12], m, 0, y, 0));
      return o;
    };
    const glowSprite = () => new THREE.Group(); // mũi đỏ không cần quầng sáng
  // Ống cong mượt đi qua các điểm
  const tube = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 32, r, 8, false), m);
  const oval = (r, m, p, sc, rz = 0) => {
    const o = mk('Sphere', [r, 20, 16], m, ...p);
    o.scale.set(...sc);
    o.rotation.z = rz;
    return o;
  };

  function makeReindeer(lead, phase) {
    const g = new THREE.Group();
    const coat = mat(0x8a4b25, { roughness: 0.75 });
    const cream = furMat(0xf1e2c6);
    const dark = mat(0x2b1a12, { roughness: 0.6 });
    const horn = mat(0x6b3f22, { roughness: 0.7 });
    const red = mat(0xc81f2e, { roughness: 0.45 });
    const gold = mat(0xf2c14e, { metalness: 0.8, roughness: 0.3, emissive: 0x4a3000, emissiveIntensity: 0.5 });
    g.add(oval(0.5, coat, [0, 1.15, 0], [1.5, 0.82, 0.76], 0.06), oval(0.42, coat, [-0.45, 1.19, 0], [1.05, 1, 0.95]),
      oval(0.4, cream, [0.55, 1.12, 0], [0.9, 1.05, 0.85]), oval(0.36, cream, [0.05, 0.96, 0], [1.6, 0.6, 0.85]),
      taper([0.55, 1.25, 0], [0.98, 1.85, 0], 0.26, 0.15, coat, 16), taper([0.72, 1.18, 0], [1.05, 1.75, 0], 0.17, 0.1, cream, 12),
      oval(0.13, cream, [-0.86, 1.34, 0], [0.8, 1.3, 0.8], 0.6));
    // đai đỏ viền vàng + chuông
    for (const [x, ry, rz] of [[0.06, 0.4, 0], [0.62, 0.37, -0.5]]) {
      const band = new THREE.Group();
      band.position.set(x, 1.14, 0);
      band.rotation.z = rz;
      for (const [dx, t, m] of [[0, 0.05, red], [0.065, 0.016, gold], [-0.065, 0.016, gold]]) {
        const o = mk('Torus', [1, t / ry, 8, 32], m, dx, 0, 0);
        o.rotation.y = Math.PI / 2;
        o.scale.set(ry, ry * 1.03, ry);
        band.add(o);
      }
      g.add(band);
    }
    for (const sz of [-1, 1]) g.add(mk('Sphere', [0.055, 10, 8], gold, 0.82, 0.98, sz * 0.24));

    const head = new THREE.Group();
    head.position.set(1.05, 1.95, 0);
    head.add(oval(0.23, coat, [0, 0, 0], [1.1, 1, 0.9]), taper([0.08, -0.02, 0], [0.45, -0.15, 0], 0.17, 0.095, coat, 16),
      oval(0.105, cream, [0.43, -0.17, 0], [1.2, 0.9, 1]), mk('Sphere', [0.068, 12, 10], lead ? basic(0xff2a3a) : dark, 0.55, -0.13, 0),
      tube([[0.36, -0.02, 0.1], [0.34, -0.22, 0], [0.36, -0.02, -0.1]], 0.022, red));
    if (lead) head.add(glowSprite(0xff2a3a, 1.8, 0.9).translateX(0.55).translateY(-0.13));
    for (const s of [-1, 1]) {
      head.add(mk('Sphere', [0.048, 10, 8], basic(0x170d08), 0.17, 0.06, s * 0.17), mk('Sphere', [0.015, 6, 6], basic(0xffffff), 0.19, 0.085, s * 0.205),
        oval(0.1, coat, [-0.14, 0.2, s * 0.23], [0.45, 1.5, 0.7], 0.7),
        tube([[-0.02, 0.18, s * 0.09], [-0.18, 0.5, s * 0.2], [-0.2, 0.82, s * 0.34], [-0.02, 1.08, s * 0.36]], 0.032, horn),
        tube([[-0.14, 0.4, s * 0.17], [0.08, 0.5, s * 0.22], [0.2, 0.7, s * 0.24]], 0.022, horn),
        tube([[-0.21, 0.66, s * 0.27], [-0.42, 0.82, s * 0.34], [-0.46, 1.02, s * 0.36]], 0.021, horn),
        tube([[-0.17, 0.88, s * 0.35], [0.06, 0.92, s * 0.37], [0.12, 1.04, s * 0.38]], 0.017, horn));
    }
    g.add(head);

    // chân có khớp gối
    const legs = [];
    for (const [hx, hz, ph, front] of [[0.48, 0.22, 0, true], [0.48, -0.22, 0.5, true], [-0.52, 0.22, 2.6, false], [-0.52, -0.22, 3.1, false]]) {
      const hip = new THREE.Group();
      hip.position.set(hx, 1.0, hz);
      const knee = new THREE.Group();
      knee.position.y = -0.45;
      hip.add(taper([0, 0.08, 0], [0, -0.45, 0], 0.13, 0.065, coat, 12), knee);
      knee.add(mk('Sphere', [0.067, 10, 8], coat), taper([0, 0, 0], [0, -0.42, 0], 0.058, 0.04, coat, 10),
        taper([0, -0.3, 0], [0, -0.42, 0], 0.05, 0.048, cream, 10), taper([0, -0.42, 0], [0.02, -0.52, 0], 0.05, 0.075, dark, 10));
      g.add(hip);
      legs.push({ hip, knee, ph, front });
    }
    g.userData = { legs, head, phase };
    return g;
  }

  function buildSleigh() {
    const g = new THREE.Group();
    const red = phys(0xc4161f, { roughness: 0.3 });
    const green = mat(0x14503a, { roughness: 0.95 });
    const gold = mat(0xf2c14e, { metalness: 0.8, roughness: 0.28, emissive: 0x4a3000, emissiveIntensity: 0.55 });
    const fur = furMat(0xffffff);
    const redC = mat(0xd2202c, { roughness: 0.75 });
    const black = mat(0x16161c, { roughness: 0.4 });

    // hai vách cong kiểu cổ điển viền vàng, ván trượt uốn xoắn
    const sh = new THREE.Shape();
    sh.moveTo(-1.5, 0.55);
    sh.bezierCurveTo(-2.1, 0.9, -2.0, 1.9, -2.3, 2.5);
    sh.bezierCurveTo(-1.6, 2.6, -1.3, 1.6, -0.6, 1.45);
    sh.bezierCurveTo(0.2, 1.25, 0.8, 1.35, 1.4, 1.9);
    sh.bezierCurveTo(2.2, 2.0, 2.1, 0.8, 1.3, 0.55);
    sh.lineTo(-1.5, 0.55);
    const side = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 24 });
    const rim = sh.getPoints(16);
    for (const sz of [-1, 1]) {
      const z = sz * 0.72;
      const wall = new THREE.Mesh(side, red);
      wall.position.z = z - 0.04;
      g.add(wall, tube(rim.map((p) => [p.x, p.y, z + sz * 0.09]), 0.055, gold),
        tube([[2.0, 0.75, z], [2.35, 0.55, z], [2.3, 0.15, z], [1.6, 0.0, z], [0, 0, z], [-1.7, 0.0, z], [-2.2, 0.2, z], [-2.15, 0.55, z], [-1.85, 0.5, z], [-1.9, 0.3, z]], 0.065, gold),
        tube([[-1.0, 0.02, z], [-0.85, 0.3, z], [-1.0, 0.58, z]], 0.045, gold), tube([[0.85, 0.02, z], [1.0, 0.3, z], [0.85, 0.58, z]], 0.045, gold));
    }
    g.add(mk('Box', [2.9, 0.12, 1.4], red, -0.1, 0.6, 0), oval(0.8, green, [-1.65, 1.75, 0], [0.45, 1.05, 0.85], 0.25),
      mk('Box', [1.0, 0.3, 1.3], green, -1.0, 0.95, 0), tube([[1.4, 1.9, -0.75], [1.4, 1.9, 0.75]], 0.16, red), tube([[1.55, 1.1, -0.7], [1.55, 1.1, 0.7]], 0.3, red));

    // túi quà
    g.add(oval(0.5, mat(0x8a5a2b, { roughness: 0.95 }), [-2.0, 2.35, -0.2], [1, 1.1, 1]), mk('Box', [0.35, 0.35, 0.35], mat(0x2e86de), -1.75, 2.85, -0.1));

    // ông già Noel ngồi cầm cương
    g.add(oval(0.48, redC, [-0.9, 1.7, 0], [0.92, 1.12, 1]), mk('Torus', [0.43, 0.065, 10, 28], black, -0.9, 1.52, 0).rotateX(Math.PI / 2),
      mk('Box', [0.08, 0.18, 0.22], gold, -0.45, 1.52, 0), tube([[-0.5, 2.05, 0], [-0.46, 1.65, 0]], 0.05, fur));
    for (const s of [-1, 1]) {
      g.add(taper([-0.8, 1.3, s * 0.22], [-0.1, 1.42, s * 0.3], 0.2, 0.17, redC, 14), taper([-0.1, 1.42, s * 0.3], [0.15, 0.85, s * 0.32], 0.16, 0.14, redC, 14),
        oval(0.16, fur, [0.15, 0.9, s * 0.32], [1, 0.6, 1]), oval(0.18, black, [0.27, 0.74, s * 0.32], [1.4, 0.8, 1]),
        tube([[-0.85, 2.02, s * 0.4], [-0.55, 1.65, s * 0.56], [-0.05, 1.82, s * 0.36]], 0.12, redC),
        oval(0.12, fur, [-0.08, 1.8, s * 0.37], [0.7, 1, 1], 0.5), mk('Sphere', [0.11, 12, 10], black, 0.04, 1.85, s * 0.35));
    }
    const skin = mat(0xffcfb3, { roughness: 0.6 });
    const santa = new THREE.Group();
    santa.position.set(-0.82, 2.5, 0);
    santa.add(mk('Sphere', [0.3, 28, 20], skin), oval(0.24, fur, [0.13, -0.27, 0], [0.8, 1.15, 1.05]),
      mk('Sphere', [0.07, 14, 10], mat(0xf08a80), 0.31, -0.02, 0),
      mk('Torus', [0.28, 0.07, 12, 32], fur, 0, 0.17, 0).rotateX(Math.PI / 2),
      taper([0, 0.19, 0], [-0.12, 0.5, 0], 0.27, 0.17, redC, 24), taper([-0.12, 0.5, 0], [-0.45, 0.52, 0], 0.17, 0.06, redC, 24),
      mk('Sphere', [0.11, 16, 12], fur, -0.48, 0.52, 0));
    for (const s of [-1, 1]) {
      santa.add(oval(0.1, fur, [0.29, -0.11, s * 0.08], [0.7, 0.6, 1.3]), mk('Sphere', [0.035, 10, 8], black, 0.28, 0.07, s * 0.1),
        mk('Torus', [0.07, 0.01, 8, 24], gold, 0.31, 0.06, s * 0.1).rotateY(Math.PI / 2), oval(0.12, fur, [-0.05, -0.1, s * 0.25], [1, 1.4, 0.8]));
    }
    g.add(santa);

    // 4 tuần lộc xếp 2 hàng, con đầu mũi đỏ
    const deer = [];
    [[4.3, -0.85], [4.0, 0.85], [6.8, -0.85], [6.5, 0.85]].forEach(([x, z], i) => {
      const d = makeReindeer(i === 3, i);
      d.position.set(x, 0, z);
      g.add(d);
      deer.push(d);
      g.add(tube([[0.05, 1.85, z * 0.4], [2.2, 1.35, z * 0.8], [x + 0.65, 1.45, z + Math.sign(z) * 0.3], [x + 1.4, 1.8, z + Math.sign(z) * 0.1]], 0.018, redC));
    });
    g.userData.animate = (t) => {
      deer.forEach((d) => {
        const u = d.userData;
        const w = t * 9 + u.phase * 0.5;
        d.position.y = Math.sin(w) * 0.1;
        d.rotation.z = Math.sin(w + 1.2) * 0.05;
        u.legs.forEach((l) => {
          const a = Math.sin(w + l.ph);
          l.hip.rotation.z = a * 0.75 + (l.front ? 0.25 : -0.2);
          l.knee.rotation.z = (l.front ? -1 : 1) * (0.25 + 0.55 * Math.max(0, Math.cos(w + l.ph)));
        });
        u.head.rotation.z = Math.sin(w + 1) * 0.06;
      });
      g.rotation.z = 0.04 + Math.sin(t * 2) * 0.025;
    };
    return g;
  }

    const model = buildSleigh();
    model.position.set(-2.8, -1.5, 0);
    const turn = new THREE.Group();
    turn.rotation.y = -0.45; // nhìn chéo 3/4 như ảnh mẫu
    turn.add(model);
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight(0xfff1dc, 1.15); sun.position.set(3, 6, 7);
    const rim = new THREE.DirectionalLight(0x7fc8ff, 0.8); rim.position.set(-6, 3, -4);
    scene.add(turn, sun, rim, new THREE.HemisphereLight(0xcfe0ff, 0x5a3a30, 0.75));
    const camera = new THREE.PerspectiveCamera(22, 1400 / 896, 1, 60);
    camera.position.set(0, 4.2, 19);
    camera.lookAt(0, 0, 0);
    return { cv: renderer.domElement, draw(t) { model.userData.animate(t); renderer.render(scene, camera); } };
  } catch (e) {
    console.warn(e);
    return null;
  }
}

export function initSleighGame({ onNext, onSkip } = {}) {
  let S = null; // phiên đang chạy (null khi đã đóng) — mọi thứ nằm trong S để dọn sạch một lần
  let shapes = null;
  let lastGifts = 0;

  function injectCss() {
    if (document.getElementById('sl-style')) return;
    const st = document.createElement('style');
    st.id = 'sl-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function blip(f, d = 0.09, type = 'triangle', vol = 0.06) {
    try {
      if (!S.ac) S.ac = new (window.AudioContext || window.webkitAudioContext)();
      const o = S.ac.createOscillator();
      const g = S.ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, S.ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, S.ac.currentTime + d);
      o.connect(g); g.connect(S.ac.destination);
      o.start(); o.stop(S.ac.currentTime + d);
    } catch (e) { /* thiếu WebAudio thì bỏ qua âm thanh */ }
  }

  // ---------- Nền tĩnh vẽ sẵn 1 lần: trời sao, làng tuyết, mặt đường, thông, đèn ----------
  function paintBackground() {
    const { W, H, dpr } = S;
    S.tl = [];
    const c = document.createElement('canvas');
    c.width = W * dpr; c.height = H * dpr;
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#040920'); sky.addColorStop(0.45, '#0b1d4a'); sky.addColorStop(0.64, '#1b3d75'); sky.addColorStop(1, '#0c1d44');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { x.globalAlpha = rand(0.2, 0.9); x.fillStyle = '#e8f4ff'; x.beginPath(); x.arc(R() * W, R() * H * 0.62, rand(0.4, 1.4), 0, TAU); x.fill(); }
    x.globalAlpha = 1;
    const hy = H * 0.64;
    const fir = (fx, fy, h, w, snow = true, rec = false) => {
      for (let i = 0; i < 4; i++) {
        const ty = fy - h + i * h * 0.2; const by = ty + h * 0.34; const ww = w * (0.4 + i * 0.22);
        x.fillStyle = '#0c2b30'; x.beginPath(); x.moveTo(fx, ty); x.lineTo(fx - ww / 2, by); x.lineTo(fx + ww / 2, by); x.fill();
        if (snow) { x.fillStyle = 'rgba(233,243,255,.85)'; x.beginPath(); x.moveTo(fx, ty); x.lineTo(fx - ww * 0.28, ty + h * 0.1); x.lineTo(fx + ww * 0.28, ty + h * 0.1); x.fill(); }
        if (rec) for (let k = 0; k < 6; k++) { const yy = ty + R() * (by - ty); const half = (ww / 2) * ((yy - ty) / (by - ty)); S.tl.push({ x: fx + rand(-half, half) * 0.85, y: yy, c: pick(['#ff5a6e', '#ffd452', '#4ce08a', '#5aa9ff', '#ff85d0']), ph: R() * TAU }); }
      }
    };
    x.fillStyle = '#112a52';
    x.beginPath(); x.moveTo(0, hy + 8); for (let i = 0; i <= 12; i++) x.lineTo((W / 12) * i, hy - 10 - Math.sin(i * 1.3) * 12); x.lineTo(W, hy + 30); x.lineTo(0, hy + 30); x.fill();
    for (let i = 0; i < 16; i++) fir(R() * W, hy + 10, rand(30, 56), rand(18, 28));
    const win = (wx, wy, w, h) => { x.fillStyle = '#ffd27a'; x.fillRect(wx, wy, w, h); };
    const house = (hx, hy2, w, h) => {
      x.fillStyle = '#4a3328'; x.fillRect(hx, hy2 - h, w, h);
      x.fillStyle = '#e4eefc'; x.beginPath(); x.moveTo(hx - 4, hy2 - h); x.lineTo(hx + w / 2, hy2 - h - h * 0.55); x.lineTo(hx + w + 4, hy2 - h); x.fill();
      win(hx + w * 0.2, hy2 - h * 0.65, w * 0.16, h * 0.3); win(hx + w * 0.62, hy2 - h * 0.65, w * 0.16, h * 0.3);
    };
    const u = Math.min(W / 390, 1.4);
    house(W * 0.1, hy + 24, 50 * u, 28 * u); house(W * 0.34, hy + 20, 42 * u, 24 * u); house(W * 0.76, hy + 26, 58 * u, 32 * u);
    x.fillStyle = '#4e382d'; x.fillRect(W * 0.04, hy - 14 * u, 30 * u, 44 * u); x.fillStyle = '#e4eefc'; x.beginPath(); x.moveTo(W * 0.04 - 3, hy - 14 * u); x.lineTo(W * 0.04 + 15 * u, hy - 44 * u); x.lineTo(W * 0.04 + 33 * u, hy - 14 * u); x.fill();
    win(W * 0.04 + 12 * u, hy - 2 * u, 6 * u, 12 * u);
    // Tuyết
    const gr = x.createLinearGradient(0, hy, 0, H);
    gr.addColorStop(0, '#9fb9de'); gr.addColorStop(0.4, '#cfe0f5'); gr.addColorStop(1, '#8aa5cf');
    x.fillStyle = gr; x.beginPath(); x.moveTo(0, hy + 24); x.quadraticCurveTo(W * 0.3, hy + 4, W * 0.6, hy + 20); x.quadraticCurveTo(W * 0.85, hy + 30, W, hy + 14); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 12 * u; x.lineCap = 'round';
    x.beginPath(); x.moveTo(W * 0.5, hy + 22); x.bezierCurveTo(W * 0.3, H * 0.78, W * 0.62, H * 0.86, W * 0.4, H); x.stroke();
    fir(W * 0.05, H * 0.98, H * 0.26, W * 0.26, true, true); fir(W * 0.96, H * 0.97, H * 0.28, W * 0.28, true, true);
    [[W * 0.2, H * 0.84], [W * 0.82, H * 0.76]].forEach(([lx, ly]) => {
      const g2 = x.createRadialGradient(lx, ly - 40 * u, 0, lx, ly - 40 * u, 38 * u); g2.addColorStop(0, 'rgba(255,210,122,.7)'); g2.addColorStop(1, 'rgba(255,210,122,0)');
      x.fillStyle = g2; x.fillRect(lx - 40 * u, ly - 80 * u, 80 * u, 80 * u);
      x.fillStyle = '#1b2233'; x.fillRect(lx - 1.5, ly - 44 * u, 3, 44 * u); x.fillStyle = '#ffd27a'; x.fillRect(lx - 5 * u, ly - 54 * u, 10 * u, 11 * u);
    });
    // Trăng + quầng sáng, rồi tối góc (vignette) cho chiều sâu
    const mx = W * 0.15; const my = H * 0.1;
    const mg = x.createRadialGradient(mx, my, 0, mx, my, 90 * u); mg.addColorStop(0, 'rgba(255,244,214,.55)'); mg.addColorStop(1, 'rgba(255,244,214,0)');
    x.fillStyle = mg; x.fillRect(mx - 90 * u, my - 90 * u, 180 * u, 180 * u);
    x.fillStyle = '#fff4d6'; x.beginPath(); x.arc(mx, my, 15 * u, 0, TAU); x.fill();
    x.fillStyle = 'rgba(200,190,170,.35)'; x.beginPath(); x.arc(mx - 4 * u, my - 3 * u, 4 * u, 0, TAU); x.arc(mx + 5 * u, my + 4 * u, 3 * u, 0, TAU); x.fill();
    const vg = x.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,20,0)'); vg.addColorStop(1, 'rgba(0,0,20,.5)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
    S.bg = c;
  }

  function resize() {
    S.dpr = Math.min(window.devicePixelRatio || 1, 2);
    S.W = window.innerWidth; S.H = window.innerHeight;
    S.cv.width = S.W * S.dpr; S.cv.height = S.H * S.dpr;
    S.ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    S.sc = Math.min(S.W / 600, S.H / 760);
    S.weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 4) <= 2;
    paintBackground();
    if (!S.flakes) {
      S.flakes = Array.from({ length: S.weak ? 60 : 110 }, () => ({ x: R(), y: R(), z: R() < 0.2 ? 2 : R() < 0.5 ? 1 : 0, ph: R() * TAU }));
      S.flakes.forEach((f) => { f.r = [0.9, 1.5, 2.6][f.z]; f.sp = [0.04, 0.07, 0.13][f.z] * rand(0.8, 1.3); f.a = [0.45, 0.65, 0.85][f.z]; });
      S.tw = Array.from({ length: 70 }, () => ({ x: R(), y: R(), r: rand(1, 2.2), ph: R() * TAU, sp: rand(1, 3.5) }));
      S.shoot = []; S.shootT = 1.5;
      S.strips = ['70,255,190', '140,110,255', '80,190,255'].map(makeStrip);
    }
  }

  // [dễ, thường, khó]
  const MODES = [
    { goal: 14, time: 80, obs: 0, ospd: 35, rx: 0.12, max: 70, life: 4.2, gap: 1.6, rings: 3, tol: 2.6, drift: 0 },
    { goal: 18, time: 75, obs: 0, ospd: 65, rx: 0.11, max: 62, life: 3.5, gap: 1.4, rings: 3, tol: 2.2, drift: 0.5 },
    { goal: 24, time: 70, obs: 0, ospd: 100, rx: 0.095, max: 52, life: 2.9, gap: 1.2, rings: 4, tol: 1.7, drift: 1 },
  ];
  let M = MODES[1];

  function reset() {
    M = MODES[window.__noelMode ?? 1]; GOAL = M.goal; TIME = M.time;
    S.root.querySelector('.sl-gifts span').textContent = `/ ${GOAL}`;
    clearTimeout(S.autoT);
    S.g = { t: 0, left: TIME, gifts: 0, lives: 3, combo: 0, score: 0, over: false, rings: [], flying: [], parts: [], ripples: [], pops: [], spawn: 0.8, flash: 0, goldN: 0, fpsAcc: 0, fpsN: 0, stride: 1 };
    S.end.classList.add('hidden');
    // vật cản bay ngang giữa xe và vòng nhận quà
    S.g.obs = Array.from({ length: M.obs }, (_, i) => ({ x: R(), y: 0.43 + (0.23 * (i + 0.5)) / M.obs, v: (i % 2 ? -1 : 1) * M.ospd * rand(0.8, 1.25), ch: ['⛈️', '🦅', '🪨', '🦇'][i % 4] }));
    hud(true);
  }

  function hud(force) {
    const g = S.g;
    const mult = 1 + Math.min(2, Math.floor(g.combo / 3));
    if (force || S.hGifts !== g.gifts) { S.hGifts = g.gifts; S.root.querySelector('#sl-count').textContent = g.gifts; }
    if (force || S.hMult !== mult) { S.hMult = mult; S.root.querySelector('#sl-mult').textContent = 'x' + mult; if (!force) { S.comboEl.classList.add('pop'); setTimeout(() => S.comboEl && S.comboEl.classList.remove('pop'), 160); } }
    const tl = Math.max(0, Math.ceil(g.left));
    if (force || S.hTime !== tl) { S.hTime = tl; S.root.querySelector('#sl-time').textContent = tl + 's'; }
    if (force || S.hLives !== g.lives) { S.hLives = g.lives; S.root.querySelector('#sl-hearts').innerHTML = '♥'.repeat(g.lives) + '<i>' + '♥'.repeat(3 - g.lives) + '</i>'; }
  }

  function spawnRing() {
    const g = S.g; const { W, H } = S;
    const rx = Math.min(W * M.rx, M.max) * rand(0.9, 1.1);
    for (let tries = 0; tries < 12; tries++) {
      const x = rand(W * 0.14, W * 0.86); const y = rand(H * 0.7, H * 0.92);
      if (g.rings.every((r) => Math.hypot((r.x - x) / (r.rx * 2.2), (r.y - y) / (r.ry * 2.6)) > 1)) {
        const max = M.life - (g.gifts / GOAL) * 1.2;
        g.goldN++;
        g.rings.push({ x, y, rx, ry: rx * 0.38, life: max, max, gold: g.goldN % 5 === 0, tg: false });
        return;
      }
    }
  }

  function burst(x, y, n, cols, sp = 140) {
    const g = S.g;
    for (let i = 0; i < n && g.parts.length < 900; i++) {
      const a = R() * TAU; const v = rand(0.2, 1) * sp;
      g.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, l: rand(0.5, 1.1), m: 1.1, s: rand(1, 2.8), c: pick(cols) });
    }
  }

  function sleighPos() {
    const { W, H, sc } = S; const t = S.g.t;
    const minX = 130 * sc; const maxX = Math.max(minX + 10, W - 395 * sc);
    return { x: minX + (maxX - minX) * (0.5 + 0.5 * Math.sin(t * 0.5)), y: H * 0.23 + Math.sin(t * 1.1) * H * 0.028 };
  }

  function onTap(e) {
    if (!S || S.g.over) return;
    e.preventDefault();
    const rect = S.cv.getBoundingClientRect();
    const px = e.clientX - rect.left; const py = e.clientY - rect.top;
    const g = S.g;
    let best = null; let bd = 1e9;
    for (const r of g.rings) {
      if (r.tg) continue;
      const d = ((px - r.x) / r.rx) ** 2 + ((py - r.y) / r.ry) ** 2;
      if (d < M.tol && d < bd) { bd = d; best = r; }
    }
    if (!best) { burst(px, py, 6, BLUE, 40); return; }
    best.tg = true;
    const sp = sleighPos();
    g.flying.push({ sx: sp.x, sy: sp.y + 20 * S.sc, ring: best, t: 0, dur: 0.75, dir: R() < 0.5 ? -1 : 1 });
    blip(520, 0.07, 'sine');
  }

  function update(dt) {
    const g = S.g;
    g.t += dt;
    // Tự giảm mật độ hạt nếu máy yếu
    g.fpsAcc += dt; g.fpsN++;
    if (g.fpsAcc > 1.2) { const fps = g.fpsN / g.fpsAcc; g.stride = fps < 38 ? 2 : 1; g.fpsAcc = 0; g.fpsN = 0; }
    g.flash = Math.max(0, g.flash - dt);
    if (!g.over) {
      g.left -= dt;
      g.spawn -= dt;
      if (g.spawn <= 0 && g.rings.length < M.rings) { spawnRing(); g.spawn = Math.max(M.gap * 0.5, M.gap - g.gifts * 0.035); }
      for (let i = g.rings.length - 1; i >= 0; i--) {
        const r = g.rings[i];
        if (r.tg) continue;
        // vòng trôi ngang, dội lại ở mép, càng về sau càng nhanh
        if (r.vx === undefined) r.vx = (R() < 0.5 ? -1 : 1) * rand(25, 55);
        r.x += r.vx * M.drift * (1 + g.gifts / GOAL) * dt;
        if (r.x < r.rx) r.vx = Math.abs(r.vx); else if (r.x > S.W - r.rx) r.vx = -Math.abs(r.vx);
        r.life -= dt;
        if (r.life <= 0) {
          g.rings.splice(i, 1);
          g.lives--; g.combo = 0; g.flash = 0.35;
          burst(r.x, r.y, 14, ['#ff7a8a', '#ffb3a0'], 90);
          blip(180, 0.2, 'sawtooth', 0.05);
          hud();
          if (g.lives <= 0) finish(false);
        }
      }
      if (g.left <= 0 && !g.over) finish(false);
    }
    // Quà bay
    for (const o of g.obs) {
      o.x += (o.v * dt) / S.W;
      if (o.x > 1.08) o.x = -0.08; else if (o.x < -0.08) o.x = 1.08;
    }
    for (let i = g.flying.length - 1; i >= 0; i--) {
      const f = g.flying[i];
      f.t += dt;
      const k = Math.min(1, f.t / f.dur); const u = 1 - k;
      const cx = (f.sx + f.ring.x) / 2 + f.dir * 70 * S.sc; const cy = Math.min(f.sy, f.ring.y) + (f.ring.y - f.sy) * 0.15;
      f.x = u * u * f.sx + 2 * u * k * cx + k * k * f.ring.x;
      f.y = u * u * f.sy + 2 * u * k * cy + k * k * f.ring.y;
      for (let j = 0; j < 3 && g.parts.length < 900; j++) {
        const a = g.t * 18 + j * 2.1;
        g.parts.push({ x: f.x + Math.cos(a) * 7 * (1 - k * 0.5), y: f.y + Math.sin(a) * 7 * (1 - k * 0.5), vx: rand(-14, 14), vy: rand(-8, 22), l: rand(0.45, 0.9), m: 0.9, s: rand(1, 2.4), c: f.ring.gold ? pick(GOLD) : pick(BLUE) });
      }
      // trúng vật cản: mất gói quà, đứt combo, vòng được chạm lại
      if (k > 0.1 && k < 0.92 && g.obs.some((o) => Math.hypot(f.x - o.x * S.W, f.y - o.y * S.H) < 26)) {
        g.flying.splice(i, 1);
        f.ring.tg = false; g.combo = 0; g.flash = 0.2;
        burst(f.x, f.y, 18, ['#ff6b6b', '#ffffff'], 130);
        g.pops.push({ x: f.x, y: f.y - 16, t: 0, txt: 'Trúng rồi!', col: '#ff8a8a' });
        blip(180, 0.15, 'square', 0.05);
        continue;
      }
      if (k >= 1) {
        g.flying.splice(i, 1);
        const r = f.ring; const ri = g.rings.indexOf(r);
        if (ri >= 0) g.rings.splice(ri, 1);
        if (g.over) continue;
        g.combo++;
        const mult = 1 + Math.min(2, Math.floor(g.combo / 3));
        if (mult > 1 + Math.min(2, Math.floor((g.combo - 1) / 3))) {
          for (let q = 0; q < 3; q++) burst(S.W * rand(0.2, 0.8), S.H * rand(0.12, 0.32), 30, q % 2 ? GOLD : BLUE.concat(['#ff9ad0', '#b8ff9a']), 200);
          g.pops.push({ x: S.W / 2, y: S.H * 0.38, t: 0, txt: 'COMBO x' + mult + '!', col: '#ffd452' });
          blip(1175, 0.18, 'sine', 0.05);
        }
        const gain = r.gold ? 2 : 1;
        g.gifts = Math.min(GOAL, g.gifts + gain);
        g.score += 10 * gain * mult; lastGifts = g.gifts;
        burst(r.x, r.y, 34, r.gold ? GOLD : BLUE, 170);
        g.ripples.push({ x: r.x, y: r.y, rx: r.rx, ry: r.ry, t: 0 });
        g.pops.push({ x: r.x, y: r.y - 20, t: 0, txt: r.gold ? 'x2' : '+1', col: r.gold ? '#ffd452' : '#bfefff' });
        blip(r.gold ? 880 : 660, 0.12); setTimeout(() => S && blip(990, 0.1, 'sine', 0.04), 70);
        hud();
        if (g.gifts >= GOAL) finish(true);
      }
    }
    // Vệt hạt đuôi xe trượt + sao rơi
    const sp = sleighPos();
    if (g.parts.length < 800) for (let i = 0; i < 3; i++) {
      const a = g.t * 9 + i * 2;
      g.parts.push({ x: sp.x - 110 * S.sc + Math.cos(a) * 8, y: sp.y + Math.sin(a * 1.3) * 14 * S.sc, vx: rand(-70, -20), vy: rand(-12, 26), l: rand(0.9, 1.6), m: 1.4, s: rand(0.9, 2.6), c: R() < 0.3 ? pick(GOLD) : pick(BLUE) });
    }
    for (let i = g.parts.length - 1; i >= 0; i--) {
      const p = g.parts[i];
      p.l -= dt; if (p.l <= 0) { g.parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 18 * dt; p.vx *= 0.99;
    }
    for (let i = g.ripples.length - 1; i >= 0; i--) { g.ripples[i].t += dt; if (g.ripples[i].t > 0.7) g.ripples.splice(i, 1); }
    for (let i = g.pops.length - 1; i >= 0; i--) { g.pops[i].t += dt; if (g.pops[i].t > 0.9) g.pops.splice(i, 1); }
    // Sao băng + tuyết rơi nhiều lớp
    S.shootT -= dt;
    if (S.shootT <= 0) { S.shootT = rand(2.5, 5.5); S.shoot.push({ x: rand(0.3, 1) * S.W, y: rand(0.02, 0.2) * S.H, vx: -rand(380, 560), vy: rand(150, 260), l: 0, m: rand(0.7, 1.1) }); }
    for (let i = S.shoot.length - 1; i >= 0; i--) { const sh = S.shoot[i]; sh.l += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt; if (sh.l > sh.m) S.shoot.splice(i, 1); }
    for (const f of S.flakes) { f.y += f.sp * dt; f.x += Math.sin(g.t * 0.9 + f.ph) * 0.02 * dt; if (f.y > 1.02) { f.y = -0.02; f.x = R(); } if (f.x < -0.02) f.x = 1.02; if (f.x > 1.02) f.x = -0.02; }
  }

  function drawPts(ctx, arr, ox, oy, sc, t, stride, ph) {
    const tilt = -0.09;
    for (let i = 0; i < arr.length; i += stride) {
      const p = arr[i];
      let x = p.x; let y = p.y;
      if (p.leg !== undefined) {
        const a = Math.sin(t * 7 + ph + p.leg * 1.6) * 0.8;
        const L = 28 * p.t;
        x = LEG_X[p.leg] + Math.sin(a) * L; y = 8 + Math.cos(a) * L;
      }
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + p.ph));
      ctx.fillStyle = p.c;
      const s = p.s * sc * 1.15;
      ctx.fillRect(ox + x * sc - s / 2, oy + (y + x * tilt) * sc - s / 2, s, s);
    }
  }

  function draw() {
    const { ctx, W, H, g } = S;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(S.bg, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    [['60,220,170', 0.18, 0.22, 0.0], ['120,90,255', 0.14, 0.62, 1.7], ['70,160,255', 0.12, 0.4, 3.1]].forEach(([c, a, px, ph]) => {
      const ax = W * (px + Math.sin(g.t * 0.15 + ph) * 0.1); const ay = H * 0.14;
      const gr = ctx.createRadialGradient(ax, ay, 0, ax, ay, W * 0.55);
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H * 0.6);
    });
    // Sao lấp lánh + cực quang dạng rèm + sao băng + đèn nhấp nháy trên thông
    for (const s of S.tw) { ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(g.t * s.sp + s.ph)); ctx.fillStyle = '#eaf6ff'; ctx.fillRect(s.x * W, s.y * H * 0.6, s.r, s.r); }
    const stp = S.weak ? 10 : 6;
    S.strips.forEach((st, k) => {
      for (let px = 0; px < W; px += stp) {
        const base = H * (0.13 + 0.05 * k) + Math.sin(px * 0.011 + g.t * 0.35 + k * 2) * H * 0.04 + Math.sin(px * 0.027 - g.t * 0.5) * H * 0.015;
        const len = H * (0.12 + 0.1 * (0.5 + 0.5 * Math.sin(px * 0.02 + g.t * 0.7 + k)));
        ctx.globalAlpha = 0.2 * (0.55 + 0.45 * Math.sin(px * 0.05 + g.t * 1.3 + k * 1.7));
        ctx.drawImage(st, 0, 0, 2, 64, px, base - len, stp, len + 8);
      }
    });
    for (const sh of S.shoot) {
      const k = sh.l / sh.m; const ang = Math.atan2(sh.vy, sh.vx); const L = 90; const tx = sh.x - Math.cos(ang) * L; const ty = sh.y - Math.sin(ang) * L;
      const gr2 = ctx.createLinearGradient(sh.x, sh.y, tx, ty); gr2.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - k)})`); gr2.addColorStop(1, 'rgba(120,200,255,0)');
      ctx.globalAlpha = 1; ctx.strokeStyle = gr2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(tx, ty); ctx.stroke();
    }
    for (const l of S.tl) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(g.t * 2.4 + l.ph)); ctx.fillStyle = l.c;
      ctx.globalAlpha = a * 0.22; ctx.beginPath(); ctx.arc(l.x, l.y, 6, 0, TAU); ctx.fill();
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(l.x, l.y, 2, 0, TAU); ctx.fill();
    }
    for (const f of S.flakes) { if (f.z === 2) continue; ctx.globalAlpha = f.a; ctx.fillStyle = '#f2f8ff'; ctx.beginPath(); ctx.arc(f.x * W, f.y * H, f.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    // Vòng sáng tiếp đất
    for (const r of g.rings) {
      const k = Math.max(0, r.life / r.max); const pulse = 1 + 0.06 * Math.sin(g.t * 6 + r.x);
      const col = r.gold ? '255,212,90' : '110,225,255';
      const rx = r.rx * pulse; const ry = r.ry * pulse;
      const gr = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, rx * 1.3);
      gr.addColorStop(0, `rgba(${col},.28)`); gr.addColorStop(1, `rgba(${col},0)`);
      ctx.save(); ctx.translate(r.x, r.y); ctx.scale(1, r.ry / r.rx); ctx.translate(-r.x, -r.y);
      ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(r.x, r.y, rx * 1.3, 0, TAU); ctx.fill(); ctx.restore();
      ctx.lineWidth = 2;
      for (let j = 0; j < 3; j++) { ctx.strokeStyle = `rgba(${col},${0.7 - j * 0.18})`; ctx.beginPath(); ctx.ellipse(r.x, r.y, rx * (1 - j * 0.28), ry * (1 - j * 0.28), 0, 0, TAU); ctx.stroke(); }
      ctx.lineWidth = 3.5; ctx.strokeStyle = r.tg ? 'rgba(255,255,255,.25)' : `rgba(255,255,255,${k < 0.3 ? 0.5 + 0.5 * Math.sin(g.t * 20) : 0.9})`;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rx * 1.2, ry * 1.2, 0, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
      // Cột sáng, vòng rune xoay, đốm sáng quay quanh
      const bm = ctx.createLinearGradient(0, r.y - 110, 0, r.y); bm.addColorStop(0, `rgba(${col},0)`); bm.addColorStop(1, `rgba(${col},${r.tg ? 0.05 : 0.22})`);
      ctx.globalAlpha = 1; ctx.fillStyle = bm; ctx.beginPath(); ctx.moveTo(r.x - rx * 0.8, r.y); ctx.lineTo(r.x - rx * 0.5, r.y - 110); ctx.lineTo(r.x + rx * 0.5, r.y - 110); ctx.lineTo(r.x + rx * 0.8, r.y); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 2; ctx.setLineDash([4, 7]); ctx.lineDashOffset = -g.t * 30; ctx.strokeStyle = `rgba(${col},.55)`; ctx.beginPath(); ctx.ellipse(r.x, r.y, rx * 1.45, ry * 1.45, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      for (let j = 0; j < 3; j++) { const a = g.t * 1.6 + j * 2.09 + r.x; ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r.x + Math.cos(a) * rx * 1.2, r.y + Math.sin(a) * ry * 1.2 - 2 - (Math.sin(a * 2) + 1) * 6, 1.8, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    for (const rp of g.ripples) {
      const k = rp.t / 0.7; ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(190,240,255,${1 - k})`;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.rx * (1 + k * 1.4), rp.ry * (1 + k * 1.4), 0, 0, TAU); ctx.stroke();
      for (let j = 0; j < 8; j++) {
        const a = (j / 8) * TAU + rp.t; const r0 = rp.rx * (0.4 + k * 0.6); const r1 = rp.rx * (0.9 + k * 1.6);
        ctx.strokeStyle = `rgba(255,240,190,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.moveTo(rp.x + Math.cos(a) * r0, rp.y + Math.sin(a) * r0 * 0.4); ctx.lineTo(rp.x + Math.cos(a) * r1, rp.y + Math.sin(a) * r1 * 0.4); ctx.stroke();
      }
    }
    // Xe + tuần lộc bằng hạt
    const sp = sleighPos(); const sc = S.sc;
    const sgl = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, 190 * sc); sgl.addColorStop(0, 'rgba(255,214,120,.16)'); sgl.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.globalAlpha = 1; ctx.fillStyle = sgl; ctx.fillRect(sp.x - 190 * sc, sp.y - 190 * sc, 380 * sc, 380 * sc);
    const cone = ctx.createLinearGradient(0, sp.y, 0, H * 0.9); cone.addColorStop(0, 'rgba(255,230,160,.08)'); cone.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = cone; ctx.beginPath(); ctx.moveTo(sp.x - 40 * sc, sp.y + 30 * sc); ctx.lineTo(sp.x + 40 * sc, sp.y + 30 * sc); ctx.lineTo(sp.x + 170 * sc, H * 0.9); ctx.lineTo(sp.x - 170 * sc, H * 0.9); ctx.closePath(); ctx.fill();
    if (ride3D === undefined) ride3D = makeRide3D(S.weak);
    if (ride3D) {
      ride3D.draw(g.t);
      const rw = 520 * sc; const rh = rw * 0.64;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.drawImage(ride3D.cv, sp.x + 130 * sc - rw / 2, sp.y - rh / 2 + Math.sin(g.t * 3) * 4 * sc, rw, rh);
      ctx.restore();
    } else { // máy không hỗ trợ WebGL: vẽ bằng hạt như cũ
    drawPts(ctx, shapes.sl, sp.x, sp.y, sc, g.t, g.stride, 0);
    DEER.forEach(([dx, dy, ds], i) => drawPts(ctx, shapes.dr, sp.x + dx * sc, sp.y + (dy + Math.sin(g.t * 3 + i) * 5) * sc, sc * ds, g.t, g.stride, i * 0.9));
    ctx.globalAlpha = 0.45; ctx.strokeStyle = '#ffd452'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sp.x + 100 * sc, sp.y - 10 * sc); DEER.forEach(([dx, dy, ds]) => ctx.lineTo(sp.x + (dx - 30) * sc, sp.y + (dy + 8) * sc)); ctx.stroke();
    }
    // Hạt đuôi + vệt quà
    for (const p of g.parts) {
      ctx.globalAlpha = Math.min(1, (p.l / p.m) * 1.4); ctx.fillStyle = p.c;
      ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#fff';
    ctx.font = '38px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const o of g.obs) ctx.fillText(o.ch, o.x * W, o.y * H);
    ctx.restore();
    // Quà đang bay
    const gs = Math.max(13, W * 0.034);
    for (const f of g.flying) {
      const gold = f.ring.gold;
      const gl = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, gs * 2.2);
      gl.addColorStop(0, gold ? 'rgba(255,212,90,.6)' : 'rgba(120,220,255,.55)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = gl; ctx.fillRect(f.x - gs * 2.2, f.y - gs * 2.2, gs * 4.4, gs * 4.4);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.t * 3 * f.dir);
      const bx = ctx.createLinearGradient(-gs / 2, -gs / 2, gs / 2, gs / 2);
      if (gold) { bx.addColorStop(0, '#fff0a8'); bx.addColorStop(1, '#e0a020'); } else { bx.addColorStop(0, '#ff8aa0'); bx.addColorStop(1, '#b3154f'); }
      ctx.fillStyle = bx; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-gs / 2, -gs / 2, gs, gs, gs * 0.14); else ctx.rect(-gs / 2, -gs / 2, gs, gs); ctx.fill();
      ctx.fillStyle = gold ? '#d94b4b' : '#ffe9a8';
      ctx.fillRect(-gs * 0.09, -gs / 2, gs * 0.18, gs); ctx.fillRect(-gs / 2, -gs * 0.09, gs, gs * 0.18);
      ctx.beginPath(); ctx.ellipse(-gs * 0.2, -gs * 0.52, gs * 0.2, gs * 0.12, -0.5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(gs * 0.2, -gs * 0.52, gs * 0.2, gs * 0.12, 0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.38)'; ctx.fillRect(-gs / 2 + gs * 0.08, -gs / 2 + gs * 0.08, gs * 0.22, gs * 0.1);
      ctx.restore(); ctx.globalCompositeOperation = 'lighter';
    }
    for (const f of S.flakes) { if (f.z !== 2) continue; ctx.globalAlpha = f.a; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(f.x * W, f.y * H, f.r, 0, TAU); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
    for (const p of g.pops) {
      const k = p.t / 0.9; ctx.globalAlpha = 1 - k; ctx.fillStyle = p.col; ctx.font = '800 24px system-ui,sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(p.txt, p.x, p.y - k * 40);
    }
    if (g.flash > 0) { ctx.globalAlpha = g.flash * 0.9; const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.8); v.addColorStop(0, 'rgba(255,60,80,0)'); v.addColorStop(1, 'rgba(255,60,80,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
    ctx.globalAlpha = 1;
  }

  function finish(win) {
    const g = S.g;
    if (g.over) return;
    g.over = true; lastGifts = g.gifts;
    const card = S.end.querySelector('.sl-card');
    if (win) {
      card.innerHTML = `<h3>🎉 Giao đủ ${GOAL} món quà!</h3><p>Tuyệt vời, ${g.score} điểm. Đang tự chuyển sang ván tiếp theo…</p><button type="button" id="sl-go">Tiếp tục ›</button>`;
      blip(784, 0.2); setTimeout(() => S && blip(1046, 0.3), 160);
      S.autoT = setTimeout(() => { if (S && typeof onNext === 'function') onNext(); }, 3000);
    } else {
      card.innerHTML = `<h3>${g.lives <= 0 ? 'Hết tim rồi 💔' : 'Hết giờ ⏱️'}</h3><p>Bạn giao được ${g.gifts}/${GOAL} quà. Thử lại nhé!</p><button type="button" id="sl-retry">Chơi lại</button><button type="button" class="g" id="sl-go">Bỏ qua ván ›</button>`;
      card.querySelector('#sl-retry').onclick = reset;
    }
    card.querySelector('#sl-go').onclick = () => { clearTimeout(S.autoT); if (typeof onNext === 'function') onNext(); };
    S.end.classList.remove('hidden');
  }

  function loop(now) {
    if (!S) return;
    S.raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - S.last) / 1000);
    S.last = now;
    update(dt);
    draw();
    hud();
  }

  function open() {
    if (S) return;
    injectCss();
    if (!shapes) shapes = buildShapes();
    lastGifts = 0;
    const root = document.createElement('div');
    root.className = 'sl-root';
    root.setAttribute('aria-label', 'Trò chơi xe tuần lộc giao quà');
    root.innerHTML = `<canvas class="sl-cv"></canvas>
      <div class="sl-hud"><div class="sl-gifts">🎁 <b id="sl-count">0</b><span>/ ${GOAL}</span></div>
      <div class="sl-combo" id="sl-combo">COMBO<b id="sl-mult">x1</b></div>
      <div class="sl-time"><div id="sl-time">${TIME}s</div><div class="sl-hearts" id="sl-hearts">♥♥♥</div></div></div>
      <button type="button" class="sl-skip" id="sl-skip">Đổi game 🎮</button>
      <div class="sl-end hidden"><div class="sl-card"></div></div>`;
    document.body.appendChild(root);
    S = { root, cv: root.querySelector('.sl-cv'), end: root.querySelector('.sl-end'), comboEl: root.querySelector('#sl-combo'), ac: null, raf: 0, autoT: 0, last: performance.now() };
    S.ctx = S.cv.getContext('2d');
    S.onResize = () => { resize(); };
    window.addEventListener('resize', S.onResize);
    S.cv.addEventListener('pointerdown', onTap);
    root.querySelector('#sl-skip').onclick = () => { if (typeof onSkip === 'function') onSkip(); else if (typeof onNext === 'function') onNext(); };
    resize();
    reset();
    S.raf = requestAnimationFrame(loop);
  }

  // Dọn sạch: vòng lặp, listener, canvas nền, âm thanh, DOM — để đổi ván không rò bộ nhớ
  function close() {
    if (!S) return;
    cancelAnimationFrame(S.raf);
    clearTimeout(S.autoT);
    window.removeEventListener('resize', S.onResize);
    S.cv.removeEventListener('pointerdown', onTap);
    try { if (S.ac) S.ac.close(); } catch (e) { /* bỏ qua */ }
    S.bg = null;
    S.root.remove();
    S = null;
  }

  return { open, close, count: () => lastGifts, score: () => (S ? S.g.score : 0) };
}
