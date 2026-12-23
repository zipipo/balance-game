const C = ["#ffd45e", "#7ff0b5", "#fff6df", "#ff9fb0", "#8fd4ff"];
const bulb = (x, y, i, s) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><rect x="-4" y="-4" width="8" height="8" rx="2" fill="#0b5a3a"/><path d="M0 3C10 3 11 14 0 25C-11 14-10 3 0 3z" fill="#3b141855"/><g class="bulb" style="--i:${i};--r:${Math.random().toFixed(2)}"><circle cy="13" r="30" fill="url(#g${i % 5})"/><path d="M0 3C10 3 11 14 0 25C-11 14-10 3 0 3z" fill="${C[i % 5]}"/></g></g>`;
export const defs = `<defs>${C.map((c, i) => `<radialGradient id="g${i}"><stop stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}</defs>`;
// 두 점 사이에 늘어진 전선 + 전구
export function swag(x1, y1, x2, y2, sag, n, i0 = 0, s = 1) {
  const q = (a, b, c, t) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2;
  let h = `<path d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#0b5a3a" stroke-width="${3.5 * s}"/>`;
  for (let k = 0; k < n; k++) { const t = (k + .5) / n; h += bulb(q(x1, cx, x2, t), q(y1, cy, y2, t), i0 + k, s); }
  return h;
}
// 화면 맨 위 전구 줄
export function top(svg, span, s) {
  const draw = () => {
    const w = svg.clientWidth || innerWidth, n = Math.max(2, Math.round(w / span)), d = w / n, k = s();
    svg.innerHTML = defs + Array.from({ length: n }, (_, i) => swag(i * d, 2 * k, (i + 1) * d, 2 * k, 26 * k, 5, i * 5, k)).join("");
  };
  draw(); addEventListener("resize", draw);
}
let m = 0; const root = document.documentElement; root.classList.add("m0");
setInterval(() => { root.classList.remove("m" + m); m = (m + 1) % 4; root.classList.add("m" + m); }, 5000);
