import { initLockScreen } from './lockscreen.js';
import { ChristmasScene } from './scenes.js';
import { initModals } from './modals.js';
import { initNoelEvents } from './noel-events.js';

const lockScreenEl = document.getElementById('lock-screen');
const experienceScreen = document.getElementById('experience-screen');
const sceneCanvas = document.getElementById('scene-canvas');
const audioEl = document.getElementById('bg-music');
const btnMusic = document.getElementById('btn-music');
const btnGotoBday = document.getElementById('btn-goto-bday');

const topHintEl = document.getElementById('top-hint');
const subtitleEl = document.getElementById('subtitle-text');
const progressPercentEl = document.getElementById('progress-percent');
const sliderWrap = document.getElementById('slider-wrap');
const sliderFill = document.getElementById('slider-fill');
const sliderThumb = document.getElementById('slider-thumb');
const stageLabelEl = document.getElementById('stage-label');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnNextGame = document.getElementById('btn-next-game');
const btnGotoGame = document.getElementById('btn-goto-game');

const STAGE_STOPS = [0, 11, 45, 64, 87];

let lastSubtitleKey = '';
let lastHintText = '';
let bdayUnlocked = false;
let sceneBound = false;

function fadeOutNoel() {
  window.__noelLeaving = true;
  const v = audioEl.volume;
  let k = 10;
  const iv = setInterval(() => {
    audioEl.volume = Math.max(0, v * (--k / 10));
    if (k <= 0) {
      clearInterval(iv);
      audioEl.pause();
      audioEl.volume = v;
    }
  }, 100);
}

function goToBirthday() {
  if (window.DotFX && !window.__bdayGo) {
    if (window.__bdayDots) return;
    window.__bdayDots = true;
    window.DotFX.transition(() => { window.__bdayGo = true; goToBirthday(); });
    return;
  }
  if (window.Scene && typeof window.Scene.go === 'function') {
    window.Scene.go('loichuc.html', 'Sinh nhật Vượng 🎂', '25/12 · tuổi 18', fadeOutNoel);
  } else {
    fadeOutNoel();
    window.location.href = 'loichuc.html';
  }
}

btnGotoBday.addEventListener('click', goToBirthday);
btnGotoGame.textContent = '🎮 Vào chơi game';

function getStageLabel(p) {
  if (p < 11) return '';
  if (p < 45) return 'Cây thông';
  if (p < 64) return 'Ngân hà';
  if (p < 87) return 'Trái tim';
  return 'Lời cuối';
}

function getTopHint() {
  return '';
}

function getSubtitleSpec(p) {
  if (p < 4) return { key: 'none', text: '' };
  if (p >= 98) return { key: 'done', text: '🎮 Đến phần chơi game rồi! Bấm “Vào chơi game” nhé' };
  if (p < 11) return { key: 'a', text: 'Merry Christmas 🎄' };
  if (p < 45) return { key: 'b', text: 'Noel xanh · ' + Math.round(p) + '%' };
  if (p < 64) return { key: 'c', text: 'Chạm sao băng để ước' };
  if (p < 87) return { key: 'd', text: 'Gửi bạn trái tim ♡' };
  return { key: 'e', text: 'Chúc bạn thuận lợi · khỏe mạnh · may mắn' };
}

// p = % tiến trình, idx = chỉ số sự kiện trong noel-events.js
const AUTO_EVENT_POINTS = [
  { p: 17, idx: 0 },
  { p: 51, idx: 4 },
  { p: 74, idx: 22 },
];
let autoEventsDone = new Set();
let noelEvents = null;

