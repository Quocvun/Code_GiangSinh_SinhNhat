// Trò chơi 3D thật sự (Three.js): Santa chạy xe máy Sài Gòn giao 18 món quà, có người thật / ảnh chân dung & nhân vật 3D cổ vũ
const GOAL = 18;
const LANE_X = [-2.5, 0, 2.5];
const rand = (a, b) => a + Math.random() * (b - a);

// Safari cũ (<16) chưa có ctx.roundRect -> bù để không vỡ ảnh chân dung / game
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rr = Math.min(Array.isArray(r) ? r[0] : r || 0, w / 2, h / 2);
    this.moveTo(x + rr, y);
    this.arcTo(x + w, y, x + w, y + h, rr);
    this.arcTo(x + w, y + h, x, y + h, rr);
    this.arcTo(x, y + h, x, y, rr);
    this.arcTo(x, y, x + w, y, rr);
    this.closePath();
    return this;
  };
}

// Tạo 6 ảnh chân dung người thật sắc nét (hoặc dùng ảnh người dùng đã tải lên qua "Chọn ảnh")
function createPortraitTexture(spec, userImg) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 300;
  const ctx = c.getContext('2d');

  // Festive frame background
  const bg = ctx.createLinearGradient(0, 0, 0, 300);
  bg.addColorStop(0, '#2a164c');
  bg.addColorStop(1, '#101b3d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 300);

  if (userImg && userImg.width > 0 && userImg.height > 0) {
    // Draw user's real photo inside polaroid portrait card
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 222, 16);
    ctx.clip();
    const scale = Math.max(228 / userImg.width, 222 / userImg.height);
    const dw = userImg.width * scale;
    const dh = userImg.height * scale;
    ctx.drawImage(userImg, 128 - dw / 2, 125 - dh / 2, dw, dh);
    ctx.restore();
  } else {
    // Soft bokeh portrait backdrop
    const pGrad = ctx.createRadialGradient(128, 105, 10, 128, 120, 130);
    pGrad.addColorStop(0, spec.bg1);
    pGrad.addColorStop(1, spec.bg2);
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 222, 16);
    ctx.fill();

    // Warm festive bokeh circles
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = `rgba(255, 240, 190, ${0.12 + (i % 3) * 0.08})`;
      ctx.beginPath();
      ctx.arc(30 + ((i * 47) % 196), 28 + ((i * 63) % 180), 8 + (i % 4) * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shoulders & winter sweater / scarf
    ctx.fillStyle = spec.coat;
    ctx.beginPath();
    ctx.ellipse(128, 236, 76, 54, 0, Math.PI, 0);
    ctx.fill();

    // Scarf
    ctx.fillStyle = spec.scarf;
    ctx.beginPath();
    ctx.roundRect(84, 178, 88, 24, 12);
    ctx.fill();

    // Neck with shading
    ctx.fillStyle = spec.skinShadow;
    ctx.fillRect(113, 152, 30, 32);

    // Back hair for long hair styles
    if (spec.longHair) {
      ctx.fillStyle = spec.hair;
      ctx.beginPath();
      ctx.ellipse(128, 122, 54, 64, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ears
    ctx.fillStyle = spec.skinShadow;
    ctx.beginPath();
    ctx.ellipse(84, 118, 8, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(172, 118, 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Realistic shaded face
    const faceG = ctx.createRadialGradient(120, 102, 8, 128, 116, 55);
    faceG.addColorStop(0, spec.skinLight);
    faceG.addColorStop(0.75, spec.skin);
    faceG.addColorStop(1, spec.skinShadow);
    ctx.fillStyle = faceG;
    ctx.beginPath();
    ctx.ellipse(128, 114, 42, 50, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheek blush
    ctx.fillStyle = 'rgba(255, 115, 130, 0.25)';
    ctx.beginPath();
    ctx.ellipse(101, 125, 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(155, 125, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (whites, iris, highlights, brows)
    for (const ex of [111, 145]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, 110, 7.5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d1c16';
      ctx.beginPath();
      ctx.arc(ex, 110, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 1.5, 108.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      // Eyebrow
      ctx.strokeStyle = spec.hair;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 8, 99);
      ctx.quadraticCurveTo(ex, 96, ex + 8, 99);
      ctx.stroke();
    }

    // Nose shadow & warm smile
    ctx.strokeStyle = spec.skinShadow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128, 112);
    ctx.lineTo(126, 124);
    ctx.lineTo(131, 125);
    ctx.stroke();

    ctx.fillStyle = '#c94c5b';
    ctx.beginPath();
    ctx.arc(128, 133, 12, 0.15, Math.PI - 0.15);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(120, 134, 16, 4);

    // Front Hair / Bangs
    ctx.fillStyle = spec.hair;
    ctx.beginPath();
    ctx.ellipse(128, 76, 44, 24, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(85, 88);
    ctx.quadraticCurveTo(108, 66, 128, 82);
    ctx.quadraticCurveTo(148, 66, 171, 88);
    ctx.quadraticCurveTo(160, 56, 128, 56);
    ctx.quadraticCurveTo(96, 56, 85, 88);
    ctx.fill();

    // Glasses or Santa Hat
    if (spec.glasses) {
      ctx.strokeStyle = '#ffd878';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(100, 103, 21, 14);
      ctx.strokeRect(135, 103, 21, 14);
      ctx.beginPath();
      ctx.moveTo(121, 110);
      ctx.lineTo(135, 110);
      ctx.stroke();
    }
    if (spec.hat) {
      ctx.fillStyle = '#d92638';
      ctx.beginPath();
      ctx.moveTo(86, 74);
      ctx.quadraticCurveTo(128, 22, 168, 74);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(82, 68, 92, 14, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(166, 42, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Gold border & Caption
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 240, 284);
  ctx.fillStyle = '#ffe8a8';
  ctx.font = 'bold 20px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(spec.caption, 128, 272);

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const PORTRAIT_SPECS = [
  { skin: '#f6c8a8', skinLight: '#ffe2cc', skinShadow: '#d89d7c', hair: '#1d1816', coat: '#c0392b', scarf: '#f1c40f', bg1: '#5b2c6f', bg2: '#1b263b', hat: true, longHair: true, glasses: false, caption: 'Noel Vui Vẻ! 🎄' },
  { skin: '#efc09f', skinLight: '#ffdbbf', skinShadow: '#cc926e', hair: '#2a1f1d', coat: '#1e8449', scarf: '#e74c3c', bg1: '#1a5276', bg2: '#0e2438', hat: false, longHair: false, glasses: true, caption: 'Cố lên Santa! 🛵' },
  { skin: '#f8cfb4', skinLight: '#ffe7d6', skinShadow: '#daa382', hair: '#3b261d', coat: '#8e44ad', scarf: '#ffd166', bg1: '#78281f', bg2: '#2c1229', hat: true, longHair: true, glasses: false, caption: 'Chúc Vượng 25/12 🎂' },
  { skin: '#eab896', skinLight: '#ffd6ba', skinShadow: '#c78c68', hair: '#161618', coat: '#2471a3', scarf: '#f8c471', bg1: '#145a32', bg2: '#0c2329', hat: true, longHair: false, glasses: false, caption: 'Giao đủ 18 quà! 🎁' },
];

// ======================================================================
//  NÂNG CẤP ĐỒ HOẠ "BETA STYLE": PBR + đổ bóng + tone-mapping ACES, bầu trời
//  cực quang, nhà thờ Đức Bà phía xa, thành phố lên đèn, đèn lồng, hạt phát sáng,
//  tuyết, power-up, combo và sự kiện ngẫu nhiên trong lúc chạy.
// ======================================================================
const IS_MOBILE = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const SG_CSS = `
.sg-x{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sg-vignette{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,5,22,.55),transparent 22%),radial-gradient(ellipse at 50% 55%,transparent 52%,rgba(4,5,22,.7) 100%)}
.sg-speedlines{position:absolute;inset:0;opacity:0;transition:opacity .35s;
 background:repeating-conic-gradient(from 0deg at 50% 54%,rgba(255,255,255,0) 0 5deg,rgba(170,215,255,.20) 5.5deg 6deg);
 -webkit-mask-image:radial-gradient(circle at 50% 54%,transparent 28%,#000 85%);mask-image:radial-gradient(circle at 50% 54%,transparent 28%,#000 85%)}
.sg-speedlines.on{opacity:1}
.sg-flash{position:absolute;inset:0;background:#fff;opacity:0}
.sg-flash.on{animation:sgFlash .45s ease-out}
@keyframes sgFlash{0%{opacity:.85}100%{opacity:0}}
.sg-hit{position:absolute;inset:0;box-shadow:inset 0 0 120px 30px rgba(255,40,80,.0)}
.sg-hit.on{animation:sgHit .5s ease-out}
@keyframes sgHit{0%{box-shadow:inset 0 0 120px 40px rgba(255,40,80,.65)}100%{box-shadow:inset 0 0 120px 40px rgba(255,40,80,0)}}
.sg-x-speed{position:absolute;left:14px;bottom:calc(18px + env(safe-area-inset-bottom));padding:6px 13px;border-radius:999px;
 background:rgba(5,11,30,.66);border:1px solid rgba(255,255,255,.2);font-weight:800;font-size:.92rem;color:#bfe3ff;letter-spacing:.02em}
.sg-x-power{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));display:flex;gap:8px}
.sg-pw{min-width:64px;padding:5px 10px 7px;border-radius:14px;background:rgba(5,11,30,.72);border:1px solid rgba(255,255,255,.25);
 text-align:center;font-weight:800;font-size:.82rem;color:#fff}
.sg-pw i{display:block;height:4px;margin-top:4px;border-radius:9px;background:linear-gradient(90deg,#7df9ff,#ffd166)}
.sg-x-combo{position:absolute;right:14px;top:46%;font-weight:900;font-size:1.5rem;color:#ffd166;text-shadow:0 0 18px #ff7a59,0 2px 8px #000;
 opacity:0;transform:scale(.7);transition:opacity .2s,transform .2s}
.sg-x-combo.on{opacity:1;transform:scale(1)}
.sg-x-banner{position:absolute;left:50%;top:15%;width:min(88vw,380px);text-align:center;padding:11px 16px;border-radius:18px;
 background:linear-gradient(135deg,rgba(40,22,86,.88),rgba(13,24,54,.9));border:1px solid rgba(255,208,110,.65);
 box-shadow:0 14px 40px rgba(0,0,0,.55),0 0 30px rgba(255,160,90,.25);transform:translate(-50%,-26px) scale(.9);opacity:0;
 transition:opacity .3s ease,transform .35s cubic-bezier(.2,1.4,.4,1)}
.sg-x-banner.on{opacity:1;transform:translate(-50%,0) scale(1)}
.sg-x-banner b{display:block;font-size:1.1rem;color:#ffd878}
.sg-x-banner span{display:block;margin-top:3px;font-size:.84rem;color:#dce6ff;line-height:1.4}
/* ---- Glassmorphism + khung vàng vát cạnh ---- */
.santa-game .sg-pill,.sg-pw,.sg-x-speed{background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.03)),rgba(10,14,38,.55);
 -webkit-backdrop-filter:blur(10px) saturate(140%);backdrop-filter:blur(10px) saturate(140%);border:1px solid rgba(255,214,120,.55);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -1px 0 rgba(120,80,10,.55),0 6px 18px rgba(0,0,0,.4);text-shadow:0 1px 2px rgba(0,0,0,.6);letter-spacing:.02em}
.santa-game .sg-bar{height:14px;background:rgba(5,8,28,.55);border:1px solid rgba(255,214,120,.5);box-shadow:inset 0 2px 4px rgba(0,0,0,.55);
 -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.santa-game .sg-bar i{background:linear-gradient(180deg,#fff0b8,#ffb347 55%,#ff7a59);box-shadow:0 0 12px rgba(255,190,90,.85)}
.santa-game .sg-close,.santa-game .sg-switch-btn{background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.04)),rgba(10,14,38,.6);
 -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,214,120,.55);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 16px rgba(0,0,0,.4);transition:transform .18s ease,box-shadow .18s ease,filter .18s ease}
.santa-game .sg-close:hover,.santa-game .sg-switch-btn:hover{transform:translateY(-1px) scale(1.05);filter:brightness(1.15);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 10px 22px rgba(0,0,0,.45),0 0 16px rgba(255,200,90,.45)}
.santa-game .sg-close:active,.santa-game .sg-switch-btn:active{transform:scale(.96)}
.santa-game .sg-end>div{background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.02)),rgba(14,18,48,.72);
 -webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%);border:1px solid rgba(255,214,120,.6);border-radius:22px;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 4px rgba(10,14,38,.6),inset 0 0 0 5px rgba(255,214,120,.25),0 20px 50px rgba(0,0,0,.6)}
.sg-x-banner{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 3px rgba(10,14,38,.55),inset 0 0 0 4px rgba(255,214,120,.3),0 14px 40px rgba(0,0,0,.55),0 0 30px rgba(255,160,90,.25);
 -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}

/* ---- Bố cục: thanh tiến độ chia 18 ô, an toàn vùng tai thỏ, điện thoại hẹp và màn hình ngang ---- */
.santa-game .sg-hud{gap:12px;padding-left:max(14px,env(safe-area-inset-left));padding-right:max(14px,env(safe-area-inset-right))}
.santa-game .sg-pill{font-size:1rem;padding:7px 15px;white-space:nowrap}
.santa-game .sg-bar{position:relative;height:16px}
.santa-game .sg-bar::after{content:'';position:absolute;inset:0;pointer-events:none;
 background:repeating-linear-gradient(90deg,transparent 0,transparent calc(100%/18 - 1px),rgba(255,255,255,.22) calc(100%/18 - 1px),rgba(255,255,255,.22) calc(100%/18))}
.sg-x-combo{right:max(14px,env(safe-area-inset-right))}
@media (max-width:420px){
 .sg-x-speed{bottom:auto;top:calc(62px + env(safe-area-inset-top));left:max(14px,env(safe-area-inset-left))}
 .sg-pw{min-width:56px}
}
@media (orientation:landscape) and (max-height:520px){
 .sg-x-banner{top:9%;width:min(60vw,380px)}
 .sg-x-power{bottom:calc(10px + env(safe-area-inset-bottom))}
 .sg-x-speed{bottom:calc(10px + env(safe-area-inset-bottom))}
 .sg-vignette{background:linear-gradient(180deg,rgba(4,5,22,.5),transparent 26%),radial-gradient(ellipse at 50% 55%,transparent 60%,rgba(4,5,22,.65) 100%)}
}
`;

function injectStyle() {
  if (document.getElementById('sg-extra-style')) return;
  const s = document.createElement('style');
  s.id = 'sg-extra-style';
  s.textContent = SG_CSS;
  document.head.appendChild(s);
}

const SKY_VERT = 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const SKY_FRAG = `varying vec3 vP;uniform vec3 uTop;uniform vec3 uMid;uniform vec3 uHor;
void main(){float h=clamp(vP.y,0.0,1.0);vec3 c=mix(uHor,uMid,smoothstep(0.0,0.30,h));c=mix(c,uTop,smoothstep(0.22,0.85,h));gl_FragColor=vec4(c,1.0);}`;
const AURORA_FRAG = `uniform float uTime;varying vec2 vUv;
void main(){float x=vUv.x*6.0;float w=sin(x*1.3+uTime*0.4)*0.5+sin(x*2.7-uTime*0.7)*0.25;
float rays=0.55+0.45*sin(x*38.0+w*6.0+uTime*0.9)*sin(x*13.0-uTime*0.5);
float edge=smoothstep(0.0,0.18,vUv.y)*smoothstep(1.0,0.4,vUv.y);
float bright=pow(smoothstep(0.55,0.0,abs(vUv.y-0.28-w*0.08)),1.6);
float cur=0.5+0.5*sin(x*9.0+w*4.0+uTime*0.6);
vec3 col=mix(vec3(0.1,1.0,0.6),vec3(0.8,0.3,1.0),clamp(vUv.y*1.3+w*0.3,0.0,1.0));
col=mix(col,vec3(0.3,0.8,1.0),0.25*sin(uTime*0.3+x)+0.25);
gl_FragColor=vec4(col,edge*(0.12+0.4*bright*rays)*(0.6+0.4*cur));}`;
const AURORA_VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const PT_VERT = `attribute vec3 aColor;attribute float aSize;attribute float aAlpha;uniform float uScale;varying vec3 vC;varying float vA;
void main(){vC=aColor;vA=aAlpha;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=max(0.0,aSize*uScale/-mv.z);gl_Position=projectionMatrix*mv;}`;
const PT_FRAG = `varying vec3 vC;varying float vA;
void main(){float d=length(gl_PointCoord-vec2(0.5));float a=smoothstep(0.5,0.0,d);a*=a;gl_FragColor=vec4(vC*(1.0+a),a*vA);}`;

// ======================================================================
// CÂY THÔNG CHÂN THỰC: tầng cành rủ viền răng cưa, kim thông, tuyết phủ, đồ trang trí
// ======================================================================
const TAU = Math.PI * 2;
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const sstep = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// 9 tầng cành chồng lên nhau; lobes luôn chẵn để viền khép kín không lộ đường nối
const TREE_TIERS = Array.from({ length: 9 }, (_, i) => {
  const u = i / 8;
  return {
    R: 1.25 * Math.pow(1 - u, 0.9) + 0.3,
    H: 1.15 - u * 0.4,
    y: 0.55 + u * 3.1,
    off: i * 0.83,
    lobes: 2 * (7 - Math.floor(i / 2)),
    rot: i * 0.61,
  };
});
const treeEnv = (y) => Math.max(0.12, 1.25 * (1 - (y - 0.6) / 3.9) + 0.12) * 0.9;

// Điểm trên mặt tầng: f = 0 (đỉnh) -> 1 (mép), a = góc. Mũi cành (s = 1) vươn xa và rủ thấp, kẽ cành (s = 0) ngắn và cao
function tierPoint(T, f, a) {
  const s = Math.abs(Math.sin((a * T.lobes) / 2 + T.off));
  const r = T.R * f * (1 - 0.3 * f * f * (1 - s));
  const y = T.y + T.H * (1 - f) - 0.34 * T.H * f * f * s - 0.06 * T.H * f * f;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}

function tierGeo(THREE, T, seg, rings, seed) {
  const pos = [];
  const uv = [];
  const idx = [];
  const cnt = seg + 1;
  for (let k = 0; k <= rings; k++) {
    const f = k / rings;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * TAU;
      const p = tierPoint(T, f, a);
      const j = 0.04 * f * (Math.sin(a * 11 + k * 1.7 + seed) + 0.6 * Math.sin(a * 17 + k * 2.9 + seed * 2));
      pos.push(p[0] * (1 + j), p[1] + 0.035 * f * Math.sin(a * 13 + k + seed), p[2] * (1 + j));
      uv.push((i / seg) * 5, f * 2.2);
    }
  }
  for (let k = 0; k < rings; k++) {
    for (let i = 0; i < seg; i++) {
      const a = k * cnt + i;
      const b = a + 1;
      const c = a + cnt;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const nor = g.attributes.normal;
  // Khâu mượt đường nối: trung bình pháp tuyến hai đầu vòng
  for (let k = 0; k <= rings; k++) {
    const v0 = k * cnt;
    const v1 = v0 + seg;
    const x = nor.getX(v0) + nor.getX(v1);
    const y = nor.getY(v0) + nor.getY(v1);
    const z = nor.getZ(v0) + nor.getZ(v1);
    const l = Math.hypot(x, y, z) || 1;
    nor.setXYZ(v0, x / l, y / l, z / l);
    nor.setXYZ(v1, x / l, y / l, z / l);
  }
  const col = [];
  const snow = [];
  for (let k = 0; k <= rings; k++) {
    const f = k / rings;
    for (let i = 0; i <= seg; i++) {
      const v = k * cnt + i;
      const a = (i / seg) * TAU;
      const ny = nor.getY(v);
      const nz = 0.5 + 0.5 * Math.sin(a * 5 + k * 2.1 + T.off) * Math.cos(a * 3 - k * 1.3);
      const lum = (0.55 + 0.45 * Math.pow(f, 0.65)) * (0.88 + 0.24 * nz);
      col.push(lum * 0.92, lum, lum * 0.88);
      const up = Math.max(0, Math.min(1, (ny - 0.3) / 0.4));
      const edge = sstep(0.12, 0.5, f) * (1 - 0.75 * sstep(0.9, 1, f));
      snow.push(up * edge * (0.35 + 0.95 * nz));
    }
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aSnow', new THREE.Float32BufferAttribute(snow, 1));
  return g;
}

// Gộp nhiều hình học thành một (1 draw call): mỗi mục { g, m?: Matrix4, color?: [r,g,b] }
function mergeGeos(THREE, items) {
  const P = [];
  const N = [];
  const U = [];
  const C = [];
  const S = [];
  const I = [];
  let off = 0;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const it of items) {
    const pos = it.g.attributes.position;
    const nor = it.g.attributes.normal;
    const uv = it.g.attributes.uv;
    const cA = it.g.attributes.color;
    const sA = it.g.attributes.aSnow;
    const nm = new THREE.Matrix3();
    if (it.m) nm.getNormalMatrix(it.m);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(nor, i);
      if (it.m) {
        v.applyMatrix4(it.m);
        n.applyMatrix3(nm).normalize();
      }
      P.push(v.x, v.y, v.z);
      N.push(n.x, n.y, n.z);
      U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
      if (cA) C.push(cA.getX(i), cA.getY(i), cA.getZ(i));
      else C.push(...(it.color || [1, 1, 1]));
      S.push(sA ? sA.getX(i) : 0);
    }
    if (it.g.index) for (let i = 0; i < it.g.index.count; i++) I.push(it.g.index.getX(i) + off);
    else for (let i = 0; i < pos.count; i++) I.push(i + off);
    off += pos.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('aSnow', new THREE.Float32BufferAttribute(S, 1));
  g.setIndex(new THREE.BufferAttribute(new (off > 65535 ? Uint32Array : Uint16Array)(I), 1));
  return g;
}

// Vân kim thông: nhiều nét ngắn xanh đậm nhạt, lặp liền mạch
function needleTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#0f3b26';
  x.fillRect(0, 0, 256, 256);
  const r = seeded(7);
  const greens = ['#1d6b3f', '#14502f', '#2a8350', '#0c3a22', '#3a9a5e', '#0a2c1b'];
  x.lineCap = 'round';
  for (let i = 0; i < 1900; i++) {
    const px = r() * 256;
    const py = r() * 256;
    const len = 7 + r() * 11;
    const ang = Math.PI / 2 + (r() - 0.5) * 1.3;
    x.strokeStyle = greens[(r() * greens.length) | 0];
    x.lineWidth = 0.9 + r() * 0.8;
    x.globalAlpha = 0.55 + r() * 0.4;
    for (const ox of [-256, 0, 256]) {
      for (const oy of [-256, 0, 256]) {
        const sx = px + ox;
        const sy = py + oy;
        if (sx < -20 || sx > 276 || sy < -20 || sy > 276) continue;
        x.beginPath();
        x.moveTo(sx, sy);
        x.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
        x.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4;
  return t;
}

function starGeo(THREE) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? 0.15 : 0.34;
    const ang = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) sh.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else sh.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2 });
  g.translate(0, 0, -0.05);
  return g;
}

export function initSantaGame3D({ sceneRef, onWin, onGoBirthday }) {
  const overlay = document.getElementById('santa-game');
  const canvas = document.getElementById('sg-canvas');
  const scoreEl = document.getElementById('sg-score');
  const barFill = document.getElementById('sg-bar-fill');
  const livesEl = document.getElementById('sg-lives');
  const closeBtn = document.getElementById('sg-close');
  const msgEl = document.getElementById('sg-msg');
  const countEl = document.getElementById('sg-count');
  const endEl = document.getElementById('sg-end');
  const endTitle = document.getElementById('sg-end-title');
  const endDesc = document.getElementById('sg-end-desc');
  const btnBday = document.getElementById('sg-bday');
  const btnAgain = document.getElementById('sg-again');
  const btnSkip = document.getElementById('sg-skip');

  // ---------- HUD phụ (tốc độ, power-up, combo, banner sự kiện, hiệu ứng viền) ----------
  injectStyle();
  const fxWrap = document.createElement('div');
  fxWrap.className = 'sg-x';
  fxWrap.innerHTML = `
    <div class="sg-vignette"></div>
    <div class="sg-speedlines"></div>
    <div class="sg-hit"></div>
    <div class="sg-flash"></div>
    <div class="sg-x-speed">🛵 0 km/h</div>
    <div class="sg-x-power"></div>
    <div class="sg-x-combo"></div>
    <div class="sg-x-banner"><b></b><span></span></div>`;
  canvas.insertAdjacentElement('afterend', fxWrap);
  const speedLinesEl = fxWrap.querySelector('.sg-speedlines');
  const hitEl = fxWrap.querySelector('.sg-hit');
  const flashEl = fxWrap.querySelector('.sg-flash');
  const speedEl = fxWrap.querySelector('.sg-x-speed');
  const powerEl = fxWrap.querySelector('.sg-x-power');
  const comboEl = fxWrap.querySelector('.sg-x-combo');
  const bannerEl = fxWrap.querySelector('.sg-x-banner');
  let bannerTimer = 0;

  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function showBanner(title, desc, ms = 3200) {
    bannerEl.querySelector('b').textContent = title;
    bannerEl.querySelector('span').textContent = desc;
    bannerEl.classList.add('on');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => bannerEl.classList.remove('on'), ms);
  }

  // ---------- Âm thanh ----------
  let ac = null;
  function blip(f, d, type = 'triangle', vol = 0.08) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      const o = ac.createOscillator();
      const g = ac.createGain();
      const t = ac.currentTime;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.7, t + d);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + d);
    } catch {}
  }
  function chime(freqs, step = 90) {
    freqs.forEach((f, i) => setTimeout(() => blip(f, 0.28, 'sine', 0.07), i * step));
  }

  // ---------- Trạng thái ----------
  let THREE = null;
  let renderer = null;
  let threeScene = null;
  let camera = null;
  let moonLight = null;
  let headSpot = null;
  let playerGroup = null;
  let rig = null;
  let shieldMesh = null;
  let skyMat = null;
  let auroraMat = null;
  let roadTex = null;
  let walkTex = null;
  let glowTex = null;
  let bulbMat = null;
  let fx = null;
  let snow = null;
  let shootT = 2;
  let bokehT = 0;
  const shooters = [];
  let stars = null;
  let sleigh = null;
  let roadsideObjects = [];
  let cityChunks = [];
  let gameItems = [];
  let portraitTextures = [];
  let basePR = 1;
  let curPR = 1;
  let uScale = 600;

  const geoCache = {};
  const matCache = {};
  const glowCache = {};

  const G = {
    on: false, running: false, lane: 1, px: 0, score: 0, lives: 3, combo: 0, speed: 20,
    dist: 0, nextAt: 8, sinceP: 0, invuln: 0, shake: 0, fails: 0, raf: 0, lastT: 0, msgT: 0,
    magnet: 0, shield: 0, turbo: 0, mult: 1, rush: 0, snowBoost: 0, teaTime: 0, fw: 0, fwT: 0,
    lantern: 0, lanternT: 0, evTimer: 8, evIdx: 0, crash: 0, celebrate: 0, celT: 0,
    fovCur: 62, fpsAcc: 0, fpsN: 0, fpsT: 0, shadowsOn: true, lastSpeedTxt: '', lastPwKey: '',
  };

  // ---------- Hàm tiện ích Three ----------
  const geo = (name, ...a) => {
    const k = name + a.join(',');
    return geoCache[k] || (geoCache[k] = new THREE[`${name}Geometry`](...a));
  };
  const mat = (color, o = {}) => {
    const k = color + JSON.stringify(o);
    return matCache[k] || (matCache[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o }));
  };
  const basic = (color, o = {}) => {
    const k = `b${color}${JSON.stringify(o)}`;
    return matCache[k] || (matCache[k] = new THREE.MeshBasicMaterial({ color, ...o }));
  };
  const mk = (gn, ga, m, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(geo(gn, ...ga), m);
    o.position.set(x, y, z);
    return o;
  };
  const limb = (p1, p2, r, m) => {
    const a = new THREE.Vector3(...p1);
    const b = new THREE.Vector3(...p2);
    const d = b.clone().sub(a);
    const len = d.length();
    const o = new THREE.Mesh(geo('Cylinder', r, r, 1, 8), m);
    o.scale.y = len;
    o.position.copy(a.clone().add(b).multiplyScalar(0.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return o;
  };
  const shadowAll = (obj, cast = true) => {
    obj.traverse((o) => {
      if (o.isMesh) o.castShadow = cast;
    });
    return obj;
  };
  function canvasTex(c, srgb = true) {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.encoding = THREE.sRGBEncoding;
    return t;
  }
  function makeGlowTex() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  function glowSprite(color, scale, opacity = 0.9) {
    const k = `${color}:${opacity}`;
    if (!glowCache[k]) {
      glowCache[k] = new THREE.SpriteMaterial({
        map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity,
      });
    }
    const s = new THREE.Sprite(glowCache[k]);
    s.scale.set(scale, scale, 1);
    return s;
  }
  function emojiSprite(ch, scale) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const x = c.getContext('2d');
    x.font = '84px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(ch, 64, 70);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(c), transparent: true, depthWrite: false }));
    s.scale.set(scale, scale, 1);
    return s;
  }
  let blobMat = null;
  function addBlob(parent, w, d, y) {
    if (!blobMat) {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const x = c.getContext('2d');
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(0,0,0,0.6)');
      g.addColorStop(0.6, 'rgba(0,0,0,0.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      blobMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
    }
    const b = new THREE.Mesh(geo('Plane', 1, 1), blobMat);
    b.rotation.x = -Math.PI / 2;
    b.scale.set(w, d, 1);
    b.position.y = y;
    b.renderOrder = 1;
    parent.add(b);
    return b;
  }
  function makeEnv() {
    try {
      const face = (stops) => {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const x = c.getContext('2d');
        const g = x.createLinearGradient(0, 0, 0, 64);
        stops.forEach(([o, col]) => g.addColorStop(o, col));
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
        return c;
      };
      const side = face([[0, '#2a2670'], [0.5, '#ff9ec0'], [0.62, '#ffd9a0'], [1, '#1a1440']]);
      const up = face([[0, '#0a0e3a'], [1, '#1b1860']]);
      const down = face([[0, '#14182e'], [1, '#14182e']]);
      const cube = new THREE.CubeTexture([side, side, up, down, side, side]);
      cube.needsUpdate = true;
      cube.encoding = THREE.sRGBEncoding;
      threeScene.environment = cube;
    } catch (e) { /* bỏ qua nếu thiết bị không hỗ trợ */ }
  }
  const hexRGB = (hex) => {
    const c = new THREE.Color(hex);
    return [c.r, c.g, c.b];
  };

  // ---------- Hệ hạt phát sáng (shader) ----------
  function makeParticles(max, additive) {
    const P = {
      max,
      pos: new Float32Array(max * 3), col: new Float32Array(max * 3), size: new Float32Array(max), alpha: new Float32Array(max),
      vel: new Float32Array(max * 3), life: new Float32Array(max), maxLife: new Float32Array(max),
      s0: new Float32Array(max), s1: new Float32Array(max), grav: new Float32Array(max), next: 0,
    };
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P.pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(P.col, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(P.size, 1));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(P.alpha, 1));
    P.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 600 } },
      vertexShader: PT_VERT,
      fragmentShader: PT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    P.points = new THREE.Points(g, P.mat);
    P.points.frustumCulled = false;
    P.geo = g;
    P.emit = (x, y, z, vx, vy, vz, rgb, life, s0, s1, grav = 0) => {
      const i = P.next;
      P.next = (P.next + 1) % max;
      P.pos[i * 3] = x; P.pos[i * 3 + 1] = y; P.pos[i * 3 + 2] = z;
      P.vel[i * 3] = vx; P.vel[i * 3 + 1] = vy; P.vel[i * 3 + 2] = vz;
      P.col[i * 3] = rgb[0]; P.col[i * 3 + 1] = rgb[1]; P.col[i * 3 + 2] = rgb[2];
      P.life[i] = life; P.maxLife[i] = life; P.s0[i] = s0; P.s1[i] = s1; P.grav[i] = grav;
      P.size[i] = s0; P.alpha[i] = 1;
    };
    P.update = (dt) => {
      for (let i = 0; i < max; i++) {
        if (P.life[i] <= 0) continue;
        P.life[i] -= dt;
        if (P.life[i] <= 0) {
          P.alpha[i] = 0;
          P.size[i] = 0;
          continue;
        }
        const k = 1 - P.life[i] / P.maxLife[i];
        P.pos[i * 3] += P.vel[i * 3] * dt;
        P.pos[i * 3 + 1] += P.vel[i * 3 + 1] * dt;
        P.pos[i * 3 + 2] += P.vel[i * 3 + 2] * dt;
        P.vel[i * 3 + 1] -= P.grav[i] * dt;
        P.size[i] = lerp(P.s0[i], P.s1[i], k);
        P.alpha[i] = Math.min(1, k * 10) * (1 - k);
      }
      g.attributes.position.needsUpdate = true;
      g.attributes.aSize.needsUpdate = true;
      g.attributes.aAlpha.needsUpdate = true;
      g.attributes.aColor.needsUpdate = true;
    };
    return P;
  }

  let PALETTE = [];

  function spawnBurst(x, y, z, hex, n = 22) {
    const c = hexRGB(hex);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const e = Math.random() * Math.PI - Math.PI / 2;
      const sp = 2 + Math.random() * 6;
      fx.emit(x, y, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 2, Math.sin(a) * Math.cos(e) * sp, c, 0.7 + Math.random() * 0.4, 0.5, 0.05, 9);
    }
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      fx.emit(x, y, z, Math.cos(a) * 5, Math.sin(a) * 5, 0, [1, 1, 1], 0.45, 0.45, 0.1, 0);
    }
    // Vòi lấp lánh bay lên + vòng sóng thứ hai cho quà vàng
    for (let i = 0; i < 12; i++) fx.emit(x + (Math.random() - 0.5) * 0.6, y, z, (Math.random() - 0.5) * 2, 5 + Math.random() * 4, (Math.random() - 0.5) * 2, [1, 0.96, 0.8], 0.9 + Math.random() * 0.4, 0.4, 0.05, 12);
    if (hex === 0xffd452) for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; fx.emit(x, y, z, Math.cos(a) * 8, Math.sin(a) * 8, 0, c, 0.6, 0.5, 0.1, 0); }
  }
  function spawnFirework(x, y, z) {
    const c1 = pick(PALETTE);
    const c2 = pick(PALETTE);
    const n = IS_MOBILE ? 46 : 80;
    const kind = Math.floor(Math.random() * 4);
    const TWO = Math.PI * 2;
    if (kind === 0) { // quả cầu hai màu
      for (let i = 0; i < n; i++) {
        const th = Math.random() * TWO;
        const ph = Math.acos(2 * Math.random() - 1);
        const sp = 8 + Math.random() * 10;
        fx.emit(x, y, z, Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp * 0.6, i % 3 ? c1 : c2, 1.5 + Math.random() * 0.6, 1.5, 0.2, 5);
      }
    } else if (kind === 1) { // hai vòng đồng tâm, nghiêng ngẫu nhiên
      const tilt = Math.random() * Math.PI;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TWO;
        fx.emit(x, y, z, Math.cos(a) * 13, Math.sin(a) * 13 * Math.cos(tilt), Math.sin(a) * 13 * Math.sin(tilt), c1, 1.8, 1.6, 0.2, 3);
        if (i % 2 === 0) fx.emit(x, y, z, Math.cos(a) * 7, Math.sin(a) * 7 * Math.cos(tilt), Math.sin(a) * 7 * Math.sin(tilt), c2, 1.6, 1.3, 0.2, 3);
      }
    } else if (kind === 2) { // liễu vàng rủ xuống
      for (let i = 0; i < n + 20; i++) {
        const th = Math.random() * TWO;
        const ph = Math.acos(2 * Math.random() - 1);
        const sp = 5 + Math.random() * 9;
        fx.emit(x, y, z, Math.sin(ph) * Math.cos(th) * sp, Math.cos(ph) * sp, Math.sin(ph) * Math.sin(th) * sp * 0.6, [1, 0.82, 0.35], 2.8 + Math.random() * 0.8, 1.4, 0.1, 7);
      }
    } else { // trái tim
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TWO;
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
        fx.emit(x, y + 2, z, hx * 0.55, hy * 0.55, 0, i % 5 ? c1 : [1, 1, 1], 2.0, 1.7, 0.2, 1.5);
      }
    }
    fx.emit(x, y, z, 0, 0, 0, [1, 1, 1], 0.22, 9, 2, 0); // tia chớp lúc nổ
    blip(220 + Math.random() * 160, 0.3, 'sawtooth', 0.04);
  }

  // ---------- Chân dung ----------
  function refreshPortraitTextures() {
    portraitTextures.forEach((t) => t.dispose && t.dispose());
    const userPhotos = sceneRef && sceneRef.photos ? sceneRef.photos : [];
    portraitTextures = [];
    userPhotos.forEach((p, idx) => {
      if (p && p.img) portraitTextures.push(createPortraitTexture(PORTRAIT_SPECS[idx % PORTRAIT_SPECS.length], p.img));
    });
    PORTRAIT_SPECS.forEach((spec) => portraitTextures.push(createPortraitTexture(spec, null)));
    portraitTextures.forEach((t) => {
      t.encoding = THREE.sRGBEncoding;
      t.anisotropy = 4;
    });
  }

  // ---------- Vật liệu & bộ dựng dùng chung cho nhân vật ----------
  const phys = (color, o = {}) => {
    const k = `ph${color}${JSON.stringify(o)}`;
    return matCache[k] || (matCache[k] = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.3, ...o }));
  };
  // lông trắng hơi tự phát sáng để không bị xám trong cảnh đêm
  const furMat = (c = 0xffffff) => mat(c, { roughness: 1, emissive: 0x1d2340, emissiveIntensity: 0.4 });
  // khối thon (đáy r1, đỉnh r2) nối hai điểm
  const taper = (p1, p2, r1, r2, m, seg = 12) => {
    const a = new THREE.Vector3(...p1);
    const b = new THREE.Vector3(...p2);
    const d = b.clone().sub(a);
    const o = new THREE.Mesh(geo('Cylinder', r2, r1, 1, seg), m);
    o.scale.y = d.length();
    o.position.copy(a.clone().add(b).multiplyScalar(0.5));
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return o;
  };
  const surf = (x, y) => Math.sqrt(Math.max(0.02, 1 - x * x - y * y));

  // Khuôn mặt hoạt hình: mắt có tròng trắng + đồng tử + ánh sáng, lông mày, má hồng, miệng cười.
  // Mặt quay về +z của nhóm cha, r là bán kính đầu.
  function addFace(parent, r, o = {}) {
    const ex = o.eyeX ?? 0.38;
    const ey = o.eyeY ?? 0.08;
    for (const s of [-1, 1]) {
      const e = new THREE.Group();
      e.position.set(s * ex * r, ey * r, surf(ex, ey) * r * 0.96);
      e.rotation.y = s * 0.3;
      const white = mk('Sphere', [r * 0.2, 12, 10], basic(0xffffff));
      white.scale.set(1, 1.2, 0.5);
      const pupil = mk('Sphere', [r * 0.14, 12, 10], basic(o.eye ?? 0x1c1220), 0, -r * 0.01, r * 0.06);
      pupil.scale.set(1, 1.2, 0.5);
      const hi = mk('Sphere', [r * 0.05, 8, 6], basic(0xffffff), r * 0.05, r * 0.07, r * 0.12);
      e.add(white, pupil, hi);
      parent.add(e);
      if (!o.noBrows) {
        const by = (ey + 0.27) * r;
        const bz = surf(ex, ey + 0.27) * r * 0.97;
        parent.add(limb([s * (ex * r + r * 0.12), by - r * 0.012, bz], [s * (ex * r - r * 0.12), by + r * 0.018, bz], r * 0.035, o.brow || basic(0x2b1d1a)));
      }
      if (!o.noCheeks) {
        const ch = mk('Sphere', [r * 0.11, 10, 8], basic(0xff7f9a, { transparent: true, opacity: 0.5, depthWrite: false }), s * 0.58 * r, -0.2 * r, surf(0.58, -0.2) * r * 0.97);
        ch.scale.set(1.3, 0.8, 0.3);
        ch.rotation.y = s * 0.6;
        parent.add(ch);
      }
    }
    if (!o.noMouth) {
      const m = mk('Torus', [r * 0.12, r * 0.018, 6, 14, Math.PI], basic(o.mouth ?? 0x6b1a2a), 0, -0.28 * r, surf(0, -0.28) * r * 0.98);
      m.rotation.z = Math.PI;
      parent.add(m);
    }
  }

  // ---------- Nhân vật phụ bên đường (chibi 5 kiểu: mũ Noel, beanie, tóc đuôi ngựa, sừng tuần lộc, mũ elf) ----------
  const JACKETS = [0xe74c3c, 0x3498db, 0x9b59b6, 0x2ecc71, 0xf39c12, 0xe84393];
  const HAIRS = [0x1d1816, 0x3b261d, 0x2a1f1d, 0x6b3a24];
  const SKINS = [0xffd4b8, 0xf2c19a, 0xe3a982, 0xffdcc4];
  function create3DPerson(seed) {
    const v = seed % 5;
    const p = new THREE.Group();
    const jacket = mat(JACKETS[seed % JACKETS.length], { roughness: 0.65 });
    const skin = mat(SKINS[seed % SKINS.length], { roughness: 0.6 });
    const hairM = mat(HAIRS[seed % HAIRS.length], { roughness: 0.85 });
    const pants = mat(0x1d263b, { roughness: 0.8 });
    const boot = mat(0x2a1d1a, { roughness: 0.6 });
    const trim = furMat(0xffffff);
    const accent = mat([0xd92638, 0x1fb8a8, 0xffd452, 0x5aa9ff, 0x2fa564][v], { roughness: 0.7 });
    const body = new THREE.Group();
    p.add(body);

    for (const sx of [-1, 1]) {
      body.add(limb([sx * 0.1, 0.1, 0], [sx * 0.1, 0.5, 0], 0.075, pants));
      const bt = mk('Sphere', [0.1, 10, 8], boot, sx * 0.1, 0.07, 0.035);
      bt.scale.set(1, 0.75, 1.35);
      body.add(bt);
    }
    // áo phao: thân hình trứng + viền gấu áo + khăn
    const torso = mk('Sphere', [0.27, 16, 12], jacket, 0, 0.86, 0);
    torso.scale.set(1, 1.15, 0.88);
    body.add(torso);
    body.add(mk('Torus', [0.175, 0.04, 8, 16], trim, 0, 0.62, 0).rotateX(Math.PI / 2));
    body.add(mk('Torus', [0.13, 0.06, 8, 14], accent, 0, 1.15, 0).rotateX(Math.PI / 2));
    body.add(mk('Box', [0.06, 0.06, 0.2], accent, 0.08, 1.0, -0.14).rotateX(0.3));
    // nút áo phát sáng
    for (let i = 0; i < 3; i++) body.add(mk('Sphere', [0.022, 6, 6], basic(0xfff1b8), 0, 0.98 - i * 0.14, 0.235 - i * 0.012));

    // đầu
    const head = new THREE.Group();
    head.position.set(0, 1.42, 0);
    body.add(head);
    head.add(mk('Sphere', [0.25, 18, 14], skin));
    addFace(head, 0.25, { eye: 0x1c1220 });
    const hairCap = () => {
      const c = mk('Sphere', [0.26, 14, 10], hairM, 0, 0.07, -0.03);
      c.scale.set(1, 0.88, 1.02);
      const bang = mk('Sphere', [0.13, 10, 8], hairM, 0, 0.17, 0.14);
      bang.scale.set(1.6, 0.6, 0.8);
      head.add(c, bang);
    };
    let tail = null;
    if (v === 0) {
      hairCap();
      head.add(mk('Torus', [0.23, 0.055, 8, 16], trim, 0, 0.13, 0).rotateX(Math.PI / 2 - 0.1));
      const hatM = mat(0xd92638, { roughness: 0.7 });
      head.add(taper([0, 0.14, 0], [0, 0.4, -0.13], 0.23, 0.11, hatM), taper([0, 0.4, -0.13], [0, 0.4, -0.3], 0.11, 0.05, hatM), mk('Sphere', [0.075, 10, 8], trim, 0, 0.4, -0.34));
    } else if (v === 1) {
      for (const sx of [-1, 1]) head.add(mk('Sphere', [0.075, 8, 8], hairM, sx * 0.24, -0.05, -0.02));
      const dome = mk('Sphere', [0.26, 14, 10], accent, 0, 0.1, -0.02);
      dome.scale.set(1, 0.75, 1);
      head.add(dome, mk('Torus', [0.235, 0.05, 8, 16], trim, 0, 0.06, 0).rotateX(Math.PI / 2), mk('Sphere', [0.08, 10, 8], trim, 0, 0.34, -0.02));
    } else if (v === 2) {
      hairCap();
      tail = new THREE.Group();
      tail.position.set(0, 0.08, -0.24);
      tail.add(taper([0, 0, 0], [0, -0.3, -0.04], 0.07, 0.045, hairM), mk('Sphere', [0.06, 8, 8], hairM, 0, -0.32, -0.04), mk('Sphere', [0.04, 8, 8], accent, 0, 0.01, 0));
      head.add(tail);
      head.add(mk('Torus', [0.235, 0.022, 6, 16], accent, 0, 0.12, 0).rotateX(Math.PI / 2 - 0.5));
    } else if (v === 3) {
      hairCap();
      const ant = mat(0xd8c3a0, { roughness: 0.8 });
      for (const s of [-1, 1]) {
        head.add(limb([s * 0.1, 0.2, 0], [s * 0.2, 0.46, -0.02], 0.022, ant), limb([s * 0.2, 0.46, -0.02], [s * 0.15, 0.6, -0.02], 0.016, ant), limb([s * 0.16, 0.34, -0.01], [s * 0.3, 0.42, -0.01], 0.016, ant));
      }
      head.add(mk('Torus', [0.235, 0.02, 6, 16], accent, 0, 0.15, 0).rotateX(Math.PI / 2 - 0.3));
      head.add(mk('Sphere', [0.04, 8, 8], basic(0xff3b4e), 0, -0.04, 0.245), glowSprite(0xff3b4e, 0.35, 0.8).translateY(-0.04).translateZ(0.26));
    } else {
      const hatM = mat(0x2fa564, { roughness: 0.7 });
      head.add(taper([0, 0.12, 0], [0, 0.42, -0.14], 0.24, 0.09, hatM), mk('Sphere', [0.05, 8, 8], mat(0xffd452, { metalness: 0.8, roughness: 0.3 }), 0, 0.44, -0.16), mk('Torus', [0.235, 0.04, 8, 16], accent, 0, 0.1, 0).rotateX(Math.PI / 2));
      for (const sx of [-1, 1]) {
        head.add(mk('Sphere', [0.07, 8, 8], hairM, sx * 0.23, -0.02, -0.03));
        const ear = mk('Cone', [0.05, 0.15, 8], skin, sx * 0.27, 0.0, 0);
        ear.rotation.z = -sx * 1.25;
        head.add(ear);
      }
      const back = mk('Sphere', [0.24, 10, 8], hairM, 0, 0.0, -0.08);
      back.scale.set(1, 0.85, 0.9);
      head.add(back);
    }
    if (seed % 3 === 1) {
      const gl = mat(0xffd452, { metalness: 0.9, roughness: 0.25 });
      const gz = surf(0.095 / 0.25, 0.02 / 0.25) * 0.25 * 0.97 + 0.02;
      for (const sx of [-1, 1]) head.add(mk('Torus', [0.068, 0.01, 6, 16], gl, sx * 0.095, 0.02, gz));
      head.add(limb([-0.03, 0.025, gz], [0.03, 0.025, gz], 0.01, gl));
    }

    // tay vẫy (có găng) và tay cầm gậy phát sáng
    const mitten = mat(0xffffff, { roughness: 0.95 });
    const arm = new THREE.Group();
    arm.position.set(0.27, 1.08, 0);
    arm.add(limb([0, 0, 0], [0, 0.42, 0], 0.062, jacket), mk('Torus', [0.06, 0.025, 6, 10], trim, 0, 0.36, 0).rotateX(Math.PI / 2), mk('Sphere', [0.08, 10, 8], mitten, 0, 0.47, 0));
    body.add(arm);
    const arm2 = new THREE.Group();
    arm2.position.set(-0.27, 1.08, 0);
    arm2.rotation.z = 0.35;
    const glowCol = pick([0x7df9ff, 0xff7de0, 0xffe066]);
    arm2.add(limb([0, 0, 0], [0, -0.4, 0], 0.062, jacket), mk('Sphere', [0.08, 10, 8], mitten, 0, -0.44, 0));
    arm2.add(limb([0, -0.44, 0], [0, -0.44, 0.42], 0.03, basic(glowCol)), glowSprite(glowCol, 0.9, 0.85).translateY(-0.44).translateZ(0.42));
    body.add(arm2);
    p.userData = { arm, arm2, head, body, tail, phase: seed * 1.1 };
    return p;
  }

  // ---------- Cây thông, đèn đường ----------
  // Bộ vật liệu + hình học dựng 1 lần, 24 cây ven đường dùng chung (mỗi cây chỉ ~7 draw call)
  let treeKit = null;
  function getTreeKit() {
    if (treeKit) return treeKit;
    const tex = needleTexture(THREE);
    const foliageMat = new THREE.MeshStandardMaterial({
      map: tex, bumpMap: tex, bumpScale: 1.4, vertexColors: true, roughness: 0.86, metalness: 0, side: THREE.DoubleSide,
    });
    // Tuyết phủ: trộn trắng ngay trong shader theo thuộc tính aSnow của từng đỉnh
    foliageMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aSnow;\nvarying float vSnow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSnow = aSnow;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vSnow;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), smoothstep(0.35, 0.62, vSnow));');
    };
    const seg = IS_MOBILE ? 30 : 48;
    const foliage = mergeGeos(THREE, TREE_TIERS.map((T, i) => ({
      g: tierGeo(THREE, T, seg, 6, i * 3.7 + 1),
      m: new THREE.Matrix4().makeRotationY(T.rot),
    })));

    // ---- Thân, tuyết dưới gốc, váy cây, hộp quà (gộp 1 mesh, màu theo đỉnh) ----
    const P = [];
    const add = (g, x, y, z, color, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0) => {
      const m = new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)),
        new THREE.Vector3(sx, sy, sz)
      );
      P.push({ g, m, color });
    };
    const WHITE = [0.93, 0.96, 1];
    const GOLD = [1, 0.8, 0.35];
    add(new THREE.CylinderGeometry(0.11, 0.21, 4.4, 10), 0, 2.2, 0, [0.3, 0.19, 0.12]);
    add(new THREE.ConeGeometry(0.13, 0.62, 8), 0, 4.5, 0, [0.1, 0.42, 0.22]);
    add(new THREE.SphereGeometry(1, 18, 8), 0, 0.02, 0, WHITE, 1.75, 0.1, 1.75);
    add(new THREE.CircleGeometry(1.25, 28), 0, 0.11, 0, [0.72, 0.08, 0.12], 1, 1, 1, 0, -Math.PI / 2);
    add(new THREE.TorusGeometry(1.22, 0.06, 8, 32), 0, 0.12, 0, WHITE, 1, 1, 1, 0, Math.PI / 2);
    const boxG = new THREE.BoxGeometry(1, 1, 1);
    const bowG = new THREE.SphereGeometry(1, 8, 6);
    [
      [1.35, 0.55, 0.42, 0.5, [0.78, 0.1, 0.16]],
      [-1.3, 0.7, 0.34, -0.3, [0.14, 0.4, 0.82]],
      [0.4, 1.45, 0.3, 0.9, [0.12, 0.6, 0.32]],
      [-0.55, -1.4, 0.36, 0.2, [0.55, 0.22, 0.75]],
    ].forEach(([gx, gz, s, ry, c]) => {
      const h = s * 0.8;
      add(boxG, gx, h / 2 + 0.1, gz, c, s, h, s, ry);
      add(boxG, gx, h / 2 + 0.1, gz, GOLD, s * 1.03, h * 1.03, s * 0.16, ry);
      add(boxG, gx, h / 2 + 0.1, gz, GOLD, s * 0.16, h * 1.03, s * 1.03, ry);
      add(bowG, gx, h + 0.14, gz, GOLD, s * 0.17, s * 0.11, s * 0.17, ry);
    });
    const props = mergeGeos(THREE, P);

    // ---- Bóng thủy tinh / kim loại treo trên mép cành + nắp vàng ----
    const rnd = seeded(2024);
    const ORN = [[0.86, 0.1, 0.16], [1, 0.8, 0.3], [0.2, 0.45, 0.95], [0.9, 0.92, 0.98], [1, 0.45, 0.72], [0.15, 0.75, 0.55]];
    const OP = [];
    const ballG = new THREE.SphereGeometry(1, 10, 8);
    const capG = new THREE.CylinderGeometry(1, 1, 1, 8);
    for (let i = 0; i < 46; i++) {
      const ti = Math.min(7, Math.floor(Math.pow(rnd(), 0.8) * 8));
      const T = TREE_TIERS[ti];
      const p = tierPoint(T, 0.8 + 0.18 * rnd(), rnd() * TAU);
      const c = Math.cos(T.rot);
      const s = Math.sin(T.rot);
      const x = (p[0] * c + p[2] * s) * 1.03;
      const z = (-p[0] * s + p[2] * c) * 1.03;
      const r = (0.075 + rnd() * 0.045) * (1 - 0.35 * (ti / 8));
      const y = p[1] - 0.1;
      const col = ORN[(rnd() * ORN.length) | 0];
      const m1 = new THREE.Matrix4().makeScale(r, r, r).setPosition(x, y, z);
      const m2 = new THREE.Matrix4().makeScale(r * 0.32, r * 0.28, r * 0.32).setPosition(x, y + r * 0.95, z);
      OP.push({ g: ballG, m: m1, color: col }, { g: capG, m: m2, color: GOLD });
    }
    const orn = mergeGeos(THREE, OP);

    // ---- Dây kim tuyến xoắn quanh cây (vàng + đỏ) ----
    const spiral = (phase, y0, y1, turns, rad) => {
      const pts = [];
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const y = y0 + u * (y1 - y0);
        const a = phase + u * turns * TAU;
        const r = treeEnv(y) * 1.04 + Math.sin(u * 90) * 0.035;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, rad, 5, false);
    };
    const tinsel = mergeGeos(THREE, [
      { g: spiral(0, 0.85, 4.15, 5.5, 0.03), color: [1, 0.82, 0.45] },
      { g: spiral(Math.PI, 1.0, 4.0, 4.5, 0.024), color: [0.85, 0.14, 0.22] },
    ]);

    // ---- Đèn nháy ----
    const lp = [];
    const lc = [];
    const LCOL = PALETTE.concat([[1, 0.9, 0.62], [1, 0.9, 0.62]]);
    for (let i = 0; i < 90; i++) {
      const y = 0.75 + rnd() * 3.4;
      const a = rnd() * TAU;
      const r = treeEnv(y) * (0.95 + 0.12 * rnd());
      lp.push(Math.cos(a) * r, y, Math.sin(a) * r);
      const c = LCOL[i % LCOL.length];
      lc.push(c[0] * 0.9, c[1] * 0.9, c[2] * 0.9);
    }
    const lights = new THREE.BufferGeometry();
    lights.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    lights.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));

    treeKit = {
      foliage,
      foliageMat,
      props,
      propsMat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.05 }),
      orn,
      ornMat: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.16, envMapIntensity: 1.3 }),
      tinsel,
      tinselMat: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.3, emissive: 0x5a3600, emissiveIntensity: 0.6 }),
      lights,
      star: starGeo(THREE),
      starMat: new THREE.MeshStandardMaterial({ color: 0xffd452, metalness: 0.9, roughness: 0.25, emissive: 0xffa800, emissiveIntensity: 1.0 }),
    };
    return treeKit;
  }

  function createTree() {
    const k = getTreeKit();
    const g = new THREE.Group();
    const fol = new THREE.Mesh(k.foliage, k.foliageMat);
    fol.castShadow = true;
    const props = new THREE.Mesh(k.props, k.propsMat);
    props.castShadow = true;
    const star = new THREE.Mesh(k.star, k.starMat);
    star.position.y = 4.88;
    star.userData.spin = true;
    g.add(
      fol, props,
      new THREE.Mesh(k.orn, k.ornMat),
      new THREE.Mesh(k.tinsel, k.tinselMat),
      new THREE.Points(k.lights, bulbMat),
      star,
      glowSprite(0xffd452, 2.4, 0.9).translateY(4.88),
      glowSprite(0xffb060, 5.4, 0.16).translateY(2.3)
    );
    g.userData.star = star;
    g.rotation.y = Math.random() * TAU;
    return g;
  }

  function createLamp(side) {
    const g = new THREE.Group();
    const px = -side * 1.1;
    g.add(mk('Cylinder', [0.06, 0.09, 5.6, 8], mat(0x45537d, { metalness: 0.6, roughness: 0.4 }), px, 2.8, 2.5));
    const lantern = mk('Sphere', [0.34, 14, 12], mat(0xff3b4a, { emissive: 0xff2a3a, emissiveIntensity: 1.6 }), px, 5.0, 2.5);
    lantern.scale.set(1, 1.2, 1);
    g.add(lantern, mk('Cylinder', [0.12, 0.12, 0.1, 8], mat(0xffd452, { metalness: 0.7 }), px, 5.4, 2.5));
    g.add(glowSprite(0xff7a59, 3.4, 0.85).translateX(px).translateY(5.0).translateZ(2.5));
    const ray = new THREE.Mesh(
      geo('Cone', 2.6, 5.0, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffa060, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    ray.position.set(px, 2.5, 2.5);
    g.add(ray);
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshBasicMaterial({ map: glowTex, color: 0xff8a5a, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(-side * 3.2, 0.05, 2.5);
    g.add(pool);
    return g;
  }

  function createGarland(span) {
    const g = new THREE.Group();
    const pts = [];
    const cols = [];
    const n = 20;
    const lineV = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = 1.1 + u * span;
      const y = 5.5 - 1.0 * (1 - Math.pow(2 * u - 1, 2));
      lineV.push(x, y, 2.5);
      if (i % 1 === 0 && i > 0 && i < n) {
        pts.push(x, y - 0.05, 2.5);
        cols.push(...PALETTE[i % PALETTE.length]);
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lineV, 3));
    g.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0x151a30 })));
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    bg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.add(new THREE.Points(bg, bulbMat));
    [0.28, 0.5, 0.72].forEach((u, i) => {
      const x = 1.1 + u * span;
      const y = 5.5 - 1.0 * (1 - Math.pow(2 * u - 1, 2)) - 0.45;
      const l = mk('Sphere', [0.3, 12, 10], mat(i % 2 ? 0xffc83d : 0xff3b4a, { emissive: i % 2 ? 0xffa800 : 0xff2a3a, emissiveIntensity: 1.4 }), x, y, 2.5);
      l.scale.set(1, 1.25, 1);
      g.add(l, glowSprite(i % 2 ? 0xffc83d : 0xff4d5d, 2.2, 0.7).translateX(x).translateY(y).translateZ(2.5));
    });
    return g;
  }

  // ---------- Thành phố & Nhà thờ Đức Bà ----------
  function windowTexture(seed) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 64, 128);
    const cols = ['#ffd27a', '#ffe9b0', '#9fd0ff', '#ff9ec7', '#ffb35a'];
    for (let r = 0; r < 14; r++) {
      for (let q = 0; q < 6; q++) {
        if (((r * 7 + q * 13 + seed * 5) % 5) < 2) continue;
        x.fillStyle = cols[(r + q + seed) % cols.length];
        x.fillRect(4 + q * 10, 4 + r * 9, 6, 5);
      }
    }
    const t = canvasTex(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  const bldMats = {};
  function buildingMat(w, h, variant) {
    const k = `${w}x${h}:${variant}`;
    if (!bldMats[k]) {
      const t = windowTexture(variant);
      t.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12)));
      bldMats[k] = new THREE.MeshStandardMaterial({
        color: 0x10152e, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.95,
      });
    }
    return bldMats[k];
  }
  function createCityChunk() {
    const g = new THREE.Group();
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const w = pick([6, 8, 10]);
        const h = pick([16, 22, 30, 36]);
        const d = pick([8, 10, 12]);
        const b = new THREE.Mesh(geo('Box', w, h, d), buildingMat(w, h, Math.floor(Math.random() * 4)));
        b.position.set(side * (16 + w / 2 + Math.random() * 9), h / 2, i * 12 - 12);
        g.add(b);
        if (Math.random() < 0.55) {
          const ant = mk('Cylinder', [0.05, 0.05, 3, 4], mat(0x333a55), b.position.x, h + 1.5, b.position.z);
          g.add(ant, glowSprite(0xff3b4a, 1.2, 0.9).translateX(b.position.x).translateY(h + 3).translateZ(b.position.z));
        }
        if (Math.random() < 0.5) {
          g.add(glowSprite(pick([0xff7ab8, 0x7df9ff, 0xffd452]), 9, 0.22).translateX(b.position.x - side * (w / 2 + 0.5)).translateY(6 + Math.random() * 8).translateZ(b.position.z));
        }
      }
    }
    return g;
  }
  function createChurch() {
    const g = new THREE.Group();
    const brick = basic(0x3b1f33, { fog: false });
    const roof = basic(0x2a1a2e, { fog: false });
    const win = basic(0xffd27a, { fog: false });
    for (const sx of [-9, 9]) {
      g.add(mk('Box', [8, 34, 8], brick, sx, 17, 0), mk('Cone', [5.8, 16, 4], roof, sx, 42, 0).rotateY(Math.PI / 4));
      g.add(mk('Box', [1.6, 5, 0.3], win, sx, 24, 4.1), mk('Box', [1.2, 0.3, 0.3], win, sx, 55, 0), mk('Box', [0.3, 2.4, 0.3], win, sx, 51.5, 0));
    }
    g.add(mk('Box', [12, 24, 9], brick, 0, 12, 0.5), mk('Circle', [4, 24], win, 0, 16, 5.1), mk('Box', [3, 7, 0.3], win, 0, 5, 5.0));
    g.add(glowSprite(0xff9a6a, 110, 0.5).translateY(28).translateZ(-6));
    g.position.set(0, 0, -130);
    g.scale.setScalar(1.0);
    return g;
  }

  // ---------- Santa + xe máy (nhân vật chính) ----------
  // Đầu Santa dựng sẵn, quay mặt về +z của nhóm; khi gắn vào xe được xoay PI để nhìn về phía trước (-z).
  function buildSantaHead() {
    const r = 0.29;
    const h = new THREE.Group();
    const skin = mat(0xffcfb3, { roughness: 0.55 });
    const fur = furMat(0xffffff);
    const red = mat(0xe02a3c, { roughness: 0.6 });
    h.add(mk('Sphere', [r, 20, 16], skin));
    addFace(h, r, { eye: 0x1c1220, brow: fur, mouth: 0x8a1c2b, noMouth: true });
    // mũi tròn hồng
    h.add(mk('Sphere', [0.062, 10, 8], mat(0xff8f8f, { roughness: 0.4 }), 0, -0.035, r * 1.0));
    // ria + râu xù nhiều lớp
    for (const s of [-1, 1]) {
      const m = mk('Sphere', [0.085, 10, 8], fur, s * 0.075, -0.1, 0.285);
      m.scale.set(1.5, 0.7, 0.8);
      m.rotation.z = s * -0.28;
      h.add(m);
      h.add(mk('Sphere', [0.07, 8, 8], fur, s * 0.27, -0.02, 0.0));
    }
    for (const [bx, by, bz, br] of [[0, -0.27, 0.16, 0.19], [-0.15, -0.2, 0.16, 0.14], [0.15, -0.2, 0.16, 0.14], [0, -0.42, 0.1, 0.15], [-0.09, -0.36, 0.2, 0.11], [0.09, -0.36, 0.2, 0.11], [-0.2, -0.12, 0.12, 0.1], [0.2, -0.12, 0.12, 0.1]]) {
      h.add(mk('Sphere', [br, 10, 8], fur, bx, by, bz));
    }
    // miệng cười lộ dưới ria
    const mouth = mk('Sphere', [0.04, 8, 6], basic(0x8a1c2b), 0, -0.175, 0.29);
    mouth.scale.set(1.6, 0.7, 0.5);
    h.add(mouth);
    // tóc mai + tóc sau
    const back = mk('Sphere', [0.27, 12, 10], fur, 0, 0.0, -0.1);
    back.scale.set(1.05, 0.9, 0.85);
    h.add(back);
    // mũ Noel cong, viền lông, bông đuôi
    h.add(mk('Torus', [0.27, 0.075, 10, 18], fur, 0, 0.17, -0.01).rotateX(Math.PI / 2 - 0.12));
    const P = [[0, 0.2, -0.03], [0, 0.48, -0.1], [0, 0.68, -0.27], [0, 0.72, -0.5]];
    const R = [0.29, 0.22, 0.15, 0.09];
    for (let i = 0; i < 3; i++) h.add(taper(P[i], P[i + 1], R[i], R[i + 1], red, 14));
    h.add(mk('Sphere', [R[1], 12, 10], red, ...P[1]), mk('Sphere', [R[2], 12, 10], red, ...P[2]));
    const pom = mk('Sphere', [0.11, 12, 10], fur, 0, 0.7, -0.58);
    h.add(pom);
    // ngôi sao vàng nhỏ cài trên mũ
    h.add(mk('Sphere', [0.035, 8, 8], basic(0xffe9a8), 0.0, 0.2, 0.27), glowSprite(0xffe9a8, 0.35, 0.7).translateY(0.2).translateZ(0.27));
    return { head: h, pom, pomX: 0, pomY: 0.7 };
  }

  function buildSanta() {
    const g = new THREE.Group();
    const teal = phys(0x1fb8a8, { metalness: 0.5, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 });
    const chrome = mat(0xe4ecff, { metalness: 0.9, roughness: 0.15 });
    const tire = mat(0x14161f, { roughness: 0.85 });
    const red = mat(0xe02a3c, { roughness: 0.6 });
    const fur = furMat(0xffffff);
    const dark = mat(0x1b1d26, { roughness: 0.6 });
    const gold = mat(0xffd452, { metalness: 0.85, roughness: 0.25, emissive: 0x4a3000, emissiveIntensity: 0.4 });

    const makeWheel = () => {
      const w = new THREE.Group();
      const t = mk('Torus', [0.3, 0.11, 12, 22], tire);
      t.rotation.y = Math.PI / 2;
      const hub = mk('Cylinder', [0.2, 0.2, 0.16, 14], chrome);
      hub.rotation.z = Math.PI / 2;
      w.add(t, hub);
      for (let k = 0; k < 3; k++) {
        const sp = mk('Box', [0.03, 0.5, 0.05], chrome);
        sp.rotation.x = (k * Math.PI) / 3;
        w.add(sp);
      }
      return w;
    };
    const wheelF = makeWheel();
    wheelF.position.set(0, 0.41, -0.86);
    const wheelB = makeWheel();
    wheelB.position.set(0, 0.41, 0.78);
    g.add(wheelF, wheelB);

    // thân xe
    g.add(mk('Box', [0.66, 0.12, 1.5], teal, 0, 0.4, 0.05));
    const rear = mk('Sphere', [0.5, 22, 16], teal, 0, 0.76, 0.74);
    rear.scale.set(0.74, 0.8, 1.25);
    const shield = mk('Sphere', [0.5, 22, 16], teal, 0, 1.02, -0.66);
    shield.scale.set(0.76, 1.1, 0.26);
    shield.rotation.x = -0.18;
    const fender = mk('Sphere', [0.38, 16, 10], teal, 0, 0.72, -0.88);
    fender.scale.set(0.5, 0.35, 0.95);
    const seat = mk('Sphere', [0.4, 14, 10], mat(0x5c2f1c, { roughness: 0.7 }), 0, 1.14, 0.5);
    seat.scale.set(0.9, 0.3, 1.6);
    g.add(rear, shield, fender, seat);
    // sọc vàng chạy dọc thân xe
    for (const sx of [-1, 1]) g.add(limb([sx * 0.37, 0.8, 0.15], [sx * 0.33, 0.74, 1.2], 0.018, gold));
    // ghi đông, gương, đèn pha có viền chrome
    g.add(limb([0, 0.9, -0.74], [0, 1.4, -0.7], 0.05, chrome), limb([-0.5, 1.4, -0.7], [0.5, 1.4, -0.7], 0.04, chrome));
    for (const sx of [-1, 1]) {
      g.add(mk('Sphere', [0.07, 8, 8], dark, sx * 0.5, 1.4, -0.7), limb([sx * 0.5, 1.45, -0.7], [sx * 0.75, 1.68, -0.78], 0.02, chrome));
      const mir = mk('Sphere', [0.085, 10, 8], chrome, sx * 0.76, 1.7, -0.78);
      mir.scale.set(1.2, 0.8, 0.35);
      g.add(mir);
    }
    g.add(mk('Sphere', [0.15, 16, 12], basic(0xfff7bf), 0, 1.2, -1.0), mk('Torus', [0.17, 0.03, 8, 18], chrome, 0, 1.2, -0.99), glowSprite(0xfff1b0, 2.2, 0.9).translateY(1.2).translateZ(-1.05));
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(1.7, 8, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 1.0, -5.1);
    g.add(beam);
    // đèn hậu, ống xả, biển số "SG 25·12"
    g.add(mk('Box', [0.3, 0.1, 0.06], basic(0xff2a3a), 0, 1.0, 1.4), glowSprite(0xff2a3a, 1.4, 0.9).translateY(1.0).translateZ(1.45));
    g.add(mk('Cylinder', [0.06, 0.07, 0.5, 8], chrome, 0.28, 0.35, 1.3).rotateX(Math.PI / 2));
    const pc = document.createElement('canvas');
    pc.width = 128;
    pc.height = 64;
    const px = pc.getContext('2d');
    px.fillStyle = '#fffdf3';
    px.fillRect(0, 0, 128, 64);
    px.strokeStyle = '#c0392b';
    px.lineWidth = 5;
    px.strokeRect(3, 3, 122, 58);
    px.fillStyle = '#c0392b';
    px.font = '800 26px system-ui, sans-serif';
    px.textAlign = 'center';
    px.fillText('SG 25·12', 64, 42);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: canvasTex(pc) }));
    plate.position.set(0, 0.62, 1.4);
    plate.rotation.x = 0.1;
    g.add(plate);

    // dây đèn nháy quấn quanh thân xe
    const bulbs = [];
    const BC = [0xff5a6e, 0xffd452, 0x4ce08a, 0x5aa9ff, 0xff85d0];
    let bi = 0;
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        const z = -0.5 + k * 0.22;
        const col = BC[bi % BC.length];
        const b = mk('Sphere', [0.035, 8, 6], basic(col), sx * (0.37 + Math.sin(k * 0.8) * 0.02), 0.52 + Math.abs(Math.sin(k * 1.3)) * 0.06, z);
        const s = glowSprite(col, 0.3, 0.75);
        s.position.copy(b.position);
        g.add(b, s);
        bulbs.push({ s });
        bi += 1;
      }
    }

    // ---- Santa ----
    const rider = new THREE.Group();
    const torso = mk('Sphere', [0.5, 20, 16], red, 0, 1.58, 0.4);
    torso.scale.set(0.66, 0.76, 0.58);
    const belly = mk('Sphere', [0.4, 18, 14], red, 0, 1.46, 0.28);
    belly.scale.set(1.05, 0.9, 0.9);
    rider.add(torso, belly);
    // viền lông giữa áo, thắt lưng đen + khóa vàng
    const placket = mk('Sphere', [1, 8, 8], fur, 0, 1.5, -0.065);
    placket.scale.set(0.055, 0.5, 0.05);
    rider.add(placket);
    rider.add(mk('Torus', [0.345, 0.05, 8, 24], dark, 0, 1.33, 0.29).rotateX(Math.PI / 2));
    rider.add(mk('Box', [0.17, 0.15, 0.04], gold, 0, 1.33, -0.075), mk('Box', [0.09, 0.08, 0.05], dark, 0, 1.33, -0.075));
    // đuôi áo xòe sau lưng
    const tailCoat = mk('Sphere', [0.34, 12, 10], red, 0, 1.2, 0.62);
    tailCoat.scale.set(1, 0.6, 0.8);
    rider.add(tailCoat);

    // cổ + đầu (có thể lắc nhẹ theo xe)
    const neck = new THREE.Group();
    neck.position.set(0, 1.84, 0.36);
    rider.add(neck);
    const hd = buildSantaHead();
    hd.head.position.set(0, 0.24, -0.04);
    hd.head.rotation.y = Math.PI; // nhìn về phía trước
    neck.add(hd.head);
    // khăn len xanh ngọc + đuôi khăn bay
    neck.add(mk('Torus', [0.23, 0.075, 10, 20], mat(0x1fb8a8, { roughness: 0.9 }), 0, 0.0, 0.0).rotateX(Math.PI / 2));
    neck.add(mk('Torus', [0.235, 0.025, 8, 20], mat(0xffffff, { roughness: 0.9 }), 0, 0.03, 0.0).rotateX(Math.PI / 2));
    const scarf = [];
    for (let i = 0; i < 6; i++) {
      const m = mk('Box', [0.17 - i * 0.008, 0.035, 0.24], mat(i % 2 ? 0xffffff : 0x1fb8a8, { roughness: 0.9 }), 0.13, 0.0, 0.2 + i * 0.22);
      neck.add(m);
      scarf.push({ m, y: 0 });
    }

    // tay (găng + viền lông) nắm ghi đông, chân đi bốt
    const glove = mat(0x2a2c3a, { roughness: 0.7 });
    for (const sx of [-1, 1]) {
      rider.add(limb([sx * 0.32, 1.72, 0.38], [sx * 0.46, 1.48, 0.0], 0.085, red), limb([sx * 0.46, 1.48, 0.0], [sx * 0.46, 1.42, -0.62], 0.075, red));
      rider.add(mk('Torus', [0.075, 0.03, 8, 12], fur, sx * 0.46, 1.42, -0.58));
      rider.add(mk('Sphere', [0.1, 12, 10], glove, sx * 0.46, 1.42, -0.7));
      rider.add(limb([sx * 0.18, 1.2, 0.4], [sx * 0.32, 1.0, -0.05], 0.11, red), limb([sx * 0.32, 1.0, -0.05], [sx * 0.3, 0.56, -0.3], 0.09, dark));
      rider.add(mk('Torus', [0.09, 0.03, 8, 12], fur, sx * 0.3, 0.62, -0.28).rotateX(Math.PI / 2 - 0.4));
      const boot = mk('Box', [0.2, 0.14, 0.4], dark, sx * 0.3, 0.5, -0.38);
      rider.add(boot);
    }
    g.add(rider);

    // bao quà: dây thắt vàng, kẹo gậy, hộp quà có nơ
    const sack = mk('Sphere', [0.5, 18, 14], mat(0xc9722b, { roughness: 0.85 }), 0, 1.3, 1.12);
    sack.scale.set(0.95, 1.1, 0.85);
    g.add(sack, mk('Torus', [0.22, 0.05, 8, 14], gold, 0, 1.78, 1.12).rotateX(Math.PI / 2));
    const giftBox = (col, s, x, y, z, ry) => {
      const grp = new THREE.Group();
      grp.add(mk('Box', [s, s, s], mat(col, { roughness: 0.4 })), mk('Box', [s * 1.02, s * 1.02, s * 0.16], gold), mk('Box', [s * 0.16, s * 1.02, s * 1.02], gold), mk('Sphere', [s * 0.14, 8, 6], gold, 0, s * 0.58, 0));
      grp.position.set(x, y, z);
      grp.rotation.y = ry;
      return grp;
    };
    g.add(giftBox(0x3a86ff, 0.28, -0.14, 1.96, 1.1, 0.4), giftBox(0xe63946, 0.26, 0.14, 1.92, 1.16, -0.3));
    const cane = new THREE.Group();
    cane.add(limb([0, 0, 0], [0, 0.5, 0], 0.03, mat(0xffffff)), mk('Torus', [0.09, 0.03, 6, 10, Math.PI], mat(0xe63946), 0.09, 0.5, 0));
    cane.position.set(0.36, 1.5, 1.05);
    cane.rotation.z = -0.3;
    g.add(cane);

    // vòng khiên
    shieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 20, 14),
      new THREE.MeshBasicMaterial({ color: 0x66e0ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    shieldMesh.position.set(0, 1.2, 0.2);
    shieldMesh.visible = false;
    g.add(shieldMesh);

    headSpot = new THREE.SpotLight(0xfff0c0, 2.6, 46, 0.5, 0.55, 1);
    headSpot.position.set(0, 1.25, -1.0);
    headSpot.target.position.set(0, 0.2, -16);
    g.add(headSpot, headSpot.target);
    const under = new THREE.PointLight(0xff8ab0, 0.9, 8, 2);
    under.position.set(0, 0.5, 0.6);
    g.add(under);
    if (!IS_MOBILE) {
      // ánh sáng viền ấm sau lưng để nhân vật tách khỏi nền
      const kick = new THREE.PointLight(0x7fd8ff, 0.7, 7, 2);
      kick.position.set(-1.4, 2.2, 1.8);
      g.add(kick);
    }

    addBlob(g, 2.4, 3.0, 0.04).position.z = 0.2;
    shadowAll(g);
    rig = { wheelF, wheelB, pom: hd.pom, pomX: hd.pomX, pomY: hd.pomY, rider, hat: hd.head, neck, scarf, bulbs };
    return g;
  }

  // ---------- Vật phẩm ----------
  const GIFT_COLS = [0xe63946, 0x3a86ff, 0x9b5de5, 0x2ec4b6, 0xff9f1c];
  function makeGift(golden) {
    const g = new THREE.Group();
    const body = golden
      ? mat(0xffc83d, { roughness: 0.25, metalness: 0.85, emissive: 0x8a5a00, emissiveIntensity: 0.7 })
      : mat(pick(GIFT_COLS), { roughness: 0.4 });
    const rib = golden ? mat(0xffffff, { metalness: 0.6, roughness: 0.2, emissive: 0x555555 }) : mat(0xffe066, { metalness: 0.5, roughness: 0.25, emissive: 0x4a3200, emissiveIntensity: 0.4 });
    g.add(mk('Box', [1.05, 1.05, 1.05], body), mk('Box', [1.1, 1.1, 0.2], rib), mk('Box', [0.2, 1.1, 1.1], rib));
    const l1 = mk('Torus', [0.22, 0.07, 8, 16], rib, -0.2, 0.7, 0);
    l1.rotation.y = 0.8;
    const l2 = mk('Torus', [0.22, 0.07, 8, 16], rib, 0.2, 0.7, 0);
    l2.rotation.y = -0.8;
    g.add(l1, l2, mk('Sphere', [0.1, 8, 8], rib, 0, 0.64, 0));
    g.add(glowSprite(golden ? 0xffd452 : 0xff9ec7, golden ? 5.2 : 3.2, golden ? 0.85 : 0.5));
    if (golden) g.scale.setScalar(1.25);
    g.position.y = 0.9;
    return shadowAll(g);
  }
  function makeTea() {
    const g = new THREE.Group();
    g.add(mk('Cylinder', [0.42, 0.3, 0.95, 16], mat(0xffd1dc, { transparent: true, opacity: 0.55, roughness: 0.15 })));
    g.add(mk('Cylinder', [0.37, 0.27, 0.62, 16], mat(0xd9a27a, { roughness: 0.5 }), 0, -0.14, 0));
    for (let i = 0; i < 9; i++) {
      g.add(mk('Sphere', [0.065, 8, 8], mat(0x1b1210, { roughness: 0.3 }), Math.cos(i * 2.1) * 0.18, -0.38 + (i % 3) * 0.06, Math.sin(i * 2.1) * 0.18));
    }
    const lid = mk('Sphere', [0.43, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2], mat(0xffffff, { transparent: true, opacity: 0.85 }), 0, 0.45, 0);
    g.add(lid, limb([0.08, 0.1, 0], [0.2, 1.25, 0], 0.045, mat(0xff477e)));
    g.add(glowSprite(0xff9fb8, 3.0, 0.5));
    g.position.y = 0.95;
    return shadowAll(g);
  }
  const POWER = {
    magnet: { emoji: '🧲', color: 0xff5a6e, name: 'Nam châm' },
    shield: { emoji: '🛡️', color: 0x66e0ff, name: 'Khiên' },
    turbo: { emoji: '⚡', color: 0xffd452, name: 'Turbo' },
  };
  function makePower(type) {
    const info = POWER[type];
    const g = new THREE.Group();
    g.add(mk('Sphere', [0.6, 18, 14], new THREE.MeshStandardMaterial({ color: info.color, transparent: true, opacity: 0.32, roughness: 0.1, emissive: info.color, emissiveIntensity: 0.7 })));
    const ring = mk('Torus', [0.82, 0.05, 8, 28], mat(info.color, { emissive: info.color, emissiveIntensity: 1.3 }));
    ring.rotation.x = Math.PI / 2.4;
    g.userData.ring = ring;
    g.add(ring, emojiSprite(info.emoji, 1.1), glowSprite(info.color, 4.2, 0.8));
    g.position.y = 1.15;
    return g;
  }

  function makeObstacle(type) {
    const g = new THREE.Group();
    let hw = 0.6;
    let hd = 0.5;
    if (type === 'bus') {
      hw = 1.0; hd = 1.9;
      g.add(mk('Box', [1.9, 1.75, 3.7], mat(0xd7263d, { roughness: 0.4, metalness: 0.2 }), 0, 1.15, 0));
      g.add(mk('Box', [1.94, 0.3, 3.74], mat(0xffffff), 0, 0.7, 0));
      g.add(mk('Box', [1.95, 0.55, 3.0], basic(0xffe9a8), 0, 1.55, 0.05));
      g.add(mk('Box', [0.7, 0.3, 0.05], basic(0xffe9a8), 0, 1.75, 1.88));
      for (const sx of [-0.7, 0.7]) {
        g.add(mk('Box', [0.28, 0.14, 0.05], basic(0xff2a3a), sx, 0.5, 1.88), glowSprite(0xff2a3a, 1.6, 0.8).translateX(sx).translateY(0.5).translateZ(1.95));
        for (const wz of [-1.1, 1.1]) g.add(mk('Cylinder', [0.38, 0.38, 0.3, 12], mat(0x14161f), sx * 1.4, 0.38, wz).rotateZ(Math.PI / 2));
      }
      for (let i = 0; i < 5; i++) {
        const c = PALETTE[i % PALETTE.length];
        g.add(mk('Sphere', [0.09, 6, 6], basic(new THREE.Color(c[0], c[1], c[2]).getHex()), -0.8 + i * 0.4, 2.05, 0.5));
      }
      g.add(glowSprite(0xffe9a8, 5, 0.3).translateY(1.4));
    } else if (type === 'cargo') {
      hw = 0.85; hd = 0.95;
      g.add(mk('Box', [0.5, 0.2, 1.3], mat(0x6c7a99), 0, 0.5, 0), mk('Box', [0.4, 0.7, 0.2], mat(0x6c7a99), 0, 0.85, -0.55));
      for (const wz of [-0.5, 0.5]) g.add(mk('Cylinder', [0.3, 0.3, 0.16, 12], mat(0x14161f), 0, 0.3, wz).rotateZ(Math.PI / 2));
      [[0.9, 1.1, 0.9, 1.2], [0.8, 0.9, 0.8, 2.1], [0.6, 0.7, 0.6, 2.9]].forEach(([w, h, d, y], i) => {
        const b = mk('Box', [w, h, d], mat(i % 2 ? 0xc79a5a : 0xb7864a, { roughness: 0.9 }), (i - 1) * 0.06, y, 0.2);
        b.rotation.y = (i - 1) * 0.15;
        g.add(b);
      });
      g.add(mk('Cone', [0.3, 0.55, 10], mat(0xd92638), 0, 3.5, 0.2), mk('Sphere', [0.08, 8, 8], mat(0xffffff), 0, 3.78, 0.2));
      g.add(mk('Box', [0.2, 0.1, 0.05], basic(0xff2a3a), 0, 0.7, 0.68));
    } else if (type === 'barrier') {
      hw = 1.25; hd = 0.4;
      for (const sx of [-1.1, 1.1]) g.add(mk('Box', [0.12, 1.2, 0.12], mat(0x2c3e50), sx, 0.6, 0));
      for (let k = 0; k < 2; k++) {
        for (let i = 0; i < 6; i++) g.add(mk('Box', [0.4, 0.22, 0.1], mat(i % 2 ? 0xffffff : 0xe63946, { roughness: 0.4 }), -1 + i * 0.4, 0.55 + k * 0.4, 0));
      }
      const lamp = mk('Sphere', [0.14, 8, 8], basic(0xffa500), 0, 1.3, 0);
      g.userData.lamp = lamp;
      g.add(lamp, glowSprite(0xffa500, 2.2, 0.9).translateY(1.3));
    } else if (type === 'cart') {
      hw = 1.0; hd = 0.9;
      g.add(mk('Box', [1.5, 0.9, 1.0], mat(0xf4e2b8, { roughness: 0.7 }), 0, 0.85, 0));
      g.add(mk('Box', [1.4, 0.6, 0.9], new THREE.MeshStandardMaterial({ color: 0xaee3ff, transparent: true, opacity: 0.5, roughness: 0.1 }), 0, 1.6, 0));
      g.add(mk('Cone', [1.2, 0.6, 16], mat(0xe63946), 0, 2.2, 0));
      g.add(mk('Sphere', [0.07, 8, 8], basic(0xffe066), 0, 2.55, 0), glowSprite(0xffe066, 2.5, 0.6).translateY(1.4));
      for (const sx of [-0.55, 0.55]) g.add(mk('Cylinder', [0.34, 0.34, 0.14, 12], mat(0x14161f), sx, 0.34, 0.2).rotateZ(Math.PI / 2));
    } else {
      hw = 0.55; hd = 0.45;
      g.add(mk('Box', [1.2, 0.18, 1.2], mat(0x2c3e50), 0, 0.09, 0));
      g.add(mk('Cone', [0.45, 1.3, 14], mat(0xff6b35, { roughness: 0.4 }), 0, 0.85, 0));
      g.add(mk('Cylinder', [0.27, 0.34, 0.2, 14], basic(0xffffff), 0, 0.72, 0), mk('Cylinder', [0.2, 0.25, 0.14, 14], basic(0xffffff), 0, 1.1, 0));
    }
    g.userData.hw = hw;
    g.userData.hd = hd;
    return shadowAll(g);
  }

  // ---------- Xe tuần lộc bay ----------
  // Tuần lộc chạy theo hướng +x (khớp hướng bay trái → phải), chân chạy phi nước đại
  function makeReindeer(lead, phase) {
    const g = new THREE.Group();
    const coat = mat(0x9a6a3c, { roughness: 0.9 });
    const light = furMat(0xe9d6b4);
    const dark = mat(0x3a2619, { roughness: 0.7 });
    const antM = mat(0xd8c3a0, { roughness: 0.8 });
    const body = mk('Sphere', [0.55, 16, 12], coat, 0, 1.05, 0);
    body.scale.set(1.5, 0.85, 0.8);
    const belly = mk('Sphere', [0.5, 12, 10], light, 0.05, 0.92, 0);
    belly.scale.set(1.35, 0.7, 0.75);
    const chest = mk('Sphere', [0.34, 12, 10], light, 0.6, 1.2, 0);
    chest.scale.set(1, 1.1, 0.9);
    g.add(body, belly, chest, taper([0.62, 1.15, 0], [1.02, 1.78, 0], 0.27, 0.17, coat));
    const tailM = mk('Sphere', [0.12, 8, 8], light, -0.84, 1.22, 0);
    g.add(tailM);

    const head = new THREE.Group();
    head.position.set(1.12, 1.9, 0);
    const skull = mk('Sphere', [0.27, 14, 10], coat);
    skull.scale.set(1.15, 1, 0.92);
    const snout = mk('Sphere', [0.17, 12, 10], light, 0.27, -0.1, 0);
    snout.scale.set(1.3, 0.85, 0.85);
    head.add(skull, snout, mk('Sphere', [0.085, 10, 8], lead ? basic(0xff2a3a) : dark, 0.47, -0.07, 0));
    if (lead) head.add(glowSprite(0xff2a3a, 2.6, 0.95).translateX(0.47).translateY(-0.07));
    for (const s of [-1, 1]) {
      head.add(mk('Sphere', [0.045, 8, 8], basic(0x1c1220), 0.19, 0.07, s * 0.2), mk('Sphere', [0.015, 6, 6], basic(0xffffff), 0.215, 0.1, s * 0.215));
      const ear = mk('Cone', [0.07, 0.24, 8], coat, -0.06, 0.25, s * 0.2);
      ear.rotation.x = s * 0.8;
      head.add(ear);
      // sừng phân nhánh
      head.add(limb([-0.02, 0.24, s * 0.1], [-0.14, 0.7, s * 0.2], 0.03, antM), limb([-0.14, 0.7, s * 0.2], [-0.32, 1.0, s * 0.28], 0.024, antM),
        limb([-0.08, 0.48, s * 0.16], [0.12, 0.76, s * 0.24], 0.022, antM), limb([-0.2, 0.82, s * 0.24], [0.0, 1.06, s * 0.3], 0.018, antM));
    }
    g.add(head);

    // yên cương đỏ + chuông vàng
    const strap = mk('Torus', [0.47, 0.04, 8, 20], mat(0xd92638, { roughness: 0.5 }), 0.55, 1.05, 0);
    strap.rotation.y = Math.PI / 2;
    strap.scale.set(1, 1, 0.9);
    g.add(strap);
    const bellM = mat(0xffd452, { metalness: 0.85, roughness: 0.25, emissive: 0x553a00, emissiveIntensity: 0.5 });
    g.add(mk('Sphere', [0.065, 10, 8], bellM, 0.58, 0.58, 0), glowSprite(0xffd452, 0.5, 0.6).translateX(0.58).translateY(0.58));

    // bốn chân gập quanh khớp hông
    const legs = [];
    [[0.5, 0.22, 0], [0.5, -0.22, Math.PI], [-0.5, 0.22, Math.PI], [-0.5, -0.22, 0]].forEach(([hx, hz, ph]) => {
      const leg = new THREE.Group();
      leg.position.set(hx, 0.88, hz);
      leg.add(limb([0, 0, 0], [0, -0.82, 0], 0.065, coat));
      const hoof = mk('Sphere', [0.09, 8, 6], dark, 0, -0.85, 0);
      hoof.scale.set(1.3, 0.7, 1);
      leg.add(hoof);
      g.add(leg);
      legs.push({ g: leg, ph });
    });
    g.userData = { legs, head, tail: tailM, phase };
    return g;
  }

  function buildSleigh() {
    const g = new THREE.Group();
    const red = phys(0xd92638, { roughness: 0.35 });
    const gold = mat(0xffd452, { metalness: 0.85, roughness: 0.3, emissive: 0x553a00, emissiveIntensity: 0.5 });
    const fur = furMat(0xffffff);
    const redC = mat(0xe02a3c, { roughness: 0.6 });

    // thân xe cong, lòng nhung đỏ sẫm, lưng ghế cao, đầu xe cuộn
    const basin = mk('Sphere', [1, 20, 14], red, 0, 0.85, 0);
    basin.scale.set(1.85, 0.62, 0.8);
    const inner = mk('Sphere', [1, 16, 10], mat(0x7a1020, { roughness: 0.9 }), 0, 1.15, 0);
    inner.scale.set(1.6, 0.34, 0.66);
    const backrest = mk('Box', [0.2, 1.2, 1.4], red, -1.75, 1.45, 0);
    backrest.rotation.z = 0.2;
    const dash = mk('Box', [0.16, 0.8, 1.25], red, 1.7, 1.2, 0);
    dash.rotation.z = -0.35;
    g.add(basin, inner, backrest, dash);
    g.add(mk('Box', [3.9, 0.1, 0.14], gold, 0, 1.25, 0.72), mk('Box', [3.9, 0.1, 0.14], gold, 0, 1.25, -0.72));
    // ván trượt có đầu cuộn lên
    for (const sz of [-1, 1]) {
      g.add(limb([-2.0, 0.08, sz * 0.62], [1.9, 0.08, sz * 0.62], 0.07, gold));
      const curl = mk('Torus', [0.42, 0.07, 8, 16, Math.PI / 2], gold, 1.9, 0.5, sz * 0.62);
      curl.rotation.z = -Math.PI / 2;
      g.add(curl, limb([-1.2, 0.1, sz * 0.62], [-1.2, 0.6, sz * 0.5], 0.05, gold), limb([0.9, 0.1, sz * 0.62], [0.9, 0.6, sz * 0.5], 0.05, gold));
    }

    // đống quà phía sau
    const sack = mk('Sphere', [0.7, 14, 12], mat(0xc9722b, { roughness: 0.85 }), -1.3, 1.65, 0);
    sack.scale.set(1, 1.1, 1);
    g.add(sack, mk('Torus', [0.3, 0.06, 8, 14], gold, -1.3, 2.25, 0).rotateX(Math.PI / 2));
    [[0xff9f1c, 0.42, -0.4, 1.55, 0.55], [0x3a86ff, 0.5, 0.4, 1.58, -0.4], [0x2ec4b6, 0.36, -0.9, 1.5, -0.5]].forEach(([c, s, x, y, z], i) => {
      const box = new THREE.Group();
      box.add(mk('Box', [s, s, s], mat(c, { roughness: 0.4 })), mk('Box', [s * 1.02, s * 1.02, s * 0.16], gold), mk('Box', [s * 0.16, s * 1.02, s * 1.02], gold), mk('Sphere', [s * 0.15, 8, 6], gold, 0, s * 0.58, 0));
      box.position.set(x, y, z);
      box.rotation.y = i * 0.7;
      g.add(box);
    });

    // ông già Noel ngồi vẫy tay (mặt hướng +x)
    const sBody = mk('Sphere', [0.6, 16, 12], redC, 0.1, 1.75, 0);
    sBody.scale.set(0.8, 1, 0.85);
    g.add(sBody, mk('Torus', [0.38, 0.06, 8, 18], mat(0x1b1d26), 0.1, 1.6, 0).rotateX(Math.PI / 2));
    const sh = new THREE.Group();
    sh.position.set(0.25, 2.5, 0);
    const skin = mat(0xffcfb3, { roughness: 0.55 });
    sh.add(mk('Sphere', [0.3, 16, 12], skin));
    const face = new THREE.Group();
    face.rotation.y = Math.PI / 2; // +z → +x
    addFace(face, 0.3, { brow: fur, noMouth: true });
    for (const [bx, by, bz, br] of [[0, -0.28, 0.16, 0.2], [-0.15, -0.2, 0.16, 0.14], [0.15, -0.2, 0.16, 0.14], [0, -0.43, 0.1, 0.15], [0, -0.1, 0.28, 0.07]]) {
      face.add(mk('Sphere', [br, 10, 8], fur, bx, by, bz));
    }
    face.add(mk('Sphere', [0.065, 10, 8], mat(0xff8f8f), 0, -0.03, 0.3));
    sh.add(face);
    sh.add(mk('Torus', [0.27, 0.075, 10, 18], fur, 0, 0.17, 0).rotateX(Math.PI / 2));
    sh.add(taper([0, 0.2, 0], [-0.1, 0.5, 0], 0.29, 0.2, redC, 14), taper([-0.1, 0.5, 0], [-0.4, 0.62, 0], 0.2, 0.09, redC, 14), mk('Sphere', [0.1, 10, 8], fur, -0.48, 0.6, 0));
    g.add(sh);
    const wave = new THREE.Group();
    wave.position.set(0.15, 2.0, 0.5);
    wave.add(limb([0, 0, 0], [0, 0.55, 0], 0.09, redC), mk('Torus', [0.09, 0.035, 8, 12], fur, 0, 0.5, 0).rotateX(Math.PI / 2), mk('Sphere', [0.11, 10, 8], mat(0xffffff, { roughness: 0.95 }), 0, 0.62, 0));
    g.add(wave);
    g.add(limb([0.35, 2.0, -0.5], [0.95, 1.4, -0.5], 0.09, redC));

    // đàn 4 tuần lộc, con dẫn đầu mũi đỏ phát sáng; dây cương mạ vàng
    const deer = [];
    for (let i = 0; i < 4; i++) {
      const d = makeReindeer(i === 3, i);
      d.position.set(3.7 + i * 2.9, 0, 0);
      g.add(d);
      deer.push(d);
    }
    for (const sz of [-1, 1]) g.add(limb([1.9, 0.95, sz * 0.5], [3.7 + 3 * 2.9, 1.0, sz * 0.5], 0.02, gold));
    g.add(glowSprite(0xffd452, 12, 0.35).translateX(6).translateY(1.0));

    g.userData.animate = (t) => {
      deer.forEach((d, i) => {
        const u = d.userData;
        const w = t * 9 + i * 0.6;
        d.position.y = Math.abs(Math.sin(w)) * 0.18;
        u.legs.forEach((l) => { l.g.rotation.z = Math.sin(w + l.ph) * 0.8; });
        u.head.rotation.z = Math.sin(w + 1) * 0.08;
        u.tail.position.y = 1.22 + Math.sin(w * 1.5) * 0.06;
      });
      wave.rotation.x = 0.7 + Math.sin(t * 6) * 0.35;
      g.rotation.z = Math.sin(t * 2) * 0.025;
    };
    g.scale.setScalar(1.7);
    g.visible = false;
    return { group: g, active: false, x: 0, dropped: false };
  }

  // ---------- Dựng thế giới ----------
  function buildWorld() {
    if (renderer) return;
    THREE = window.THREE;
    PALETTE = [0xff5a6e, 0xffd452, 0x4ce08a, 0x5aa9ff, 0xff85d0, 0xffa447].map((h) => hexRGB(h));
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_MOBILE, powerPreference: 'high-performance' });
    basePR = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.75 : 2);
    curPR = basePR;
    renderer.setPixelRatio(curPR);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    threeScene = new THREE.Scene();
    threeScene.fog = new THREE.FogExp2(0x2f2360, 0.0125);
    camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 400);
    camera.position.set(0, 4.3, 8.4);
    camera.lookAt(0, 1.4, -12);

    glowTex = makeGlowTex();
    bulbMat = new THREE.PointsMaterial({
      size: 0.34, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });

    // Ánh sáng
    threeScene.add(new THREE.HemisphereLight(0x8fa8ff, 0x3a1f4d, 0.8));
    moonLight = new THREE.DirectionalLight(0xbcd0ff, 1.0);
    moonLight.position.set(-8, 18, 10);
    moonLight.castShadow = true;
    const sh = IS_MOBILE ? 512 : 1536;
    moonLight.shadow.mapSize.set(sh, sh);
    Object.assign(moonLight.shadow.camera, { left: -12, right: 12, top: 14, bottom: -14, near: 1, far: 60 });
    moonLight.shadow.bias = -0.0008;
    threeScene.add(moonLight, moonLight.target);
    const rim = new THREE.DirectionalLight(0xffb36b, 0.8);
    rim.position.set(8, 6, -14);
    const rim2 = new THREE.DirectionalLight(0x7fd0ff, 0.6);
    rim2.position.set(-8, 6, -14);
    threeScene.add(rim, rim2);
    makeEnv();

    // Bầu trời
    skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { uTop: { value: new THREE.Color(0x060a2c) }, uMid: { value: new THREE.Color(0x1b1860) }, uHor: { value: new THREE.Color(0x8a3d8f) } },
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(250, 24, 16), skyMat);
    sky.renderOrder = -10;
    threeScene.add(sky);
    auroraMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } }, vertexShader: AURORA_VERT, fragmentShader: AURORA_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    const aurora = new THREE.Mesh(new THREE.PlaneGeometry(320, 70), auroraMat);
    aurora.position.set(0, 52, -170);
    aurora.renderOrder = -9;
    threeScene.add(aurora);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3d0, fog: false }));
    moon.position.set(-60, 62, -170);
    const moonGlow = glowSprite(0xfff0c0, 60, 0.5);
    moonGlow.position.copy(moon.position);
    threeScene.add(moon, moonGlow);

    // Sao
    stars = makeParticles(420, true);
    const starBase = [];
    for (let i = 0; i < 420; i++) {
      const th = Math.random() * Math.PI * 2;
      const y = 0.08 + Math.random() * 0.92;
      const r = Math.sqrt(1 - y * y);
      stars.pos[i * 3] = Math.cos(th) * r * 200;
      stars.pos[i * 3 + 1] = y * 200;
      stars.pos[i * 3 + 2] = Math.sin(th) * r * 200 - 20;
      const warm = Math.random() < 0.3;
      stars.col[i * 3] = warm ? 1 : 0.8; stars.col[i * 3 + 1] = warm ? 0.9 : 0.9; stars.col[i * 3 + 2] = warm ? 0.7 : 1;
      stars.size[i] = 1.0 + Math.random() * 1.8;
      starBase.push(Math.random() * 6);
    }
    stars.starBase = starBase;
    threeScene.add(stars.points);

    // Mặt đất & đường
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: 0x0a0d24, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.02, -80);
    ground.receiveShadow = true;
    threeScene.add(ground);

    const rc = document.createElement('canvas');
    rc.width = 512;
    rc.height = 512;
    const rx = rc.getContext('2d');
    rx.fillStyle = '#1b2140';
    rx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      rx.fillStyle = `rgba(${150 + Math.random() * 80},${160 + Math.random() * 80},255,${Math.random() * 0.07})`;
      rx.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    rx.fillStyle = '#ffc857';
    rx.fillRect(512 * 0.022, 0, 7, 512);
    rx.fillRect(512 * 0.978 - 7, 0, 7, 512);
    rx.fillStyle = '#e6eeff';
    for (const u of [0.3698, 0.6302]) {
      rx.fillRect(512 * u - 4, 0, 8, 110);
      rx.fillRect(512 * u - 4, 256, 8, 110);
    }
    roadTex = canvasTex(rc);
    roadTex.wrapS = THREE.RepeatWrapping;
    roadTex.wrapT = THREE.RepeatWrapping;
    roadTex.repeat.set(1, 180 / 13);
    roadTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 180),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.42, metalness: 0.25 })
    );
    road.rotation.x = -Math.PI / 2;
    road.position.z = -65;
    road.receiveShadow = true;
    threeScene.add(road);

    const wc = document.createElement('canvas');
    wc.width = 256;
    wc.height = 256;
    const wx = wc.getContext('2d');
    wx.fillStyle = '#2a3566';
    wx.fillRect(0, 0, 256, 256);
    wx.strokeStyle = 'rgba(255,255,255,0.14)';
    wx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 128) {
      wx.beginPath(); wx.moveTo(i, 0); wx.lineTo(i, 256); wx.stroke();
      wx.beginPath(); wx.moveTo(0, i); wx.lineTo(256, i); wx.stroke();
    }
    walkTex = canvasTex(wc);
    walkTex.wrapS = THREE.RepeatWrapping;
    walkTex.wrapT = THREE.RepeatWrapping;
    walkTex.repeat.set(4, 180 / 2.35);
    const walkMat = new THREE.MeshStandardMaterial({ map: walkTex, roughness: 0.8 });
    for (const sx of [-9.5, 9.5]) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 180), walkMat);
      sw.rotation.x = -Math.PI / 2;
      sw.position.set(sx, 0.03, -65);
      sw.receiveShadow = true;
      threeScene.add(sw);
    }
    const curbMat = mat(0xffc857, { emissive: 0xff9a00, emissiveIntensity: 0.55, metalness: 0.3 });
    for (const cx of [-4.85, 4.85]) {
      threeScene.add(mk('Box', [0.24, 0.18, 180], curbMat, cx, 0.09, -65));
    }

    // Thành phố & nhà thờ
    for (let i = 0; i < 5; i++) {
      const ch = createCityChunk();
      ch.position.z = -i * 36 + 20;
      ch.userData.len = 180;
      threeScene.add(ch);
      cityChunks.push(ch);
    }
    threeScene.add(createChurch());

    refreshPortraitTextures();

    // Vật trang trí 2 bên đường
    let idx = 0;
    for (let z = 0; z > -120; z -= 12) {
      for (const side of [-1, 1]) {
        const grp = new THREE.Group();
        const tree = createTree();
        tree.scale.setScalar(0.95);
        grp.add(tree, createLamp(side));
        if (side < 0 && Math.round(-z / 12) % 2 === 0) grp.add(createGarland(10.8));
        const person = create3DPerson(idx);
        person.position.set(side * -0.9, 0, -2.5);
        person.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        if (!IS_MOBILE) shadowAll(person);
        grp.add(person);
        const tex = portraitTextures[idx % portraitTextures.length];
        const board = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.2), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
        const frame = mk('Box', [2.05, 2.4, 0.08], mat(0xffd452, { metalness: 0.8, roughness: 0.3, emissive: 0x6b4a00, emissiveIntensity: 0.5 }));
        const holder = new THREE.Group();
        holder.position.set(side * 0.4, 2.25, -4.8);
        holder.rotation.y = side > 0 ? -0.32 : 0.32;
        frame.position.z = -0.06;
        board.position.z = 0.0;
        holder.add(frame, board);
        const post = mk('Cylinder', [0.05, 0.05, 2.2, 6], mat(0x45537d), side * 0.4, 1.1, -4.9);
        grp.add(holder, post);
        grp.position.set(side * 6.5, 0, z);
        grp.userData = { person, board, tree, phase: idx };
        threeScene.add(grp);
        roadsideObjects.push(grp);
        idx += 1;
      }
    }

    // Hạt
    fx = makeParticles(1800, true);
    threeScene.add(fx.points);
    const SN = IS_MOBILE ? 350 : 650;
    snow = makeParticles(SN, false);
    snow.n = SN;
    for (let i = 0; i < SN; i++) {
      snow.pos[i * 3] = (Math.random() - 0.5) * 34;
      snow.pos[i * 3 + 1] = Math.random() * 16;
      snow.pos[i * 3 + 2] = -45 + Math.random() * 55;
      snow.col[i * 3] = 0.92; snow.col[i * 3 + 1] = 0.96; snow.col[i * 3 + 2] = 1;
      snow.size[i] = 0.07 + Math.random() * 0.11;
      snow.alpha[i] = 0.55 + Math.random() * 0.4;
      snow.life[i] = Math.random() * 6;
    }
    threeScene.add(snow.points);

    sleigh = buildSleigh();
    threeScene.add(sleigh.group);

    playerGroup = buildSanta();
    threeScene.add(playerGroup);
    moonLight.target = playerGroup;
  }

  // ======================================================================
  //  GAMEPLAY
  // ======================================================================
  function showMsg(txt) {
    msgEl.textContent = txt;
    msgEl.style.opacity = 1;
    clearTimeout(G.msgT);
    G.msgT = setTimeout(() => {
      msgEl.style.opacity = 0;
    }, 1000);
  }

  function updateHud() {
    scoreEl.textContent = `🎁 ${G.score}/${GOAL}`;
    barFill.style.width = `${Math.min(100, (G.score / GOAL) * 100)}%`;
    livesEl.textContent = '❤️'.repeat(Math.max(0, G.lives)) + '🖤'.repeat(Math.max(0, 3 - G.lives));
  }

  function updateExtraHud() {
    const kmh = `🛵 ${Math.round((G.running ? G.speed : 9) * (G.turbo > 0 ? 1.45 : 1) * 2.6)} km/h`;
    if (kmh !== G.lastSpeedTxt) {
      G.lastSpeedTxt = kmh;
      speedEl.textContent = kmh;
    }
    const chips = [];
    if (G.turbo > 0) chips.push(['⚡ Turbo', G.turbo / 3.5]);
    if (G.magnet > 0) chips.push(['🧲 Nam châm', G.magnet / 7]);
    if (G.shield > 0) chips.push(['🛡️ Khiên', Math.min(1, G.shield / 10)]);
    if (G.rush > 0) chips.push(['🛵 x2 Quà', G.rush / 8]);
    if (G.teaTime > 0) chips.push(['🧋 Mưa trà', G.teaTime / 8]);
    const key = chips.map((c) => `${c[0]}${Math.round(c[1] * 20)}`).join('|');
    if (key !== G.lastPwKey) {
      G.lastPwKey = key;
      powerEl.innerHTML = chips.map(([n, f]) => `<div class="sg-pw">${n}<i style="width:${Math.round(clamp(f, 0, 1) * 100)}%"></i></div>`).join('');
    }
    speedLinesEl.classList.toggle('on', G.turbo > 0);
    if (G.combo >= 3 && G.running) {
      comboEl.textContent = `x${G.combo} COMBO 🔥`;
      comboEl.classList.add('on');
    } else {
      comboEl.classList.remove('on');
    }
  }

  function addItem(kind, lane, z, extra) {
    let mesh;
    let hw = 0.7;
    let hd = 0.7;
    if (kind === 'gift') mesh = makeGift(false);
    else if (kind === 'gold') { mesh = makeGift(true); hw = 0.9; }
    else if (kind === 'tea') mesh = makeTea();
    else if (kind === 'power') {
      mesh = makePower(extra);
      hw = 0.9;
    } else {
      mesh = makeObstacle(extra);
      hw = mesh.userData.hw;
      hd = mesh.userData.hd;
    }
    const baseY = mesh.position.y;
    if (kind !== 'power') addBlob(mesh, kind === 'obst' ? hw * 2.6 : 1.9, kind === 'obst' ? hd * 2.4 : 1.9, 0.05 - baseY);
    mesh.position.set(LANE_X[lane], baseY, z);
    threeScene.add(mesh);
    gameItems.push({ kind, power: kind === 'power' ? extra : null, lane, x: LANE_X[lane], mesh, baseY, hw, hd, seed: Math.random() * 6 });
  }

  const OBST = ['bus', 'cargo', 'cone', 'barrier', 'cart'];
  function giftKind() {
    const r = Math.random();
    if (G.teaTime > 0 && r < 0.5) return 'tea';
    return r < 0.1 ? 'gold' : r < 0.26 ? 'tea' : 'gift';
  }
  const freeLane = (taken) => {
    const left = [0, 1, 2].filter((l) => !taken.includes(l));
    return pick(left);
  };

  // Chế độ dễ tự bật sau lần thua đầu tiên (5 mạng, tốc độ x0.82)
  function easyOn() {
    return G.fails >= 1;
  }

  function spawnPattern() {
    const z0 = -96;
    const prog = G.score / GOAL;
    const heavy = G.rush > 0 ? 0.25 : 0;
    const roll = Math.random() - heavy;
    G.sinceP += 1;
    let len = 14;
    if (G.sinceP >= 4 && Math.random() < 0.55) {
      G.sinceP = 0;
      const lane = Math.floor(Math.random() * 3);
      addItem('power', lane, z0, pick(['magnet', 'shield', 'turbo']));
      len = 10;
    } else if (roll < 0.3) {
      const lane = Math.floor(Math.random() * 3);
      const n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) addItem(giftKind(), lane, z0 - i * 5.4);
      if (Math.random() < 0.6) addItem('obst', freeLane([lane]), z0 - 5, pick(OBST));
      len = n * 5.4 + 8;
    } else if (roll < 0.58) {
      const gl = Math.floor(Math.random() * 3);
      const others = [0, 1, 2].filter((l) => l !== gl);
      others.forEach((l) => {
        if (Math.random() < 0.9 || prog > 0.5) addItem('obst', l, z0, pick(OBST));
      });
      addItem(giftKind(), gl, z0);
      addItem(giftKind(), gl, z0 - 5);
      len = 16;
    } else if (roll < 0.78) {
      let lane = Math.floor(Math.random() * 3);
      for (let i = 0; i < 5; i++) {
        addItem(giftKind(), lane, z0 - i * 6);
        lane = clamp(lane + pick([-1, 1]), 0, 2);
      }
      len = 36;
    } else {
      const lane = Math.floor(Math.random() * 3);
      addItem(Math.random() < 0.5 ? 'gold' : 'tea', lane, z0);
      addItem('obst', freeLane([lane]), z0 - 3, pick(OBST));
      len = 15;
    }
    // thêm một hàng xe giữa hai đợt: dễ thỉnh thoảng, thường hay gặp, khó luôn có (đôi khi chắn 2 làn)
    const mode = window.__noelMode ?? 1;
    const gap = [20, 20, 18][mode];
    if (Math.random() < [0.4, 0.75, 1][mode]) {
      const lane = Math.floor(Math.random() * 3);
      const z = z0 - len - gap / 2;
      addItem('obst', lane, z, pick(OBST));
      if (mode === 2 && Math.random() < 0.35) addItem('obst', (lane + 1) % 3, z, pick(OBST));
    }
    G.nextAt = G.dist + len + gap;
  }

  function addScore(pts, text) {
    G.score = Math.min(GOAL, G.score + pts);
    if (text) showMsg(text);
    updateHud();
    if (G.score >= GOAL) finish(true);
  }

  function collect(it) {
    if (it.kind === 'power') {
      const p = it.power;
      if (p === 'magnet') G.magnet = 7;
      if (p === 'shield') G.shield = 10;
      if (p === 'turbo') { G.turbo = 3.5; G.invuln = Math.max(G.invuln, 3.6); }
      spawnBurst(G.px, 1.4, 0, POWER[p].color, 30);
      showMsg(`${POWER[p].name}! ${POWER[p].emoji}`);
      chime([520, 780, 1040], 70);
      return;
    }
    G.combo += 1;
    const base = it.kind === 'gold' ? 3 : it.kind === 'tea' ? 2 : 1;
    const pts = base * G.mult;
    spawnBurst(G.px, 1.2, 0, it.kind === 'gold' ? 0xffd452 : it.kind === 'tea' ? 0xff9fb8 : 0xffe066, it.kind === 'gold' ? 38 : 22);
    let text = it.kind === 'gold' ? `+${pts} Quà VÀNG! ✨` : it.kind === 'tea' ? `+${pts} Trà sữa Sài Gòn! 🧋` : G.combo >= 3 ? `+${pts} Quà! Combo x${G.combo} 🔥` : `+${pts} Quà Noel! 🎁`;
    blip(720 + Math.min(G.combo * 40, 320), 0.14);
    if (G.combo % 5 === 0) {
      text = `COMBO x${G.combo}! +1 thưởng 🔥`;
      G.score = Math.min(GOAL, G.score + 1);
      chime([660, 880, 1320], 60);
    }
    addScore(pts, text);
  }

  function hitObstacle(it) {
    if (G.turbo > 0) {
      spawnBurst(it.x, 1.2, it.mesh.position.z, 0xffa447, 30);
      showMsg('Húc bay! 💥');
      blip(200, 0.2, 'square', 0.05);
      threeScene.remove(it.mesh);
      return true;
    }
    if (G.invuln > 0) return false;
    if (G.shield > 0) {
      G.shield = 0;
      G.invuln = 1.0;
      spawnBurst(G.px, 1.2, 0, 0x66e0ff, 30);
      showMsg('Khiên đỡ giúp! 🛡️');
      blip(380, 0.2, 'sine');
      return false;
    }
    G.lives -= 1;
    G.combo = 0;
    G.invuln = 1.5;
    G.shake = 0.4;
    retrigger(hitEl, 'on');
    spawnBurst(G.px, 1.0, 0, 0xff4d6d, 34);
    showMsg('Ối! Né xe thôi Santa ơi! 🚌');
    blip(150, 0.25, 'sawtooth');
    updateHud();
    if (G.lives <= 0) finish(false);
    return false;
  }

  // ---------- Sự kiện ngẫu nhiên trong lúc chạy ----------
  function dropGoldLine(lane, n = 5) {
    for (let i = 0; i < n; i++) addItem('gold', lane, -60 - i * 5);
  }
  const GAME_EVENTS = [
    { title: 'Bão tuyết bông gòn ❄️', desc: 'Tuyết rơi dày, có hàng quà vàng giữa đường!', run() { G.snowBoost = 8; dropGoldLine(Math.floor(Math.random() * 3), 4); } },
    { title: 'Giờ cao điểm Sài Gòn 🛵', desc: 'Xe đông hơn nhưng quà nhận gấp đôi trong 8 giây!', run() { G.rush = 8; G.mult = 2; } },
    { title: 'Pháo hoa Nguyễn Huệ 🎆', desc: 'Ngước lên xem pháo hoa — nam châm đang chờ phía trước!', run() { G.fw = 5; addItem('power', Math.floor(Math.random() * 3), -70, 'magnet'); } },
    { title: 'Xe tuần lộc bay ngang! 🦌', desc: 'Santa thật thả quà vàng xuống đường kìa!', run() { sleigh.active = true; sleigh.x = -90; sleigh.dropped = false; sleigh.group.visible = true; } },
    { title: 'Lễ hội đèn lồng 🏮', desc: 'Đèn lồng bay lên trời, tặng bạn 1 món quà!', run() { G.lantern = 6; addScore(1, '🏮 +1 quà từ đèn lồng!'); } },
    { title: 'Chuông Nhà thờ Đức Bà 🔔', desc: 'Chuông ngân vang, một chiếc khiên đang tới!', run() { addItem('power', Math.floor(Math.random() * 3), -70, 'shield'); chime([523, 659, 784, 1046], 140); } },
    { title: 'Giờ trà sữa 🧋', desc: 'Trà sữa rơi khắp phố trong 8 giây!', run() { G.teaTime = 8; } },
    { title: 'Selfie cùng Santa 📸', desc: 'Tách! Một món quà vì nụ cười tươi!', run() { retrigger(flashEl, 'on'); blip(1200, 0.08, 'square', 0.04); addScore(1, '📸 +1 quà selfie!'); } },
  ];
  function runGameEvent() {
    const ev = GAME_EVENTS[G.evIdx % GAME_EVENTS.length];
    G.evIdx += 1;
    showBanner(ev.title, ev.desc);
    ev.run();
  }

  // ---------- Bắt đầu / kết thúc ----------
  let countIv = null;
  function clearGameEntities() {
    for (const it of gameItems) threeScene.remove(it.mesh);
    gameItems = [];
    if (fx) {
      fx.life.fill(0);
      fx.alpha.fill(0);
      fx.size.fill(0);
    }
    if (sleigh) {
      sleigh.active = false;
      sleigh.group.visible = false;
    }
  }

  function startRound() {
    clearInterval(countIv);
    endEl.classList.remove('show');
    clearGameEntities();
    refreshPortraitTextures();
    roadsideObjects.forEach((grp, idx) => {
      grp.userData.board.material.map = portraitTextures[idx % portraitTextures.length];
      grp.userData.board.material.needsUpdate = true;
    });
    Object.assign(G, {
      lane: 1, px: 0, score: 0, lives: easyOn() || window.__noelMode === 0 ? 5 : 3, combo: 0, speed: 20, dist: 0, nextAt: 6, sinceP: 0, invuln: 0, shake: 0,
      running: false, magnet: 0, shield: 0, turbo: 0, mult: 1, rush: 0, snowBoost: 0, teaTime: 0, fw: 0, lantern: 0,
      evTimer: 9, evIdx: Math.floor(Math.random() * GAME_EVENTS.length), crash: 0, celebrate: 0, lastPwKey: '~',
    });
    if (playerGroup) {
      playerGroup.position.set(0, 0, 0);
      playerGroup.rotation.set(0, 0, 0);
      playerGroup.visible = true;
    }
    bannerEl.classList.remove('on');
    updateHud();
    let n = 3;
    countEl.textContent = n;
    countEl.style.display = 'grid';
    countIv = setInterval(() => {
      n -= 1;
      if (n > 0) {
        countEl.textContent = n;
        blip(520, 0.1);
      } else {
        clearInterval(countIv);
        countEl.style.display = 'none';
        G.running = true;
        blip(920, 0.22);
        showBanner('Santa giao quà Sài Gòn! 🎅', 'Vuốt trái/phải để đổi làn · nhặt quà, né xe · gom đủ 18 món', 2800);
      }
    }, 620);
  }

  let endTimer = 0;

  function finish(win) {
    G.running = false;
    G.turbo = 0;
    if (win) {
      G.celebrate = 6;
      chime([523, 659, 784, 1046, 1318], 110);
      endTitle.textContent = 'Xuất sắc! Giao đủ 18 món quà 🎉';
      endDesc.textContent = 'Quà Noel đã trao tận tay mọi người rồi! Giờ qua thổi nến sinh nhật tuổi 18 của Vượng thôi!';
      btnBday.hidden = false;
      btnSkip.hidden = true;
      btnAgain.textContent = 'Chơi lại 3D';
      if (typeof onWin === 'function') onWin();
    } else {
      G.fails += 1;
      G.crash = 0.9;
      endTitle.textContent = 'Santa va phải xe rồi 😵';
      endDesc.textContent = `Bạn giao được ${G.score}/${GOAL} món quà. Ván sau sẽ dễ hơn: 5 mạng, xe chạy chậm lại. Thử lại hoặc qua ván tiếp theo nhé!`;
      btnBday.hidden = false;
      btnSkip.hidden = true;
      btnAgain.textContent = 'Chơi lại 3D';
    }
    clearTimeout(endTimer);
    endTimer = setTimeout(() => endEl.classList.add('show'), win ? 900 : 600);
  }

  function moveLane(dir) {
    if (!G.running) return;
    const next = clamp(G.lane + dir, 0, 2);
    if (next !== G.lane) {
      G.lane = next;
      blip(400, 0.06);
    }
  }

  function adaptQuality(dt) {
    G.fpsAcc += dt;
    G.fpsN += 1;
    G.fpsT += dt;
    if (G.fpsT < 2.5) return;
    const fps = G.fpsN / G.fpsAcc;
    G.fpsAcc = 0;
    G.fpsN = 0;
    G.fpsT = 0;
    if (fps < 38 && curPR > 0.9) {
      curPR = Math.max(0.85, curPR - 0.25);
      renderer.setPixelRatio(curPR);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    } else if (fps < 30 && G.shadowsOn) {
      G.shadowsOn = false;
      moonLight.castShadow = false;
    }
  }

  function updateScale() {
    uScale = renderer.domElement.height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    fx.mat.uniforms.uScale.value = uScale;
    snow.mat.uniforms.uScale.value = uScale;
    stars.mat.uniforms.uScale.value = uScale;
  }

  // ---------- Vòng lặp ----------
  function loop(ms) {
    if (!G.on) return;
    G.raf = requestAnimationFrame(loop);
    if (!G.lastT) G.lastT = ms;
    const dt = Math.max(0.001, Math.min(0.05, (ms - G.lastT) / 1000));
    G.lastT = ms;
    const t = ms / 1000;
    adaptQuality(dt);

    // thời gian hiệu ứng
    for (const k of ['magnet', 'shield', 'turbo', 'rush', 'snowBoost', 'teaTime', 'fw', 'lantern', 'celebrate']) {
      if (G[k] > 0) G[k] = Math.max(0, G[k] - dt);
    }
    if (G.rush <= 0 && G.mult !== 1) G.mult = 1;

    const turbo = G.turbo > 0;
    const baseSpeed = G.running ? G.speed * (G.rush > 0 ? 1.1 : 1) * (turbo ? 1.45 : 1) : 9;
    const moveDist = baseSpeed * dt;
    G.dist += G.running ? moveDist : 0;

    // Xe & người chơi
    const targetX = LANE_X[G.lane];
    const prevX = G.px;
    G.px += (targetX - G.px) * Math.min(1, dt * 13);
    const lean = (targetX - prevX) * 0.14;
    playerGroup.position.x = G.px;
    playerGroup.position.y = Math.sin(t * 14) * 0.025;
    playerGroup.rotation.z = -lean;
    playerGroup.rotation.y = -lean * 0.5;
    if (G.crash > 0) {
      G.crash = Math.max(0, G.crash - dt);
      playerGroup.rotation.y += dt * 9;
      playerGroup.position.y += Math.sin((G.crash / 0.9) * Math.PI) * 0.8;
    }
    rig.wheelF.rotation.x -= baseSpeed * dt * 0.85;
    rig.wheelB.rotation.x -= baseSpeed * dt * 0.85;
    rig.pom.position.x = rig.pomX + Math.sin(t * 9) * 0.06;
    rig.pom.position.y = rig.pomY + Math.abs(Math.sin(t * 14)) * 0.03;
    rig.rider.rotation.x = turbo ? -0.1 : 0;
    rig.neck.rotation.z = Math.sin(t * 2.6) * 0.05;
    rig.neck.rotation.x = Math.sin(t * 14) * 0.018 - (turbo ? 0.08 : 0);
    for (let i = 0; i < rig.scarf.length; i++) {
      const s = rig.scarf[i];
      const w = Math.sin(t * 13 - i * 0.8);
      s.m.rotation.x = w * 0.28 - 0.05 * i;
      s.m.position.y = s.y + w * 0.035;
    }
    for (let i = 0; i < rig.bulbs.length; i++) rig.bulbs[i].s.scale.setScalar(0.3 + 0.14 * Math.sin(t * 5 + i * 0.7));
    shieldMesh.visible = G.shield > 0;
    if (G.shield > 0) shieldMesh.scale.setScalar(1 + Math.sin(t * 6) * 0.03);
    playerGroup.visible = G.invuln <= 0 || turbo || Math.floor(t * 14) % 2 === 0;

    // khí thải / tia lửa turbo
    if (G.running || G.celebrate > 0) {
      fx.emit(G.px + rand(-0.1, 0.1), 0.5, 1.5, rand(-0.3, 0.3), rand(0.2, 0.8), baseSpeed * 0.7, turbo ? [1, 0.6, 0.2] : [0.8, 0.85, 1], 0.5, turbo ? 0.7 : 0.35, 0.05);
      if (turbo) {
        fx.emit(G.px + rand(-0.3, 0.3), rand(0.4, 1.8), 1.2, 0, 0, baseSpeed * 0.9, [0.5, 0.9, 1], 0.45, 0.35, 0.02);
      }
    }

    // bụi vàng bay nhẹ trong không khí (hạt bụi chạm ánh đèn)
    if (Math.random() < 0.55) {
      fx.emit(rand(-9, 9), rand(0.6, 7), rand(-34, 4), rand(-0.2, 0.2), rand(0.05, 0.3), baseSpeed * 0.85, [1, 0.86, 0.55], 3, 0.12, 0.06);
    }

    // Cuộn đường, vỉa hè, thành phố
    roadTex.offset.y += moveDist / 13;
    walkTex.offset.y += moveDist / 2.35;
    for (const ch of cityChunks) {
      ch.position.z += moveDist;
      if (ch.position.z > 40) ch.position.z -= ch.userData.len;
    }
    const pulse = 0.3 + Math.sin(t * 5) * 0.05;
    bulbMat.size = pulse;
    for (const grp of roadsideObjects) {
      grp.position.z += moveDist;
      if (grp.position.z > 12) grp.position.z -= 120;
      const ud = grp.userData;
      const pd = ud.person.userData;
      const ph = t * 6 + pd.phase;
      pd.arm.rotation.z = -0.6 - Math.abs(Math.sin(ph)) * 0.9;
      pd.arm.rotation.x = Math.sin(ph * 0.5) * 0.15;
      pd.arm2.rotation.z = 0.35 + Math.sin(ph * 0.8) * 0.12;
      pd.head.rotation.z = Math.sin(t * 2.4 + pd.phase) * 0.09;
      pd.head.rotation.y = Math.sin(t * 1.7 + pd.phase) * 0.25;
      if (pd.tail) pd.tail.rotation.x = 0.25 + Math.sin(t * 5 + pd.phase) * 0.2;
      ud.person.position.y = Math.abs(Math.sin(ph)) * 0.06;
      if (ud.tree.userData.star) ud.tree.userData.star.rotation.y = t * 1.5 + ud.phase;
      ud.tree.rotation.z = Math.sin(t * 0.9 + ud.phase) * 0.004;
    }

    // Sao, cực quang
    auroraMat.uniforms.uTime.value = t;
    shootT -= dt;
    if (shootT <= 0) { shootT = 2.5 + Math.random() * 3.5; shooters.push({ x: rand(-20, 45), y: rand(34, 58), z: rand(-130, -100), vx: -rand(55, 80), vy: -rand(14, 24), l: 0 }); }
    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i]; sh.l += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
      fx.emit(sh.x, sh.y, sh.z, 0, 0, 0, [0.9, 0.97, 1], 0.7, 1.8, 0.1, 0);
      fx.emit(sh.x, sh.y, sh.z, 0, 0, 0, [0.5, 0.8, 1], 0.45, 3.2, 0.3, 0);
      if (sh.l > 1.2) shooters.splice(i, 1);
    }
    bokehT -= dt;
    if (bokehT <= 0) { // đốm sáng bokeh ấm trôi chậm ở hai bên đường
      bokehT = 0.7 + Math.random() * 0.5;
      const sd = Math.random() < 0.5 ? -1 : 1;
      fx.emit(sd * rand(12, 30), rand(0.5, 4), rand(-70, -30), 0, rand(0.8, 1.6), 0, Math.random() < 0.6 ? [1, 0.7, 0.35] : [0.6, 0.8, 1], 6, 2.2, 2.6, 0);
    }
    for (let i = 0; i < stars.max; i++) {
      stars.alpha[i] = 0.55 + 0.45 * Math.sin(t * 1.6 + stars.starBase[i]);
    }
    stars.geo.attributes.aAlpha.needsUpdate = true;
    stars.geo.attributes.aSize.needsUpdate = true;
    stars.geo.attributes.position.needsUpdate = true;
    stars.geo.attributes.aColor.needsUpdate = true;

    // Tuyết
    const snowN = Math.floor(snow.n * (G.snowBoost > 0 ? 1 : 0.55));
    for (let i = 0; i < snow.n; i++) {
      if (i >= snowN) {
        snow.alpha[i] = 0;
        continue;
      }
      if (snow.alpha[i] === 0) snow.alpha[i] = 0.7;
      snow.pos[i * 3 + 1] -= (1.2 + snow.size[i] * 8) * dt * (G.snowBoost > 0 ? 1.8 : 1);
      snow.pos[i * 3] += Math.sin(t * 0.8 + snow.life[i]) * 0.6 * dt;
      snow.pos[i * 3 + 2] += moveDist * 0.85;
      if (snow.pos[i * 3 + 1] < 0) {
        snow.pos[i * 3 + 1] = 15;
        snow.pos[i * 3] = (Math.random() - 0.5) * 34;
      }
      if (snow.pos[i * 3 + 2] > 12) snow.pos[i * 3 + 2] -= 55;
    }
    snow.geo.attributes.position.needsUpdate = true;
    snow.geo.attributes.aAlpha.needsUpdate = true;
    snow.geo.attributes.aSize.needsUpdate = true;
    snow.geo.attributes.aColor.needsUpdate = true;

    // Sự kiện trong game
    if (G.running) {
      G.evTimer -= dt;
      if (G.evTimer <= 0 && G.score < GOAL - 2) {
        G.evTimer = 11 + Math.random() * 4;
        runGameEvent();
      }
      const prog = G.score / GOAL;
      G.speed = ([17, 21, 26][window.__noelMode ?? 1] + prog * [8, 11, 16][window.__noelMode ?? 1]) * (easyOn() ? 0.82 : 1);
      if (G.dist >= G.nextAt) spawnPattern();
      G.invuln = Math.max(0, G.invuln - dt);
      G.shake = Math.max(0, G.shake - dt);
    }
    if (G.fw > 0 || G.celebrate > 0) {
      G.fwT -= dt;
      if (G.fwT <= 0) {
        G.fwT = G.celebrate > 0 ? 0.35 : 0.55;
        spawnFirework(rand(-26, 26), rand(20, 36), rand(-90, -60));
      }
    }
    if (G.lantern > 0) {
      G.lanternT -= dt;
      if (G.lanternT <= 0) {
        G.lanternT = 0.12;
        const side = Math.random() < 0.5 ? -1 : 1;
        fx.emit(side * rand(6, 12), 0.5, rand(-20, 4), 0, rand(2.4, 3.4), 0, [1, 0.62, 0.25], 3.4, 1.4, 1.0);
      }
    }
    if (sleigh.active) {
      sleigh.x += dt * 40;
      sleigh.group.position.set(sleigh.x, 22 + Math.sin(t * 2) * 1.2, -55);
      if (sleigh.group.userData.animate) sleigh.group.userData.animate(t);
      fx.emit(sleigh.x - 5, 22, -55, rand(-1, 1), rand(-1, 1), 0, [1, 0.85, 0.4], 1.0, 1.0, 0.1, 2);
      if (!sleigh.dropped && sleigh.x > -10) {
        sleigh.dropped = true;
        dropGoldLine(Math.floor(Math.random() * 3), 3);
        blip(880, 0.25, 'sine');
      }
      if (sleigh.x > 95) {
        sleigh.active = false;
        sleigh.group.visible = false;
      }
    }

    // Vật phẩm
    for (let i = gameItems.length - 1; i >= 0; i--) {
      const it = gameItems[i];
      const m = it.mesh;
      const sp = G.running ? G.speed * (G.rush > 0 ? 1.1 : 1) * (turbo ? 1.45 : 1) : 9;
      m.position.z += sp * dt;
      if (it.kind === 'obst') {
        if (m.userData.lamp) m.userData.lamp.visible = Math.floor(t * 4 + it.seed) % 2 === 0;
      } else {
        if (G.magnet > 0 && it.kind !== 'power' && m.position.z > -26 && m.position.z < 2 && Math.abs(it.x - G.px) < 3.4) {
          it.x += (G.px - it.x) * Math.min(1, dt * 7);
          m.position.x = it.x;
        }
        m.rotation.y += dt * (it.kind === 'gold' ? 4 : 2.5);
        m.position.y = it.baseY + Math.sin(t * 3 + it.seed) * 0.14;
        if (m.userData.ring) m.userData.ring.rotation.z += dt * 3;
        if (it.kind === 'gold' && Math.random() < 0.15) {
          fx.emit(m.position.x + rand(-0.5, 0.5), m.position.y + rand(-0.4, 0.8), m.position.z, 0, rand(0.5, 1.5), 0, [1, 0.85, 0.3], 0.6, 0.3, 0.05);
        }
      }
      if (G.running && Math.abs(m.position.z) < it.hd + 0.85 && Math.abs(it.x - G.px) < it.hw + 0.5) {
        if (it.kind === 'obstacle' || it.kind === 'obst') {
          if (hitObstacle(it)) gameItems.splice(i, 1);
        } else {
          collect(it);
          threeScene.remove(m);
          gameItems.splice(i, 1);
        }
        continue;
      }
      if (m.position.z > 12) {
        threeScene.remove(m);
        gameItems.splice(i, 1);
      }
    }

    // Camera động
    const fovTarget = 62 + (turbo ? 12 : 0) + (baseSpeed - 20) * 0.22;
    G.fovCur = lerp(G.fovCur, fovTarget, Math.min(1, dt * 4));
    if (Math.abs(camera.fov - G.fovCur) > 0.05) {
      camera.fov = G.fovCur;
      camera.updateProjectionMatrix();
    }
    const sh = G.shake > 0 ? G.shake : 0;
    camera.position.x = G.px * 0.3 + (sh ? rand(-0.22, 0.22) * sh * 3 : 0);
    camera.position.y = 4.3 + (sh ? rand(-0.15, 0.15) * sh * 3 : 0) + (turbo ? -0.25 : 0);
    camera.position.z = 8.4 - (turbo ? 0.6 : 0);
    camera.lookAt(G.px * 0.2, 1.4, -12);
    camera.rotation.z += -(targetX - G.px) * 0.012;

    // Ánh sáng theo người chơi
    moonLight.position.set(G.px - 8, 18, 10);

    updateScale();
    fx.update(dt);
    updateExtraHud();
    renderer.render(threeScene, camera);
  }

  // ---------- Điều khiển ----------
  let swipe = null;
  overlay.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    swipe = { x: e.clientX, done: false };
  });
  overlay.addEventListener('pointermove', (e) => {
    if (swipe && !swipe.done && Math.abs(e.clientX - swipe.x) > 36) {
      moveLane(e.clientX > swipe.x ? 1 : -1);
      swipe.done = true;
    }
  });
  overlay.addEventListener('pointerup', (e) => {
    if (swipe && !swipe.done && !e.target.closest('button')) {
      moveLane(e.clientX > window.innerWidth / 2 ? 1 : -1);
    }
    swipe = null;
  });
  window.addEventListener('keydown', (e) => {
    if (!G.on) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveLane(-1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveLane(1);
  });
  window.addEventListener('resize', () => {
    if (G.on && renderer && camera) {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    }
  });

  function close() {
    clearInterval(countIv);
    clearTimeout(endTimer);
    clearTimeout(bannerTimer);
    clearTimeout(G.msgT);
    G.on = false;
    G.running = false;
    cancelAnimationFrame(G.raf);
    // Giải phóng vật phẩm + texture chân dung (tạo lại khi mở ván mới)
    try {
      clearGameEntities();
      portraitTextures.forEach((t) => t.dispose && t.dispose());
      portraitTextures = [];
    } catch (e) { /* bỏ qua */ }
    endEl.classList.remove('show');
    overlay.classList.add('hidden');
  }

  closeBtn.addEventListener('click', close);
  btnAgain.addEventListener('click', startRound);
  btnBday.addEventListener('click', () => {
    close();
    if (typeof onGoBirthday === 'function') onGoBirthday();
  });
  btnSkip.addEventListener('click', () => {
    close();
    if (typeof onGoBirthday === 'function') onGoBirthday();
  });

  return {
    open() {
      overlay.classList.remove('hidden');
      buildWorld();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      G.on = true;
      startRound();
      G.lastT = 0;
      cancelAnimationFrame(G.raf);
      G.raf = requestAnimationFrame(loop);
    },
    close,
  };
}
