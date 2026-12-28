// Pinceles, carpetas, sonidos, nombres de herramientas y modo focus
const BRUSHES = [
  ['pen', 'Pen', 'M4 20l4-1L20 7l-3-3L5 16z'],
  ['marker', 'Marker', 'M9 15l-4 4h6l1-1M9 15l8-11 4 3-9 11z'],
  ['neon', 'Neon', 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2'],
  ['dash', 'Dashed', 'M3 17l3-2M10 13l4-3M18 8l3-2'],
];

function penOptions() {
  for (const [id, name, path] of BRUSHES) {
    addButton('sb', 0, name, () => {
      prefs.br = id;
      applyPreferences();
    }, 0, `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`);
    byId('sb').lastChild.classList.toggle('on', prefs.br == id);
  }
  const size = document.createElement('input');
  Object.assign(size, { type: 'range', min: 1, max: 16, value: prefs.w, className: 'size' });
  size.ariaLabel = tr('Pen size');
  // No se redibuja la barra mientras se arrastra
  size.oninput = () => {
    prefs.w = +size.value;
    storePrefs();
  };
  byId('sb').append(size);
}

function storePrefs() {
  try {
    localStorage.setItem('rbp4', JSON.stringify(prefs));
  } catch (e) {}
}

let folder = '';
let boardFolder = '';

function folderSelect(p) {
  const select = document.createElement('select');
  select.add(new Option(tr('No folder'), ''));
  for (const name of prefs.folders) select.add(new Option(name, name));
  select.value = p.folder || '';
  select.onchange = async () => {
    p.folder = select.value;
    await dbRequest('readwrite', (s) => s.put(p, 'p_' + p.id));
    goHome();
  };
  const row = document.createElement('label');
  row.className = 'folder';
  row.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 6h6l2 3h10v10H3z"/></svg>';
  row.append(select);
  return row;
}

function renderFolders(all) {
  prefs.folders = [...new Set([...prefs.folders, ...all.map((p) => p.folder).filter(Boolean)])];
  const bar = byId('fo');
  bar.innerHTML = '';
  const chip = (text, fn, on) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.className = on ? 'on' : '';
    b.onclick = fn;
    bar.append(b);
  };
  const open = (name) => {
    folder = name;
    goHome();
  };
  // Renombrar (name) o borrar (null): los tableros nunca se borran
  const change = async (name) => {
    for (const p of all.filter((p) => p.folder == folder)) {
      p.folder = name || '';
      await dbRequest('readwrite', (s) => s.put(p, 'p_' + p.id));
    }
    prefs.folders = prefs.folders.filter((f) => f != folder && f != name);
    if (name) prefs.folders.push(name);
    storePrefs();
    open(name || '');
  };
  chip(tr('All'), () => open(''), !folder);
  for (const name of prefs.folders) chip(name, () => open(name), folder == name);
  chip(tr('New folder'), () =>
    showDialog('New folder', '', 'Create', '', (name) => {
      if (!name) return;
      if (!prefs.folders.includes(name)) prefs.folders.push(name);
      storePrefs();
      open(name);
    }),
  );
  bar.lastChild.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>');
  if (!folder) return;
  const toIcon = (key, label) => {
    bar.lastChild.innerHTML = icon(key);
    bar.lastChild.classList.add('ico');
    bar.lastChild.ariaLabel = tr(label);
  };
  chip('', () => showDialog('Rename', '', 'Save', folder, (name) => name && change(name)));
  toIcon('pen', 'Rename');
  chip('', () =>
    showDialog('Delete folder?', 'The boards will be kept.', 'Delete', null, () => change(null)),
  );
  toIcon('del', 'Delete');
}

// Sonidos generados con Web Audio, sin archivos
let audio;
const SOUNDS = { click: [[660, 0, 0.05]], type: [[1100, 0, 0.02]], load: [[520, 0, 0.09], [780, 0.08, 0.14]] };
function playSound(kind) {
  if (prefs.snd == 'off' || !window.AudioContext) return;
  audio = audio || new AudioContext();
  audio.resume();
  for (const [freq, delay, length] of SOUNDS[kind]) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const start = audio.currentTime + delay;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(kind == 'type' ? 0.025 : 0.06, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + length);
  }
}
document.addEventListener('click', (e) => e.target.closest('button, .th') && playSound('click'), true);
document.addEventListener('input', (e) => e.target.matches('textarea, input:not([type=range])') && playSound('type'));

// Mantener apretado o pasar el puntero muestra el nombre de la herramienta
let holdTimer;
let held = false;
const toolAt = (e) => e.target.closest?.('button[data-label]');
document.addEventListener('pointerdown', (e) => {
  held = false;
  const b = toolAt(e);
  if (b) holdTimer = setTimeout(() => ((held = true), showToast(b.dataset.label)), 450);
});
for (const type of ['pointerup', 'pointercancel'])
  document.addEventListener(type, () => clearTimeout(holdTimer));
document.addEventListener('pointerover', (e) => {
  if (e.pointerType != 'touch' && toolAt(e)) showToast(toolAt(e).dataset.label);
});
// Tras mantener apretado, soltar no activa la herramienta
window.addEventListener('click', (e) => {
  if (held && toolAt(e)) e.stopPropagation();
  held = false;
}, true);
document.addEventListener('contextmenu', (e) => toolAt(e) && e.preventDefault());

byId('focus').onclick = () => {
  byId('cfg').hidden = true;
  document.body.classList.toggle('focus');
};
