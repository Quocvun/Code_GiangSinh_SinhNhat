// Các sự kiện & trang trí Noel đậm chất Việt Nam (Sài Gòn) — 25 sự kiện, có pháo hoa, đèn lồng, khinh khí cầu...

const VIETNAM_NOEL_WISHES = [
  'Ăn bao nhiêu cũng không mập 🍜',
  'Crush rep tin nhắn trong 1 phút 💬',
  'Deadline tự dời sang năm sau 📆',
  'Trà sữa luôn thêm trân châu miễn phí 🧋',
  'Wifi mạnh như tình cảm của tụi mình 📶',
  'Ví tiền dày lên như bánh mì Sài Gòn 🥖',
  'Kẹt xe cũng thành dịp ngắm đèn Noel 🚦',
  'Sáng dậy là có lì xì bất ngờ 🧧',
];

const NOEL_LETTERS = [
  'Noel ở Việt Nam không có tuyết rơi trắng trời, nhưng có xóm đạo lung linh, có phố đi bộ rộn ràng xe máy, có ly trà sữa giữa đêm 30 độ và có tụi mình bên nhau. Chúc bạn một mùa Giáng Sinh thật ấm áp, nhiều tiếng cười — rồi cùng ghé qua thổi nến sinh nhật 25/12 với Vượng nhé!',
  'Gửi bạn một lá thư nhỏ giữa mùa đèn Noel: mong mọi áp lực năm nay đều nhẹ như bông tuyết gòn, mong những điều tốt đẹp tìm đến bạn như xe Grab giờ cao điểm — dù hơi trễ nhưng chắc chắn sẽ tới. Giáng Sinh vui vẻ, bạn nhé!',
  'Nếu Sài Gòn có tuyết thì đêm nay chắc đã trắng xoá rồi. Nhưng không sao, mình có ánh đèn, có tiếng cười và có bạn. Chúc bạn tuổi mới thật rực rỡ, mình hẹn nhau ở bữa tiệc sinh nhật 25/12 nhé!',
];

const EVENT_CSS = `
.vn-float{position:fixed;z-index:29;bottom:-12vh;pointer-events:none;will-change:transform,opacity;
  filter:drop-shadow(0 0 10px rgba(255,190,90,.7));animation:vnRise var(--d,7s) ease-in forwards}
@keyframes vnRise{0%{transform:translate(0,0) rotate(0);opacity:0}12%{opacity:1}
  100%{transform:translate(var(--dx,0),-120vh) rotate(var(--rot,0deg));opacity:.85}}
.vn-fw{position:fixed;inset:0;z-index:34;pointer-events:none;width:100%;height:100%;transition:opacity .8s}
.vn-flash{position:fixed;inset:0;z-index:36;pointer-events:none;background:var(--c,#fff);opacity:0;animation:vnFlash .6s ease-out forwards}
@keyframes vnFlash{0%{opacity:.75}100%{opacity:0}}
.vn-count-badge{display:inline-block;margin-left:6px;padding:0 7px;border-radius:99px;background:rgba(255,200,87,.22);font-size:.72rem}
`;