function updateHUD(p) {
  const pct = Math.round(p);
  progressPercentEl.textContent = pct >= 100 ? '100% · Đã mở khóa' : `${pct}%`;
  sliderFill.style.width = `${p}%`;
  sliderThumb.style.left = `${p}%`;

  const stageLabel = getStageLabel(p);
  stageLabelEl.textContent = stageLabel;
  stageLabelEl.style.left = `${Math.min(92, Math.max(8, p))}%`;
  stageLabelEl.style.opacity = stageLabel ? '1' : '0';

  const hint = getTopHint(p);
  if (hint !== lastHintText) {
    lastHintText = hint;
    topHintEl.textContent = hint;
  }

  const spec = getSubtitleSpec(p);
  if (spec.key !== lastSubtitleKey || (spec.key === 'b' && subtitleEl.textContent !== spec.text)) {
    lastSubtitleKey = spec.key;
    if (spec.html !== undefined) {
      subtitleEl.innerHTML = spec.html;
    } else {
      subtitleEl.textContent = spec.text;
    }
  }

  // Sự kiện Noel Việt Nam tự động theo tiến trình (mỗi mốc chỉ chạy 1 lần)
  if (noelEvents && scene.playing) {
    for (const cp of AUTO_EVENT_POINTS) {
      if (p >= cp.p && p < cp.p + 2 && !autoEventsDone.has(cp.p)) {
        autoEventsDone.add(cp.p);
        noelEvents.triggerRandom(cp.idx);
        break;
      }
    }
  }

  const atEnd = p >= 98;
  btnNext.classList.toggle('invisible', p >= 87);
  btnPrev.classList.toggle('invisible', p < 2 || atEnd);
  btnPrev.classList.toggle('invisible', p < 2);
  btnGotoGame.classList.toggle('hidden', !atEnd);
  btnNextGame.classList.add('hidden'); // chỉ còn 1 nút “Bước vào” ở 100%
  btnGotoBday.classList.toggle('hidden', !bdayUnlocked);

  const cta = !btnNextGame.classList.contains('hidden') ? btnNextGame : btnGotoGame;
  if (atEnd && cta && !cta.classList.contains('hidden')) {
    const r = cta.getBoundingClientRect();
    scene.attractTarget = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  } else {
    scene.attractTarget = null;
  }
}

let modalApi = null;

const scene = new ChristmasScene(sceneCanvas, {
  onProgress: updateHUD,
  onItemClick: (payload) => {
    if (modalApi) modalApi.showItemSurprise(payload);
  },
});

noelEvents = initNoelEvents(scene);
document.getElementById('btn-vn-event').addEventListener('click', () => noelEvents.triggerRandom());
document.getElementById('btn-vn-letter').addEventListener('click', () => noelEvents.showLetter());

// Cứ ~22 giây lại có thêm một sự kiện ngẫu nhiên (không chạy khi đang chơi game / mở hộp thoại)
function isBusy() {
  const hiddenOrMissing = (id) => {
    const el = document.getElementById(id);
    return !el || el.classList.contains('hidden');
  };
  if (document.querySelector('.scGame, .relay-box, .sl-root')) return true;
  return !(hiddenOrMissing('santa-game') && hiddenOrMissing('surprise-modal') && hiddenOrMissing('tool-modal') && hiddenOrMissing('vn-letter-ov'));
}
setInterval(() => {
  if (false && scene.playing && !isBusy() && !document.hidden && Math.random() < 0.8) { // tắt sự kiện chạy ngang ngẫu nhiên
    noelEvents.triggerAmbient();
  }
}, 22000);

modalApi = initModals(scene, audioEl, {
  onUnlockBirthday: () => {
    bdayUnlocked = true;
    btnGotoBday.classList.remove('hidden');
  },
  onGoBirthday: goToBirthday,
});

