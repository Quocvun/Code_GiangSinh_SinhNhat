// 3D Particle Scene Engine for: Intro -> Cây thông -> Ngân hà -> Trái tim -> Lời cuối

export const COLOR_THEMES = [
  {
    id: 'real',
    name: 'Thông Thật Noel (Mặc định)',
    swatch: 'linear-gradient(135deg, #2f8f4e, #0d3b22)',
    needle: { dark: [8, 40, 22], light: [96, 178, 98] },
    lightColors: ['#fff3c4', '#ffd46b', '#ff6b6b', '#7fd8ff', '#a6ff9a'],
    ballColors: ['#d7263d', '#ffd166', '#e8eef5', '#2a6bff', '#b57bff'],
    treeColors: ['#ffffff', '#ffe9a8', '#8fd89a', '#ff6b6b', '#ffd46b'],
    ribbonColor: 'rgba(255, 214, 120, 0.82)',
    starColor: '#ffe27a',
    galaxyColors: ['#ffffff', '#d8c4ff', '#9ec5ff', '#f3b8ff'],
    heartColors: ['#ff4d7d', '#ff7aa2', '#ffb3cb', '#ff2e63', '#ffdce8'],
  },
  {
    id: 'ocean',
    name: 'Xanh Biển Noel',
    needle: { dark: [6, 30, 66], light: [96, 190, 240] },
    swatch: 'linear-gradient(135deg, #8fe9ff, #1f5bff)',
    treeColors: ['#bfefff', '#7fe3ff', '#2fd4c8', '#2a6bff', '#ffffff', '#fff1b8'],
    ribbonColor: 'rgba(130, 225, 255, 0.72)',
    starColor: '#d9f6ff',
    galaxyColors: ['#ffffff', '#9efcff', '#6aa8ff', '#b5ffe1'],
    heartColors: ['#ff4d7d', '#ff7aa2', '#ffb3cb', '#ff2e63', '#ffdce8'],
  },
  {
    id: 'silver',
    name: 'Bạc Tuyết',
    swatch: 'linear-gradient(135deg, #e8f2ff, #8fb8ff)',
    treeColors: ['#ffffff', '#dceeff', '#a9d2ff', '#ffe6ff', '#c7e3ff'],
    ribbonColor: 'rgba(215, 236, 255, 0.72)',
    starColor: '#c9e8ff',
    galaxyColors: ['#ffffff', '#d8c4ff', '#9ec5ff', '#f3b8ff'],
    heartColors: ['#ff4d7d', '#ff7aa2', '#ffb3cb', '#ff2e63', '#ffdce8'],
  },
  {
    id: 'gold',
    name: 'Vàng Ấm Noel',
    swatch: 'linear-gradient(135deg, #fff2b2, #f5a623)',
    treeColors: ['#fff8dc', '#ffe082', '#ffca28', '#ff9e40', '#ffffff'],
    ribbonColor: 'rgba(255, 230, 145, 0.78)',
    starColor: '#ffe985',
    galaxyColors: ['#fff5cc', '#ffd56b', '#ffab5e', '#ffffff'],
    heartColors: ['#ff6b8b', '#ffb86c', '#ffd180', '#ff4070', '#fff0d6'],
  },
  {
    id: 'rose',
    name: 'Hồng Mộng Mơ',
    swatch: 'linear-gradient(135deg, #ffd1e8, #ff5ca8)',
    treeColors: ['#ffffff', '#ffd6eb', '#ff9cd2', '#e0aaff', '#ff70b8'],
    ribbonColor: 'rgba(255, 195, 230, 0.78)',
    starColor: '#ffd6ef',
    galaxyColors: ['#ffffff', '#ffb8e2', '#d7a8ff', '#ff7ec3'],
    heartColors: ['#ff4785', '#ff7eb3', '#ffb3d1', '#ff2a6d', '#ffe3ef'],
  },
  {
    id: 'aurora',
    name: 'Xanh Bắc Cực',
    swatch: 'linear-gradient(135deg, #a6fff2, #4d9cff)',
    treeColors: ['#ffffff', '#b8fff3', '#6ce5e8', '#78b7ff', '#a8ffcb'],
    ribbonColor: 'rgba(155, 248, 255, 0.75)',
    starColor: '#b8fffb',
    galaxyColors: ['#ffffff', '#9efcff', '#80bfff', '#b5ffe1'],
    heartColors: ['#ff5e99', '#ff94c2', '#a8e6ff', '#ff477e', '#ffffff'],
  },
];

export const STICKER_POOL = [
  { id: 'santa', emoji: '🎅', name: 'Ông già Noel', wish: 'Ho ho ho! Grab Noel giao niềm vui tận cửa cho bạn nè!' },
  { id: 'milktea', emoji: '🧋', name: 'Trà sữa Noel', wish: 'Noel Sài Gòn 30 độ vẫn phải làm một ly trà sữa full topping nha!' },
  { id: 'scooter', emoji: '🛵', name: 'Xe máy đi ngắm đèn', wish: 'Lên xe dạo phố đi bộ Nguyễn Huệ ngắm đèn Giáng Sinh thôi!' },
  { id: 'bear', emoji: '🧸', name: 'Gấu Bông', wish: 'Ôm một cái thật chặt cho đêm Noel thêm ấm áp nè!' },
  { id: 'lantern', emoji: '🏮', name: 'Đèn lồng xóm đạo', wish: 'Xóm đạo lung linh ánh đèn, chúc bạn và gia đình luôn bình an!' },
  { id: 'deer', emoji: '🦌', name: 'Tuần Lộc', wish: 'Chạy nhanh tới mang may mắn và tài lộc về cho bạn nè!' },
];

const DEFAULT_NEEDLE = { dark: [8, 40, 22], light: [96, 178, 98] };
const DEFAULT_LIGHTS = ['#fff3c4', '#ffd46b', '#ff6b6b', '#7fd8ff', '#a6ff9a'];
const DEFAULT_BALLS = ['#d7263d', '#ffd166', '#e8eef5', '#2a6bff', '#b57bff'];

const GIFT_WISHES = [
  { title: 'Hộp quà May Mắn 🎁', desc: 'Mở ra toàn là điểm 10, lương thưởng tăng vù vù và niềm vui bất tận!' },
  { title: 'Hộp quà Noel Sài Gòn 🧋', desc: 'Chúc bạn ăn ngon không tăng cân, trà sữa luôn được tặng thêm trân châu!' },
  { title: 'Hộp quà Bình An ⛪', desc: 'Chúc mọi dự định của bạn đều hanh thông, thuận buồm xuôi gió!' },
  { title: 'Hộp quà 25/12 Đặc Biệt 🎂', desc: 'Noel vui xong nhớ qua thổi 18 ngọn nến mừng sinh nhật Quốc Vượng nha!' },
];

const GALAXY_WISHES = [
  'Chúc bạn thi tốt, việc suôn,\nmọi thứ đều thuận! 💕',
  'Hôm nay nghỉ ngơi đi,\nmai cày tiếp! 😎',
  'Santa ơi, cho bạn của mình\n10 với lương tăng nha! 🎅',
  'Chúc bạn khỏe như voi,\năn nhiều không mập 🐘',
  'May mắn tới, vận xui đi hết! 🍀',
  'Cười lên nào, Noel mà! 😊',
  'Ông già Noel kẹt xe quá,\ntới trễ xíu thôi!',
  'Gương mặt đáng yêu nhất\nvũ trụ đây rồi ✨',
];

