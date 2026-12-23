// Màn khóa "Phong ấn đêm Giáng Sinh". API giữ nguyên: pulse(n) / unlock() / stop()
const TAU = Math.PI * 2;
const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
const S = '#lock-screen';

const CSS = `
${S}{background:radial-gradient(ellipse at 50% 38%,#2a1458 0%,#0d0a2a 48%,#03020c 100%)}
${S} .lock-aurora{background:conic-gradient(from 0deg at 50% 40%,transparent,#35e0c433,transparent 30%,#8a4dff44,transparent 65%,#ff4fa822,transparent);filter:blur(30px);animation:mySpin 24s linear infinite}
${S} .sky-moon-wrap,${S} .snow-landscape,${S} .fairy-lights,${S} .vn-day-pill,${S} .gift-box,${S} .gift-light-beam{display:none}
${S} .lock-content,${S} .lock-content button{font-family:'Cormorant Garamond',Georgia,serif}
${S} .lock-title{font-family:inherit;font-size:clamp(2rem,9vw,3rem);line-height:1.05;background:linear-gradient(100deg,#d9b56a 20%,#fff6d5 40%,#b98cff 55%,#d9b56a 75%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px #a56bff99);animation:myShine 6s linear infinite}
${S} .lock-subtitle{color:#cdbdf5;font-style:italic;font-size:1.05rem}
${S} .gift-stage{height:clamp(130px,24vh,220px)}
.my-seal{position:absolute;left:50%;top:50%;height:100%;aspect-ratio:1;transform:translate(-50%,-50%);transition:transform 1s,filter 1s}
.my-seal svg{width:100%;height:100%;overflow:visible}
.my-seal g{transform-origin:100px 100px;animation:mySpin 30s linear infinite}
.my-seal g.rev{animation-direction:reverse;animation-duration:18s}
.my-orb{position:absolute;inset:29%;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff,#b9a0ff 18%,#4b23a8 55%,#12062e);box-shadow:0 0 30px 8px #8a4dffaa,inset 0 0 22px #5ff3ff88;animation:myBreathe 3s ease-in-out infinite;display:grid;place-items:center;font-size:2rem;color:#ffe9ab}
.gift-stage.shaking .my-seal{animation:myShake .12s linear infinite}
.gift-stage.opening .my-seal{transform:translate(-50%,-50%) scale(1.35);filter:brightness(1.8)}
${S} .passcode-card{background:linear-gradient(160deg,#1c1242cc,#09061ccc);border:1px solid #d9b56a66;border-radius:120px 120px 24px 24px;box-shadow:0 0 34px #7b3fe455,inset 0 0 30px #7b3fe433;backdrop-filter:blur(10px)}
${S} .pass-label{color:#f4dfa6;font-size:1.25rem}
${S} .pass-subhint{color:#b7a9dc}
${S} .pass-stars .star{color:#3b2d6b;transition:.3s}
${S} .pass-stars .star.filled{color:#ffe9ab;text-shadow:0 0 10px #ffd36b,0 0 24px #a56bff;transform:scale(1.35) rotate(72deg)}
${S} .ornament-btn{background:radial-gradient(circle at 50% 30%,#3a2680,#110a2e 70%);border:1px solid #d9b56a99;color:#f8e7b4;box-shadow:0 0 10px #8a4dff55,inset 0 0 12px #8a4dff66;transition:transform .15s,box-shadow .25s}
${S} .ornament-btn::after,${S} .orn-cap{display:none}
${S} .ornament-btn:hover,${S} .ornament-btn:focus-visible{box-shadow:0 0 22px #5ff3ffaa,inset 0 0 16px #5ff3ff66}
${S} .ornament-btn:active{transform:scale(.88);box-shadow:0 0 34px #ffd36b,inset 0 0 20px #ffd36b}
${S} .orn-num{color:inherit;font-size:1.5rem;text-shadow:0 0 8px #ffd36b}
${S} .gate-enter{background:linear-gradient(90deg,#4b23a8,#8a4dff,#4b23a8);border:1px solid #ffe9ab;color:#fff6d5;box-shadow:0 0 30px #a56bff}
@keyframes mySpin{to{rotate:360deg}}
@keyframes myShine{to{background-position:-250% 0}}
@keyframes myBreathe{50%{box-shadow:0 0 55px 18px #a56bffcc,inset 0 0 30px #5ff3ffcc}}
@keyframes myShake{25%{margin-left:-5px}75%{margin-left:5px}}
@media (prefers-reduced-motion:reduce){${S} *,.my-seal *{animation:none!important}}
`;