function openNoelGame3D() {
  if (!modalApi) return;
  if (window.DotFX) {
    const r = (btnGotoGame.classList.contains('hidden') ? btnNextGame : btnGotoGame).getBoundingClientRect();
    window.DotFX.transition(() => modalApi.openSantaGame(), { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  } else {
    modalApi.openSantaGame();
  }
}
btnGotoGame.addEventListener('click', openNoelGame3D);
btnNextGame.addEventListener('click', openNoelGame3D);

// Slider scrub interaction
let scrubbing = false;
function scrubToClientX(clientX) {
  const rect = sliderWrap.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  scene.jumpToProgress(ratio * 100);
}

sliderWrap.addEventListener('pointerdown', (e) => {
  scrubbing = true;
  sliderWrap.setPointerCapture(e.pointerId);
  scrubToClientX(e.clientX);
});

sliderWrap.addEventListener('pointermove', (e) => {
  if (scrubbing) scrubToClientX(e.clientX);
});

sliderWrap.addEventListener('pointerup', () => {
  scrubbing = false;
});

// < Lùi and Tiếp > navigation buttons
btnPrev.addEventListener('click', () => {
  const p = scene.progress;
  let target = 0;
  for (let i = STAGE_STOPS.length - 1; i >= 0; i--) {
    if (p > STAGE_STOPS[i] + 2) {
      target = STAGE_STOPS[i];
      break;
    }
  }
  scene.jumpToProgress(target);
});

btnNext.addEventListener('click', () => {
  const p = scene.progress;
  let target = 87;
  for (let i = 0; i < STAGE_STOPS.length; i++) {
    if (p < STAGE_STOPS[i] - 0.5) {
      target = STAGE_STOPS[i];
      break;
    }
  }
  scene.jumpToProgress(target);
});

const NOEL_BEATS = [0.28, 0.63, 1.0, 1.35, 1.72, 2.07, 2.41, 2.67, 2.95, 3.3, 3.83, 4.18, 4.55, 4.9, 5.25, 5.6, 5.97, 6.32, 6.66, 7.04, 7.38, 7.73, 8.08, 8.43, 8.8, 9.15, 9.5, 9.87, 10.22, 10.57, 10.91, 11.28, 11.63, 11.98, 12.33, 12.7, 13.05, 13.4, 13.77, 14.12, 14.47, 14.81, 15.16, 15.53, 15.88, 16.25, 16.58, 16.95, 17.3, 17.65, 18.02, 18.37, 18.72, 19.06, 19.44, 19.78, 20.13, 20.41, 20.85, 21.2, 21.55, 21.92, 22.27, 22.64, 22.99, 23.34, 23.68, 24.03, 24.38, 24.75, 25.1, 25.45, 25.8, 26.19, 26.54, 26.91, 27.59, 27.89, 28.82, 29.3, 29.58, 30.07, 30.35, 31.02, 31.35, 31.81, 32.28, 32.81, 33.27, 33.97, 34.32, 34.62, 35.09, 35.5, 35.97, 36.39, 36.66, 37.36, 37.85, 38.22, 38.52, 38.92, 39.45, 40.01, 40.29, 40.63, 41.03, 41.4, 41.68, 42.1, 42.47, 42.79, 43.17, 43.51, 43.84, 44.23, 44.58, 45.02, 45.3, 45.67, 46.0, 46.37, 46.72, 47.07, 47.42, 47.72, 47.97, 48.25, 48.6, 49.2, 49.55, 49.92, 50.27, 50.62, 50.97, 51.34, 51.69, 52.04, 52.38, 52.73, 53.1, 53.41, 53.8, 54.17, 54.52, 54.87, 55.22, 55.59, 55.94, 56.29, 56.63, 57.0, 57.35, 57.7, 58.05, 58.42, 58.77, 59.12, 59.49, 59.84, 60.19, 60.53, 60.91, 61.25, 61.63, 61.95, 62.3, 62.67, 63.02, 63.37, 63.74, 64.09, 64.44, 64.81, 65.16, 65.5, 65.85, 66.2, 66.57, 66.92, 67.27, 67.62, 67.99, 68.36, 68.68, 69.06, 69.4, 69.78, 70.1, 70.47, 70.82, 71.17, 71.47, 71.89, 72.24, 72.59, 72.96, 73.31, 73.65, 73.96, 74.37, 74.72, 75.07, 75.44, 75.79, 76.14, 76.49, 76.86, 77.21, 77.55, 77.9, 78.27, 78.62, 78.97, 79.34, 79.69, 80.04, 80.39, 80.74, 81.11, 81.46, 81.83, 82.15, 82.52, 82.87, 83.22, 83.57, 83.94, 84.29, 84.66, 84.99, 85.36, 85.61, 86.05, 86.42, 86.77, 87.12, 87.49, 87.84, 88.19, 88.54, 88.89, 89.26, 89.61, 89.95, 90.3, 90.67, 90.98, 91.37, 91.7, 92.09, 92.44, 93.2, 93.51, 93.79, 94.04, 94.97, 95.36];
let beatIdx = 0;
let beatVal = 0;
let beatCount = 0;
let prevAudioT = 0;

(function decayBeat() {
  requestAnimationFrame(decayBeat);
  beatVal *= 0.9;
  document.documentElement.style.setProperty('--b', beatVal.toFixed(2));
})();

function startNoelMusic() {
  audioEl.volume = 0.9;
  audioEl.playbackRate = 1;
  if (!sceneBound && window.Scene && typeof window.Scene.bind === 'function') {
    sceneBound = true;
    window.Scene.env = '00002346668455222458467686665534666756874543244864466634411244584458334333556345574243224345655953554365755567555411456576786463112585466674665545668666844543356845667355434656563386763224495565764431155538557835632368754678555223556676683551114674675945643446764331011223333232111013221001201121221231123220000210133102233210011331233023223315434333332233311012113310433310044433223222344541244433421114334333234343324334322111313333232323432431434143132323434333232432321111145566766665796796676545596669966753256759768855755448666789547333675976895575336895678957842276868999467543489557695473102677977896874334856688966734566687578547443457656596664335565966965763245957687745735477687787474122596467895875357888887966653356955678556533568775485454235685546865553335558657845633467865778555323657676694664345785776956633357778668745534459555787556344665864573454445774455845644355567669656434668555675454225575866864642346657667667777777731100009998634300000000';
    window.Scene.bind(audioEl, (_lvl, _b, t) => {
      if (t < prevAudioT - 1) beatIdx = 0;
      prevAudioT = t;
      let hit = false;
      while (beatIdx < NOEL_BEATS.length && NOEL_BEATS[beatIdx] <= t) {
        if (t - NOEL_BEATS[beatIdx] < 0.15) hit = true;
        beatIdx += 1;
      }
      if (hit) {
        beatVal = 1;
        beatCount += 1;
        // (bỏ cú huých xoay theo nhịp: vòng quay cây thông do camera điều khiển, không bị lệch)
        if (beatCount % 6 === 0 && scene.progress >= 12 && scene.progress < 64) {
          scene.spawnEmojiRain(['❄️', '⭐', '🔔'], 3);
        }
      }
    }, [
      [0.3, () => {
        if (window.Scene.card) window.Scene.card('🔔 Jingle Bells!', 'Nhún nhảy theo nhạc Giáng Sinh nào', 2400);
      }],
    ]);
  }
  audioEl.play().then(() => {
    btnMusic.classList.add('active');
    btnMusic.classList.remove('muted');
  }).catch(() => {
    btnMusic.classList.add('muted');
  });
}

// Check if returning from sinhnhat.html (?skipLock=1)
const params = new URLSearchParams(window.location.search);
if (params.get('skipLock') === '1') {
  lockScreenEl.classList.add('hidden');
  experienceScreen.classList.remove('hidden');
  scene.resize();
  scene.jumpToProgress(22);
  scene.start();
  startNoelMusic();
} else {
  // Start Lock Screen
  initLockScreen((phase) => {
    if (phase === 'audio') {
      startNoelMusic();
    } else if (phase === 'scene') {
      experienceScreen.classList.remove('hidden');
      scene.resize();
      scene.jumpToProgress(2);
      scene.start();
    }
  });
}
