import { milkTeaMarkup } from './milktea.js';
import { COLOR_THEMES, STICKER_POOL } from './scenes.js';
import { initSantaGame3D } from './santa-game-3d.js';
import { initSleighGame } from './sleigh-game.js';

export function initModals(scene, audioEl, { onUnlockBirthday, onGoBirthday } = {}) {
  const surpriseModal = document.getElementById('surprise-modal');
  const closeSurpriseBtn = document.getElementById('close-surprise');
  const surpriseMedia = document.getElementById('surprise-media');
  const surpriseTitle = document.getElementById('surprise-title');
  const surpriseDesc = document.getElementById('surprise-desc');

  const toolModal = document.getElementById('tool-modal');
  const closeToolBtn = document.getElementById('close-tool-modal');
  const toolTitle = document.getElementById('tool-modal-title');
  const toolBody = document.getElementById('tool-modal-body');

  const fileInput = document.getElementById('photo-file-input');
  const btnPlay = document.getElementById('btn-play');
  const btnPhotos = document.getElementById('btn-photos');
  const btnNameTree = document.getElementById('btn-nametree');
  const btnSticker = document.getElementById('btn-sticker');
  const btnColor = document.getElementById('btn-color');
  const btnMusic = document.getElementById('btn-music');
  const btnUpload = document.getElementById('btn-upload');

  let stopMiniGame = null;
  const santaGame = initSantaGame3D({
    sceneRef: scene,
    onWin: () => { wins.santa = true; },
    onGoBirthday: () => relayNext(),
  });

  const sleighGame = initSleighGame({ onNext: () => relayNext(), onSkip: () => relayNext() });

  function closeAllModals() {
    surpriseModal.classList.add('hidden');
    toolModal.classList.add('hidden');
    if (stopMiniGame) {
      stopMiniGame();
      stopMiniGame = null;
    }
  }

  closeSurpriseBtn.addEventListener('click', closeAllModals);
  closeToolBtn.addEventListener('click', closeAllModals);
  surpriseModal.addEventListener('click', (e) => {
    if (e.target === surpriseModal) closeAllModals();
  });
  toolModal.addEventListener('click', (e) => {
    if (e.target === toolModal) closeAllModals();
  });

  function showItemSurprise(payload) {
    closeAllModals();
    surpriseMedia.classList.remove('mt-media');
    if (payload.type === 'photo') {
      if (payload.photo && payload.photo.url) {
        surpriseMedia.innerHTML = `<img src="${payload.photo.url}" alt="Kỷ niệm" />`;
        surpriseTitle.textContent = 'Khoảnh khắc lung linh ✨';
        surpriseDesc.textContent = 'Chúc bạn một mùa Giáng Sinh thật ấm áp và tràn ngập niềm vui bên những người thương yêu!';
      } else {
        surpriseMedia.innerHTML = '<span>💖</span>';
        surpriseTitle.textContent = payload.card.title;
        surpriseDesc.textContent = payload.card.desc;
      }
    } else if (payload.type === 'gift') {
      surpriseMedia.innerHTML = '<span>🎁</span>';
      surpriseTitle.textContent = payload.wish.title;
      surpriseDesc.textContent = payload.wish.desc;
    } else if (payload.type === 'sticker') {
      if (payload.sticker.id === 'milktea') surpriseMedia.classList.add('mt-media');
      surpriseMedia.innerHTML = payload.sticker.id === 'milktea' ? milkTeaMarkup() : `<span>${payload.sticker.emoji}</span>`;
      surpriseTitle.textContent = payload.sticker.name;
      surpriseDesc.textContent = payload.sticker.wish;
    }
    surpriseModal.classList.remove('hidden');
  }

  // ================= RELAY ARCADE: Santa 3D -> Lật thẻ -> Nổ bóng -> Tổng kết -> Sinh nhật =================
  const ORDER = ['sleigh', 'santa', 'memory', 'balloon'];
  const NAMES = { sleigh: '🦌 Xe tuần lộc giao quà', santa: '🛵 Santa giao quà 3D', memory: '🎴 Lật thẻ Noel', balloon: '🎈 Nổ 18 bóng bay' };
  let idx = 0;
  let results = {};
  let wins = {};
  let pts = {};
  let transTimer = null;

  const $q = (sel) => document.querySelector(sel);
  const nextLabel = () => (idx + 1 < ORDER.length ? `Tiếp: ${NAMES[ORDER[idx + 1]]} ›` : '🏁 Xem tổng kết ›');

  function removeArcadeOverlays() {
    document.querySelectorAll('.scGame').forEach((g) => g.remove());
  }

  function snapshot() {
    const g = ORDER[idx];
    const t = (id) => (document.getElementById(id) || {}).textContent || '';
    const num = (s) => parseInt(String(s).replace(/[^\d].*$/, '').replace(/\D/g, ''), 10) || 0;
    if (g === 'sleigh') { results.sleigh = `🎁 ${sleighGame.count()} quà`; pts.sleigh = sleighGame.count() * 10; }
    if (g === 'santa') { results.santa = `🎁 ${t('sg-score').replace(/[^\d/]/g, '') || '?'} quà`; pts.santa = num(t('sg-score').replace(/^\D+/, '')) * 10; }
    if (g === 'memory') { results.memory = `🎴 ${t('mp').replace('Cặp: ', '')} cặp · ${t('mm').replace('Lượt: ', '')} lượt`; pts.memory = num(t('mp').replace('Cặp: ', '')) * 10; }
    if (g === 'balloon') { results.balloon = `🎈 ${t('bs').replace(/[^\d/]/g, '') || '?'} bóng`; pts.balloon = num(t('bs').replace(/^\D+/, '')) * 10; }
  }

  function stopCurrent() {
    snapshot();
    if (ORDER[idx] === 'sleigh') sleighGame.close();
    if (ORDER[idx] === 'santa') santaGame.close();
    removeArcadeOverlays();
  }

  function overlayBox(html) {
    const box = document.createElement('div');
    box.className = 'relay-box';
    box.style.cssText = 'position:fixed;inset:0;z-index:90;display:grid;place-items:center;padding:20px;background:rgba(6,8,22,.88);backdrop-filter:blur(8px);text-align:center;color:#fff';
    box.innerHTML = `<div class="modal-card" style="max-width:360px">${html}</div>`;
    document.body.appendChild(box);
    return box;
  }

  function clearRelayBoxes() {
    clearInterval(transTimer);
    document.querySelectorAll('.relay-box').forEach((b) => b.remove());
  }

  // Thẻ chuyển ván 3 giây
  function showTransition(name) {
    let n = 3;
    const box = overlayBox(`
      <h3 class="tool-modal-title">Ván ${idx + 1}/${ORDER.length}</h3>
      <p class="surprise-desc" style="margin-bottom:6px">${NAMES[name]}</p>
      <p class="surprise-desc" id="relay-count" style="font-size:2.2rem;font-weight:800;color:#ffd878">${n}</p>
      <button type="button" class="primary-btn" id="relay-go">Vào ngay ›</button>`);
    const go = () => {
      clearRelayBoxes();
      // Game 2 cũng phải chọn 1 trong 3 chế độ trước khi vào
      if (name === 'santa') pickMode(name, () => openGame(name));
      else openGame(name);
    };
    box.querySelector('#relay-go').onclick = go;
    transTimer = setInterval(() => {
      n -= 1;
      if (n <= 0) go();
      else box.querySelector('#relay-count').textContent = n;
    }, 900);
  }

  function badge() {
    const w = Object.values(wins).filter(Boolean).length;
    if (w >= 3) return '🏆 Siêu Santa 18+';
    if (w === 2) return '🦌 Tuần lộc tốc hành';
    if (w === 1) return '🎄 Người bạn Noel';
    return '🧸 Cố lên, vẫn đáng yêu!';
  }

  function summaryText() {
    const parts = ORDER.map((g) => results[g]).filter(Boolean);
    const total = Object.values(pts).reduce((a, b) => a + b, 0);
    return `Mình vừa chơi chuỗi game Noel: ${parts.join(' · ')} — tổng ${total} điểm, huy hiệu ${badge()}!`;
  }

  const LB_KEY = 'noelRelayBoard';
  const loadBoard = () => { try { return JSON.parse(localStorage.getItem(LB_KEY) || '[]'); } catch (e) { return []; } };
  function saveRecord(name, total) {
    try {
      const board = loadBoard();
      board.push({ name: (name || 'Bạn ẩn danh').slice(0, 20), total, t: Date.now() });
      board.sort((a, b) => b.total - a.total);
      localStorage.setItem(LB_KEY, JSON.stringify(board.slice(0, 8)));
      if (name) localStorage.setItem('noelRelayName', name.slice(0, 20));
    } catch (e) { /* bỏ qua nếu bị chặn lưu trữ */ }
  }
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function showSummary() {
    if (typeof onUnlockBirthday === 'function') onUnlockBirthday();
    try { sessionStorage.setItem('relaySummary', summaryText()); } catch (e) { /* bỏ qua */ }
    const rows = ORDER.map((g) => `<p class="surprise-desc" style="text-align:left">${NAMES[g]}: <b>${results[g] || 'bỏ qua'}</b></p>`).join('');
    const total = Object.values(pts).reduce((a, b) => a + b, 0);
    let savedName = '';
    try { savedName = localStorage.getItem('noelRelayName') || ''; } catch (e) { /* bỏ qua */ }
    const board = loadBoard().slice(0, 5);
    const boardHtml = board.length
      ? `<p class="surprise-desc" style="text-align:left;margin-top:8px"><b>🏅 Kỷ lục trên máy này</b></p>` +
        board.map((r, i) => `<p class="surprise-desc" style="text-align:left;font-size:.85rem">${i + 1}. ${esc(r.name)} — <b>${r.total}</b></p>`).join('')
      : '';
    const box = overlayBox(`
      <h3 class="tool-modal-title">Tổng kết chuỗi game 🎉</h3>
      <div class="surprise-media" style="font-size:44px">${badge().split(' ')[0]}</div>
      <p class="surprise-title">${badge().split(' ').slice(1).join(' ')}</p>
      ${rows}
      <p class="surprise-desc" style="margin-top:6px">Tổng điểm: <b style="color:#ffd878;font-size:1.3rem">${total}</b></p>
      <input type="text" id="relay-name" class="name-input" maxlength="20" placeholder="Tên của bạn (để lưu kỷ lục)" value="${esc(savedName)}" style="margin:8px 0" />
      ${boardHtml}
      <div class="sg-end-actions" style="margin-top:14px">
        <button type="button" class="primary-btn" id="relay-bday">🎂 Đến sinh nhật 18 tuổi của Vượng</button>
        <button type="button" class="nav-pill" id="relay-again">Chơi lại chuỗi</button>
      </div>`);
    const commit = () => saveRecord(box.querySelector('#relay-name').value.trim(), total);
    box.querySelector('#relay-bday').onclick = () => { commit(); clearRelayBoxes(); if (typeof onGoBirthday === 'function') onGoBirthday(); };
    box.querySelector('#relay-again').onclick = () => { commit(); clearRelayBoxes(); startRelay(0); };
  }

  // Sang ván kế tiếp (hoặc tổng kết nếu đã hết)
  function relayNext() {
    stopCurrent();
    if (idx + 1 < ORDER.length) {
      idx += 1;
      showTransition(ORDER[idx]);
    } else {
      showSummary();
    }
  }

  function startRelay(from = 0) {
    clearRelayBoxes();
    closeAllModals();
    if (from === 0) { results = {}; wins = {}; pts = {}; }
    idx = from;
    if (from === 0) pickMode(ORDER[idx], () => openGame(ORDER[idx]));
    else openGame(ORDER[idx]);
  }

  // Bảng chọn độ khó cho game 1 và 2 (0 = dễ, 1 = thường, 2 = khó)
  function pickMode(name, done) {
    if (document.getElementById('mode-pick')) return;
    const ov = document.createElement('div');
    ov.id = 'mode-pick';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:rgba(5,8,28,.88)';
    const btn = (m, name, desc, col) => `<button type="button" data-m="${m}" style="display:block;width:100%;margin:10px 0;padding:14px;border:0;border-radius:16px;background:${col};color:#10142b;font:700 1.15rem system-ui,sans-serif;cursor:pointer">${name}<br><small style="font-weight:400">${desc}</small></button>`;
    ov.innerHTML = `<div style="width:min(320px,86vw);text-align:center;color:#fff;font-family:system-ui,sans-serif"><h3>${NAMES[name]}</h3><p>Chọn 1 trong 3 chế độ để vào chơi</p>${btn(0, 'Dễ', 'Thong thả, nhiều cơ hội', '#8ff0b5')}${btn(1, 'Thường', 'Vừa sức', '#ffe08a')}${btn(2, 'Khó', 'Nhanh và gắt', '#ff9a9a')}</div>`;
    ov.addEventListener('click', (e) => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      window.__noelMode = Number(b.dataset.m);
      ov.remove();
      done();
    });
    document.body.appendChild(ov);
  }

  // Thắng ván Lật thẻ / Nổ bóng: thêm nút "Tiếp" vào màn kết thúc
  function onArcadeWin(name) {
    wins[name] = true;
    snapshot();
    const endDiv = $q('.scGame .end > div');
    if (endDiv && !endDiv.querySelector('.scNext')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scBtn scNext';
      b.textContent = nextLabel();
      b.onclick = relayNext;
      endDiv.insertBefore(b, endDiv.querySelector('.scBtn'));
    }
    if (window.Scene && window.Scene.card) window.Scene.card('Giỏi quá! 🎉', 'Bấm nút để qua ván tiếp theo', 2600);
  }

  // Nút "Bỏ qua ván" cho Lật thẻ / Nổ bóng
  function addSkipButton() {
    const g = Array.from(document.querySelectorAll('.scGame')).pop();
    if (!g) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'scBtn g';
    b.textContent = '⏭ Bỏ qua ván';
    b.style.cssText = 'position:absolute;left:12px;top:calc(12px + env(safe-area-inset-top));min-height:44px;padding:.4em 1em;margin:0;font-size:.85rem;z-index:2';
    b.onclick = relayNext;
    g.appendChild(b);
  }

  function openGame(name) {
    closeAllModals();
    removeArcadeOverlays();
    const k = ORDER.indexOf(name);
    if (k >= 0) idx = k;
    if (name === 'sleigh') {
      sleighGame.open();
    } else if (name === 'santa') {
      santaGame.open();
      // Nhãn nút trong game Santa theo chuỗi
      const bd = document.getElementById('sg-bday');
      if (bd) bd.textContent = nextLabel();
      const sw = document.getElementById('sg-switch-mem');
      if (sw) sw.textContent = '⏭ Bỏ qua ván';
    } else if (name === 'memory' && window.Scene && window.Scene.memoryGame) {
      window.Scene.memoryGame(() => onArcadeWin('memory'));
      addSkipButton();
    } else if (name === 'balloon' && window.Scene && window.Scene.balloonGame) {
      window.Scene.balloonGame(() => onArcadeWin('balloon'));
      addSkipButton();
    }
  }

  function openMemoryGame() { startRelay(1); }

  // Hạ nhẹ nhạc Noel khi đang chơi để SFX rõ hơn, trả lại khi hết ván (mượt, không cắt cụt)
  setInterval(() => {
    if (window.__noelLeaving || !audioEl || audioEl.paused) return;
    const sg = document.getElementById('santa-game');
    const inGame = (sg && !sg.classList.contains('hidden')) || document.querySelector('.scGame, .sl-root');
    const target = inGame ? 0.3 : 0.9;
    const v = audioEl.volume;
    if (Math.abs(v - target) > 0.02) audioEl.volume = Math.max(0, Math.min(1, v + Math.sign(target - v) * 0.04));
  }, 100);

  const switchMemBtn = document.getElementById('sg-switch-mem');
  if (switchMemBtn) switchMemBtn.addEventListener('click', relayNext);

  // 1. Chơi (Chọn 2 trò chơi Noel hoặc qua Sinh nhật 25/12)
  btnPlay.addEventListener('click', () => {
    closeAllModals();
    toolTitle.textContent = '🎮 Trò chơi Giáng Sinh';
    toolBody.innerHTML = `
      <div class="game-choice-list">
        <button type="button" class="game-choice-btn" id="pick-santa-game">
          <span class="gc-ico">🛵</span>
          <div>
            <strong>Santa giao 18 món quà</strong>
            <small>Chạy xe né chướng ngại, giao đủ 18 quà đón tuổi 18!</small>
          </div>
        </button>
        <button type="button" class="game-choice-btn" id="pick-memory-game">
          <span class="gc-ico">🎴</span>
          <div>
            <strong>Lật thẻ Noel</strong>
            <small>Tìm đủ 8 cặp biểu tượng Giáng Sinh thật nhanh!</small>
          </div>
        </button>
        <button type="button" class="game-choice-btn" id="pick-goto-bday">
          <span class="gc-ico">🎂</span>
          <div>
            <strong>Đến sinh nhật Vượng (25/12)</strong>
            <small>Cùng thổi 18 ngọn nến, nổ bóng bay và gửi lời chúc!</small>
          </div>
        </button>
      </div>
    `;
    toolModal.classList.remove('hidden');

    document.getElementById('pick-santa-game').addEventListener('click', () => {
      startRelay(0);
    });

    document.getElementById('pick-memory-game').addEventListener('click', openMemoryGame);

    document.getElementById('pick-goto-bday').addEventListener('click', () => {
      closeAllModals();
      if (typeof onGoBirthday === 'function') onGoBirthday();
    });
  });

  // 2. Ảnh (Toggle / View Photos)
  btnPhotos.addEventListener('click', () => {
    closeAllModals();
    toolTitle.textContent = '✿ Ảnh trên cây thông';
    const thumbs = scene.photos.length
      ? scene.photos.map((p) => `<div class="photo-thumb"><img src="${p.url}" alt="Ảnh" /></div>`).join('')
      : '<p style="font-size:0.88rem;color:rgba(255,255,255,0.75)">Chưa có ảnh riêng nào. Bấm "Chọn ảnh" để tải ảnh của bạn lên cây thông nha!</p>';
    toolBody.innerHTML = `
      <label style="display:flex;align-items:center;justify-content:space-between;font-size:0.95rem">
        <span>Hiển thị quả cầu ảnh trên cây</span>
        <input type="checkbox" id="toggle-photos-chk" ${scene.showPhotos ? 'checked' : ''} style="width:18px;height:18px" />
      </label>
      <div class="photo-thumb-grid">${thumbs}</div>
      <button type="button" class="primary-btn" id="quick-upload-btn">📷 Thêm ảnh ngay</button>
    `;
    toolModal.classList.remove('hidden');

    document.getElementById('toggle-photos-chk').addEventListener('change', (e) => {
      scene.showPhotos = e.target.checked;
      btnPhotos.classList.toggle('active', scene.showPhotos);
    });
    document.getElementById('quick-upload-btn').addEventListener('click', () => {
      fileInput.click();
    });
  });

  // 3. Cây tên
  btnNameTree.addEventListener('click', () => {
    closeAllModals();
    toolTitle.textContent = '🎄 Cây tên Giáng Sinh';
    toolBody.innerHTML = `
      <p style="font-size:0.88rem;color:rgba(255,255,255,0.8)">Nhập tên hoặc lời nhắn ngắn để tỏa sáng trên đỉnh cây thông:</p>
      <input type="text" id="custom-name-input" class="name-input" maxlength="26" placeholder="Ví dụ: Merry Christmas..." value="${scene.customName}" />
      <button type="button" class="primary-btn" id="save-name-btn">Lưu tên lên cây</button>
    `;
    toolModal.classList.remove('hidden');

    document.getElementById('save-name-btn').addEventListener('click', () => {
      const val = document.getElementById('custom-name-input').value;
      scene.setCustomName(val);
      btnNameTree.classList.toggle('active', Boolean(scene.customName));
      if (scene.progress < 13 || scene.progress >= 45) {
        scene.jumpToProgress(22);
      }
      closeAllModals();
    });
  });

  // 4. Sticker
  btnSticker.addEventListener('click', () => {
    closeAllModals();
    toolTitle.textContent = '🧸 Sticker các bạn nhỏ';
    toolBody.innerHTML = `
      <label style="display:flex;align-items:center;justify-content:space-between;font-size:0.95rem">
        <span>Hiển thị các bạn nhỏ quanh cây</span>
        <input type="checkbox" id="toggle-stickers-chk" ${scene.showStickers ? 'checked' : ''} style="width:18px;height:18px" />
      </label>
      <div class="sticker-grid">
        ${STICKER_POOL.map((s) => `
          <button type="button" class="sticker-chip ${scene.enabledStickers.has(s.id) ? 'selected' : ''}" data-sid="${s.id}">
            <span class="emo">${s.emoji}</span>
            <span>${s.name}</span>
          </button>
        `).join('')}
      </div>
    `;
    toolModal.classList.remove('hidden');

    document.getElementById('toggle-stickers-chk').addEventListener('change', (e) => {
      scene.showStickers = e.target.checked;
    });
    toolBody.querySelectorAll('.sticker-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        scene.toggleSticker(chip.dataset.sid);
        chip.classList.toggle('selected', scene.enabledStickers.has(chip.dataset.sid));
      });
    });
  });

  // 5. Màu
  btnColor.addEventListener('click', () => {
    closeAllModals();
    toolTitle.textContent = '🎨 Chọn bảng màu ánh sáng';
    toolBody.innerHTML = `
      <div class="palette-grid">
        ${COLOR_THEMES.map((t) => `
          <button type="button" class="palette-item ${scene.theme.id === t.id ? 'selected' : ''}" data-tid="${t.id}">
            <span class="palette-swatch" style="background:${t.swatch}"></span>
            <span>${t.name}</span>
          </button>
        `).join('')}
      </div>
    `;
    toolModal.classList.remove('hidden');

    toolBody.querySelectorAll('.palette-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        scene.setTheme(btn.dataset.tid);
        toolBody.querySelectorAll('.palette-item').forEach((b) => b.classList.toggle('selected', b === btn));
      });
    });
  });

  // 6. Nhạc
  btnMusic.addEventListener('click', () => {
    if (audioEl.paused) {
      audioEl.play().catch(() => {});
      btnMusic.classList.remove('muted');
      btnMusic.classList.add('active');
    } else {
      audioEl.pause();
      btnMusic.classList.add('muted');
      btnMusic.classList.remove('active');
    }
  });

  // 7. Chọn ảnh
  btnUpload.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const loaded = [];
    let remaining = files.length;

    files.forEach((f) => {
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        loaded.push({ url, img });
        remaining -= 1;
        if (remaining === 0) {
          scene.setPhotos([...scene.photos, ...loaded]);
          scene.showPhotos = true;
          btnPhotos.classList.add('active');
          if (!toolModal.classList.contains('hidden')) {
            btnPhotos.click();
          }
        }
      };
      img.src = url;
    });
  });

  return {
    showItemSurprise,
    openSantaGame: () => startRelay(0),
    openMemoryGame,
    relayNext,
  };
}
