byId('f').onchange = (e) => {
  addImages(e.target.files);
  e.target.value = '';
};
ondragover = (e) => e.preventDefault();
ondrop = (e) => {
  e.preventDefault();
  addImages(e.dataTransfer.files);
};
onpaste = (e) => addImages(e.clipboardData.files);
byId('no').onclick = () => {
  byId('ed').hidden = true;
  draw();
};
byId('ok').onclick = () => {
  const t = byId('tx').value.trim();
  byId('ed').hidden = true;
  if (!t) {
    draw();
    return;
  }
  saveHistory();
  const lines = t.split('\n');
  ctx.font = '24px I,"Space Grotesk",system-ui';
  const W = Math.max(...lines.map((l) => ctx.measureText(l).width)),
    H = lines.length * 30;
  if (editing) {
    const k = editing.h / (editing.lines.length * 30);
    items = items.map((o) =>
      o.id == editing.id
        ? {
            ...o,
            lines,
            w: W * k,
            h: H * k,
          }
        : o,
    );
  } else {
    const m = toWorld(innerWidth / 2, innerHeight / 2);
    items.push({
      id: ++uid,
      t: 'txt',
      lines,
      x: m.x,
      y: m.y,
      w: W,
      h: H,
    });
  }
  commit();
};
onresize = resizeCanvas;
applyPreferences();
resizeCanvas();
navigator.storage?.persist?.();
// Si existe el tablero único del formato anterior, se migra
try {
  const request = indexedDB.open('refboard', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('s');
  request.onerror = () => goHome();
  request.onsuccess = async () => {
    db = request.result;
    const old = await dbRequest('readonly', (s) => s.get('board'));
    if (old) {
      const id = ++uid;
      await dbRequest('readwrite', (s) =>
        s.put(
          {
            ...old,
            id,
            name: tr('My board'),
            t: Date.now(),
            thumb: '',
          },
          'p_' + id,
        ),
      );
      await dbRequest('readwrite', (s) => s.delete('board'));
    }
    goHome();
  };
} catch (e) {
  goHome();
}
