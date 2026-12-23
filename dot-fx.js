/* Hiệu ứng chấm dùng chung: window.DotFX.transition(), window.DotFX.edgeSparkle() */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 4) <= 2;
  const COUNT = reduce ? 90 : weak ? 160 : 260;
  const COLORS = ['#bfefff', '#7fe3ff', '#2a6bff', '#ffffff', '#fff1b8'];
  const ease = (t) => t * t * (3 - 2 * t);

  function layer() {
    const c = document.createElement('canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:99999;pointer-events:none';
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c, ctx, w, h };
  }
  function run(dur, draw, done) {
    const t0 = performance.now();
    (function f(now) {
      const t = Math.min(1, (now - t0) / dur);
      draw(t);
      if (t < 1) requestAnimationFrame(f); else done && done();
    })(t0);
  }

  // Chấm gom về tâm (có thể kéo từ một điểm), gọi onMid, rồi tản ra
  function transition(onMid, opts) {
    opts = opts || {};
    const { c, ctx, w, h } = layer();
    const cx = opts.x != null ? opts.x : w / 2, cy = opts.y != null ? opts.y : h / 2;
    const dots = Array.from({ length: COUNT }, () => {
      const a = Math.random() * Math.PI * 2, r = Math.max(w, h) * (0.4 + Math.random() * 0.6);
      return { sx: cx + Math.cos(a) * r, sy: cy + Math.sin(a) * r, a, s: 1.5 + Math.random() * 2.5,
        col: COLORS[(Math.random() * COLORS.length) | 0], off: Math.random() * 0.3 };
    });
    const paint = (pos, alpha) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const d of dots) {
        const p = pos(d);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = d.col;
        ctx.beginPath(); ctx.arc(p[0], p[1], d.s, 0, 6.283); ctx.fill();
      }
    };
    run(reduce ? 200 : 520, (t) => paint((d) => {
      const k = ease(Math.min(1, t / (1 - d.off)));
      return [d.sx + (cx - d.sx) * k, d.sy + (cy - d.sy) * k];
    }, 0.4 + 0.5 * t), () => {
      try { onMid && onMid(); } catch (e) {}
      run(reduce ? 200 : 620, (t) => paint((d) => {
        const k = ease(t), far = Math.max(w, h) * 0.9 * k;
        return [cx + Math.cos(d.a) * far, cy + Math.sin(d.a) * far];
      }, 0.9 * (1 - t)), () => c.remove());
    });
  }

  // Chấm lấp lánh chỉ ở viền màn hình, chừa giữa cho bánh kem / nội dung chính
  function edgeSparkle(ms) {
    if (reduce) return;
    const { c, ctx, w, h } = layer();
    const n = weak ? 50 : 90;
    const dots = Array.from({ length: n }, () => {
      const side = (Math.random() * 4) | 0, m = 8 + Math.random() * 40;
      const x = side < 2 ? Math.random() * w : (side === 2 ? m : w - m);
      const y = side < 2 ? (side === 0 ? m : h - m) : Math.random() * h;
      return { x, y, s: 1 + Math.random() * 2.2, ph: Math.random() * 6.283, sp: 3 + Math.random() * 4,
        col: COLORS[(Math.random() * COLORS.length) | 0], vy: -0.1 - Math.random() * 0.25 };
    });
    run(ms || 2600, (t) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const env = Math.sin(Math.PI * t);
      for (const d of dots) {
        d.y += d.vy;
        ctx.globalAlpha = env * (0.25 + 0.65 * Math.abs(Math.sin(t * d.sp * 3 + d.ph)));
        ctx.fillStyle = d.col;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.s, 0, 6.283); ctx.fill();
      }
    }, () => c.remove());
  }

  window.DotFX = { transition, edgeSparkle, reduce, weak };
})();
