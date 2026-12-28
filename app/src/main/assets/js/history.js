// Historial (hasta 40 pasos) y guardado en IndexedDB
const saveHistory = () => {
  redoStack = [];
  undoStack.push(copy());
  if (undoStack.length > 40) undoStack.shift();
};
function scheduleSave() {
  if (!boardId) return;
  byId('sv').textContent = tr('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveBoard, 400);
}
const dbRequest = (m, fn) =>
  new Promise((ok, no) => {
    const t = db.transaction('s', m),
      r = fn(t.objectStore('s'));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
async function saveBoard() {
  clearTimeout(saveTimer);
  if (!boardId || !db) return;
  const used = new Set(items.map((o) => o.src)),
    th = document.createElement('canvas');
  th.width = 480;
  th.height = 360;
  const k = Math.max(480 / canvas.width, 360 / canvas.height);
  th.getContext('2d').drawImage(
    canvas,
    (480 - canvas.width * k) / 2,
    (360 - canvas.height * k) / 2,
    canvas.width * k,
    canvas.height * k,
  );
  try {
    await dbRequest('readwrite', (s) =>
      s.put(
        {
          id: boardId,
          name: boardName,
          folder: boardFolder,
          t: Date.now(),
          look: prefs.bg + prefs.grid,
          thumb: th.toDataURL('image/jpeg', 0.7),
          items,
          view,
          blobs: [...blobs].filter((b) => used.has(b[0])),
        },
        'p_' + boardId,
      ),
    );
    byId('sv').textContent = tr('Saved ✓');
  } catch (e) {
    byId('sv').textContent = tr('⚠ Not saved');
  }
}
async function openBoard(p) {
  for (const [k, b] of p.blobs)
    if (!bitmaps.has(k)) {
      blobs.set(k, b);
      bitmaps.set(k, await createImageBitmap(b));
    }
  boardId = p.id;
  boardName = p.name;
  boardFolder = p.folder || '';
  byId('focus').hidden = false;
  playSound('load');
  byId('back').textContent = '‹ ' + p.name.slice(0, 28);
  byId('sv').textContent = tr('Saved ✓');
  items = p.items;
  view = p.view;
  undoStack = [];
  redoStack = [];
  selection = new Set();
  mode = null;
  barKey = '';
  for (const b of byId('bar').children) b.classList.remove('on');
  byId('home').hidden = true;
  draw();
}
function showDialog(title, text, ok, value, cb) {
  const i = byId('mi'),
    o = byId('mo');
  byId('mh').textContent = tr(title);
  byId('mt').textContent = tr(text);
  o.textContent = tr(ok);
  o.className = value == null ? 'danger' : 'pri';
  i.hidden = value == null;
  i.value = value || '';
  byId('modal').hidden = false;
  if (value != null) i.select();
  byId('mc').onclick = () => (byId('modal').hidden = true);
  o.onclick = () => {
    byId('modal').hidden = true;
    cb(i.value.trim());
  };
}
const icon = (k) => `<svg viewBox="0 0 24 24"><path d="${ICONS[k]}"/></svg>`;
// Miniatura de un tablero sin abrirlo
async function renderThumbnail(p) {
  for (const [k, b] of p.blobs)
    if (!bitmaps.has(k)) {
      blobs.set(k, b);
      bitmaps.set(k, await createImageBitmap(b));
    }
  const old = [items, view, selection, mode];
  items = p.items;
  view = p.view;
  selection = new Set();
  mode = null;
  draw();
  const th = document.createElement('canvas');
  th.width = 480;
  th.height = 360;
  const k = Math.max(480 / canvas.width, 360 / canvas.height);
  th.getContext('2d').drawImage(
    canvas,
    (480 - canvas.width * k) / 2,
    (360 - canvas.height * k) / 2,
    canvas.width * k,
    canvas.height * k,
  );
  [items, view, selection, mode] = old;
  draw();
  return th.toDataURL('image/jpeg', 0.7);
}
async function goHome() {
  if (boardId) await saveBoard();
  boardId = null;
  byId('focus').hidden = true;
  document.body.classList.remove('focus');
  byId('cfg').hidden = byId('ed').hidden = true;
  byId('home').hidden = false;
  syncBars();
  byId('new').onclick = () =>
    showDialog('New board', 'Give it a name.', 'Create', tr('Untitled'), async (n) => {
      await openBoard({
        id: ++uid,
        name: n || tr('Untitled'),
        items: [],
        folder,
        view: {
          x: 0,
          y: 0,
          z: 1,
        },
        blobs: [],
      });
      saveBoard();
    });
  if (!db) {
    showToast('No storage available');
    return;
  }
  const all = (await dbRequest('readonly', (s) => s.getAll()))
      .filter((p) => p.id)
      .sort((a, b) => b.t - a.t),
    num = (p, t) => p.items.filter((o) => o.t == t).length,
    day = (t) =>
      new Date(t).toLocaleDateString(prefs.lang, {
        day: 'numeric',
        month: 'short',
      });
  for (const p of all)
    if (p.look != prefs.bg + prefs.grid) {
      p.thumb = await renderThumbnail(p);
      p.look = prefs.bg + prefs.grid;
      await dbRequest('readwrite', (s) => s.put(p, 'p_' + p.id));
    }
  byId('n1').textContent = all.length;
  byId('n2').textContent = all.reduce((n, p) => n + num(p, 'img'), 0);
  byId('count').textContent = new Date().toLocaleDateString(prefs.lang, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  navigator.storage
    ?.estimate?.()
    .then((e) => (byId('mb').textContent = (e.usage / 1048576).toFixed(1)));
  const show = () => {
    const l = byId('list');
    l.innerHTML = '';
    for (const p of all.filter((p) =>
      (!folder || p.folder == folder) && p.name.toLowerCase().includes(byId('q').value.toLowerCase()),
    )) {
      const d = document.createElement('div');
      d.className = 'p';
      d.innerHTML = `<img class="th" alt=""><div class="row"><div><b></b><small></small></div><button aria-label="${tr('Rename')}">${icon('pen')}</button><button aria-label="${tr('Delete')}">${icon('del')}</button></div>`;
      const img = d.querySelector('img'),
        [ren, del] = d.querySelectorAll('button');
      if (p.thumb) img.src = p.thumb;
      img.onclick = () => openBoard(p);
      d.querySelector('b').textContent = p.name;
      d.querySelector('small').textContent =
        `${num(p, 'img')} ${tr('img')} · ${num(p, 'txt')} ${tr('notes')} · ${day(p.t)}`;
      ren.onclick = () =>
        showDialog('Rename', '', 'Save', p.name, async (n) => {
          if (!n) return;
          p.name = n;
          await dbRequest('readwrite', (s) => s.put(p, 'p_' + p.id));
          goHome();
        });
      del.onclick = () =>
        showDialog(
          'Delete board?',
          tr('“{n}” will be deleted forever.').replace('{n}', p.name),
          'Delete',
          null,
          async () => {
            await dbRequest('readwrite', (s) => s.delete('p_' + p.id));
            goHome();
          },
        );
      if (prefs.folders.length) d.append(folderSelect(p));
      l.append(d);
    }
    if (!l.children.length) l.innerHTML = `<small>${tr('No boards here yet.')}</small>`;
  };
  byId('q').oninput = show;
  renderFolders(all);
  show();
}
byId('tabs').onclick = (e) => {
  const el = e.target.closest('button'),
    t = el?.dataset.t;
  if (!t) return;
  for (const b of byId('tabs').children) b.classList.toggle('on', b == el);
  byId('pp').hidden = t != 'pp';
  byId('pi').hidden = t != 'pi';
  byId('pc').hidden = t != 'pc';
  byId('home').scrollTop = 0;
};
byId('back').onclick = goHome;
byId('sv').onclick = saveBoard;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveBoard();
});
const blobs = new Map(),
  commit = () => {
    draw();
    scheduleSave();
  };
