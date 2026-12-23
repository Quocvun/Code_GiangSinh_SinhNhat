import { initLockSpace } from './lock-space.js';

export function initLockScreen(onUnlock) {
  const lockScreen = document.getElementById('lock-screen');
  const bgCanvas = document.getElementById('lock-bg-canvas');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const fairyWrap = document.getElementById('fairy-lights');
  const keypad = document.getElementById('ornament-keypad');
  const stars = Array.from(document.querySelectorAll('#pass-stars .star'));
  const giftStage = document.getElementById('gift-stage');
  const padlock = document.getElementById('gift-padlock');
  const passcodeArea = document.getElementById('passcode-area');
  const flashOverlay = document.getElementById('flash-overlay');
  const gateBtn = document.getElementById('gate-enter');
  const passcodeCard = passcodeArea.querySelector('.passcode-card');

  const space = initLockSpace(lockScreen);
  let code = [];
  let unlocked = false;
  let animRunning = true;

  // 1. Render curved fairy lights SVG across top
  const bulbColors = ['#ff5a6e', '#ffd452', '#4ce08a', '#5aa9ff', '#ff85d0', '#ffa447'];
  const bulbs = [];
  const count = 17;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = 15 + t * 510;
    const y = 14 + Math.sin(t * Math.PI * 2.2) * 10 + (t > 0.25 && t < 0.75 ? 10 : 0);
    const color = bulbColors[i % bulbColors.length];
    const delay = (i * 0.23) % 2;
    bulbs.push(`
      <g class="fairy-bulb" style="animation-delay:${delay}s; transform-origin:${x}px ${y + 6}px">
        <rect x="${x - 2}" y="${y - 2}" width="4" height="5" rx="1" fill="#2b2f3d" />
        <ellipse cx="${x}" cy="${y + 7}" rx="4.2" ry="6" fill="${color}" />
        <circle cx="${x}" cy="${y + 7}" r="11" fill="${color}" opacity="0.28" />
      </g>
    `);
  }
  fairyWrap.innerHTML = `
    <svg class="fairy-svg" viewBox="0 0 540 62" preserveAspectRatio="none">
      <path d="M0 10 Q135 34 270 22 T540 12" fill="none" stroke="#181d30" stroke-width="2" />
      ${bulbs.join('')}
    </svg>
  `;

  // 2. Lock screen snow & ambient glow particles
  const bgCtx = bgCanvas.getContext('2d');
  const snow = [];
  function resizeLockCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = window.innerWidth * dpr;
    bgCanvas.height = window.innerHeight * dpr;
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    confettiCanvas.width = window.innerWidth * dpr;
    confettiCanvas.height = window.innerHeight * dpr;
  }
  resizeLockCanvases();
  window.addEventListener('resize', resizeLockCanvases);

  for (let i = 0; i < 90; i++) {
    snow.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.9 + Math.random() * 2.4,
      vy: 0.32 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.35,
      a: 0.25 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Warm Saigon street bokeh orbs floating gently in the backdrop
  const bokeh = [];
  const bokehColors = ['255, 208, 110', '255, 130, 185', '120, 200, 255', '80, 225, 175'];
  for (let i = 0; i < 16; i++) {
    bokeh.push({
      x: Math.random() * window.innerWidth,
      y: window.innerHeight * (0.35 + Math.random() * 0.62),
      r: 14 + Math.random() * 34,
      color: bokehColors[i % bokehColors.length],
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.7,
    });
  }

  // Confetti particles for gift box opening
  const cCtx = confettiCanvas.getContext('2d');
  const confetti = [];
  const confColors = ['#ff4d6d', '#ffd166', '#4cc9f0', '#52e39c', '#b57bff', '#ffffff'];

  function spawnConfettiBurst(amount, spread = 1) {
    const rect = giftStage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.48;
    const shapes = ['star', 'heart', 'rect'];
    for (let i = 0; i < amount; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
      const speed = (2.5 + Math.random() * 8.5) * spread;
      confetti.push({
        x: cx + (Math.random() - 0.5) * 38,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        g: 0.14 + Math.random() * 0.08,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.18,
        color: confColors[Math.floor(Math.random() * confColors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        alpha: 1,
      });
    }
  }

  function drawStarShape(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHeartShape(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.35);
    ctx.bezierCurveTo(r * 0.9, -r * 0.35, r * 0.9, r * 0.75, 0, r * 1.1);
    ctx.bezierCurveTo(-r * 0.9, r * 0.75, -r * 0.9, -r * 0.35, 0, r * 0.35);
    ctx.fill();
  }

  function loopLock(t) {
    if (!animRunning) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    bgCtx.clearRect(0, 0, w, h);

    // Draw warm bokeh orbs
    for (const bk of bokeh) {
      const pulse = 0.08 + 0.07 * Math.sin(t * 0.0012 * bk.speed + bk.phase);
      const bx = bk.x + Math.sin(t * 0.0005 + bk.phase) * 10;
      const by = bk.y + Math.cos(t * 0.0006 + bk.phase) * 8;
      const grad = bgCtx.createRadialGradient(bx, by, 0, bx, by, bk.r);
      grad.addColorStop(0, `rgba(${bk.color}, ${pulse})`);
      grad.addColorStop(1, `rgba(${bk.color}, 0)`);
      bgCtx.fillStyle = grad;
      bgCtx.beginPath();
      bgCtx.arc(bx, by, bk.r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    for (const p of snow) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(t * 0.001 + p.phase) * 0.25;
      if (p.y > h + 6) {
        p.y = -6;
        p.x = Math.random() * w;
      }
      if (p.x < -6) p.x = w + 6;
      if (p.x > w + 6) p.x = -6;

      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fillStyle = `rgba(240, 246, 255, ${p.a})`;
      bgCtx.fill();
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cCtx.clearRect(0, 0, w, h);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.g;
      c.vx *= 0.99;
      c.rot += c.vrot;
      c.alpha -= 0.007;
      if (c.alpha <= 0 || c.y > h + 30) {
        confetti.splice(i, 1);
        continue;
      }
      cCtx.save();
      cCtx.translate(c.x, c.y);
      cCtx.rotate(c.rot);
      cCtx.globalAlpha = Math.max(0, c.alpha);
      cCtx.fillStyle = c.color;
      if (c.shape === 'star') drawStarShape(cCtx, c.size);
      else if (c.shape === 'heart') drawHeartShape(cCtx, c.size * 0.75);
      else cCtx.fillRect(-c.size * 0.6, -c.size * 0.35, c.size * 1.2, c.size * 0.7);
      cCtx.restore();
    }

    requestAnimationFrame(loopLock);
  }
  requestAnimationFrame(loopLock);

  function updateStars() {
    stars.forEach((el, idx) => {
      el.classList.toggle('filled', idx < code.length);
    });
  }

  function triggerUnlockSequence() {
    unlocked = true;
    space.unlock();
    padlock.classList.add('unlocked');
    giftStage.classList.add('shaking');
    passcodeArea.classList.add('fade-out');

    // Burst 1: initial sparkles around box
    spawnConfettiBurst(26, 0.7);

    // Burst 2: nắp bay, tia sáng + pháo giấy lớn (CHƯA tự chuyển cảnh)
    setTimeout(() => {
      giftStage.classList.remove('shaking');
      giftStage.classList.add('opening');
      spawnConfettiBurst(90, 1.28);
    }, 520);

    // Cổng 100%: ẩn bàn phím, hiện đúng 1 nút để người dùng tự bước vào
    setTimeout(() => {
      passcodeCard.style.display = 'none';
      passcodeArea.classList.remove('fade-out');
      gateBtn.classList.remove('hidden');
      spawnConfettiBurst(30, 0.8);
    }, 1300);
  }

  let entered = false;
  gateBtn.addEventListener('click', () => {
    if (entered) return;
    entered = true;
    gateBtn.disabled = true;
    // Bấm của người dùng => bật nhạc đáng tin cậy trên điện thoại
    if (typeof onUnlock === 'function') onUnlock('audio');
    flashOverlay.classList.add('active');
    setTimeout(() => {
      lockScreen.classList.add('hidden');
      if (typeof onUnlock === 'function') onUnlock('scene');
      flashOverlay.classList.remove('active');
      setTimeout(() => {
        animRunning = false;
        space.stop();
      }, 700);
    }, 700);
  });

  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.ornament-btn');
    if (!btn || unlocked) return;

    if (btn.dataset.action === 'back') {
      if (code.length > 0) {
        code.pop();
        updateStars();
      }
      return;
    }

    const digit = btn.dataset.digit;
    if (digit !== undefined && code.length < 4) {
      code.push(digit);
      updateStars();
      spawnConfettiBurst(8, 0.5);
      space.pulse(Math.ceil(code.length * 3 / 4));

      if (code.length === 4) {
        setTimeout(triggerUnlockSequence, 180);
      }
    }
  });
}
