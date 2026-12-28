// Lienzo y estado general
const byId = (id) => document.getElementById(id),
  canvas = byId('c'),
  ctx = canvas.getContext('2d');
let items = [],
  selection = new Set(),
  view = {
    x: 0,
    y: 0,
    z: 1,
  },
  mode = null,
  undoStack = [],
  bitmaps = new Map(),
  db,
  uid = Date.now(),
  saveTimer;
const pointers = new Map();
let gesture = null;
function resizeCanvas() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  draw();
}
// Convierte coordenadas de pantalla a coordenadas del tablero
const toWorld = (x, y) => ({
  x: (x - view.x) / view.z,
  y: (y - view.y) / view.z,
});
const selectedItems = () => items.filter((o) => selection.has(o.id)),
  targetItems = () => (selection.size ? selectedItems() : items.filter((o) => o.t != 'pen'));
function boundingBox(a) {
  const x = Math.min(...a.map((o) => o.x)),
    y = Math.min(...a.map((o) => o.y));
  return {
    x,
    y,
    w: Math.max(...a.map((o) => o.x + o.w)) - x,
    h: Math.max(...a.map((o) => o.y + o.h)) - y,
  };
}
let prefs = {
  lang: 'en',
  snd: 'on',
  br: 'pen',
  folders: [],
    bg: '#101011',
    grid: 'dots',
    a: '#9d7bff',
    col: '#ff3d9a',
    w: 4,
    stab: 0.5,
    dim: 0.35,
  },
  editing = null,
  exporting = false,
  barKey = '';
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('rbp4')));
} catch (e) {}
// Dibujo del lienzo
function draw() {
  const d = devicePixelRatio,
    z = view.z;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!exporting) {
    ctx.fillStyle = prefs.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (prefs.grid != 'none') {
      let st = 40 * z;
      while (st < 22) st *= 4;
      while (st > 90) st /= 4;
      ctx.fillStyle = prefs.bg == '#e9e9ec' ? '#0002' : '#fff2';
      for (let x = ((view.x % st) + st) % st; x < innerWidth; x += st) {
        if (prefs.grid == 'lines') ctx.fillRect(x * d, 0, d, canvas.height);
        else
          for (let y = ((view.y % st) + st) % st; y < innerHeight; y += st)
            ctx.fillRect(x * d - d, y * d - d, 2 * d, 2 * d);
      }
      if (prefs.grid == 'lines')
        for (let y = ((view.y % st) + st) % st; y < innerHeight; y += st)
          ctx.fillRect(0, y * d, canvas.width, d);
    }
  }
  ctx.setTransform(d * z, 0, 0, d * z, d * view.x, d * view.y);
  const focus = !exporting && (mode == 'pen' || !byId('ed').hidden);
  for (const o of items.filter((o) => o.t != 'pen').concat(items.filter((o) => o.t == 'pen'))) {
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.t == 'img') {
      const b = bitmaps.get(o.src);
      if (focus) ctx.globalAlpha = 1 - prefs.dim;
      if (b) {
        if (o.flip) {
          ctx.translate(o.w, 0);
          ctx.scale(-1, 1);
        }
        if (o.bw) ctx.filter = 'grayscale(1)';
        ctx.drawImage(b, 0, 0, o.w, o.h);
      }
    } else if (o.t == 'txt') {
      const h = o.h / (o.lines.length * 1.25);
      ctx.font = h + 'px I,"Space Grotesk",system-ui';
      ctx.textBaseline = 'top';
      ctx.fillStyle = o.col || (prefs.bg == '#e9e9ec' ? '#222' : '#eee');
      o.lines.forEach((l, i) => ctx.fillText(l, 0, i * h * 1.25));
    } else
      drawStroke(
        o.p.map(([x, y, p]) => [x * o.w, y * o.h, p]),
        o.lw,
        o.col || '#e8a33d',
        o.br,
      );
    ctx.restore();
  }
  if (gesture && gesture.k == 'line')
    drawStroke(
      gesture.p.map((q) => [q.x, q.y, q.p]),
      prefs.w / z,
      prefs.col,
      prefs.br,
    );
  ctx.lineWidth = 1.5 / z;
  ctx.strokeStyle = ctx.fillStyle = prefs.a;
  for (const o of selectedItems()) ctx.strokeRect(o.x, o.y, o.w, o.h);
  if (selection.size) {
    const b = boundingBox(selectedItems());
    ctx.beginPath();
    ctx.arc(b.x + b.w, b.y + b.h, 10 / z, 0, 7);
    ctx.fill();
  }
  if (gesture && gesture.k == 'rect')
    ctx.strokeRect(gesture.a.x, gesture.a.y, gesture.b.x - gesture.a.x, gesture.b.y - gesture.a.y);
  if (!exporting) renderSelectionBar();
}
function drawStroke(p, lw, col, brush) {
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineCap = ctx.lineJoin = 'round';
  // Marcador y punteado van en un solo trazado para que no se encimen los tramos
  if (brush == 'marker' || brush == 'dash') {
    if (brush == 'marker') ctx.globalAlpha *= 0.4;
    else ctx.setLineDash([lw * 2, lw * 2]);
    ctx.lineWidth = lw * (brush == 'marker' ? 3.5 : 1);
    ctx.beginPath();
    for (const [x, y] of p) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (brush == 'neon') {
    ctx.shadowColor = col;
    ctx.shadowBlur = 14;
  }
  for (let i = 1; i < p.length; i++) {
    ctx.lineWidth = lw * (0.3 + (1.4 * ((p[i][2] ?? 0.5) + (p[i - 1][2] ?? 0.5))) / 2);
    ctx.beginPath();
    ctx.moveTo(p[i - 1][0], p[i - 1][1]);
    ctx.lineTo(p[i][0], p[i][1]);
    ctx.stroke();
  }
  ctx.restore();
}
function isNearStroke(o, w) {
  const r = 14 / view.z + (o.lw || 0),
    q = o.p.map(([x, y]) => [o.x + x * o.w, o.y + y * o.h]);
  return q.some((b, i) => {
    const a = q[i - 1] || b,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      t = Math.max(
        0,
        Math.min(1, ((w.x - a[0]) * dx + (w.y - a[1]) * dy) / (dx * dx + dy * dy || 1)),
      );
    return Math.hypot(w.x - a[0] - t * dx, w.y - a[1] - t * dy) < r;
  });
}
const findItemAt = (w) =>
  [...items].reverse().find((o) => o.t == 'pen' && isNearStroke(o, w)) ||
  [...items]
    .reverse()
    .find((o) => o.t != 'pen' && w.x >= o.x && w.y >= o.y && w.x <= o.x + o.w && w.y <= o.y + o.h);
function eraseAt(w) {
  const o = items.find((o) => o.t == 'pen' && isNearStroke(o, w));
  if (o) {
    if (!gesture.snapped) {
      saveHistory();
      gesture.snapped = 1;
    }
    items = items.filter((i) => i != o);
  }
}
function openNoteEditor(o) {
  editing = o;
  byId('tx').value = o ? o.lines.join('\n') : '';
  byId('ed').hidden = false;
  byId('cfg').hidden = true;
  byId('tx').focus();
  draw();
}
let redoStack = [],
  tap = null,
  boardId = null,
  boardName = '';
const copy = () =>
  items.map((o) => ({
    ...o,
  }));
function restoreHistory(from, to, msg) {
  if (!from.length) return;
  to.push(copy());
  items = from.pop();
  selection.clear();
  barKey = '';
  showToast(msg);
  commit();
}
