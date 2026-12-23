// Không gian 3D cho màn khóa: khối đa diện lồng nhau, vòng quỹ đạo, vòng mật mã, sao xuyên sâu.
// API: const space = initLockSpace(lockScreenEl); space.pulse(n); space.unlock(); space.stop();
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);

function ico() {
  const t = (1 + Math.sqrt(5)) / 2;
  const v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]];
  return v.map((p) => { const l = Math.hypot(...p); return p.map((c) => c / l); });
}
function edgesOf(verts, maxD) {
  const e = [];
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) {
    const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
    if (d < maxD) e.push([i, j]);
  }
  return e;
}

export function initLockSpace(lockScreen) {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 4) <= 2;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
  const anchor = lockScreen.querySelector('.lock-aurora');
  if (anchor && anchor.nextSibling) lockScreen.insertBefore(canvas, anchor.nextSibling);
  else lockScreen.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = lockScreen.clientWidth || innerWidth;
    h = lockScreen.clientHeight || innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  // Hình học
  const outer = ico();
  const outerE = edgesOf(outer, 1.12);
  const inner = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const innerE = edgesOf(inner, 1.5);
  const rings = [
    { r: 1.45, tiltX: 1.2, tiltZ: 0.1, sp: 0.35, sat: 2, col: '120,225,255' },
    { r: 1.75, tiltX: 0.5, tiltZ: 0.9, sp: -0.25, sat: 3, col: '255,214,120' },
    { r: 2.05, tiltX: 1.45, tiltZ: -0.7, sp: 0.18, sat: 1, col: '150,170,255' },
  ];
  const glyphs = '0123456789✦◇△○※';
  const cipher = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * TAU, ch: glyphs[(Math.random() * glyphs.length) | 0], f: Math.random() * 4 }));
  const stars = Array.from({ length: reduce ? 50 : weak ? 90 : 160 }, () => ({
    x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(),
  }));

  // Camera nghiêng theo con trỏ / cảm biến
  let tx = 0, ty = 0, camX = 0, camY = 0;
  const onMove = (e) => {
    const p = e.touches ? e.touches[0] : e;
    tx = (p.clientX / innerWidth - 0.5) * 2; ty = (p.clientY / innerHeight - 0.5) * 2;
  };
  const onTilt = (e) => {
    if (e.gamma == null) return;
    tx = clamp(e.gamma / 35, -1, 1); ty = clamp((e.beta - 45) / 35, -1, 1);
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('deviceorientation', onTilt, { passive: true });

  let pulseV = 0, openT = -1, running = true, hits = 0, last = performance.now(), time = 0;

  function rot(p, ax, ay, az) {
    let [x, y, z] = p;
    let c = Math.cos(ax), s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(ay); s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(az); s = Math.sin(az); [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }

  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const sp = reduce ? 0.25 : 1;
    time += dt * sp;
    pulseV *= 0.93;
    camX += (tx - camX) * 0.05; camY += (ty - camY) * 0.05;
    const open = openT >= 0 ? ease(clamp((time - openT) / 1.6, 0, 1)) : 0;

    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const cx = w / 2 + camX * 14, cy = h * 0.47 + camY * 10;
    const R = Math.min(w * 0.42, h * 0.3) * (1 + pulseV * 0.07 + open * 1.6);
    const F = 3.4; // tiêu cự
    const fade = 1 - open * 0.85;
    const pitch = 0.35 + camY * 0.35, yaw = time * 0.22 + camX * 0.5;
    const proj = (p) => {
      const q = rot(p, pitch, yaw, time * 0.07);
      const k = F / (F + q[2]);
      return [cx + q[0] * R * k, cy + q[1] * R * k, q[2], k];
    };

    // Sao xuyên sâu
    for (const s of stars) {
      s.z -= dt * 0.045 * sp * (1 + open * 6);
      if (s.z <= 0.02) { s.z = 1; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; }
      const k = 1 / s.z;
      const sx = w / 2 + s.x * k * w * 0.09, sy = h / 2 + s.y * k * h * 0.09;
      if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) { s.z = 1; continue; }
      const a = (1 - s.z) * 0.7 * fade;
      ctx.fillStyle = `rgba(200,230,255,${a})`;
      const r = 0.4 + (1 - s.z) * 1.5;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill();
    }

    // Quầng sáng lõi
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5);
    g.addColorStop(0, `rgba(90,170,255,${(0.16 + pulseV * 0.18) * fade})`);
    g.addColorStop(1, 'rgba(90,170,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, TAU); ctx.fill();

    // Cạnh + đỉnh của một khối
    const drawSolid = (verts, edges, scale, col, wA) => {
      const P = verts.map((v) => proj([v[0] * scale, v[1] * scale, v[2] * scale]));
      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const depth = (P[i][2] + P[j][2]) / 2;
        const a = clamp(0.5 - depth * 0.28, 0.08, 0.8) * wA * fade * (1 + pulseV * 0.8);
        ctx.strokeStyle = `rgba(${col},${a})`;
        ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke();
      }
      for (const p of P) {
        const a = clamp(0.8 - p[2] * 0.3, 0.2, 1) * fade;
        ctx.fillStyle = `rgba(255,255,255,${a})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 1.4 + p[3] * 1.2 + pulseV * 1.5, 0, TAU); ctx.fill();
      }
    };
    drawSolid(outer, outerE, 1, '130,215,255', 0.75);
    drawSolid(inner, innerE, 0.52, '255,214,120', 0.9);

    // Vòng quỹ đạo + vệ tinh
    rings.forEach((rg, ri) => {
      const pts = [];
      const N = weak ? 48 : 80;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * TAU;
        const p = rot([Math.cos(a) * rg.r, 0, Math.sin(a) * rg.r], rg.tiltX + Math.sin(time * 0.3 + ri) * 0.15, 0, rg.tiltZ);
        pts.push(proj(p));
      }
      ctx.lineWidth = 0.8;
      for (let i = 1; i < pts.length; i++) {
        const a = clamp(0.32 - pts[i][2] * 0.12, 0.04, 0.45) * fade;
        ctx.strokeStyle = `rgba(${rg.col},${a})`;
        ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
      }
      for (let s = 0; s < rg.sat; s++) {
        const a = time * rg.sp * 2 + (s / rg.sat) * TAU;
        const p = proj(rot([Math.cos(a) * rg.r, 0, Math.sin(a) * rg.r], rg.tiltX + Math.sin(time * 0.3 + ri) * 0.15, 0, rg.tiltZ));
        const lit = ri < hits ? 1 : 0.55; // mỗi số bấm thắp sáng một vệ tinh
        ctx.fillStyle = `rgba(${rg.col},${lit * fade})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], 2.2 + p[3] * 1.4 + (ri < hits ? 2 : 0), 0, TAU); ctx.fill();
      }
    });

    // Vòng mật mã: ký tự nhấp nháy, thỉnh thoảng đổi
    ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const c of cipher) {
      if (Math.random() < 0.004 + pulseV * 0.05) c.ch = glyphs[(Math.random() * glyphs.length) | 0];
      const a = c.a + time * 0.12;
      const p = proj(rot([Math.cos(a) * 2.35, 0, Math.sin(a) * 2.35], 1.1, 0, 0.25));
      const al = clamp(0.5 - p[2] * 0.18, 0.05, 0.6) * (0.55 + 0.45 * Math.sin(time * 2 + c.f)) * fade;
      ctx.font = `${Math.round(9 + p[3] * 7)}px ui-monospace, Menlo, monospace`;
      ctx.fillStyle = `rgba(190,230,255,${al})`;
      ctx.fillText(c.ch, p[0], p[1]);
    }
  }
  requestAnimationFrame(frame);

  return {
    pulse(n) { pulseV = 1; hits = n == null ? hits : n; },
    unlock() { hits = 3; pulseV = 1; openT = time; },
    stop() {
      running = false;
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
      canvas.remove();
    },
  };
}