const DEFAULT_PHOTO_CARDS = [
  { title: 'Kỷ niệm Giáng Sinh 🎄', desc: 'Một khoảnh khắc thật lung linh dưới ánh đèn Noel!' },
  { title: 'Khoảnh khắc đáng nhớ ✨', desc: 'Chúc bạn luôn giữ được nụ cười rạng rỡ như thế này nha!' },
  { title: 'Mùa đông không lạnh 🧣', desc: 'Có âm nhạc, có ánh sao và có lời chúc gửi riêng tới bạn.' },
  { title: 'Điều ước đêm Noel 🌠', desc: 'Mọi điều tốt đẹp nhất sẽ sớm gõ cửa nhà bạn thôi!' },
  { title: 'Rực rỡ như sao trời 🌟', desc: 'Bạn chính là ngôi sao sáng nhất trong bầu trời đêm nay!' },
  { title: 'Món quà nhỏ xinh 🎀', desc: 'Bấm "Chọn ảnh" ở góc trên để gắn ảnh thật của bạn lên cây thông nhé!' },
];

// ===== Turntable cây thông =====
const TAU = Math.PI * 2;
const TURN_SPEED = 0.42;     // rad/s: ~15 giây / vòng, đều tay, nhìn rõ chuyển động
const GALAXY_SPEED = 0.27;   // rad/s: nhịp xoay cảnh Ngân hà (0.0045/khung); cây giảm tốc dần về đây khi chuyển cảnh
const SPIN_MAX = 2.4;        // rad/s: trần vận tốc khi người dùng vuốt mạnh (tránh chóng mặt)
const SPIN_RELAX = 1.4;      // 1/s: tốc độ vận tốc vuốt trả về nhịp xoay chậm
const FOLLOW_DRAG = 14;      // 1/s: độ "bám" của góc nhìn khi đang kéo (nhạy)
const FOLLOW_AUTO = 6;       // 1/s: độ bám khi tự xoay / vừa thả tay (êm, có quán tính)
const PITCH_HOME = 0.08;     // góc nghiêng mặc định mà cây tự trả về sau khi kéo dọc
const NOD = 0.03;            // rad: camera gật nhẹ theo vòng xoay để có chiều sâu 3D

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function buildFade0(p) { return smoothstep(10.5, 13, p); }
function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

export class ChristmasScene {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.callbacks = callbacks || {};

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.progress = 0; // 0 .. 100
    this.playing = false;
    this.durationSec = 70; // ~70s from 0% to 100%, matching video

    this.theme = COLOR_THEMES[0];
    this.showPhotos = true;
    this.showStickers = true;
    this.customName = '';
    this.photos = []; // array of { url, img }
    this.enabledStickers = new Set(STICKER_POOL.map((s) => s.id));