export function initNoelEvents(scene) {
  let toastTimer = null;
  let letterTimer = null;
  const stage = document.getElementById('experience-screen');

  if (!document.getElementById('vn-events-style')) {
    const st = document.createElement('style');
    st.id = 'vn-events-style';
    st.textContent = EVENT_CSS;
    document.head.appendChild(st);
  }

  const toastEl = document.createElement('div');
  toastEl.id = 'vn-toast';
  toastEl.className = 'vn-toast';
  toastEl.innerHTML = '<b></b><span></span>';
  stage.appendChild(toastEl);

  const letterOv = document.getElementById('vn-letter-ov');
  const letterText = document.getElementById('vn-letter-text');
  const letterClose = document.getElementById('vn-letter-close');
  const eventBtn = document.getElementById('btn-vn-event');
  const rain = (chars, n) => {
    if (scene && scene.spawnEmojiRain) scene.spawnEmojiRain(chars, n);
  };

  function showToast(title, desc) {
    toastEl.querySelector('b').textContent = title;
    toastEl.querySelector('span').textContent = desc;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3800);
  }

  // dir = 1: trái → phải, dir = -1: phải → trái
  function spawnCrossing(chars, speech, durationMs, topPct, dir = 1) {
    const el = document.createElement('div');
    el.className = 'vn-crossing';
    el.style.top = `${topPct || 32}%`;
    el.innerHTML = chars + (speech ? `<span class="vn-say">${speech}</span>` : '');
    stage.appendChild(el);
    const a = -260;
    const b = window.innerWidth + 260;
    el.animate(
      [{ transform: `translateX(${dir > 0 ? a : b}px)` }, { transform: `translateX(${dir > 0 ? b : a}px)` }],
      { duration: durationMs || 4600, easing: 'ease-in-out' }
    ).onfinish = () => el.remove();
  }

  // Vật thể bay lên từ dưới màn hình (đèn lồng, bóng bay...)
  function spawnFloaters(chars, count, { minDur = 6, maxDur = 10, size = [2.2, 3.6] } = {}) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'vn-float';
      el.textContent = chars[i % chars.length];
      el.style.left = `${4 + Math.random() * 90}%`;
      el.style.fontSize = `${size[0] + Math.random() * (size[1] - size[0])}rem`;
      el.style.setProperty('--d', `${minDur + Math.random() * (maxDur - minDur)}s`);
      el.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 40}deg`);
      el.style.animationDelay = `${Math.random() * 1.6}s`;
      stage.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }
  }

  function flash(color = '#ffffff') {
    const f = document.createElement('div');
    f.className = 'vn-flash';
    f.style.setProperty('--c', color);
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 700);
  }

  // Pháo hoa canvas
  function launchFireworks(durationMs = 5200) {
    const c = document.createElement('canvas');
    c.className = 'vn-fw';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
    stage.appendChild(c);
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    const parts = [];
    const start = performance.now();
    let lastBurst = 0;
    let alive = true;

    function burst() {
      const x = window.innerWidth * (0.15 + Math.random() * 0.7);
      const y = window.innerHeight * (0.12 + Math.random() * 0.33);
      const hue = Math.random() * 360;
      const n = 56;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1;
        const sp = 1.8 + Math.random() * 3.6;
        parts.push({
          x, y, px: x, py: y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, decay: 0.012 + Math.random() * 0.01,
          color: `hsl(${(hue + (i % 2) * 40) % 360}, 100%, ${62 + Math.random() * 14}%)`,
        });
      }
    }

    function frame(now) {
      if (!alive) return;
      const el = now - start;
      if (el < durationMs - 800 && now - lastBurst > 420) {
        lastBurst = now;
        burst();
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.045;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
          parts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.4 * p.life + 0.4;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (el < durationMs || parts.length) requestAnimationFrame(frame);
      else {
        alive = false;
        c.remove();
      }
    }
    requestAnimationFrame(frame);
  }

  function showLetter() {
    if (!letterOv || !letterText) return;
    const text = NOEL_LETTERS[Math.floor(Math.random() * NOEL_LETTERS.length)];
    letterOv.classList.remove('hidden');
    letterText.textContent = '';
    clearInterval(letterTimer);
    let idx = 0;
    letterTimer = setInterval(() => {
      letterText.textContent = text.slice(0, ++idx);
      if (idx >= text.length) clearInterval(letterTimer);
    }, 32);
  }

  if (letterClose) {
    letterClose.addEventListener('click', () => {
      clearInterval(letterTimer);
      letterOv.classList.add('hidden');
    });
  }
  if (letterOv) {
    letterOv.addEventListener('click', (e) => {
      if (e.target === letterOv) {
        clearInterval(letterTimer);
        letterOv.classList.add('hidden');
      }
    });
  }

  // ======= DANH SÁCH SỰ KIỆN =======
  // 0–6 giữ nguyên thứ tự cũ (app.js gọi theo chỉ số 0, 2, 4)
  const events = [
    /* 0 */ () => {
      showToast('Santa chạy Grab Noel! 🛵', 'Đường Sài Gòn đông quá nên bác ấy luồn vỉa hè giao quà luôn!');
      spawnCrossing('🎅🛵', 'Bíp bíp! Grab Noel tới nè!', 4400, 28);
      rain(['🎁', '⭐', '🎀'], 18);
    },
    /* 1 */ () => {
      showToast('Phố đi bộ Nguyễn Huệ 🚦', 'Cả Sài Gòn rủ nhau đi ngắm đèn Noel lung linh!');
      spawnCrossing('🛵🛵🛵🛺🛵', 'Đi ngắm đèn Noel thôi!', 5600, 56);
      setTimeout(() => spawnCrossing('🛵🚲🛵🛵', '', 5600, 64), 750);
    },
    /* 2 */ () => {
      showToast('Trà sữa mùa đông (30°C) 🧋', 'Ngoài trời nóng 30 độ vẫn phải làm ly trà sữa đón Noel!');
      rain(['🧋', '✨', '❄️', '⭐'], 22);
    },
    /* 3 */ () => {
      showToast('Tuyết… bông gòn Sài Gòn ❄️', 'Tuyết thật không có, mình thả tuyết bông gòn cho đúng bài!');
      rain(['❄️', '🤍', '✨', '⛄'], 26);
    },
    /* 4 */ () => {
      showToast('Xóm đạo lung linh ⛪🏮', 'Chuông Nhà thờ Đức Bà ngân vang, chúc cả nhà bình an!');
      rain(['⛪', '🏮', '🔔', '🌟'], 20);
    },
    /* 5 */ () => {
      const w = VIETNAM_NOEL_WISHES[Math.floor(Math.random() * VIETNAM_NOEL_WISHES.length)];
      showToast('Điều ước Noel Việt Nam ✨', w);
      rain(['✨', '⭐', '🍀', '🎁'], 18);
    },
    /* 6 */ () => showLetter(),

    // ---- Sự kiện mới ----
    /* 7 */ () => {
      showToast('Múa lân đón Noel 🦁', 'Lân Sư Rồng cũng góp vui, trống đánh thùng thùng khắp xóm!');
      spawnCrossing('🥁🦁🦁🥁', 'Tùng! Tùng! Cắc tùng!', 5200, 40);
      rain(['🧧', '🎊', '✨', '🎉'], 22);
    },
    /* 8 */ () => {
      showToast('Pháo hoa bên bờ sông Sài Gòn 🎆', 'Ngước lên nào, bầu trời đang nở hoa đó!');
      launchFireworks(5400);
    },
    /* 9 */ () => {
      showToast('Bánh mì Noel nóng giòn 🥖', 'Ổ bánh mì thêm pate, thêm chả, thêm cả lời chúc bình an!');
      spawnCrossing('🛵🥖', 'Bánh mì nóng đây!', 4600, 34);
      rain(['🥖', '🧀', '🍅', '🥒'], 20);
    },
    /* 10 */ () => {
      showToast('Thả đèn lồng lên trời 🏮', 'Mỗi chiếc đèn mang theo một điều ước, bạn ước gì rồi?');
      spawnFloaters(['🏮', '🏮', '🧧', '🏮'], 14, { minDur: 7, maxDur: 11, size: [2.4, 3.8] });
    },
    /* 11 */ () => {
      showToast('Chợ Noel Nhà thờ Đức Bà 🎪', 'Kẹo, gấu bông, nón Santa — gì cũng có, chỉ thiếu ví thôi!');
      spawnCrossing('🎪🛍️🎄', 'Mua một tặng một nè!', 5000, 30, -1);
      rain(['🎄', '🍬', '🧸', '🧣'], 22);
    },
    /* 12 */ () => {
      showToast('Xe buýt ngắm đèn Noel 🚌', 'Lên xe nào, một vòng trung tâm chỉ 10 nghìn thôi!');
      spawnCrossing('🚌🎄✨', 'Đi một vòng Sài Gòn không?', 6200, 54);
    },
    /* 13 */ () => {
      showToast('Cà phê muối đêm Noel ☕', 'Mặn mặn ngọt ngọt như tụi mình vậy đó!');
      rain(['☕', '🤍', '🌙', '✨'], 20);
    },
    /* 14 */ () => {
      showToast('Gấu bông Santa đổ bộ 🧸', 'Một đàn gấu bông từ trên trời rơi xuống, ôm một con đi!');
      rain(['🧸', '🎁', '💖', '🎅'], 24);
    },
    /* 15 */ () => {
      flash('#fff4d6');
      showToast('Selfie cùng ông già Noel 📸', 'Tách! Nụ cười tỏa nắng nhất mùa Giáng Sinh!');
      spawnCrossing('🎅📸', 'Cười lên nào, 1 2 3!', 4200, 36);
    },
    /* 16 */ () => {
      showToast('Karaoke Jingle Bells cả xóm 🎤', 'Hát không cần đúng nhịp, miễn là vui hết cỡ!');
      spawnFloaters(['🎶', '🔔', '🎤', '🎵'], 16, { minDur: 5, maxDur: 8, size: [2, 3.2] });
    },
    /* 17 */ () => {
      flash('#ffe08a');
      showToast('Mưa quà bất chợt 🎁', 'Trời đổ mưa… quà! Mở dù ra mà hứng đi!');
      rain(['🎁', '🎀', '💝', '🎁'], 42);
    },
    /* 18 */ () => {
      showToast('Khinh khí cầu Noel 🎈', 'Bay cao, bay xa, mang lời chúc tới mọi nhà!');
      spawnFloaters(['🎈', '🎈', '🪂', '🎈'], 9, { minDur: 9, maxDur: 14, size: [3, 4.6] });
    },
    /* 19 */ () => {
      showToast('Người tuyết giữa trời 30°C ⛄', 'Anh ấy đang tan chảy, ai cho anh ly trà đá với!');
      spawnCrossing('⛄💦', 'Nóng quá… tan mất rồi!', 5200, 42, -1);
      rain(['💧', '🧊', '❄️'], 16);
    },
    /* 20 */ () => {
      showToast('Vespa chở cây thông 🌲', 'Cây thông to hơn cả xe nhưng vẫn quyết tâm chở về nhà!');
      spawnCrossing('🛵🎄🎄', 'Cho qua với, cây thông tới!', 5000, 48);
    },
    /* 21 */ () => {
      showToast('Chuyến tàu Noel 🚂', 'Tàu chở đầy quà chạy qua, tu tu!');
      spawnCrossing('🚂🎁🎁🎁🎁', 'Tu tu! Quà đến rồi!', 4200, 26);
      rain(['🎁', '💨', '⭐'], 14);
    },
    /* 22 */ () => {
      showToast('Tin nhắn từ ai đó 💌', '"Merry Christmas nha!" — chỉ vậy thôi mà tim đập thình thịch.');
      spawnFloaters(['💌', '💖', '💗', '💕'], 14, { minDur: 5, maxDur: 9, size: [2, 3.4] });
    },
    /* 23 */ () => {
      const prizes = ['Lì xì 18 nghìn đồng 🧧', 'Một ly trà sữa full topping 🧋', 'Một cái ôm thật chặt 🤗', 'Điểm 10 kỳ thi sắp tới 💯', 'Vé đi chơi cùng hội bạn 🎡'];
      showToast('Rút thăm may mắn Noel 🎰', `Bạn trúng: ${prizes[Math.floor(Math.random() * prizes.length)]}`);
      rain(['🎰', '🍀', '🎉', '💰'], 20);
    },
    /* 24 */ () => {
      showToast('Đom đóm lấp lánh ✨', 'Một đàn đom đóm ánh vàng bay quanh, cầu chúc bạn bình an!');
      spawnFloaters(['✨', '🌟', '✨', '💫'], 22, { minDur: 6, maxDur: 10, size: [1.2, 2.2] });
    },
  ];

  const TOTAL = events.length;
  const opened = new Set();
  const LETTER_IDX = 6;
  let deck = [];

  function markOpened(i) {
    opened.add(i);
    if (eventBtn) {
      eventBtn.innerHTML = `✨ Sự kiện Noel VN<span class="vn-count-badge">${opened.size}/${TOTAL}</span>`;
    }
  }

  function run(i) {
    markOpened(i);
    events[i]();
  }

  function nextFromDeck(skipLetter) {
    if (!deck.length) {
      deck = events.map((_, i) => i).sort(() => Math.random() - 0.5);
    }
    let i = deck.pop();
    if (skipLetter && i === LETTER_IDX) i = deck.length ? deck.pop() : 5;
    return i;
  }

  function triggerRandom(idx) {
    if (typeof idx === 'number' && events[idx]) {
      run(idx);
      return;
    }
    run(nextFromDeck(false));
  }

  // Sự kiện tự động: không bật thư (tránh che màn hình khi người dùng đang xem)
  function triggerAmbient() {
    run(nextFromDeck(true));
  }

  return { triggerRandom, triggerAmbient, showToast, showLetter, spawnCrossing, spawnFloaters, launchFireworks, flash, total: TOTAL };
}
