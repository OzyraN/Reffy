let prev = null,
  last = null;
const pressureOf = (e) => (e.pointerType == 'pen' ? e.pressure : 0.5);
// Gestos: un dedo usa la herramienta, dos hacen zoom,
// y un toque con 2 o 3 dedos deshace o rehace
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    x0: e.clientX,
    y0: e.clientY,
  });
  if (pointers.size == 1)
    tap = {
      t: Date.now(),
      n: 1,
      moved: false,
    };
  else if (tap) tap.n = Math.max(tap.n, pointers.size);
  if (pointers.size > 2) return;
  if (pointers.size == 2) {
    if (gesture?.snapped) items = undoStack.pop();
    const [a, b] = [...pointers.values()];
    gesture = {
      k: 'pinch',
      d: Math.hypot(a.x - b.x, a.y - b.y),
      m: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2),
      z: view.z,
    };
    return;
  }
  const w = toWorld(e.clientX, e.clientY),
    s = {
      x: e.clientX,
      y: e.clientY,
    };
  byId('cfg').hidden = true;
  if (!mode) {
    gesture = {
      k: 'pan',
      s,
      x: view.x,
      y: view.y,
      moved: 0,
    };
    return;
  }
  if (mode == 'pen') {
    gesture = {
      k: 'line',
      p: [
        {
          ...w,
          p: pressureOf(e),
        },
      ],
      end: w,
    };
    return;
  }
  if (mode == 'erase') {
    gesture = {
      k: 'erase',
    };
    eraseAt(w);
    draw();
    return;
  }
  if (selection.size) {
    const b = boundingBox(selectedItems());
    if (Math.hypot(w.x - b.x - b.w, w.y - b.y - b.h) < 24 / view.z) {
      gesture = {
        k: 'scale',
        b,
        o: selectedItems().map((o) => [
          o,
          {
            ...o,
          },
        ]),
      };
      return;
    }
  }
  const hit = findItemAt(w);
  if (hit) {
    if (mode == 'multi') {
      selection.has(hit.id) ? selection.delete(hit.id) : selection.add(hit.id);
    } else if (!selection.has(hit.id)) selection = new Set([hit.id]);
    last = selection.size == 1 && hit.id == prev ? hit.id : null;
    prev = hit.id;
    gesture = {
      k: 'drag',
      a: w,
      hit,
      again: mode == 'move' && hit.id == last,
      o: selectedItems().map((o) => [o, o.x, o.y]),
    };
  } else if (mode == 'multi')
    gesture = {
      k: 'rect',
      a: w,
      b: w,
    };
  else
    gesture = {
      k: 'pan',
      s,
      x: view.x,
      y: view.y,
      moved: 0,
    };
  draw();
};
canvas.onpointermove = (e) => {
  const q0 = pointers.get(e.pointerId);
  if (!q0) return;
  if (tap && Math.hypot(e.clientX - q0.x0, e.clientY - q0.y0) > 14) tap.moved = true;
  pointers.set(e.pointerId, {
    ...q0,
    x: e.clientX,
    y: e.clientY,
  });
  if (!gesture) return;
  const w = toWorld(e.clientX, e.clientY);
  if (gesture.k == 'pinch') {
    if (pointers.size < 2) return;
    const [a, b] = [...pointers.values()];
    view.z = Math.max(
      0.02,
      Math.min(20, (gesture.z * Math.hypot(a.x - b.x, a.y - b.y)) / gesture.d),
    );
    view.x = (a.x + b.x) / 2 - gesture.m.x * view.z;
    view.y = (a.y + b.y) / 2 - gesture.m.y * view.z;
  } else if (gesture.k == 'line') {
    for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const r = toWorld(ev.clientX, ev.clientY),
        q = gesture.p.at(-1),
        k = 1 - prefs.stab * 0.85;
      gesture.end = r;
      gesture.p.push({
        x: q.x + (r.x - q.x) * k,
        y: q.y + (r.y - q.y) * k,
        p: q.p + (pressureOf(ev) - q.p) * 0.3,
      });
    }
  } else if (gesture.k == 'erase') eraseAt(w);
  else if (gesture.k == 'rect') gesture.b = w;
  else if (gesture.k == 'pan') {
    const dx = e.clientX - gesture.s.x,
      dy = e.clientY - gesture.s.y;
    gesture.moved = Math.max(gesture.moved, Math.hypot(dx, dy));
    view.x = gesture.x + dx;
    view.y = gesture.y + dy;
  } else {
    if (!gesture.snapped) {
      saveHistory();
      gesture.snapped = 1;
    }
    if (gesture.k == 'drag')
      for (const [o, x, y] of gesture.o) {
        o.x = x + w.x - gesture.a.x;
        o.y = y + w.y - gesture.a.y;
      }
    else {
      const b = gesture.b,
        k = Math.max(0.05, (w.x - b.x + w.y - b.y) / (b.w + b.h));
      for (const [o, q] of gesture.o) {
        o.x = b.x + (q.x - b.x) * k;
        o.y = b.y + (q.y - b.y) * k;
        o.w = q.w * k;
        o.h = q.h * k;
        if (q.lw) o.lw = q.lw * k;
      }
    }
  }
  draw();
};
canvas.onpointerup = canvas.onpointercancel = (e) => {
  pointers.delete(e.pointerId);
  if (tap && tap.n > 1) {
    gesture = null;
    if (!pointers.size) {
      if (e.type == 'pointerup' && !tap.moved && Date.now() - tap.t < 350) {
        tap.n == 2
          ? restoreHistory(undoStack, redoStack, '↶ Undo')
          : restoreHistory(redoStack, undoStack, '↷ Redo');
      } else commit();
      tap = null;
    }
    return;
  }
  if (!gesture) return;
  if (gesture.k == 'drag' && !gesture.snapped && gesture.again && gesture.hit.t == 'txt')
    openNoteEditor(gesture.hit);
  if (gesture.k == 'line') {
    gesture.p.push({
      ...gesture.end,
      p: gesture.p.at(-1).p,
    });
    saveHistory();
    const x = Math.min(...gesture.p.map((q) => q.x)),
      y = Math.min(...gesture.p.map((q) => q.y)),
      W = Math.max(...gesture.p.map((q) => q.x)) - x || 1,
      H = Math.max(...gesture.p.map((q) => q.y)) - y || 1;
    items.push({
      id: ++uid,
      t: 'pen',
        br: prefs.br,
      x,
      y,
      w: W,
      h: H,
      lw: prefs.w / view.z,
      col: prefs.col,
      p: gesture.p.map((q) => [(q.x - x) / W, (q.y - y) / H, q.p]),
    });
  }
  if (gesture.k == 'rect') {
    const x = Math.min(gesture.a.x, gesture.b.x),
      X = Math.max(gesture.a.x, gesture.b.x),
      y = Math.min(gesture.a.y, gesture.b.y),
      Y = Math.max(gesture.a.y, gesture.b.y);
    selection = new Set(
      items.filter((o) => o.x < X && o.x + o.w > x && o.y < Y && o.y + o.h > y).map((o) => o.id),
    );
  }
  if (gesture.k == 'pan' && gesture.moved < 6) selection.clear();
  gesture = null;
  commit();
};
