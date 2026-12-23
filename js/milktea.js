// Hoạt ảnh Trà sữa Noel (SVG + CSS, không cần thư viện). milkTeaMarkup() trả về HTML để gắn vào modal.
const CSS = `
.mt-wrap{width:190px;height:230px;margin:0 auto;display:block}
.mt-wrap svg{width:100%;height:100%;overflow:visible}
.mt-float{animation:mtFloat 3.6s ease-in-out infinite;transform-origin:100px 230px}
@keyframes mtFloat{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(-6px) rotate(1.2deg)}}
.mt-liquid{animation:mtSip 6s ease-in-out infinite}
@keyframes mtSip{0%,12%{transform:translateY(0)}38%,52%{transform:translateY(16px)}78%,100%{transform:translateY(0)}}
.mt-pearl{animation:mtBob 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mtBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.mt-snow{opacity:0;font:14px system-ui,sans-serif;fill:#fff;animation:mtSnow 3.8s ease-in infinite}
@keyframes mtSnow{0%{opacity:0;transform:translate(0,0) scale(.6)}15%{opacity:.95}100%{opacity:0;transform:translate(var(--dx,6px),-58px) scale(1.1)}}
.mt-star{animation:mtTwinkle 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes mtTwinkle{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
.mt-straw{animation:mtStraw 6s ease-in-out infinite;transform-origin:118px 70px}
@keyframes mtStraw{0%,12%,78%,100%{transform:rotate(0)}38%,52%{transform:rotate(-3deg)}}
@media (prefers-reduced-motion:reduce){.mt-float,.mt-liquid,.mt-pearl,.mt-snow,.mt-star,.mt-straw{animation:none}.mt-snow{opacity:.7}}
`;

let injected = false;
function ensureCss() {
  if (injected || document.getElementById('mt-style')) { injected = true; return; }
  const st = document.createElement('style');
  st.id = 'mt-style';
  st.textContent = CSS;
  document.head.appendChild(st);
  injected = true;
}

let uid = 0;
export function milkTeaMarkup() {
  ensureCss();
  const id = `mt${++uid}`; // id duy nhất để mở nhiều lần không trùng clipPath/gradient
  const pearls = [[78, 204], [92, 207], [106, 205], [120, 207], [133, 203], [85, 193], [100, 196], [114, 194], [127, 192], [94, 183], [110, 184]]
    .map(([x, y], i) => `<g class="mt-pearl" style="animation-delay:${(i * 0.21).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="6.2" fill="#2a1a14"/><circle cx="${x - 2}" cy="${y - 2.2}" r="1.7" fill="#fff" opacity=".55"/></g>`).join('');
  const snow = [[78, 0.0, 8], [100, 1.1, -6], [122, 2.2, 10], [90, 2.9, -10], [112, 0.6, 4]]
    .map(([x, d, dx]) => `<text class="mt-snow" x="${x}" y="60" style="animation-delay:${d}s;--dx:${dx}px">❄</text>`).join('');
  const stars = [[28, 70, 0], [174, 96, 0.7], [40, 168, 1.3], [166, 186, 0.3]]
    .map(([x, y, d]) => `<path class="mt-star" style="animation-delay:${d}s" d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z" fill="#ffe9a8"/>`).join('');
  return `<div class="mt-wrap" role="img" aria-label="Ly trà sữa Noel">
<svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="${id}c"><path d="M54 84 L146 84 L136 208 Q135 220 124 220 L76 220 Q65 220 64 208 Z"/></clipPath>
    <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c9a4"/><stop offset="1" stop-color="#b9794f"/></linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
    <pattern id="${id}s" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="8" height="8" fill="#ff3b4e"/><rect width="4" height="8" fill="#fff"/></pattern>
    <radialGradient id="${id}h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9fe0ff" stop-opacity=".45"/><stop offset="1" stop-color="#9fe0ff" stop-opacity="0"/></radialGradient>
  </defs>
  <ellipse cx="100" cy="226" rx="58" ry="7" fill="#000" opacity=".28"/>
  <circle cx="100" cy="130" r="92" fill="url(#${id}h)"/>
  ${stars}
  <g class="mt-float">
    <g class="mt-straw"><polygon points="114,18 123,20 108,92 100,90" fill="url(#${id}s)"/><polygon points="114,18 123,20 124,15 116,12" fill="#ff3b4e"/></g>
    <g clip-path="url(#${id}c)">
      <rect x="40" y="70" width="120" height="160" fill="#f4e6d6" opacity=".35"/>
      <g class="mt-liquid">
        <rect x="40" y="100" width="120" height="130" fill="url(#${id}t)"/>
        <ellipse cx="100" cy="100" rx="52" ry="5" fill="#f6e3c8"/>
      </g>
      ${pearls}
      <rect x="40" y="70" width="120" height="160" fill="url(#${id}g)"/>
    </g>
    <path d="M54 84 L146 84 L136 208 Q135 220 124 220 L76 220 Q65 220 64 208 Z" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
    <path d="M59 126 L141 126 L139 160 L61 160 Z" fill="#d7263d"/>
    <rect x="58" y="122" width="84" height="8" rx="4" fill="#fff"/>
    <text x="100" y="151" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">NOEL</text>
    <path d="M52 84 Q52 52 100 50 Q148 52 148 84 Z" fill="#fff" fill-opacity=".38" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>
    <rect x="48" y="82" width="104" height="7" rx="3.5" fill="#fff" fill-opacity=".9"/>
    <g transform="translate(70 58)"><path d="M0 6 Q8-6 16 4 Q9 5 0 6Z" fill="#2fa564"/><path d="M14 4 Q24-6 32 6 Q22 6 14 4Z" fill="#23864f"/><circle cx="14" cy="6" r="3.6" fill="#ff3b4e"/><circle cx="19" cy="8" r="3.2" fill="#e12a42"/><circle cx="10" cy="9" r="3" fill="#ff5a6e"/></g>
    ${snow}
  </g>
</svg></div>`;
}