    // Camera & drag rotation
    this.rotY = 0;
    this.rotX = 0.08;
    this.velY = 0.0035;
    // spinVel (rad/s) tự trả về TURN_SPEED; lead = phần góc "đích" đang đi trước rotY.
    // rotY đuổi theo lead bằng giảm chấn mũ nên kéo / thả / tự xoay đều mượt, không giật.
    this.spinVel = TURN_SPEED;
    this.lead = 0;
    this.lastDragT = 0;
    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };

    // Interactive state
    this.hitTargets = [];
    this.burstParticles = [];
    this.emojiParticles = [];
    this.floatingHearts = [];
    this.shootingStars = [];
    this.wishIndex = 0;
    this.lastAutoComet = 0;
    this.heartPulseBoost = 0;
    this.ringBurstTriggered = false;
    this.ringWaves = [];

    this.sprites = {};
    this.initSprites();
    this.initParticles();
    this.resize();
    this.bindEvents();
  }

  initSprites() {
    // Pre-render crisp starry glow dot sprites for 60fps performance
    const makeGlow = (hex) => {
      const c = document.createElement('canvas');
      c.width = 32;
      c.height = 32;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.16, hex);
      grad.addColorStop(0.42, hex + '44');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 32, 32);
      return c;
    };

    const allColors = new Set();
    for (const th of COLOR_THEMES) {
      th.treeColors.forEach((c) => allColors.add(c));
      th.galaxyColors.forEach((c) => allColors.add(c));
      th.heartColors.forEach((c) => allColors.add(c));
      (th.lightColors || DEFAULT_LIGHTS).forEach((c) => allColors.add(c));
    }
    allColors.add('#ffffff');
    allColors.add('#ffd6ef');
    allColors.add('#c9e8ff');
    for (const hex of allColors) {
      this.sprites[hex] = makeGlow(hex);
    }

    // Glossy Christmas baubles
    const dim = (hex, f) => {
      const n = parseInt(hex.slice(1), 16);
      const r = Math.round(((n >> 16) & 255) * f);
      const g = Math.round(((n >> 8) & 255) * f);
      const b = Math.round((n & 255) * f);
      return `rgb(${r},${g},${b})`;
    };
    this.ballSprites = {};
    const balls = new Set();
    for (const th of COLOR_THEMES) (th.ballColors || DEFAULT_BALLS).forEach((c) => balls.add(c));
    for (const hex of balls) {
      const c = document.createElement('canvas');
      c.width = 48; c.height = 48;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(17, 15, 2, 24, 24, 22);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.18, hex);
      grad.addColorStop(1, dim(hex, 0.42));
      g.fillStyle = grad;
      g.beginPath(); g.arc(24, 25, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.beginPath(); g.ellipse(16.5, 15.5, 4.5, 2.8, -0.6, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#d9b44a';
      g.fillRect(21, 1, 6, 5);
      this.ballSprites[hex] = c;
    }
  }

  initParticles() {
    // Ambient background stars
    this.bgStars = [];
    for (let i = 0; i < 240; i++) {
      this.bgStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.5 + Math.random() * 1.9,
        alpha: 0.25 + Math.random() * 0.75,
        speed: 0.5 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Snowflakes
    this.snowflakes = [];
    for (let i = 0; i < 16; i++) {
      this.snowflakes.push({
        x: Math.random(),
        y: Math.random(),
        size: 7 + Math.random() * 11,
        vy: 0.03 + Math.random() * 0.05,
        vx: (Math.random() - 0.5) * 0.015,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.6,
        alpha: 0.22 + Math.random() * 0.45,
      });
    }

    // Butterflies
    this.butterflies = [
      { phase: 0.3, speed: 0.65, radiusX: 0.28, radiusY: 0.16, yCenter: -0.18 },
      { phase: 2.7, speed: 0.52, radiusX: 0.34, radiusY: 0.14, yCenter: 0.06 },
      { phase: 4.5, speed: 0.58, radiusX: 0.24, radiusY: 0.18, yCenter: -0.32 },
    ];

    // Main 1700 unified 3D particles that morph smoothly between Tree -> Galaxy -> Horizon -> Heart
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const weakDevice = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 4) <= 2;
    this.motionScale = reduceMotion ? 0.25 : 1;
    const N = reduceMotion ? 1000 : weakDevice ? 1500 : 2500;
    this.particles = [];
    const arms = 4;

    // Tiers of branches (bottom to top). Longer, lower branches; each tier has two staggered whorls.
    const branches = [];
    const TIERS = 11;
    for (let k = 0; k < TIERS; k++) {
      const hRoot = 0.05 + 0.9 * (k / (TIERS - 1));
      const nb = Math.max(6, Math.round(17 - k * 1.1));
      for (let wh = 0; wh < 2; wh++) {
        const hr = hRoot + wh * 0.032;
        const L = Math.max(10, (1 - hr) * 152 + 10);
        for (let i = 0; i < nb; i++) {
          branches.push({
            a: ((i + wh * 0.5) / nb) * Math.PI * 2 + (Math.random() - 0.5) * 0.35,
            L: L * (0.9 + Math.random() * 0.2),
            y: lerp(142, -188, hr),
            hRoot: hr,
            droop: 12 + L * 0.2,
          });
        }
      }
    }
    const branchCum = [];
    let branchTotal = 0;
    for (const br of branches) { branchTotal += br.L; branchCum.push(branchTotal); }

    for (let i = 0; i < N; i++) {
      // 1. Tree coordinates: real conifer built from tiers of drooping branches
      let kind = 'needle';
      let tx, treeY, tz, treeAng, ndx = 0, ndy = 0.4, ndz = 0, nlen = 9, shade = 0.5;
      const roll = Math.random();
      if (roll < 0.04) {
        kind = 'trunk';
        treeY = lerp(172, -150, Math.random());
        treeAng = Math.random() * Math.PI * 2;
        const tr = Math.random() * 6;
        tx = Math.cos(treeAng) * tr; tz = Math.sin(treeAng) * tr;
        ndx = 0; ndy = 1; ndz = 0; nlen = 9; shade = 0.4;
      } else {
        let pick = Math.random() * branchTotal;
        let bi = 0;
        while (bi < branches.length - 1 && branchCum[bi] < pick) bi += 1;
        const br = branches[bi];
        const f = 0.18 + 0.82 * Math.sqrt(Math.random());
        const rr = br.L * f;
        const off = (Math.random() - 0.5) * 2 * 0.11 * rr;
        const ca = Math.cos(br.a), sa = Math.sin(br.a);
        tx = ca * rr - sa * off;
        tz = sa * rr + ca * off;
        treeY = br.y + br.droop * Math.pow(f, 1.7) + (Math.random() - 0.5) * 8;
        treeAng = br.a;
        const sp = (Math.random() - 0.5) * 1.3;
        let dx = ca - sa * sp, dz = sa + ca * sp, dy = 0.35 + Math.random() * 0.45;
        const dl = Math.hypot(dx, dy, dz) || 1;
        ndx = dx / dl; ndy = dy / dl; ndz = dz / dl;
        nlen = 7 + Math.random() * 6;
        shade = clamp(0.18 + 0.7 * f + (Math.random() - 0.5) * 0.24 + br.hRoot * 0.1, 0, 1);
        const r2 = Math.random();
        if (f > 0.5 && r2 < 0.085) kind = 'light';
        else if (f > 0.55 && r2 < 0.12) { kind = 'ball'; treeY += 7; }
        else if (f > 0.62 && r2 < 0.17) kind = 'snow';
      }
      const hNorm = clamp((142 - treeY) / 330, 0, 1); // 0 bottom, 1 top

      // 2. Galaxy coordinates (4-arm spiral)
      const arm = i % arms;
      const gDist = Math.pow(Math.random(), 0.74) * 230;
      const spin = (gDist / 230) * 4.4 + (arm * Math.PI * 2) / arms;
      const scatter = (Math.random() - 0.5) * (0.36 + (1 - gDist / 245) * 0.75);
      const gAng = spin + scatter;
      const gx = Math.cos(gAng) * gDist;
      const gz = Math.sin(gAng) * gDist;
      const gy = (Math.random() - 0.5) * (14 + 32 * Math.exp(-gDist / 55));

      // 3. Horizon coordinates (flat horizontal glowing stardust band)
      const hx = (Math.random() - 0.5) * 520;
      const hy = (Math.random() - 0.5) * 14;
      const hz = (Math.random() - 0.5) * 20;

      // 4. Heart coordinates (thick crisp 3D parametric heart shell)
      const ht = Math.random() * Math.PI * 2;
      const hShell = 0.88 + Math.random() * 0.18;
      const rawHx = 16 * Math.pow(Math.sin(ht), 3);
      const rawHy = -(13 * Math.cos(ht) - 5 * Math.cos(2 * ht) - 2 * Math.cos(3 * ht) - Math.cos(4 * ht));
      const heartScale = 10.2 * hShell;
      const rx = rawHx * heartScale + (Math.random() - 0.5) * 18;
      const ry = rawHy * heartScale - 14 + (Math.random() - 0.5) * 18;
      const rz = (Math.random() - 0.5) * 28;

      this.particles.push({
        hNorm,
        kind, ndx, ndy, ndz, nlen, shade,
        ta: treeAng, vr: 14 + Math.random() * 46, vs: 0.8 + Math.random() * 0.8,
        tx, ty: treeY, tz,
        gx, gy, gz,
        hx, hy, hz,
        rx, ry, rz,
        size: 1.0 + Math.random() * 2.1,
        colorIdx: i % 5,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.5 + Math.random() * 3,
      });
    }

    // 6 Photo Spheres on the tree
    this.photoOrnaments = [
      { hNorm: 0.68, angle: 0.4, color: '#ff70a6' },
      { hNorm: 0.58, angle: 2.3, color: '#c77dff' },
      { hNorm: 0.48, angle: 4.1, color: '#ff5d8f' },
      { hNorm: 0.36, angle: 1.2, color: '#72a1ff' },
      { hNorm: 0.28, angle: 3.4, color: '#e066ff' },
      { hNorm: 0.18, angle: 5.2, color: '#ff85b3' },
    ];

    // Base Orbital Items: 4 gift boxes + 6 cute stickers
    this.baseItems = [];
    for (let i = 0; i < 4; i++) {
      this.baseItems.push({
        kind: 'gift',
        ring: 0,
        angle: (i * Math.PI * 2) / 4 + 0.3,
        wish: GIFT_WISHES[i % GIFT_WISHES.length],
      });
    }
    for (let i = 0; i < STICKER_POOL.length; i++) {
      this.baseItems.push({
        kind: 'sticker',
        ring: 1,
        angle: (i * Math.PI * 2) / STICKER_POOL.length,
        sticker: STICKER_POOL[i],
      });
    }
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.lastDragT = performance.now();
      this.spinVel = 0; // giữ tay = dừng nhịp tự xoay
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) this.dragMoved = true;
      const turn = dx * 0.008;
      if (this.inTreeStage()) {
        // Cây thông: đẩy "đích" đi trước, rotY sẽ đuổi theo có giảm chấn (xem update)
        this.lead += turn;
        const now = performance.now();
        const dtm = Math.max(8, now - this.lastDragT) / 1000;
        this.lastDragT = now;
        this.spinVel = lerp(this.spinVel, clamp(turn / dtm, -SPIN_MAX, SPIN_MAX), 0.4);
        this.rotX = clamp(this.rotX + dy * 0.004, -0.4, 0.55);
      } else {
        this.rotY += turn;
        this.rotX = clamp(this.rotX + dy * 0.005, -0.55, 0.75);
      }
      this.velY = dx * 0.002;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.dragMoved) {
        this.handleCanvasTap(e.clientX, e.clientY);
      }
    });
  }

  inTreeStage() {
    return this.progress >= 11 && this.progress < 46;
  }

  handleCanvasTap(x, y) {
    const p = this.progress;

    // In Tree stage: check hit targets (photo orbs, gifts, stickers)
    if (p >= 11 && p < 45) {
      for (let i = this.hitTargets.length - 1; i >= 0; i--) {
        const hit = this.hitTargets[i];
        const dist = Math.hypot(x - hit.x, y - hit.y);
        if (dist <= hit.r) {
          this.spawnSparkleBurst(hit.x, hit.y, '#ff9cd2', 22);
          if (this.callbacks.onItemClick) {
            this.callbacks.onItemClick(hit.payload);
          }
          return;
        }
      }
      this.spawnSparkleBurst(x, y, '#c9e8ff', 14);
      return;
    }

    // In Galaxy stage: spawn a shooting star & floating wish!
    if (p >= 45 && p < 64) {
      this.spawnShootingStar(x, y, true);
      this.spawnSparkleBurst(x, y, '#e0b3ff', 16);
      return;
    }

    // In Heart / Ending stage: pulse heart + burst mini hearts!
    if (p >= 64) {
      this.heartPulseBoost = 1;
      this.spawnSparkleBurst(x, y, '#ff6ba8', 18);
      for (let i = 0; i < 10; i++) {
        this.floatingHearts.push({
          x: x + (Math.random() - 0.5) * 40,
          y: y + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -1.2 - Math.random() * 1.8,
          size: 7 + Math.random() * 8,
          alpha: 0.95,
        });
      }
    }
  }

  spawnSparkleBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1 + Math.random() * 3.8;
      this.burstParticles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 1.5 + Math.random() * 2.5,
        color,
        alpha: 1,
      });
    }
  }

  spawnEmojiRain(chars, count = 20) {
    for (let i = 0; i < count; i++) {
      this.emojiParticles.push({
        ch: chars[i % chars.length],
        x: Math.random() * this.width,
        y: -24 - Math.random() * (this.height * 0.45),
        vy: 1.3 + Math.random() * 1.9,
        size: 20 + Math.random() * 14,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 0.04,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  spawnShootingStar(startX, startY, withWish = true) {
    const x = startX !== undefined ? startX : this.width * (0.25 + Math.random() * 0.68);
    const y = startY !== undefined ? startY : this.height * (0.08 + Math.random() * 0.34);
    const wish = withWish ? GALAXY_WISHES[this.wishIndex++ % GALAXY_WISHES.length] : null;
    this.shootingStars.push({
      x,
      y,
      vx: -3.2 - Math.random() * 2.4,
      vy: 4.5 + Math.random() * 2.6,
      life: 0,
      maxLife: 1.9,
      wish,
      wishX: clamp(x - 30, 125, this.width - 125),
      wishY: clamp(y + 42, 130, this.height - 170),
    });
  }

  setPhotos(photoList) {
    this.photos = photoList;
  }

  setTheme(themeId) {
    const found = COLOR_THEMES.find((t) => t.id === themeId);
    if (found) this.theme = found;
  }

  setCustomName(name) {
    this.customName = name.trim();
  }

  toggleSticker(id) {
    if (this.enabledStickers.has(id)) {
      if (this.enabledStickers.size > 1) this.enabledStickers.delete(id);
    } else {
      this.enabledStickers.add(id);
    }
  }

  start() {
    this.playing = true;
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.update(dt, now / 1000);
      this.render(now / 1000);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  jumpToProgress(p) {
    const prev = this.progress;
    this.progress = clamp(p, 0, 100);
    if (Math.abs(this.progress - prev) > 5) {
      this.shootingStars = [];
    }
    if (this.progress >= 64) {
      this.rotY = 0;
      this.rotX = 0.04;
      this.velY = 0;
    }
    if (this.progress < 75) this.ringBurstTriggered = false;
    // Cây thông xoay liên tục nên KHÔNG đặt lại rotY khi tua (tránh giật hình); chỉ trả vận tốc về nhịp chậm.
    if (this.progress >= 11 && this.progress < 46 && Math.abs(this.progress - prev) > 5) {
      this.lead = 0;
      this.spinVel = TURN_SPEED;
      this.velY = 0;
    }
    if (this.callbacks.onProgress) this.callbacks.onProgress(this.progress);
  }

  update(dt, timeSec) {
    if (this.playing && this.progress < 100) {
      this.progress = Math.min(100, this.progress + (100 / this.durationSec) * dt);
      if (this.callbacks.onProgress) this.callbacks.onProgress(this.progress);
    }

    if (this.inTreeStage()) {
      // Cây thông: turntable 360° đều tay. Không tự xoay khi đang giữ tay; thả ra thì vận tốc vuốt
      // (spinVel) êm ái trả về TURN_SPEED. "Đích" (lead) chạy trước, rotY/camera đuổi theo bằng giảm chấn mũ.
      if (!this.isDragging) {
        const speedScale = this.motionScale < 1 ? 0.35 : 1; // bật giảm chuyển động: xoay chậm hơn
        // gần cuối cảnh cây thì giảm tốc êm về nhịp Ngân hà để không khựng lúc chuyển cảnh
        const cruise = lerp(TURN_SPEED, GALAXY_SPEED, smoothstep(40, 46, this.progress)) * speedScale;
        this.spinVel += (cruise - this.spinVel) * (1 - Math.exp(-dt * SPIN_RELAX));
        this.lead += this.spinVel * dt;
        // kéo dọc xong thì cây từ từ trả về góc nghiêng mặc định
        this.rotX += (PITCH_HOME - this.rotX) * (1 - Math.exp(-dt * 0.9));
      }
      const k = 1 - Math.exp(-dt * (this.isDragging ? FOLLOW_DRAG : FOLLOW_AUTO));
      const step = this.lead * k;
      this.rotY += step;
      this.lead -= step;
      this.velY = 0;
      // Trong lúc leo từ gốc lên ngọn: xoay đúng 1 vòng (mốc 11% đến 25%)
      if (!this.isDragging && this.progress >= 11 && this.progress < 25 && this.motionScale >= 1) {
        let d = Math.PI * 2 * (this.progress - 11) / 14 - this.rotY;
        d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
        this.rotY += d * Math.min(1, dt * 6);
        this.lead = 0;
      }
    } else {
      // rời cảnh cây thông: xả nốt phần góc còn dư để không bị kẹt
      if (this.lead) { this.rotY += this.lead; this.lead = 0; }
      if (!this.isDragging) {
        if (this.progress >= 64) {
          // Keep heart facing forward with a gentle sway so it always reads clearly as a heart
          // rotY đã tích lũy nhiều vòng: quy về [-π, π] (xoay 2π giống hệt nhau) để không tua ngược cả chục vòng
          this.rotY -= Math.round(this.rotY / TAU) * TAU;
          const targetRotY = Math.sin(timeSec * 0.7) * 0.16;
          this.rotY += (targetRotY - this.rotY) * Math.min(1, dt * 4);
          this.rotX += (0.04 - this.rotX) * Math.min(1, dt * 4);
          this.velY = 0;
        } else {
          this.rotY += (0.0045 + this.velY) * (dt * 60);
          this.velY *= 0.94;
        }
      }
    }

    if (this.heartPulseBoost > 0) {
      this.heartPulseBoost = Math.max(0, this.heartPulseBoost - dt * 2.2);
    }

    // Auto shooting stars in Ngân hà (45..64) and subtle ones in Lời cuối (87..100)
    if (this.progress >= 46 && this.progress < 64) {
      if (timeSec - this.lastAutoComet > 7) {
        this.lastAutoComet = timeSec;
        this.spawnShootingStar(undefined, undefined, true);
      }
    } else if (this.progress >= 88 && this.progress < 98) {
      if (timeSec - this.lastAutoComet > 9) {
        this.lastAutoComet = timeSec;
        this.spawnShootingStar(undefined, undefined, false);
      }
    }

    // Trigger dual ring burst once at heart completion (~75.5%)
    if (this.progress >= 75.5 && this.progress < 80 && !this.ringBurstTriggered) {
      this.ringBurstTriggered = true;
      this.ringWaves.push({ r: 10, alpha: 0.95, speed: 190 });
      this.ringWaves.push({ r: 2, alpha: 0.75, speed: 145 });
    }

    // Update ring waves
    for (let i = this.ringWaves.length - 1; i >= 0; i--) {
      const rw = this.ringWaves[i];
      rw.r += rw.speed * dt;
      rw.alpha -= dt * 0.55;
      if (rw.alpha <= 0) this.ringWaves.splice(i, 1);
    }

    // Floating mini pink hearts in Heart / Lời cuối stage
    if (this.progress >= 75 && Math.random() < 0.08) {
      this.floatingHearts.push({
        x: this.width / 2 + (Math.random() - 0.5) * 180,
        y: this.height / 2 + (Math.random() - 0.5) * 140,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.5 - Math.random() * 0.9,
        size: 5 + Math.random() * 6,
        alpha: 0.55 + Math.random() * 0.35,
      });
    }

    for (let i = this.floatingHearts.length - 1; i >= 0; i--) {
      const fh = this.floatingHearts[i];
      fh.x += fh.vx * (dt * 60);
      fh.y += fh.vy * (dt * 60);
      fh.alpha -= dt * 0.25;
      if (fh.alpha <= 0) this.floatingHearts.splice(i, 1);
    }

    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const bp = this.burstParticles[i];
      bp.x += bp.vx * (dt * 60);
      bp.y += bp.vy * (dt * 60);
      bp.vx *= 0.95;
      bp.vy *= 0.95;
      bp.alpha -= dt * 1.4;
      if (bp.alpha <= 0) this.burstParticles.splice(i, 1);
    }

    for (let i = this.emojiParticles.length - 1; i >= 0; i--) {
      const ep = this.emojiParticles[i];
      ep.y += ep.vy * (dt * 60);
      ep.phase += dt * 2.2;
      ep.rot += ep.vrot * (dt * 60);
      if (ep.y > this.height + 40) this.emojiParticles.splice(i, 1);
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.life += dt;
      s.x += s.vx * (dt * 60);
      s.y += s.vy * (dt * 60);
      if (s.life >= s.maxLife) this.shootingStars.splice(i, 1);
    }

    // Snowflakes
    for (const sf of this.snowflakes) {
      sf.y += sf.vy * dt;
      sf.x += sf.vx * dt;
      sf.rot += sf.vrot * dt;
      if (sf.y > 1.05) {
        sf.y = -0.05;
        sf.x = Math.random();
      }
    }
  }

  project(x, y, z, scaleFactor, centerYRatio = 0.45) {
    const yaw = this.rotY + (this.camYaw || 0);
    const pitch = this.rotX + (this.camPitch || 0);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);

    // Rotate Y
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    // Rotate X
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const fov = 560;
    const depth = fov + z2;
    const pScale = fov / Math.max(120, depth);
    return {
      x: this.width / 2 + x1 * pScale * scaleFactor,
      y: this.height * centerYRatio + y2 * pScale * scaleFactor,
      z: z2,
      scale: pScale * scaleFactor,
    };
  }

  drawSnowflake(ctx, x, y, size, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(220, 238, 255, ${alpha})`;
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -size);
      ctx.moveTo(0, -size * 0.55);
      ctx.lineTo(-size * 0.25, -size * 0.78);
      ctx.moveTo(0, -size * 0.55);
      ctx.lineTo(size * 0.25, -size * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawButterfly(ctx, x, y, t, phase) {
    const flap = 0.45 + 0.55 * Math.abs(Math.sin(t * 7 + phase));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 1.4 + phase) * 0.25);
    ctx.globalCompositeOperation = 'lighter';

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side * flap, 1);
      const grad = ctx.createRadialGradient(8, -4, 1, 10, -2, 18);
      grad.addColorStop(0, 'rgba(255, 250, 220, 0.92)');
      grad.addColorStop(0.5, 'rgba(185, 220, 255, 0.55)');
      grad.addColorStop(1, 'rgba(140, 180, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(9, -6, 11, 7, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(7, 5, 8, 5.5, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawStar5(ctx, x, y, outerR, innerR, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, outerR * 1.9);
    glow.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.7})`);
    glow.addColorStop(0.4, color + '88');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 === 0 ? outerR : innerR) * 0.52;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawCrossFlare(ctx, x, y, radius, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;

    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, radius);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal & vertical cross rays
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-radius * 1.6, 0);
    ctx.lineTo(radius * 1.6, 0);
    ctx.moveTo(0, -radius * 1.3);
    ctx.lineTo(0, radius * 1.3);
    ctx.stroke();
    ctx.restore();
  }

  drawMiniHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(size * 0.9, -size * 0.35, size * 0.9, size * 0.75, 0, size * 1.1);
    ctx.bezierCurveTo(-size * 0.9, size * 0.75, -size * 0.9, -size * 0.35, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  render(timeSec) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const p = this.progress;
    // ===== Camera cây thông =====
    // Pha 1 (11% -> 35%): cận cảnh, cây xoay đều (turntable) trong khi camera leo từ gốc lên tới NGÔI SAO.
    // Pha 2 (35% -> 45%): từ ngôi sao lùi ra từ từ, cây vẫn xoay đều không dừng,
    //                     phóng to ra toàn cảnh để thấy trọn cây thông.
    const CLOSE_UP = 2.3;       // độ cận cảnh so với toàn cảnh (1 = vừa khít màn hình)
    const buildB = clamp((p - 11) / 11, 0, 1);
    const pullT = clamp((p - 25) / 7, 0, 1);
    const pull = pullT * pullT * pullT * (pullT * (pullT * 6 - 15) + 10); // smootherstep: êm ở hai đầu
    const wTG = smoothstep(44.5, 48, p);
    const baseScale = Math.min(w / 460, h / 780) * 1.02;
    const sFit = Math.min((w * 0.97) / 424, (h * 0.58) / 440); // vừa khít: thấy trọn cây trên mọi màn hình
    const sClose = sFit * CLOSE_UP;
    const zoomOut = pull;
    const sCam = lerp(sClose, sFit, pull);
    const scaleFactor = lerp(sCam, baseScale, wTG);
    const front = smoothstep(0.4, 1, buildB); // 0 = gốc cây, 1 = ngôi sao trên đỉnh
    const still = this.motionScale < 1;       // người dùng bật giảm chuyển động
    const live = still ? 0.4 : 1;
    // nghiêng camera: nhìn xuống gốc -> ngẩng lên ngôi sao -> về góc nhìn toàn cảnh
    this.camPitch = lerp(lerp(0.3, -0.24, front), 0.05, pull) * live;
    // Camera không còn quay riêng (tránh xoay đôi / giật): cây tự xoay turntable ở update(), camera chỉ
    // leo từ gốc lên ngôi sao, lùi ra, và "gật" nhẹ theo vòng xoay (NOD) để thấy chiều sâu 3D.
    this.camPitch += NOD * Math.sin(this.rotY) * live * (1 - wTG);
    this.camYaw = 0;
    const focusY = lerp(lerp(120, -150, front), -28, pull);
    const treeCY = lerp(lerp(0.47 - (focusY * sCam) / h, 0.49 + (6 * sFit) / h, pull), 0.48, wTG);

    ctx.clearRect(0, 0, w, h);
    this.hitTargets = [];

    // Dim backdrop while the tree builds so the tree owns the frame
    const bgDim = 1 - 0.5 * smoothstep(10, 14, p) * (1 - smoothstep(38, 44, p));

    // 1. Background twinkling stars
    for (const st of this.bgStars) {
      const tw = 0.45 + 0.55 * Math.sin(timeSec * st.speed + st.phase);
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 244, 255, ${st.alpha * tw * bgDim})`;
      ctx.fill();
    }

    // 2. Snowflakes (strongest in Tree & Galaxy)
    const snowVis = p < 66 ? 1 : 0.35;
    for (const sf of this.snowflakes) {
      this.drawSnowflake(ctx, sf.x * w, sf.y * h, sf.size, sf.rot, sf.alpha * snowVis * bgDim);
    }

    // 3. Butterflies in Tree & Galaxy
    if (p >= 38 && p < 64) {
      for (const bf of this.butterflies) {
        const bx = w * (0.5 + bf.radiusX * Math.sin(timeSec * bf.speed + bf.phase));
        const by = h * (0.48 + bf.yCenter + bf.radiusY * Math.cos(timeSec * bf.speed * 1.3 + bf.phase));
        this.drawButterfly(ctx, bx, by, timeSec, bf.phase);
      }
    }

    // Compute morph weights between stages
    const treeReveal = smoothstep(18, 38, p); // ribbons rise with the build
    const treeBuild = clamp((p - 11) / 11, 0, 1); // 0-.35 vortex, .35-.8 spiral lift, .8-1 lock & sparkle
    const vortexIn = smoothstep(10.5, 13, p);
    const wTreeToGalaxy = smoothstep(44.5, 48, p);
    const wGalaxyToHorizon = smoothstep(64, 66.8, p);
    const wHorizonToHeart = smoothstep(74.8, 77.5, p);

    // Heartbeat scale pulse
    const beatRaw = Math.pow(Math.max(0, Math.sin(timeSec * 3.1)), 6) * 0.065 +
      Math.pow(Math.max(0, Math.sin(timeSec * 3.1 - 0.55)), 8) * 0.035;
    const heartBeat = 1 + beatRaw + this.heartPulseBoost * 0.09;

    // 4. Draw spiral tree ribbons during Cây thông (p: 11..45)
    if (p >= 11 && p < 46) {
      const ribbonAlpha = (1 - wTreeToGalaxy) * smoothstep(11, 13.5, p);
      if (ribbonAlpha > 0.02) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let rIdx = 0; rIdx < 2; rIdx++) {
          ctx.beginPath();
          const steps = 110;
          const maxStep = Math.floor(steps * treeReveal);
          for (let s = 0; s <= maxStep; s++) {
            const hn = s / steps;
            const yy = lerp(142, -184, hn);
            const rr = (1 - hn) * 148 + 5;
            const ang = hn * Math.PI * 6.5 + rIdx * Math.PI + timeSec * 0.35;
            const proj = this.project(Math.cos(ang) * rr, yy, Math.sin(ang) * rr, scaleFactor, treeCY);
            if (s === 0) ctx.moveTo(proj.x, proj.y);
            else ctx.lineTo(proj.x, proj.y);
          }
          ctx.strokeStyle = this.theme.ribbonColor;
          ctx.globalAlpha = ribbonAlpha * (rIdx === 0 ? 0.65 : 0.35);
          ctx.lineWidth = rIdx === 0 ? 1.8 : 1.1;
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 5. Galaxy core soft nebula glow (p: 45..66)
    if (p >= 44 && p < 67) {
      const galVis = wTreeToGalaxy * (1 - wGalaxyToHorizon);
      if (galVis > 0.02) {
        const core = this.project(0, 0, 0, scaleFactor, 0.48);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const ng = ctx.createRadialGradient(core.x, core.y, 4, core.x, core.y, 155 * scaleFactor);
        ng.addColorStop(0, `rgba(255, 240, 255, ${0.42 * galVis})`);
        ng.addColorStop(0.28, `rgba(175, 130, 255, ${0.2 * galVis})`);
        ng.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(core.x, core.y, 155 * scaleFactor, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 6. Main 3D Particles
    if (p >= 11) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const particleAppear = smoothstep(11, 13, p);
      const centerY = p < 48 ? treeCY : 0.48;
      // Tilt galaxy more horizontally in Ngân hà
      const savedRotX = this.rotX;
      if (wTreeToGalaxy > 0 && wHorizonToHeart < 1) {
        const galTilt = lerp(savedRotX, 0.72, wTreeToGalaxy * (1 - wHorizonToHeart));
        this.rotX = galTilt;
      }

      // Realistic tree pass: needles are batched into depth x shade buckets, far to near
      const treeLook = p < 48;
      if (treeLook) {
        if (!this._nb) this._nb = Array.from({ length: 30 }, () => []);
        for (const arr of this._nb) arr.length = 0;
        this._snow = this._snow || [];
        this._trunk = this._trunk || [];
        this._lights = this._lights || [];
        this._balls = this._balls || [];
        this._snow.length = 0; this._trunk.length = 0; this._lights.length = 0; this._balls.length = 0;
        this._shades = this._shades || {};
        if (!this._shades[this.theme.id]) {
          const nd = this.theme.needle || DEFAULT_NEEDLE;
          this._shades[this.theme.id] = Array.from({ length: 10 }, (_, k) => {
            const t = k / 9;
            return `rgb(${Math.round(lerp(nd.dark[0], nd.light[0], t))},${Math.round(lerp(nd.dark[1], nd.light[1], t))},${Math.round(lerp(nd.dark[2], nd.light[2], t))})`;
          });
        }
      }

      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        // Bottom-to-top tree reveal
        if (p < 10.5) continue;

        let px = pt.tx;
        let py = pt.ty;
        let pz = pt.tz;
        let buildFade = 1;
        if (p < 44.5) {
          const kRaw = clamp((treeBuild - 0.35 - pt.hNorm * 0.4) / 0.25, 0, 1);
          const k = kRaw * kRaw * (3 - 2 * kRaw);
          if (k < 1) {
            const ang = pt.ta + timeSec * 5.5 * pt.vs * this.motionScale * (1 - k) + pt.hNorm * 6;
            const vx = Math.cos(ang) * pt.vr * (1 - 0.25 * k);
            const vz = Math.sin(ang) * pt.vr * (1 - 0.25 * k);
            const vy = 142 - pt.hNorm * 34 * smoothstep(0, 0.35, treeBuild);
            px = lerp(vx, px, k);
            py = lerp(vy, py, k);
            pz = lerp(vz, pz, k);
          }
          buildFade = vortexIn;
        }

        if (wTreeToGalaxy > 0) {
          px = lerp(px, pt.gx, wTreeToGalaxy);
          py = lerp(py, pt.gy, wTreeToGalaxy);
          pz = lerp(pz, pt.gz, wTreeToGalaxy);
        }
        if (wGalaxyToHorizon > 0) {
          px = lerp(px, pt.hx, wGalaxyToHorizon);
          py = lerp(py, pt.hy, wGalaxyToHorizon);
          pz = lerp(pz, pt.hz, wGalaxyToHorizon);
        }
        if (wHorizonToHeart > 0) {
          px = lerp(px, pt.rx * heartBeat, wHorizonToHeart);
          py = lerp(py, pt.ry * heartBeat, wHorizonToHeart);
          pz = lerp(pz, pt.rz * heartBeat, wHorizonToHeart);
        }

        const proj = this.project(px, py, pz, scaleFactor, centerY);
        const tw = 0.45 + 0.55 * Math.sin(timeSec * pt.twinkleSpeed + pt.twinklePhase);
        if (treeLook) {
          const kd = pt.kind;
          if (kd === 'light') {
            this._lights.push(proj.x, proj.y, proj.scale, tw, pt.colorIdx);
          } else if (kd === 'ball') {
            this._balls.push(proj.x, proj.y, proj.scale, proj.z, pt.colorIdx, pt.size);
          } else {
            const e = this.project(px + pt.ndx * pt.nlen, py + pt.ndy * pt.nlen, pz + pt.ndz * pt.nlen, scaleFactor, centerY);
            if (kd === 'trunk') {
              this._trunk.push(proj.x, proj.y, e.x, e.y);
            } else if (kd === 'snow') {
              this._snow.push(proj.x, proj.y, e.x, e.y);
            } else {
              const near = 1 - clamp((proj.z + 170) / 340, 0, 1); // 1 = close to the camera
              const shadeIdx = Math.floor(clamp(pt.shade * (0.62 + 0.55 * near), 0, 0.999) * 10);
              const layer = proj.z > 45 ? 0 : proj.z > -45 ? 1 : 2;
              const arr = this._nb[layer * 10 + shadeIdx];
              arr.push(proj.x, proj.y, e.x, e.y);
              // a second needle of the sprig, fanned out
              const vx = e.x - proj.x, vy = e.y - proj.y;
              const c = 0.88, sn = 0.48 * (pt.twinklePhase > 3.1 ? 1 : -1);
              arr.push(proj.x, proj.y, proj.x + (vx * c - vy * sn) * 0.85, proj.y + (vx * sn + vy * c) * 0.85);
            }
          }
          if (wTreeToGalaxy < 0.003) continue;
        }
        const palette = p < 45
          ? this.theme.treeColors
          : p < 66
            ? this.theme.galaxyColors
            : this.theme.heartColors;
        const hex = palette[pt.colorIdx % palette.length];
        const sprite = this.sprites[hex] || this.sprites['#ffffff'];
        const drawSize = pt.size * proj.scale * (1.25 + tw * 0.65);
        // Fade out horizon band during comet drawing (67..74.5) before heart blooms in (74.8..77.5)
        const horizonFade = p >= 66.8 && p < 77.5
          ? Math.max(1 - smoothstep(67.2, 72.5, p), wHorizonToHeart)
          : 1;
        ctx.globalAlpha = clamp((0.28 + tw * 0.52) * particleAppear * horizonFade * buildFade * (treeLook ? wTreeToGalaxy : 1), 0, 0.85);
        ctx.drawImage(sprite, proj.x - drawSize, proj.y - drawSize, drawSize * 2, drawSize * 2);
      }

      if (treeLook) {
        const look = particleAppear * buildFade0(p) * (1 - wTreeToGalaxy);
        if (look > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.lineCap = 'round';
          ctx.globalAlpha = look;
          const lw = Math.max(0.9, 1.15 * scaleFactor);
          const shades = this._shades[this.theme.id];
          for (let layer = 0; layer < 3; layer++) {
            for (let sh = 0; sh < 10; sh++) {
              const arr = this._nb[layer * 10 + sh];
              if (!arr.length) continue;
              ctx.strokeStyle = shades[sh];
              ctx.lineWidth = lw * (0.85 + 0.15 * layer);
              ctx.beginPath();
              for (let q = 0; q < arr.length; q += 4) { ctx.moveTo(arr[q], arr[q + 1]); ctx.lineTo(arr[q + 2], arr[q + 3]); }
              ctx.stroke();
            }
          }
          if (this._trunk.length) {
            ctx.strokeStyle = '#4a2c19';
            ctx.lineWidth = lw * 2.6;
            ctx.beginPath();
            for (let q = 0; q < this._trunk.length; q += 4) { ctx.moveTo(this._trunk[q], this._trunk[q + 1]); ctx.lineTo(this._trunk[q + 2], this._trunk[q + 3]); }
            ctx.stroke();
          }
          if (this._snow.length) {
            ctx.strokeStyle = 'rgba(244,250,255,0.95)';
            ctx.lineWidth = lw * 1.25;
            ctx.beginPath();
            for (let q = 0; q < this._snow.length; q += 4) { ctx.moveTo(this._snow[q], this._snow[q + 1]); ctx.lineTo(this._snow[q + 2], this._snow[q + 3]); }
            ctx.stroke();
          }
          // dây đèn xoắn ốc quanh cây: điểm nhấn để thấy rõ vòng quay 360° (sáng ở mặt trước, mờ ở mặt sau)
          ctx.globalCompositeOperation = 'lighter';
          for (const g of [{ ph: 0, col: '#ffe9a8' }, { ph: Math.PI, col: '#ff9fc4' }]) {
            const M = 96;
            for (let m = 0; m <= M; m++) {
              const hr = 0.06 + 0.88 * (m / M);
              const kk = clamp((treeBuild - 0.35 - hr * 0.4) / 0.25, 0, 1);
              if (kk <= 0.02) continue;
              const L = (1 - hr) * 152 + 10;
              const rr = L * 0.92;
              const yy = lerp(142, -188, hr) + (12 + L * 0.2) * 0.85;
              const a = g.ph + (m / M) * 5.5 * TAU;
              const gp = this.project(Math.cos(a) * rr, yy, Math.sin(a) * rr, scaleFactor, centerY);
              const near = 1 - clamp((gp.z + 170) / 340, 0, 1);
              ctx.globalAlpha = look * kk * (0.15 + 0.85 * near) * (0.7 + 0.3 * Math.sin(timeSec * 4 + m * 0.7));
              ctx.fillStyle = g.col;
              ctx.beginPath(); ctx.arc(gp.x, gp.y, (1.5 + 2.2 * near) * gp.scale, 0, TAU); ctx.fill();
            }
          }
          ctx.globalCompositeOperation = 'source-over';
          // glossy baubles (far ones first)
          const ballCols = this.theme.ballColors || DEFAULT_BALLS;
          const bl = this._balls;
          const order = [];
          for (let q = 0; q < bl.length; q += 6) order.push(q);
          order.sort((u, v) => bl[v + 3] - bl[u + 3]);
          for (const q of order) {
            const sz = (6.5 + bl[q + 5] * 1.7) * bl[q + 2];
            const spr = this.ballSprites[ballCols[bl[q + 4] % ballCols.length]];
            if (spr) ctx.drawImage(spr, bl[q] - sz, bl[q + 1] - sz * 0.9, sz * 2, sz * 2);
          }
          // warm twinkling lights
          ctx.globalCompositeOperation = 'lighter';
          const lightCols = this.theme.lightColors || DEFAULT_LIGHTS;
          const li = this._lights;
          for (let q = 0; q < li.length; q += 5) {
            const tw2 = li[q + 3];
            const spr = this.sprites[lightCols[li[q + 4] % lightCols.length]];
            const gs = (4.5 + tw2 * 4.5) * li[q + 2];
            ctx.globalAlpha = look * (0.5 + 0.5 * tw2);
            if (spr) ctx.drawImage(spr, li[q] - gs * 1.6, li[q + 1] - gs * 1.6, gs * 3.2, gs * 3.2);
            ctx.globalAlpha = look * (0.7 + 0.3 * tw2);
            ctx.fillStyle = '#fffbe8';
            ctx.beginPath(); ctx.arc(li[q], li[q + 1], Math.max(0.9, 1.3 * li[q + 2]), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      }

      this.rotX = savedRotX;
      ctx.restore();
    }

    // 7. Tree Apex Star & Custom Name & Interactive Photo Spheres + Base Ring Items (p: 15..45)
    if (p >= 15 && p < 45.5) {
      const fadeOut = 1 - wTreeToGalaxy;
      const apex = this.project(0, -198, 0, scaleFactor, treeCY);
      const starAlpha = smoothstep(15, 16.5, p) * fadeOut;
      if (starAlpha > 0.02) {
        this.drawStar5(ctx, apex.x, apex.y, 21 * apex.scale, 9 * apex.scale, this.theme.starColor, starAlpha);
      }

      // Custom Name Banner if user set "Cây tên"
      if (this.customName && fadeOut > 0.05) {
        ctx.save();
        ctx.font = `italic 600 ${Math.round(22 * scaleFactor)}px "Playfair Display", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(255, 240, 185, ${fadeOut * 0.95})`;
        ctx.shadowColor = 'rgba(255, 210, 120, 0.85)';
        ctx.shadowBlur = 14;
        const nameProj = this.project(0, -230, 0, scaleFactor, treeCY);
        ctx.fillText(`✦ ${this.customName} ✦`, nameProj.x, nameProj.y);
        ctx.restore();
      }

      // Photo Ornaments on tree (appear around 19%)
      const orbVis = smoothstep(18.5, 21.5, p) * fadeOut;
      if (this.showPhotos && orbVis > 0.02) {
        const orbRenderList = this.photoOrnaments.map((orb, idx) => {
          const yy = lerp(142, -188, orb.hNorm);
          const rr = (1 - orb.hNorm) * 135 + 14;
          const a = orb.angle; // dính chặt vào cây, quay cùng cây
          const proj = this.project(Math.cos(a) * rr, yy, Math.sin(a) * rr, scaleFactor, treeCY);
          return { orb, idx, proj };
        }).sort((a, b) => b.proj.z - a.proj.z);

        for (const item of orbRenderList) {
          const { orb, idx, proj } = item;
          const rad = 16 * proj.scale;
          ctx.save();
          ctx.globalAlpha = orbVis;
          // Outer glow
          const g = ctx.createRadialGradient(proj.x, proj.y, rad * 0.2, proj.x, proj.y, rad * 1.9);
          g.addColorStop(0, orb.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, rad * 1.9, 0, Math.PI * 2);
          ctx.fill();

          const userPhoto = this.photos[idx % Math.max(1, this.photos.length)];
          if (userPhoto && userPhoto.img) {
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, rad, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(userPhoto.img, proj.x - rad, proj.y - rad, rad * 2, rad * 2);
          } else {
            const bg = ctx.createRadialGradient(proj.x - rad * 0.3, proj.y - rad * 0.3, 1, proj.x, proj.y, rad);
            bg.addColorStop(0, '#ffd9ec');
            bg.addColorStop(0.55, orb.color);
            bg.addColorStop(1, '#4b1a4f');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(proj.x, proj.y, rad, 0, Math.PI * 2);
            ctx.fill();
            this.drawMiniHeart(ctx, proj.x, proj.y - rad * 0.28, rad * 0.45, 'rgba(255,255,255,0.9)', orbVis);
          }
          ctx.restore();

          this.hitTargets.push({
            x: proj.x,
            y: proj.y,
            r: Math.max(22, rad + 6),
            payload: {
              type: 'photo',
              index: idx,
              photo: userPhoto || null,
              card: DEFAULT_PHOTO_CARDS[idx % DEFAULT_PHOTO_CARDS.length],
            },
          });
        }
      }

      // Base Orbital Rings + Gifts + Stickers (appear around 21%)
      const ringVis = smoothstep(20.5, 24, p) * fadeOut;
      if (ringVis > 0.02) {
        // Subtle glowing circular ring lines around base
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const ringR of [158, 204]) {
          ctx.beginPath();
          for (let s = 0; s <= 64; s++) {
            const a = (s / 64) * Math.PI * 2;
            const proj = this.project(Math.cos(a) * ringR, 152, Math.sin(a) * ringR, scaleFactor, treeCY);
            if (s === 0) ctx.moveTo(proj.x, proj.y);
            else ctx.lineTo(proj.x, proj.y);
          }
          ctx.strokeStyle = `rgba(180, 210, 255, ${0.14 * ringVis})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();

        const itemRender = this.baseItems
          .filter((it) => it.kind === 'gift' || (this.showStickers && this.enabledStickers.has(it.sticker.id)))
          .map((it) => {
            const ringR = it.ring === 0 ? 156 : 204;
            const speed = it.ring === 0 ? 0.25 : -0.18;
            const a = it.angle + timeSec * speed;
            const proj = this.project(Math.cos(a) * ringR, 152, Math.sin(a) * ringR, scaleFactor, treeCY);
            return { it, proj };
          })
          .sort((a, b) => b.proj.z - a.proj.z);

        for (const { it, proj } of itemRender) {
          const iconSize = 24 * proj.scale;
          ctx.save();
          ctx.globalAlpha = ringVis;
          const aura = ctx.createRadialGradient(proj.x, proj.y, 2, proj.x, proj.y, iconSize * 1.1);
          aura.addColorStop(0, it.kind === 'gift' ? 'rgba(255, 215, 110, 0.45)' : 'rgba(210, 230, 255, 0.35)');
          aura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, iconSize * 1.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = `${Math.round(iconSize)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.kind === 'gift' ? '🎁' : it.sticker.emoji, proj.x, proj.y);
          ctx.restore();

          this.hitTargets.push({
            x: proj.x,
            y: proj.y,
            r: Math.max(24, iconSize * 0.8),
            payload: it.kind === 'gift'
              ? { type: 'gift', wish: it.wish }
              : { type: 'sticker', sticker: it.sticker },
          });
        }
      }
    }

    // 8. Heart-Drawing Comets & Cross-Flare & Dual Expanding Rings (p: 66.5..79)
    if (p >= 66.2 && p < 78.5) {
      const drawT = clamp((p - 66.8) / 8.7, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Initial top burst before split
      if (p < 67.5) {
        const topP = this.project(0, -44, 0, scaleFactor, 0.48);
        this.drawCrossFlare(ctx, topP.x, topP.y, 24 * scaleFactor, '#ff77b7', 0.95);
      }

      // Trace left & right arcs from t = 0 to PI
      const traceArc = (sign) => {
        const maxTheta = drawT * Math.PI;
        const steps = 60;
        let headProj = null;
        for (let s = 0; s <= steps; s++) {
          const tt = (s / steps) * maxTheta * sign;
          const hx = 16 * Math.pow(Math.sin(tt), 3) * 10.2;
          const hy = -(13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt)) * 10.2 - 14;
          const proj = this.project(hx, hy, 0, scaleFactor, 0.48);
          const fade = Math.max(0.1, s / steps);
          const sp = this.sprites['#ff7aa2'] || this.sprites['#ffffff'];
          const sz = (2.5 + fade * 3.2) * proj.scale;
          ctx.globalAlpha = fade * (1 - smoothstep(75.8, 78.5, p));
          ctx.drawImage(sp, proj.x - sz, proj.y - sz, sz * 2, sz * 2);
          headProj = proj;
        }
        if (headProj && drawT < 1) {
          this.drawCrossFlare(ctx, headProj.x, headProj.y, 20 * scaleFactor, '#ffb3d6', 1);
        }
        return headProj;
      };

      const headL = traceArc(1);
      traceArc(-1);

      // Bottom collision mega flare around 75.2%..77.5%
      if (p >= 75 && p < 78.2 && headL) {
        const tipP = this.project(0, 17 * 10.2 - 14, 0, scaleFactor, 0.48);
        const flareA = 1 - smoothstep(76.2, 78.2, p);
        this.drawCrossFlare(ctx, tipP.x, tipP.y, 44 * scaleFactor, '#ffc2e2', flareA);
      }
      ctx.restore();
    }

    // Ring Waves around heart (at 75.5%)
    for (const rw of this.ringWaves) {
      const center = this.project(0, -10, 0, scaleFactor);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255, 200, 230, ${rw.alpha})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(center.x, center.y, rw.r * scaleFactor, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8b. At 100% dots stream toward the enter button
    if (p >= 98 && this.attractTarget) {
      const from = this.project(0, -10, 0, scaleFactor, 0.48);
      const sprite = this.sprites['#ffffff'];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const n = this.motionScale < 1 ? 6 : 18;
      for (let i = 0; i < n; i++) {
        const t = (timeSec * 0.55 + i / n) % 1;
        const e = t * t * (3 - 2 * t);
        const x = lerp(from.x, this.attractTarget.x, e) + Math.sin(i * 7 + t * 9) * 14 * (1 - e);
        const y = lerp(from.y, this.attractTarget.y, e) + Math.cos(i * 5 + t * 9) * 14 * (1 - e);
        const sz = 3 + 4 * Math.sin(Math.PI * t);
        ctx.globalAlpha = 0.85 * Math.sin(Math.PI * t);
        ctx.drawImage(sprite, x - sz, y - sz, sz * 2, sz * 2);
      }
      ctx.restore();
    }

    // 9. Shooting Stars & Floating Wishes
    for (const s of this.shootingStars) {
      const tNorm = s.life / s.maxLife;
      const alpha = tNorm < 0.2 ? tNorm / 0.2 : 1 - (tNorm - 0.2) / 0.8;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 24, s.y - s.vy * 24);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.35, `rgba(220, 155, 255, ${alpha * 0.75})`);
      grad.addColorStop(1, 'rgba(140, 100, 255, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.vx * 24, s.y - s.vy * 24);
      ctx.stroke();

      // Head glow
      const headG = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 16);
      headG.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      headG.addColorStop(0.4, `rgba(240, 175, 255, ${alpha * 0.6})`);
      headG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = headG;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (s.wish) {
        ctx.save();
        ctx.globalAlpha = clamp(alpha * 1.15, 0, 1);
        ctx.font = `italic 500 ${Math.round(clamp(w * 0.036, 13, 18))}px "Playfair Display", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff5ff';
        ctx.shadowColor = 'rgba(225, 160, 255, 0.9)';
        ctx.shadowBlur = 10;
        const lines = s.wish.split('\n');
        lines.forEach((line, idx) => {
          ctx.fillText(line, s.wishX, s.wishY + idx * 22 - tNorm * 14);
        });
        ctx.restore();
      }
    }

    // 10. Floating Mini Hearts & Tap Sparkle Bursts & Emoji Rain
    for (const ep of this.emojiParticles) {
      ctx.save();
      ctx.translate(ep.x + Math.sin(ep.phase) * 14, ep.y);
      ctx.rotate(ep.rot);
      ctx.font = `${Math.round(ep.size)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ep.ch, 0, 0);
      ctx.restore();
    }

    for (const fh of this.floatingHearts) {
      this.drawMiniHeart(ctx, fh.x, fh.y, fh.size, '#ff85b3', fh.alpha);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const bp of this.burstParticles) {
      ctx.globalAlpha = clamp(bp.alpha, 0, 1);
      ctx.fillStyle = bp.color;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
