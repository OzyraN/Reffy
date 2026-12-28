// En Android la exportación la guarda MainActivity
function exportPNG() {
  if (!items.length) return;
  const b = boundingBox(items),
    k = Math.min(2, 4096 / Math.max(b.w, b.h)),
    o = document.createElement('canvas');
  o.width = b.w * k + 40;
  o.height = b.h * k + 40;
  const old = [canvas.width, canvas.height, view, selection];
  exporting = true;
  canvas.width = o.width;
  canvas.height = o.height;
  view = {
    x: (20 - b.x * k) / devicePixelRatio,
    y: (20 - b.y * k) / devicePixelRatio,
    z: k / devicePixelRatio,
  };
  selection = new Set();
  draw();
  const x = o.getContext('2d');
  x.fillStyle = prefs.bg;
  x.fillRect(0, 0, o.width, o.height);
  x.drawImage(canvas, 0, 0);
  [canvas.width, canvas.height, view, selection] = old;
  exporting = false;
  draw();
  const url = o.toDataURL('image/png');
  if (window.Android) Android.save(url.split(',')[1], tr('Saved to Pictures'), tr('Could not export'));
  else {
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reffy.png';
    a.click();
  }
}
const withHistory = (fn) => () => {
  saveHistory();
  fn();
  commit();
};
const ICONS = {
  img: 'M4 4h16v16H4zM4 16l5-5 5 5 2-2 4 4M15 8h.01',
  move: 'M5 3l14 8-6 2-3 6z',
  multi: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4',
  pen: 'M4 20l4-1L20 7l-3-3L5 16z',
  erase: 'M8 20l-5-5L14 4l7 7-9 9zM8 20h13M9 9l7 7',
  note: 'M5 4h14M12 4v16M9 20h6',
  size: 'M4 6h6v12H4zM14 6h6v12h-6z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  fit: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  redo: 'M15 7l5 5-5 5M20 12H10a6 6 0 00-6 6',
  undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 016 6',
  set: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',
  save: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  flip: 'M12 3v18M8 7l-5 10h5zM16 7l5 10h-5z',
  bw: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v18M12 8h8M12 16h8',
  dup: 'M9 9h11v11H9zM5 15H4V4h11v1',
  front: 'M12 4l9 5-9 5-9-5zM3 15l9 5 9-5',
  del: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
};
let toastTimer;
function showToast(t) {
  byId('tip').textContent = tr(t);
  byId('tip').style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (byId('tip').style.opacity = 0), 1600);
}
function addButton(bar, icon, text, fn, m, html) {
  const b = document.createElement('button');
  b.innerHTML = html || `<svg viewBox="0 0 24 24"><path d="${ICONS[icon]}"/></svg>`;
  b.dataset.label = text;
  b.ariaLabel = tr(text);
  if (m) b.dataset.m = m;
  b.onclick = () => {
    showToast(text);
    fn();
  };
  byId(bar).append(b);
}
function setMode(m) {
  mode = mode == m ? null : m;
  selection = mode == 'move' || mode == 'multi' ? selection : new Set();
  if (!mode) showToast('Browse: nothing gets touched');
  for (const b of byId('bar').children) b.classList.toggle('on', !!mode && b.dataset.m == mode);
  draw();
}
let barStyle;
// Avisa a Android qué color tienen las barras del sistema
function syncBars() {
  if (!window.Android?.setBars) return;
  const light = boardId ? prefs.bg == '#e9e9ec' : prefs.theme == 'light';
  const color = boardId ? prefs.bg : light ? '#d5d8de' : '#0c0c0e';
  if (barStyle == light + color) return;
  barStyle = light + color;
  Android.setBars(light, color);
}
function renderSelectionBar() {
  syncBars();
  const k = mode + [...selection] + prefs.col + prefs.br;
  if (k == barKey) return;
  barKey = k;
  const sb = byId('sb'),
    a = selectedItems();
  sb.innerHTML = '';
  sb.classList.toggle('pen', mode == 'pen' && !a.length);
  sb.hidden = !a.length && mode != 'pen';
  const colors = () =>
    ['#ff3d9a', '#9d7bff', '#14d9d6', '#ffc53d', '#ffffff', '#111111'].forEach((col) =>
      addButton(
        'sb',
        0,
        'Color',
        () => {
          if (a.length) withHistory(() => selectedItems().forEach((o) => (o.col = col)))();
          else {
            prefs.col = col;
            applyPreferences();
          }
        },
        0,
        `<i class="dot" style="background:${col};${!a.length && col == prefs.col ? 'border-color:var(--a)' : ''}"></i>`,
      ),
    );
  if (!a.length) {
    if (mode == 'pen') {
      penOptions();
      colors();
    }
    return;
  }
  if (a.length == 1 && a[0].t == 'txt')
    addButton('sb', 'pen', 'Edit text', () => openNoteEditor(a[0]));
  if (a.every((o) => o.t != 'img')) colors();
  else {
    addButton(
      'sb',
      'flip',
      'Flip',
      withHistory(() => selectedItems().forEach((o) => (o.flip = !o.flip))),
    );
    addButton(
      'sb',
      'bw',
      'Black and white',
      withHistory(() => selectedItems().forEach((o) => (o.bw = !o.bw))),
    );
  }
  if (a.some((o) => o.t == 'pen'))
    for (const [t, f] of [
      ['－', 0.75],
      ['＋', 1.33],
    ])
      addButton(
        'sb',
        0,
        t == '－' ? 'Thinner' : 'Thicker',
        withHistory(() => selectedItems().forEach((o) => o.lw && (o.lw *= f))),
        0,
        t,
      );
  addButton(
    'sb',
    'dup',
    'Duplicate',
    withHistory(() => {
      const n = selectedItems().map((o) => ({
        ...o,
        id: ++uid,
        x: o.x + 30,
        y: o.y + 30,
      }));
      items.push(...n);
      selection = new Set(n.map((o) => o.id));
    }),
  );
  addButton(
    'sb',
    'front',
    'Bring to front',
    withHistory(() => (items = items.filter((o) => !selection.has(o.id)).concat(selectedItems()))),
  );
  addButton(
    'sb',
    'del',
    'Delete',
    withHistory(() => {
      items = items.filter((o) => !selection.has(o.id));
      selection.clear();
    }),
  );
}
function applyPreferences() {
  if (shownLang !== prefs.lang) applyLanguage();
  queueMicrotask(() => updateColorWheel());
  prefs.theme = prefs.theme || 'light';
  if (prefs.applied != prefs.theme) {
    prefs.bg = prefs.theme == 'light' ? '#e9e9ec' : '#101011';
    prefs.applied = prefs.theme;
    if (db && !boardId) setTimeout(goHome);
  }
  document.body.dataset.theme = prefs.theme;
  document.documentElement.style.setProperty('--z', prefs.ui || 1);
  for (const b of document.querySelectorAll('[data-k=ui],[data-k=theme],[data-k=lang],[data-k=snd]'))
    b.classList.toggle('on', b.dataset.v == (prefs[b.dataset.k] || '1'));
  document.body.dataset.pos = prefs.pos || 'b';
  document.documentElement.style.setProperty('--a', prefs.a);
  try {
    localStorage.setItem('rbp4', JSON.stringify(prefs));
  } catch (e) {}
  barKey = '';
  draw();
}
addButton('bar', 'img', 'Add images', () => byId('f').click());
for (const [m, i, t] of [
  ['move', 'move', 'Move and scale'],
  ['multi', 'multi', 'Multi-select'],
  ['pen', 'pen', 'Pen'],
  ['erase', 'erase', 'Erase strokes'],
])
  addButton('bar', i, t, () => setMode(m), m);
addButton('bar', 'note', 'New note', () => openNoteEditor(null));
addButton('bar', 'size', 'Equalize sizes', withHistory(equalizeSizes));
addButton(
  'bar',
  'grid',
  'Arrange',
  withHistory(() => {
    arrangeItems(targetItems());
    fitView();
  }),
);
addButton('bar', 'fit', 'Fit to screen', () => {
  fitView();
  commit();
});
addButton('bar', 'undo', 'Undo', () => restoreHistory(undoStack, redoStack, '↶ Undo'));
addButton('bar', 'redo', 'Redo', () => restoreHistory(redoStack, undoStack, '↷ Redo'));
addButton('bar', 'set', 'Customize', () => (byId('cfg').hidden = !byId('cfg').hidden));
for (const n of ['Move and scale', 'New note', 'Undo', 'Customize'])
  byId('bar').querySelector(`[data-label="${n}"]`).before(document.createElement('hr'));
document.fonts.load('24px I').then(() => draw());
if (window.Android || location.protocol == 'file:')
  addButton('bar', 'save', 'Export PNG', exportPNG);
