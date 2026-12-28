const optionRow = (n, k, v) =>
  `<div class="row">${tr(n)}<span>${v.map(([x, l]) => `<button data-k="${k}" data-v="${x}">${l ? tr(l) : `<i class="dot" style="background:${x}"></i>`}</button>`).join('')}</span></div>`;
const sliderRow = (n, k, min, max, step) =>
  `<div class="row">${tr(n)}<input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${prefs[k]}"></div>`;
function buildPanel() {
  byId('cfg').innerHTML =
    optionRow('Theme', 'theme', [
      ['light', 'Light'],
      ['dark', 'Dark'],
    ]) +
    optionRow('Size', 'ui', [
      ['0.85', 'S'],
      ['1', 'M'],
      ['1.15', 'L'],
      ['1.3', 'XL'],
    ]) +
    optionRow('Toolbar', 'pos', [
      ['b', 'Bottom'],
      ['l', 'Left'],
      ['r', 'Right'],
    ]) +
    optionRow('Background', 'bg', [['#101011'], ['#000000'], ['#1c1c1e'], ['#e9e9ec']]) +
    optionRow('Guide', 'grid', [
      ['dots', 'Dots'],
      ['lines', 'Grid'],
      ['none', 'None'],
    ]) +
    optionRow('Accent', 'a', [['#9d7bff'], ['#14d9d6'], ['#ff3d9a'], ['#f08c3a']]) +
    sliderRow('Pen size', 'w', 1, 16, 1) +
    sliderRow('Stabilizer', 'stab', 0, 1, 0.05) +
    sliderRow('Dim while drawing', 'dim', 0, 0.8, 0.05);
}
byId('cfg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    prefs[b.dataset.k] = b.dataset.v;
    applyPreferences();
  }
};
// Selector de color de acento
const hsvToHex = (h, s, v) =>
  '#' +
  [5, 3, 1]
    .map((n) => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1))))
        .toString(16)
        .padStart(2, '0');
    })
    .join('');
let hsv,
  drag = null;
function hexToHsv(x) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255),
    v = Math.max(r, g, b),
    d = v - Math.min(r, g, b);
  const h = !d ? 0 : v == r ? ((g - b) / d + 6) % 6 : v == g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, v ? d / v : 0, v];
}
function updateColorWheel() {
  if (!hsv || hsvToHex(...hsv) != prefs.a) hsv = hexToHsv(prefs.a);
  const [h, sa, v] = hsv,
    a = (h * Math.PI) / 180;
  byId('sq').style.background =
    `linear-gradient(to top,#000,#0000),linear-gradient(to right,#fff,hsl(${h},100%,50%))`;
  byId('kh').style.left = 108 + 97 * Math.sin(a) + 'px';
  byId('kh').style.top = 108 - 97 * Math.cos(a) + 'px';
  byId('ks').style.left = 50 + sa * 116 + 'px';
  byId('ks').style.top = 50 + (1 - v) * 116 + 'px';
  byId('hex').textContent = prefs.a.toUpperCase();
}
function pickColor(e) {
  const r = byId(drag == 'sq' ? 'sq' : 'wheel').getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height,
    cl = (n) => Math.max(0, Math.min(1, n));
  if (drag == 'sq') hsv = [hsv[0], cl(x), 1 - cl(y)];
  else
    hsv = [
      ((Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI + 360) % 360,
      hsv[1] || 0.6,
      hsv[2] || 1,
    ];
  prefs.a = hsvToHex(...hsv);
  applyPreferences();
}
byId('wheel').onpointerdown = (e) => {
  drag = e.target.id == 'sq' ? 'sq' : 'ring';
  byId('wheel').setPointerCapture(e.pointerId);
  pickColor(e);
};
byId('wheel').onpointermove = (e) => {
  if (drag) pickColor(e);
};
byId('wheel').onpointerup = byId('wheel').onpointercancel = () => (drag = null);
byId('zs').onclick = byId('th').onclick = byId('lg').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    prefs[b.dataset.k] = b.dataset.v;
    applyPreferences();
  }
};
byId('cfg').oninput = (e) => {
  prefs[e.target.dataset.k] = +e.target.value;
  applyPreferences();
};