export function initLockSpace(lock) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 4;
  const font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&display=swap';
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(font, style);

  const set = (sel, html) => { const el = lock.querySelector(sel); if (el) el.innerHTML = html; };
  set('.lock-title', 'Phong ấn<br>đêm Giáng Sinh');
  set('.lock-subtitle', 'Một điều kỳ diệu đang ngủ yên bên trong…');
  set('.pass-label', 'Đọc mật chú để phá phong ấn');

  const ring = (r, n, size) => Array.from({ length: n }, (_, i) =>
    `<text x="100" y="${100 - r}" transform="rotate(${(i * 360) / n} 100 100)" text-anchor="middle" font-size="${size}" fill="#e9cf8a">${RUNES[i % RUNES.length]}</text>`).join('');
  const seal = document.createElement('div');
  seal.className = 'my-seal';
  seal.setAttribute('aria-hidden', 'true');
  seal.innerHTML = `<svg viewBox="0 0 200 200" fill="none" stroke-width="1">
    <g><circle cx="100" cy="100" r="98" stroke="#d9b56a"/><circle cx="100" cy="100" r="82" stroke="#d9b56a77"/>${ring(86, 28, 10)}</g>
    <g class="rev"><path d="M100 24 166 138H34ZM100 176 34 62h132Z" stroke="#a98bffcc"/><circle cx="100" cy="100" r="62" stroke="#5ff3ff88" stroke-dasharray="3 6"/></g></svg>
    <div class="my-orb">✦</div>`;
  lock.querySelector('#gift-stage').prepend(seal);

  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
  const anchor = lock.querySelector('.lock-aurora');
  if (anchor) anchor.after(cv); else lock.prepend(cv);
  const ctx = cv.getContext('2d');
  let w, h;
  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  resize(); addEventListener('resize', resize);

  const R = Math.random;
  const motes = Array.from({ length: reduce ? 25 : weak ? 55 : 110 }, () => ({ x: R(), y: R(), r: 0.6 + R() * 2, v: 0.01 + R() * 0.04, p: R() * TAU, c: ['255,211,107', '165,107,255', '95,243,255'][(R() * 3) | 0] }));
  const fog = Array.from({ length: 6 }, (_, i) => ({ x: R(), y: 0.55 + R() * 0.45, p: R() * TAU, c: i % 2 ? '138,77,255' : '40,190,190' }));
  let trail = [], waves = [], meteor = null, opened = 0, running = true;

  const onMove = (e) => { if (!reduce) trail.push({ x: e.clientX, y: e.clientY, a: 1, dx: R() - 0.5, dy: R() - 0.5 }); if (trail.length > 60) trail.shift(); };
  lock.addEventListener('pointermove', onMove, { passive: true });
  lock.addEventListener('pointerdown', onMove, { passive: true });

  const dot = (x, y, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const center = () => { const b = seal.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const t = reduce ? 0 : now / 1000;
    const [cx, cy] = center();
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const f of fog) {
      const x = f.x * w + Math.sin(t * 0.15 + f.p) * 90, y = f.y * h, r = Math.max(w, h) * 0.25;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${f.c},.11)`); g.addColorStop(1, `rgba(${f.c},0)`);
      dot(x, y, r, g);
    }
    // Tia sáng tỏa từ quả cầu, bùng mạnh khi mở khóa
    const boost = opened ? Math.min(1, (now - opened) / 900) : 0;
    for (let i = 0; i < 12; i++) {
      const a = t * 0.12 + (i / 12) * TAU, len = Math.min(w, h) * (0.5 + boost);
      const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, len);
      g.addColorStop(0, `rgba(190,150,255,${0.09 + boost * 0.3})`); g.addColorStop(1, 'rgba(190,150,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, len, a, a + 0.09); ctx.fill();
    }
    for (const m of motes) {
      const y = ((((m.y - t * m.v) % 1) + 1) % 1) * h, x = m.x * w + Math.sin(t + m.p) * 16;
      const a = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.5 + m.p));
      dot(x, y, m.r * 3, `rgba(${m.c},${a * 0.14})`); dot(x, y, m.r, `rgba(${m.c},${a})`);
    }
    for (const p of trail) { p.a -= 0.03; p.x += p.dx; p.y += p.dy + 0.4; if (p.a > 0) dot(p.x, p.y, 3 * p.a, `rgba(255,224,150,${p.a})`); }
    trail = trail.filter((p) => p.a > 0);
    for (const s of waves) {
      s.r += 7; s.a -= 0.018;
      ctx.strokeStyle = `rgba(${s.c},${Math.max(0, s.a)})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, s.r, 0, TAU); ctx.stroke();
    }
    waves = waves.filter((s) => s.a > 0);
    if (!meteor && !reduce && R() < 0.006) meteor = { x: R() * w, y: R() * h * 0.3, a: 1 };
    if (meteor) {
      meteor.x += 9; meteor.y += 4; meteor.a -= 0.018;
      ctx.strokeStyle = `rgba(220,240,255,${Math.max(0, meteor.a)})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(meteor.x, meteor.y); ctx.lineTo(meteor.x - 80, meteor.y - 36); ctx.stroke();
      if (meteor.a <= 0) meteor = null;
    }
  }
  requestAnimationFrame(frame);

  const wave = (c, r = 30) => waves.push({ r, a: 0.9, c });
  return {
    pulse() { wave('255,211,107'); },
    unlock() { opened = performance.now(); [0, 1, 2, 3].forEach((i) => setTimeout(() => wave(i % 2 ? '95,243,255' : '255,211,107'), i * 180)); },
    stop() { running = false; removeEventListener('resize', resize); cv.remove(); },
  };
}
