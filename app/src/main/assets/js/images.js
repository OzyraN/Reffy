// Las imágenes grandes se reducen a 2048 px antes de guardarse
async function addImages(files) {
  const list = [...files].filter((f) => f.type.startsWith('image/'));
  if (!list.length) return;
  saveHistory();
  selection.clear();
  const added = [];
  for (const f of list) {
    try {
      let b = await createImageBitmap(f);
      const k = Math.min(1, 2048 / Math.max(b.width, b.height));
      const cv = document.createElement('canvas');
      cv.width = b.width * k;
      cv.height = b.height * k;
      cv.getContext('2d').drawImage(b, 0, 0, cv.width, cv.height);
      const blob = await new Promise((r) => cv.toBlob(r, 'image/webp', 0.92)),
        src = ++uid;
      blobs.set(src, blob);
      bitmaps.set(src, await createImageBitmap(blob));
      const s = 400 / Math.sqrt(cv.width * cv.height),
        m = toWorld(innerWidth / 2, innerHeight / 2),
        o = {
          id: ++uid,
          t: 'img',
          src,
          x: m.x,
          y: m.y,
          w: cv.width * s,
          h: cv.height * s,
        };
      items.push(o);
      added.push(o);
    } catch (e) {}
  }
  if (added.length) {
    added.forEach((o) => selection.add(o.id));
    arrangeItems(added);
    fitView();
  }
  commit();
}
// Acomoda en filas, de la más alta a la más baja
function arrangeItems(a) {
  if (!a.length) return;
  const at = boundingBox(a),
    gap = 12,
    max = Math.max(
      Math.sqrt(a.reduce((s, o) => s + o.w * o.h, 0)) * (innerWidth > innerHeight ? 1.5 : 1),
      ...a.map((o) => o.w),
    );
  const rows = [];
  for (const o of [...a].sort((p, q) => q.h - p.h)) {
    let r = rows.find((r) => r.w + o.w <= max);
    if (!r) {
      r = {
        w: 0,
        h: o.h,
        a: [],
      };
      rows.push(r);
    }
    r.a.push(o);
    r.w += o.w + gap;
  }
  let y = at.y;
  for (const r of rows) {
    let x = at.x;
    for (const o of r.a) {
      o.x = x;
      o.y = y;
      x += o.w + gap;
    }
    y += r.h + gap;
  }
}
function equalizeSizes() {
  const a = targetItems().filter((o) => o.t == 'img');
  if (!a.length) return;
  const A = a.reduce((s, o) => s + o.w * o.h, 0) / a.length;
  for (const o of a) {
    const k = Math.sqrt(A / (o.w * o.h));
    o.x += (o.w * (1 - k)) / 2;
    o.y += (o.h * (1 - k)) / 2;
    o.w *= k;
    o.h *= k;
  }
}
function fitView() {
  const a = targetItems();
  if (!a.length) return;
  const b = boundingBox(a);
  view.z = Math.min((innerWidth - 32) / b.w, (innerHeight - 110) / b.h, 4);
  view.x = innerWidth / 2 - (b.x + b.w / 2) * view.z;
  view.y = (innerHeight - 70) / 2 - (b.y + b.h / 2) * view.z;
}
